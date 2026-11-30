-- CENTRAL DA LARA · 004: cadastro de alunas + histórico de vendas (Kiwify e Hotmart) + visões do admin
begin;

-- Quem é quem (nome e @), visível só pro admin
create table if not exists pessoas (
  email     text primary key,
  nome      text,
  instagram text,
  origem    text,
  criado_em timestamptz not null default now()
);
alter table pessoas enable row level security;
drop policy if exists pessoas_admin on pessoas;
create policy pessoas_admin on pessoas for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());

-- Todas as vendas (as antigas dos CSVs + as novas que chegam pelo webhook)
create table if not exists vendas (
  plataforma   text not null,                 -- 'kiwify' | 'hotmart'
  venda_id     text not null,
  data         timestamptz,
  email        text,
  produto_nome text,
  produto_id   text references produtos(id),  -- módulo da Central (quando dá pra ligar)
  status       text,                          -- como veio da plataforma
  pago         boolean not null default false,
  valor        numeric(12,2),
  primary key (plataforma, venda_id)
);
create index if not exists vendas_email_idx on vendas (lower(email));
alter table vendas enable row level security;
drop policy if exists vendas_admin on vendas;
create policy vendas_admin on vendas for select to authenticated using (privado.eh_admin());

revoke all on pessoas, vendas from anon;
revoke truncate, trigger, references on pessoas, vendas from authenticated;
revoke insert, update, delete on vendas from authenticated;

-- Visão das alunas: quantos e quais módulos, quanto já investiu
drop view if exists admin_alunas;
create view admin_alunas with (security_invoker = true) as
with ac as (
  select lower(a.email) as email,
         count(*) filter (where a.ativo) as produtos_ativos,
         string_agg(p.nome, ', ' order by p.ordem) filter (where a.ativo) as produtos,
         min(a.criado_em) as liberada_em
  from acessos a join produtos p on p.id = a.produto_id
  group by 1
), vd as (
  select lower(email) as email, sum(valor) filter (where pago) as investido,
         count(*) filter (where pago) as compras, min(data) filter (where pago) as primeira_compra, max(data) filter (where pago) as ultima_compra
  from vendas group by 1
)
select coalesce(ac.email, vd.email) as email, pe.nome, pe.instagram,
       coalesce(ac.produtos_ativos, 0) as produtos_ativos, ac.produtos,
       coalesce(vd.compras, 0) as compras, coalesce(vd.investido, 0) as investido,
       vd.primeira_compra, vd.ultima_compra
from ac full join vd on vd.email = ac.email
left join pessoas pe on lower(pe.email) = coalesce(ac.email, vd.email);

drop view if exists admin_vendas;
create view admin_vendas with (security_invoker = true) as
select v.*, pe.nome from vendas v left join pessoas pe on lower(pe.email) = lower(v.email);

revoke all on admin_alunas, admin_vendas from anon;
grant select on admin_alunas, admin_vendas to authenticated;
commit;
