-- 021 · Segurança, fase 2 (13/12/2026)
-- 1. Limite de aparelhos por aluna (3), travado no banco: sem aparelho registrado, o conteúdo pago não abre.
-- 2. Admin com 2FA: depois que a admin ativa o código do celular, o admin só funciona com o código.
-- 3. Excluir minha conta (LGPD).
-- 4. Registro de tudo que mexe em acesso, admins e configurações.
-- 5. Apaga CPF, telefone, IP e endereço dos avisos antigos da Kiwify (LGPD).
-- Pode rodar mais de uma vez sem estragar nada.

-- ── 1. Aparelhos ───────────────────────────────────────────────────
create table if not exists public.aparelhos (
  user_id      uuid not null references auth.users(id) on delete cascade,
  aparelho_id  text not null check (length(aparelho_id) between 8 and 64),
  nome         text check (length(nome) <= 120),
  primeiro_uso timestamptz not null default now(),
  ultimo_uso   timestamptz not null default now(),
  primary key (user_id, aparelho_id)
);
alter table public.aparelhos enable row level security;
revoke all on public.aparelhos from anon, authenticated;
grant select, delete on public.aparelhos to authenticated;
drop policy if exists ap_ler on public.aparelhos;
create policy ap_ler on public.aparelhos for select to authenticated using (user_id = auth.uid() or privado.eh_admin());
drop policy if exists ap_admin_apaga on public.aparelhos;
create policy ap_admin_apaga on public.aparelhos for delete to authenticated using (privado.eh_admin());

insert into public.config (chave, valor) values ('limite_aparelhos', '3'::jsonb), ('trava_aparelhos', 'true'::jsonb)
on conflict (chave) do nothing;

