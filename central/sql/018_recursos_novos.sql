-- ══════════════════════════════════════════════════════════════
-- CENTRAL DA LARA · 018: recursos novos (só ACRESCENTA)
-- configuração · valor líquido · avisos (sininho) · lives · certificados · comunidade · depoimentos · Leva Junto
-- ══════════════════════════════════════════════════════════════

-- ── 0) Funções de apoio (fora do schema exposto)
create or replace function privado.eh_aluna() returns boolean
language sql stable security definer set search_path = public, privado as $$
  select privado.eh_admin() or exists (select 1 from acessos where lower(email) = lower(auth.jwt() ->> 'email') and ativo and produto_id <> 'gratis');
$$;
-- concluiu = marcou como concluídas todas as aulas publicadas do produto
create or replace function privado.concluiu(p_produto text) returns boolean
language sql stable security definer set search_path = public, privado as $$
  select exists (select 1 from aulas a join modulos m on m.id = a.modulo_id where m.produto_id = p_produto and a.publicada)
     and not exists (select 1 from aulas a join modulos m on m.id = a.modulo_id
                     where m.produto_id = p_produto and a.publicada
                       and not exists (select 1 from progresso pr where pr.aula_id = a.id and pr.user_id = auth.uid() and pr.concluida));
$$;
revoke all on function privado.eh_aluna(), privado.concluiu(text) from public, anon;
grant execute on function privado.eh_aluna(), privado.concluiu(text) to authenticated;

-- ── 1) Configuração (só admin): boas-vindas ligadas?, alíquota de imposto…
create table if not exists config (chave text primary key, valor jsonb not null, atualizado timestamptz not null default now());
alter table config enable row level security;
revoke all on config from anon;
drop policy if exists config_admin on config;
create policy config_admin on config for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());
insert into config (chave, valor) values
  ('boas_vindas_ativo', 'false'),          -- e-mail automático de boas-vindas: DESLIGADO até o lançamento
  ('imposto_aliquota', '6')                -- % sobre o faturamento (Simples, anexo III começa em 6%). Confirme com a contadora.
on conflict (chave) do nothing;

-- ── 2) Valor líquido e taxa de cada venda
alter table vendas add column if not exists liquido numeric(12,2), add column if not exists taxas numeric(12,2);
-- vendas que chegaram pelo webhook: o líquido vem no próprio aviso da Kiwify
update vendas v set liquido = (e.payload->'Commissions'->>'my_commission')::numeric / 100,
                    taxas   = (e.payload->'Commissions'->>'kiwify_fee')::numeric / 100
  from kiwify_eventos e
 where v.plataforma = 'kiwify' and v.liquido is null and e.payload->'Commissions'->>'my_commission' is not null
   and v.venda_id = coalesce(e.payload->>'order_ref', e.payload->>'order_id');
-- mesa de apoio pro CSV com o líquido do histórico (só id da venda + valores; apagada no 019)
create table if not exists liquido_staging (venda_id text, liquido numeric, taxas numeric);
alter table liquido_staging enable row level security;
revoke all on liquido_staging from anon;

-- ── 3) Avisos (sininho)
create table if not exists avisos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(titulo) between 1 and 120),
  texto text check (length(texto) <= 1000),
  link text check (link is null or link ~ '^(https://|#/)'),
  produto_id text references produtos(id) on delete cascade,   -- vazio = todo mundo
  criado_em timestamptz not null default now()
);
alter table avisos enable row level security;
revoke all on avisos from anon;
drop policy if exists avisos_ler on avisos;
create policy avisos_ler on avisos for select to authenticated using (produto_id is null or privado.tem_acesso(produto_id));
drop policy if exists avisos_admin on avisos;
create policy avisos_admin on avisos for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());

