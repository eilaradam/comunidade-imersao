-- ══════════════════════════════════════════════════════════════
-- CENTRAL DA LARA · 011: Prompts de verdade + "ponte" da aula grátis pro módulo pago
-- Só ACRESCENTA (tabelas e coluna novas). Não apaga nem altera nada que existe.
-- Mesmo padrão das aulas: vitrine (título) pra todo mundo logado,
-- texto do prompt só pra quem tem o módulo (ou prompt grátis).
-- ══════════════════════════════════════════════════════════════

-- 1) Vitrine dos prompts: título, descrição, categoria e de qual módulo é
create table if not exists prompts (
  id         uuid primary key default gen_random_uuid(),
  titulo     text not null,
  descricao  text,
  categoria  text not null default 'outro',  -- portfolio | edicao | roteiro | direct | prospeccao | conteudo | manager | outro
  produto_id text references produtos(id) on delete set null, -- vazio = grátis pra qualquer conta
  ferramenta text default 'Claude',
  ordem      int  not null default 0,
  publicado  boolean not null default true,
  criado_em  timestamptz not null default now()
);

-- 2) O texto do prompt fica SEPARADO (igual vídeo da aula)
create table if not exists prompts_texto (
  prompt_id uuid primary key references prompts(id) on delete cascade,
  texto     text not null
);

alter table prompts       enable row level security;
alter table prompts_texto enable row level security;
revoke all on prompts, prompts_texto from anon;
revoke truncate, trigger, references on prompts, prompts_texto from authenticated;

drop policy if exists prompts_vitrine on prompts;
create policy prompts_vitrine on prompts for select to authenticated using (publicado or privado.eh_admin());
drop policy if exists prompts_admin on prompts;
create policy prompts_admin on prompts for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());

drop policy if exists prompts_texto_ler on prompts_texto;
create policy prompts_texto_ler on prompts_texto for select to authenticated using (
  exists (select 1 from prompts p where p.id = prompts_texto.prompt_id
          and p.publicado and (p.produto_id is null or privado.tem_acesso(p.produto_id)))
  or privado.eh_admin()
);
drop policy if exists prompts_texto_admin on prompts_texto;
create policy prompts_texto_admin on prompts_texto for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());

create index if not exists prompts_produto_idx on prompts (produto_id);

-- 3) Ponte: no fim da aula grátis aparece o card do módulo pago relacionado
alter table aulas add column if not exists leva_para text references produtos(id) on delete set null;
with g as (select a.id, a.titulo from aulas a join modulos m on m.id = a.modulo_id where m.produto_id = 'gratis')
update aulas set leva_para = case when g.titulo ilike '%manager%' then 'manager' when g.titulo ilike '%edi%' then 'edicao' when g.titulo ilike '%portf%' then 'portfolio' when g.titulo ilike '%direct%' then 'direct' end
  from g where aulas.id = g.id and aulas.leva_para is null;

-- 4) Mesa de apoio pra importar os prompts por CSV (apagada no 012)
create table if not exists prompts_staging (titulo text, descricao text, categoria text, produto_id text, ferramenta text, ordem int, texto text);
alter table prompts_staging enable row level security;
revoke all on prompts_staging from anon;
