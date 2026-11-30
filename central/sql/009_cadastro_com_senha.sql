-- CENTRAL DA LARA · 009 (aplicado em 30/11/2026): cadastro com senha
alter table perfis add column if not exists email text;
create unique index if not exists perfis_email_idx on perfis (lower(email));
-- o e-mail do perfil é sempre o da conta confirmada (ninguém grava o e-mail de outra pessoa)
create or replace function privado.perfil_email_real() returns trigger
language plpgsql security definer set search_path = public, auth as $$
begin
  select lower(u.email) into new.email from auth.users u where u.id = new.user_id;
  return new;
end $$;
revoke all on function privado.perfil_email_real() from public, anon, authenticated;
drop trigger if exists perfil_email_real on perfis;
create trigger perfil_email_real before insert or update on perfis for each row execute function privado.perfil_email_real();
-- admin_alunas: inclui quem criou conta (tem_conta, conta_criada_em) — ver definição completa aplicada no banco