-- ── 4) Agenda de lives (vitrine pra todas; o LINK só pra quem tem o módulo)
create table if not exists lives (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(titulo) between 1 and 140),
  descricao text check (length(descricao) <= 1000),
  quando timestamptz not null,
  produto_id text references produtos(id) on delete cascade,   -- vazio = aberta pra todas as contas
  criado_em timestamptz not null default now()
);
create table if not exists lives_link (live_id uuid primary key references lives(id) on delete cascade, link text not null check (link ~ '^https://'));
alter table lives enable row level security;
alter table lives_link enable row level security;
revoke all on lives, lives_link from anon;
drop policy if exists lives_ler on lives;
create policy lives_ler on lives for select to authenticated using (true);
drop policy if exists lives_admin on lives;
create policy lives_admin on lives for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());
drop policy if exists lives_link_ler on lives_link;
create policy lives_link_ler on lives_link for select to authenticated using (
  exists (select 1 from lives l where l.id = lives_link.live_id and (l.produto_id is null or privado.tem_acesso(l.produto_id))));
drop policy if exists lives_link_admin on lives_link;
create policy lives_link_admin on lives_link for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());

-- ── 5) Certificados (só sai com o curso 100% concluído; código único pra conferir)
create table if not exists certificados (
  codigo text primary key default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  user_id uuid not null default auth.uid(),
  produto_id text not null references produtos(id) on delete cascade,
  nome text not null check (length(nome) between 2 and 120),
  emitido_em timestamptz not null default now(),
  unique (user_id, produto_id)
);
alter table certificados enable row level security;
revoke all on certificados from anon;
revoke update, truncate, trigger, references on certificados from authenticated;
drop policy if exists cert_ler on certificados;
create policy cert_ler on certificados for select to authenticated using (user_id = auth.uid() or privado.eh_admin());
drop policy if exists cert_emitir on certificados;
create policy cert_emitir on certificados for insert to authenticated with check (user_id = auth.uid() and privado.tem_acesso(produto_id) and privado.concluiu(produto_id));
drop policy if exists cert_admin on certificados;
create policy cert_admin on certificados for delete to authenticated using (privado.eh_admin());
-- Conferência pública: quem tem o código vê SÓ nome, curso, data e horas (nada de e-mail)
create or replace function public.verificar_certificado(p_codigo text)
returns table (nome text, curso text, emitido_em timestamptz, horas numeric)
language sql stable security definer set search_path = public as $$
  select c.nome, p.nome, c.emitido_em,
         round(coalesce((select sum(a.duracao_seg) from aulas a join modulos m on m.id = a.modulo_id where m.produto_id = c.produto_id and a.publicada), 0) / 3600.0, 1)
    from certificados c join produtos p on p.id = c.produto_id
   where c.codigo = upper(left(trim(p_codigo), 10)) and length(trim(p_codigo)) = 10;
$$;
revoke all on function public.verificar_certificado(text) from public;
grant execute on function public.verificar_certificado(text) to anon, authenticated;

-- ── 6) Comunidade (canais, posts, respostas, curtidas)
create table if not exists canais (
  id text primary key, nome text not null, descricao text, ordem int not null default 0,
  produto_id text references produtos(id) on delete cascade,  -- canal de um módulo: só quem tem
  so_alunas boolean not null default false,                    -- conta grátis só lê
  so_admin_posta boolean not null default false
);
insert into canais (id, nome, descricao, ordem, produto_id, so_alunas, so_admin_posta) values
  ('avisos',    'avisos',    'Recados da Lara',                          0, null, false, true),
  ('geral',     'geral',     'Apresente-se e converse com a turma',      1, null, false, false),
  ('duvidas',   'dúvidas',   'Travou? Pergunta aqui',                    2, null, false, false),
  ('vitorias',  'vitórias',  'Fechou campanha? Conta pra gente!',        3, null, true,  false),
  ('edicao',    'edição',    'Só pra quem tem Edição de vídeo',          4, 'edicao', false, false),
  ('portfolio', 'portfólio', 'Só pra quem tem Portfólio',                5, 'portfolio', false, false),
  ('direct',    'direct',    'Só pra quem tem Direct no automático',     6, 'direct', false, false),
  ('manager',   'manager',   'Só pra quem tem Manager Club',             7, 'manager', false, false)
on conflict (id) do nothing;

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  canal text not null references canais(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  autor_nome text, autor_arroba text,
  texto text not null check (length(trim(texto)) between 1 and 2000),
  parent_id uuid references posts(id) on delete cascade,
  criado_em timestamptz not null default now()
);
create index if not exists posts_canal_idx on posts (canal, criado_em desc);
create table if not exists curtidas (post_id uuid references posts(id) on delete cascade, user_id uuid not null default auth.uid(), primary key (post_id, user_id));
create table if not exists comunidade_bloqueadas (user_id uuid primary key, motivo text, criado_em timestamptz not null default now());

