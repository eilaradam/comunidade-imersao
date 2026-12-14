-- 022 · Conta grátis não tem limite de aparelhos (só quem tem módulo pago). Aplicado em 13/12/2026.
create or replace function public.registrar_aparelho(p_id text, p_nome text) returns text
language plpgsql security definer set search_path = public, privado as $$
declare n int; lim int;
begin
  if auth.uid() is null then return 'sem_login'; end if;
  if p_id is null or length(p_id) not between 8 and 64 then return 'invalido'; end if;
  update aparelhos set ultimo_uso = now(), nome = left(p_nome, 120) where user_id = auth.uid() and aparelho_id = p_id;
  if found then return 'ok'; end if;
  delete from aparelhos where user_id = auth.uid() and ultimo_uso < now() - interval '30 days';
  if exists (select 1 from acessos where lower(email) = lower(auth.jwt() ->> 'email') and ativo) and not privado.eh_admin() then
    lim := coalesce((select (valor #>> '{}')::int from config where chave = 'limite_aparelhos'), 3);
    select count(*) into n from aparelhos where user_id = auth.uid();
    if n >= lim then return 'limite'; end if;
  end if;
  insert into aparelhos (user_id, aparelho_id, nome) values (auth.uid(), p_id, left(p_nome, 120));
  return 'ok';
end $$;
revoke all on function public.registrar_aparelho(text, text) from public, anon;
grant execute on function public.registrar_aparelho(text, text) to authenticated;
