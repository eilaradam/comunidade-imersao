-- ══════════════════════════════════════════════════════════════
-- CENTRAL DA LARA · fase 1 (base)
-- Banco novo, do zero. Rodar uma vez no SQL Editor do projeto novo.
-- Tudo é "create ... if not exists": rodar de novo não apaga nada.
-- ══════════════════════════════════════════════════════════════

-- ── Quem administra (Lara e Isa)
create table if not exists central_admins (
  email text primary key,
  criado_em timestamptz not null default now()
);

-- ── Catálogo: produtos (módulos vendidos), módulos e aulas
create table if not exists produtos (
  id                 text primary key,            -- ex.: 'edicao', 'portfolio'
  nome               text not null,
  selo               text,
  descricao          text,
  professora         text,
  preco              numeric(10,2),
  status             text not null default 'disponivel' check (status in ('disponivel','em-breve','oculto')),
  kiwify_product_ids text[] not null default '{}', -- um produto pode ter vários IDs na Kiwify (turmas antigas)
  checkout_url       text,
  capa_url           text,
  banner_url         text,
  ordem              int not null default 0,
  criado_em          timestamptz not null default now()
);

create table if not exists modulos (
  id         uuid primary key default gen_random_uuid(),
  produto_id text not null references produtos(id) on delete cascade,
  titulo     text not null,
  foto_url   text,
  ordem      int not null default 0
);

-- Dados "de vitrine" da aula: todo mundo logado vê (é o que aparece bloqueado em P&B).
create table if not exists aulas (
  id          uuid primary key default gen_random_uuid(),
  modulo_id   uuid not null references modulos(id) on delete cascade,
  titulo      text not null,
  duracao_seg int,
  gratis      boolean not null default false,
  ordem       int not null default 0,
  publicada   boolean not null default true
);

-- O vídeo e os materiais ficam SEPARADOS: só quem tem acesso consegue ler.
create table if not exists aulas_conteudo (
  aula_id        uuid primary key references aulas(id) on delete cascade,
  panda_video_id text,           -- aulas pagas
  youtube_id     text,           -- aulas gratuitas
  materiais      jsonb not null default '[]',
  prompt         text
);

-- ── Acessos (quem liberou o quê). Chave = e-mail, porque a compra chega da Kiwify pelo e-mail.
create table if not exists acessos (
  email      text not null,
  produto_id text not null references produtos(id) on delete cascade,
  origem     text not null default 'kiwify' check (origem in ('kiwify','manual','legado','anual')),
  ativo      boolean not null default true,
  criado_em  timestamptz not null default now(),
  primary key (email, produto_id)
);
create index if not exists acessos_email_idx on acessos (lower(email));

-- Tudo que a Kiwify manda fica guardado (pra conferir depois)
create table if not exists kiwify_eventos (
  id          bigserial primary key,
  evento      text,
  email       text,
  produto_kiw text,
  payload     jsonb not null,
  recebido_em timestamptz not null default now()
);

-- ── Aluna: perfil, progresso, anotações e favoritas
create table if not exists perfis (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  nome      text,
  arroba    text,
  foto_url  text,
  origem    text,                 -- 'reels:GANCHO', 'presente:isa.ugc', 'kiwify'...
  criado_em timestamptz not null default now()
);

create table if not exists progresso (
  user_id      uuid not null references auth.users(id) on delete cascade,
  aula_id      uuid not null references aulas(id) on delete cascade,
  concluida    boolean not null default false,
  posicao_seg  int not null default 0,
  nota         smallint check (nota between 1 and 5),
  atualizado   timestamptz not null default now(),
  primary key (user_id, aula_id)
);

create table if not exists anotacoes (
  user_id   uuid not null references auth.users(id) on delete cascade,
  aula_id   uuid not null references aulas(id) on delete cascade,
  texto     text not null default '',
  atualizado timestamptz not null default now(),
  primary key (user_id, aula_id)
);

create table if not exists favoritos (
  user_id uuid not null references auth.users(id) on delete cascade,
  aula_id uuid not null references aulas(id) on delete cascade,
  primary key (user_id, aula_id)
);