-- A aluna registra o aparelho ao entrar. Aparelho sem uso há 30 dias sai sozinho da conta.
create or replace function public.registrar_aparelho(p_id text, p_nome text) returns text
language plpgsql security definer set search_path = public, privado as $$
declare n int; lim int;
begin
  if auth.uid() is null then return 'sem_login'; end if;
  if p_id is null or length(p_id) not between 8 and 64 then return 'invalido'; end if;
  update aparelhos set ultimo_uso = now(), nome = left(p_nome, 120) where user_id = auth.uid() and aparelho_id = p_id;
  if found then return 'ok'; end if;
  delete from aparelhos where user_id = auth.uid() and ultimo_uso < now() - interval '30 days';
  lim := coalesce((select (valor #>> '{}')::int from config where chave = 'limite_aparelhos'), 3);
  if privado.eh_admin() then lim := 10; end if;
  select count(*) into n from aparelhos where user_id = auth.uid();
  if n >= lim then return 'limite'; end if;
  insert into aparelhos (user_id, aparelho_id, nome) values (auth.uid(), p_id, left(p_nome, 120));
  return 'ok';
end $$;
revoke all on function public.registrar_aparelho(text, text) from public, anon;
grant execute on function public.registrar_aparelho(text, text) to authenticated;

-- O aparelho vem no cabeçalho x-aparelho de cada pedido do site.
create or replace function privado.aparelho_ok() returns boolean
language sql stable security definer set search_path = public, privado as $$
  select coalesce((select valor = 'true'::jsonb from config where chave = 'trava_aparelhos'), false) = false
      or exists (select 1 from aparelhos
                 where user_id = auth.uid()
                   and aparelho_id = (nullif(current_setting('request.headers', true), '')::json ->> 'x-aparelho'));
$$;
revoke all on function privado.aparelho_ok() from public, anon;
grant execute on function privado.aparelho_ok() to authenticated;

-- ── 2. Admin com 2FA ───────────────────────────────────────────────
-- Enquanto a admin não ativou o código do celular, continua como hoje.
-- Ativou: sem o código (sessão aal2), ela vira aluna comum até digitar o código.
create or replace function privado.eh_admin() returns boolean
language sql stable security definer set search_path = public, privado as $$
  select exists (select 1 from central_admins where lower(email) = lower(auth.jwt() ->> 'email'))
     and (coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
          or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified'));
$$;

create or replace function privado.tem_acesso(p_produto text) returns boolean
language sql stable security definer set search_path = public, privado as $$
  select privado.eh_admin() or (
    privado.aparelho_ok() and exists (
      select 1 from acessos
      where lower(email) = lower(auth.jwt() ->> 'email') and produto_id = p_produto and ativo));
$$;

-- ── 3. Excluir minha conta ─────────────────────────────────────────
create table if not exists public.contas_excluidas (
  id bigserial primary key,
  email text,
  excluida_em timestamptz not null default now()
);
alter table public.contas_excluidas enable row level security;
revoke all on public.contas_excluidas from anon, authenticated;
grant select on public.contas_excluidas to authenticated;
drop policy if exists ce_admin on public.contas_excluidas;
create policy ce_admin on public.contas_excluidas for select to authenticated using (privado.eh_admin());

create or replace function public.excluir_minha_conta() returns text
language plpgsql security definer set search_path = public, privado as $$
declare u uuid := auth.uid(); e text := lower(auth.jwt() ->> 'email');
begin
  if u is null then return 'sem_login'; end if;
  if exists (select 1 from central_admins where lower(email) = e) then return 'admin'; end if;
  delete from curtidas where user_id = u;
  delete from posts where user_id = u;
  delete from certificados where user_id = u;
  delete from interesses where lower(email) = e;
  delete from auth.users where id = u;   -- perfil, progresso, anotações, favoritas e aparelhos saem junto (cascade)
  insert into contas_excluidas (email) values (e);
  return 'ok';
end $$;
revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;

-- ── 4. Registro do admin ───────────────────────────────────────────
create table if not exists public.registro_admin (
  id bigserial primary key,
  quando timestamptz not null default now(),
  quem text,
  acao text,
  tabela text,
  antes jsonb,
  depois jsonb
);
alter table public.registro_admin enable row level security;
revoke all on public.registro_admin from anon, authenticated;
grant select on public.registro_admin to authenticated;
drop policy if exists ra_admin on public.registro_admin;
create policy ra_admin on public.registro_admin for select to authenticated using (privado.eh_admin());

create or replace function privado.registrar() returns trigger
language plpgsql security definer set search_path = public, privado as $$
begin
  insert into registro_admin (quem, acao, tabela, antes, depois)
  values (coalesce(auth.jwt() ->> 'email', 'sistema (Kiwify)'), lower(tg_op), tg_table_name,
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return coalesce(new, old);
end $$;
revoke all on function privado.registrar() from public, anon, authenticated;

drop trigger if exists reg_acessos on public.acessos;
create trigger reg_acessos after insert or update or delete on public.acessos for each row execute function privado.registrar();
drop trigger if exists reg_admins on public.central_admins;
create trigger reg_admins after insert or update or delete on public.central_admins for each row execute function privado.registrar();
drop trigger if exists reg_config on public.config;
create trigger reg_config after insert or update or delete on public.config for each row execute function privado.registrar();
drop trigger if exists reg_produtos on public.produtos;
create trigger reg_produtos after update or delete on public.produtos for each row execute function privado.registrar();

-- ── 5. LGPD: limpar dados pessoais dos avisos antigos da Kiwify ────
update public.kiwify_eventos
set payload = jsonb_set(payload, '{Customer}',
      (payload -> 'Customer') - array['mobile','CPF','cpf','cnpj','CNPJ','ip','street','number','complement','neighborhood','city','state','zipcode'])
where payload ? 'Customer' and jsonb_typeof(payload -> 'Customer') = 'object';

-- Conferência: deve mostrar 0
select count(*) as avisos_com_cpf from public.kiwify_eventos where payload -> 'Customer' ? 'CPF' or payload -> 'Customer' ? 'mobile';
