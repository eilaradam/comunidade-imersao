-- CENTRAL DA LARA · 002: reforço de segurança + visões do admin (aplicado em 30/11/2026)

-- colunas extras do registro da Kiwify
alter table kiwify_eventos
  add column if not exists resultado text,
  add column if not exists produto_nome text,
  add column if not exists nome text;

-- 1) visitante anônimo não encosta em nada
revoke all on all tables    in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke all on all functions in schema public from anon, public;
alter default privileges in schema public revoke all on tables    from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke all on functions from anon, public;

-- 2) aluna logada: só o mínimo (RLS continua valendo por cima)
revoke truncate, trigger, references on all tables in schema public from authenticated;
revoke insert, update, delete on central_admins, kiwify_eventos from authenticated;

-- 3) visões do admin (security_invoker: obedecem ao RLS; só admin vê linhas)
create or replace view admin_alunas with (security_invoker = true) as
select lower(a.email) as email, max(e.nome) as nome,
       count(*) filter (where a.ativo) as produtos_ativos,
       string_agg(p.nome, ', ' order by p.ordem) filter (where a.ativo) as produtos,
       min(a.criado_em) as primeira_compra, max(a.criado_em) as ultima_compra
from acessos a
join produtos p on p.id = a.produto_id
left join (select lower(email) as email, max(nome) as nome from kiwify_eventos where email is not null group by 1) e on e.email = lower(a.email)
group by 1;

create or replace view admin_vendas with (security_invoker = true) as
select id, recebido_em, evento, email, nome, produto_nome, produto_kiw,
       payload->>'order_id' as pedido,
       nullif(payload->'Commissions'->>'charge_amount','')::numeric / 100 as valor_cobrado,
       resultado
from kiwify_eventos where evento <> 'recusado';

revoke all on admin_alunas, admin_vendas from anon;
grant select on admin_alunas, admin_vendas to authenticated;

-- 4) funções de checagem fora do schema exposto na API
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;
alter function public.eh_admin() set schema privado;
alter function public.tem_acesso(text) set schema privado;
alter function privado.eh_admin() set search_path = public, privado;
alter function privado.tem_acesso(text) set search_path = public, privado;
revoke all on function privado.eh_admin(), privado.tem_acesso(text) from public, anon;
grant execute on function privado.eh_admin(), privado.tem_acesso(text) to authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