-- ── Funções de apoio
create or replace function eh_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from central_admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

create or replace function tem_acesso(p_produto text) returns boolean
language sql stable security definer set search_path = public as $$
  select eh_admin() or exists (
    select 1 from acessos
    where lower(email) = lower(auth.jwt() ->> 'email') and produto_id = p_produto and ativo
  );
$$;

-- ── Segurança (RLS): ninguém lê o que não deve
alter table central_admins enable row level security;
alter table produtos       enable row level security;
alter table modulos        enable row level security;
alter table aulas          enable row level security;
alter table aulas_conteudo enable row level security;
alter table acessos        enable row level security;
alter table kiwify_eventos enable row level security;
alter table perfis         enable row level security;
alter table progresso      enable row level security;
alter table anotacoes      enable row level security;
alter table favoritos      enable row level security;

-- vitrine: qualquer pessoa logada vê produtos, módulos e títulos das aulas
drop policy if exists vitrine_produtos on produtos;
create policy vitrine_produtos on produtos for select to authenticated using (status <> 'oculto' or eh_admin());
drop policy if exists vitrine_modulos on modulos;
create policy vitrine_modulos on modulos for select to authenticated using (true);
drop policy if exists vitrine_aulas on aulas;
create policy vitrine_aulas on aulas for select to authenticated using (publicada or eh_admin());

-- conteúdo: só aula grátis ou quem tem acesso ao produto
drop policy if exists conteudo_ler on aulas_conteudo;
create policy conteudo_ler on aulas_conteudo for select to authenticated using (
  exists (select 1 from aulas a join modulos m on m.id = a.modulo_id
          where a.id = aulas_conteudo.aula_id and (a.gratis or tem_acesso(m.produto_id)))
);

-- acessos: cada uma vê os seus; admin vê e mexe em todos
drop policy if exists acessos_ler on acessos;
create policy acessos_ler on acessos for select to authenticated using (lower(email) = lower(auth.jwt() ->> 'email') or eh_admin());
drop policy if exists acessos_admin on acessos;
create policy acessos_admin on acessos for all to authenticated using (eh_admin()) with check (eh_admin());

-- catálogo: só admin escreve
drop policy if exists admin_produtos on produtos;
create policy admin_produtos on produtos for all to authenticated using (eh_admin()) with check (eh_admin());
drop policy if exists admin_modulos on modulos;
create policy admin_modulos on modulos for all to authenticated using (eh_admin()) with check (eh_admin());
drop policy if exists admin_aulas on aulas;
create policy admin_aulas on aulas for all to authenticated using (eh_admin()) with check (eh_admin());
drop policy if exists admin_conteudo on aulas_conteudo;
create policy admin_conteudo on aulas_conteudo for all to authenticated using (eh_admin()) with check (eh_admin());
drop policy if exists admin_le_eventos on kiwify_eventos;
create policy admin_le_eventos on kiwify_eventos for select to authenticated using (eh_admin());
drop policy if exists admin_le_admins on central_admins;
create policy admin_le_admins on central_admins for select to authenticated using (eh_admin());

-- dados da própria aluna
drop policy if exists perfil_proprio on perfis;
create policy perfil_proprio on perfis for all to authenticated using (user_id = auth.uid() or eh_admin()) with check (user_id = auth.uid());
drop policy if exists progresso_proprio on progresso;
create policy progresso_proprio on progresso for all to authenticated using (user_id = auth.uid() or eh_admin()) with check (user_id = auth.uid());
drop policy if exists anotacoes_proprias on anotacoes;
create policy anotacoes_proprias on anotacoes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists favoritos_proprios on favoritos;
create policy favoritos_proprios on favoritos for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ── Admins iniciais (a Isa entra quando informar o e-mail dela)
-- Troque pelo e-mail de admin na hora de rodar (o repositório é público: não deixar e-mail real aqui).
insert into central_admins (email) values ('SEU-EMAIL-AQUI') on conflict do nothing;
