-- 023 · Caça-bugs (13/12/2026)
-- Todo erro que aparece na tela de alguém vira uma linha aqui (o mesmo erro só soma "vezes").
-- Erro novo manda push no celular da Lara (app ntfy). O tópico fica em privado.segredos, NUNCA neste arquivo
-- (o repositório é público). Pra gravar o tópico, rode no SQL Editor:
--   insert into privado.segredos (chave, valor) values ('ntfy_topico', '<TOPICO>') on conflict (chave) do update set valor = excluded.valor;

create extension if not exists pg_net with schema extensions;

create table if not exists privado.segredos (chave text primary key, valor text not null);
revoke all on privado.segredos from public, anon, authenticated;

create table if not exists public.erros_site (
  id           bigserial primary key,
  primeira_vez timestamptz not null default now(),
  ultima_vez   timestamptz not null default now(),
  vezes        int not null default 1,
  user_id      uuid,
  email        text,
  rota         text check (length(rota) <= 200),
  mensagem     text not null check (length(mensagem) between 1 and 500),
  detalhe      text check (length(detalhe) <= 2000),
  navegador    text check (length(navegador) <= 200),
  versao       text check (length(versao) <= 20),
  resolvido    boolean not null default false
);
create index if not exists erros_site_busca on public.erros_site (mensagem, rota) where not resolvido;
alter table public.erros_site enable row level security;
revoke all on public.erros_site from anon, authenticated;
grant insert (rota, mensagem, detalhe, navegador, versao) on public.erros_site to anon, authenticated;
grant usage on sequence public.erros_site_id_seq to anon, authenticated;
grant select, delete on public.erros_site to authenticated;
grant update (resolvido) on public.erros_site to authenticated;
drop policy if exists es_registrar on public.erros_site;
create policy es_registrar on public.erros_site for insert to anon, authenticated with check (true);
drop policy if exists es_admin_ler on public.erros_site;
create policy es_admin_ler on public.erros_site for select to authenticated using (privado.eh_admin());
drop policy if exists es_admin_mudar on public.erros_site;
create policy es_admin_mudar on public.erros_site for update to authenticated using (privado.eh_admin()) with check (privado.eh_admin());
drop policy if exists es_admin_apagar on public.erros_site;
create policy es_admin_apagar on public.erros_site for delete to authenticated using (privado.eh_admin());

-- Junta repetidos, limita enxurrada (100 erros novos por hora) e avisa no celular.
create or replace function privado.erro_chegou() returns trigger
language plpgsql security definer set search_path = public, privado, extensions as $$
declare igual bigint; total int; topico text; msg text;
begin
  new.user_id := auth.uid();
  new.email := auth.jwt() ->> 'email';
  new.primeira_vez := now(); new.ultima_vez := now(); new.vezes := 1; new.resolvido := false;

  select id into igual from erros_site
   where not resolvido and mensagem = new.mensagem and coalesce(rota, '') = coalesce(new.rota, '')
     and ultima_vez > now() - interval '1 day'
   order by id desc limit 1;
  if igual is not null then
    update erros_site set vezes = vezes + 1, ultima_vez = now() where id = igual returning vezes into total;
    if total = 10 then msg := '🔁 Repetiu 10 vezes: ' || left(new.mensagem, 180); else return null; end if;
  else
    select count(*) into total from erros_site where primeira_vez > now() - interval '1 hour';
    if total >= 100 then return null; end if;
    msg := left(new.mensagem, 200) || ' · ' || coalesce(new.rota, '#/') || coalesce(' · ' || new.email, '');
  end if;

  select valor into topico from privado.segredos where chave = 'ntfy_topico';
  if topico is not null then
    perform net.http_post(
      url := 'https://ntfy.sh/',
      body := jsonb_build_object('topic', topico, 'title', '🐞 Central: erro na tela', 'message', msg,
                                 'tags', jsonb_build_array('bug'), 'click', 'https://eilaradam.github.io/central-alunas/#/admin'),
      headers := '{"Content-Type": "application/json"}'::jsonb);
  end if;
  if igual is not null then return null; end if;
  return new;
end $$;
revoke all on function privado.erro_chegou() from public, anon, authenticated;
drop trigger if exists erro_chegou on public.erros_site;
create trigger erro_chegou before insert on public.erros_site for each row execute function privado.erro_chegou();
