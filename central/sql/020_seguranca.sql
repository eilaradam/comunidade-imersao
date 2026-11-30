-- CENTRAL DA LARA · 020: travas da revisão de segurança (só endurece; não apaga dado de aluna)
-- 1) Link de 30% OFF só pra quem já é aluna; link da agenda só pra quem comprou aquele produto
create table if not exists produtos_aluna  (produto_id text primary key references produtos(id) on delete cascade, checkout_aluna_url text);
create table if not exists produtos_agenda (produto_id text primary key references produtos(id) on delete cascade, agenda_url text);
alter table produtos_aluna enable row level security;
alter table produtos_agenda enable row level security;
revoke all on produtos_aluna, produtos_agenda from anon;
drop policy if exists pa_ler on produtos_aluna;
create policy pa_ler on produtos_aluna for select to authenticated using (privado.eh_aluna());
drop policy if exists pa_admin on produtos_aluna;
create policy pa_admin on produtos_aluna for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());
drop policy if exists pg_ler on produtos_agenda;
create policy pg_ler on produtos_agenda for select to authenticated using (privado.tem_acesso(produto_id));
drop policy if exists pg_admin on produtos_agenda;
create policy pg_admin on produtos_agenda for all to authenticated using (privado.eh_admin()) with check (privado.eh_admin());
insert into produtos_aluna (produto_id, checkout_aluna_url) select id, checkout_aluna_url from produtos where checkout_aluna_url is not null on conflict (produto_id) do update set checkout_aluna_url = excluded.checkout_aluna_url;
insert into produtos_agenda (produto_id, agenda_url) select id, agenda_url from produtos where agenda_url is not null on conflict (produto_id) do update set agenda_url = excluded.agenda_url;
update produtos set checkout_aluna_url = null where checkout_aluna_url is not null;
update produtos set agenda_url = null where agenda_url is not null;

-- 2) Limites de tamanho (ninguém enche o banco com textos gigantes). NOT VALID = não mexe no que já existe.
alter table anotacoes drop constraint if exists anotacoes_tam;
alter table anotacoes add constraint anotacoes_tam check (length(texto) <= 20000) not valid;
alter table perfis drop constraint if exists perfis_tam;
alter table perfis add constraint perfis_tam check (length(coalesce(nome, '')) <= 120 and length(coalesce(arroba, '')) <= 60) not valid;
alter table interesses drop constraint if exists interesses_tam;
alter table interesses add constraint interesses_tam check (length(email) <= 254) not valid;

-- 3) Funções novas nascem sem permissão pra ninguém (cada uma recebe o grant de propósito)
alter default privileges in schema public revoke execute on functions from authenticated;
alter default privileges in schema privado revoke execute on functions from public, anon;

-- 4) Registro de tentativas recusadas antigas (o webhook novo não grava mais isso)
delete from kiwify_eventos where evento in ('recusado', 'hotmart:recusado');

select 'ok' as pronto, (select count(*) from produtos_aluna) as links_aluna;