create or replace function privado.pode_ver_canal(p_canal text) returns boolean
language sql stable security definer set search_path = public, privado as $$
  select exists (select 1 from canais c where c.id = p_canal and (c.produto_id is null or privado.tem_acesso(c.produto_id)));
$$;
create or replace function privado.pode_postar(p_canal text, p_parent uuid) returns boolean
language sql stable security definer set search_path = public, privado as $$
  select privado.pode_ver_canal(p_canal)
     and not exists (select 1 from comunidade_bloqueadas b where b.user_id = auth.uid())
     and exists (select 1 from canais c where c.id = p_canal
                  and (not c.so_admin_posta or privado.eh_admin() or p_parent is not null)
                  and (not c.so_alunas or privado.eh_aluna()));
$$;
revoke all on function privado.pode_ver_canal(text), privado.pode_postar(text, uuid) from public, anon;
grant execute on function privado.pode_ver_canal(text), privado.pode_postar(text, uuid) to authenticated;

-- nome e @ vêm do perfil (ninguém escreve o nome de outra pessoa) + trava anti-spam
create or replace function privado.post_antes() returns trigger
language plpgsql security definer set search_path = public, privado as $$
begin
  new.user_id := auth.uid();
  new.criado_em := now();
  select coalesce(nullif(trim(p.nome), ''), split_part(auth.jwt() ->> 'email', '@', 1)), nullif(trim(p.arroba), '')
    into new.autor_nome, new.autor_arroba from perfis p where p.user_id = auth.uid();
  if new.autor_nome is null then new.autor_nome := split_part(auth.jwt() ->> 'email', '@', 1); end if;
  if not privado.eh_admin() and (select count(*) from posts where user_id = auth.uid() and criado_em > now() - interval '10 minutes') >= 8 then
    raise exception 'Calma! Muitas mensagens seguidas. Espere alguns minutos.';
  end if;
  return new;
end $$;
revoke all on function privado.post_antes() from public, anon, authenticated;
drop trigger if exists post_antes on posts;
create trigger post_antes before insert on posts for each row execute function privado.post_antes();

alter table canais enable row level security;
alter table posts enable row level security;
alter table curtidas enable row level security;
alter table comunidade_bloqueadas enable row level security;
revoke all on canais, posts, curtidas, comunidade_bloqueadas from anon;
revoke update, truncate, trigger, references on posts, curtidas from authenticated;
drop policy if exists canais_ler on canais;
create policy canais_ler on canais for select to authenticated using (true);
drop policy if exists canais_admin on canais;
create policy canais_admin on canais for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());
drop policy if exists posts_ler on posts;
create policy posts_ler on posts for select to authenticated using (privado.pode_ver_canal(canal));
drop policy if exists posts_criar on posts;
create policy posts_criar on posts for insert to authenticated with check (privado.pode_postar(canal, parent_id));
drop policy if exists posts_apagar on posts;
create policy posts_apagar on posts for delete to authenticated using (user_id = auth.uid() or privado.eh_admin());
drop policy if exists curtidas_ler on curtidas;
create policy curtidas_ler on curtidas for select to authenticated using (exists (select 1 from posts p where p.id = curtidas.post_id and privado.pode_ver_canal(p.canal)));
drop policy if exists curtidas_dar on curtidas;
create policy curtidas_dar on curtidas for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from posts p where p.id = curtidas.post_id and privado.pode_ver_canal(p.canal)));
drop policy if exists curtidas_tirar on curtidas;
create policy curtidas_tirar on curtidas for delete to authenticated using (user_id = auth.uid());
drop policy if exists bloqueadas_admin on comunidade_bloqueadas;
create policy bloqueadas_admin on comunidade_bloqueadas for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());

-- ── 7) Depoimentos (na janela de Desbloquear) e link de afiliada (Leva Junto)
alter table produtos add column if not exists depoimentos jsonb not null default '[]', add column if not exists afiliacao_url text;

select 'ok' as pronto;
