-- 026 · Fecha 2 brechas do relatório de segurança (15/12/2026)
-- Rodar uma vez no SQL Editor do projeto ybclqkhosmywpgsazovl. Pode rodar de novo sem estragar nada.
--
-- 1) Caça-bugs: só quem está logada grava erro, cada pessoa tem limite por hora,
--    e o aviso no celular é um texto fixo (nunca o texto que a pessoa escreveu).
-- 2) PDFs das aulas: passam a usar privado.tem_acesso, que também confere o aparelho
--    (a mesma trava de 3 aparelhos das aulas).

-- ── 1) Caça-bugs ───────────────────────────────────────────────────
-- Visitante sem login não grava mais nada.
revoke insert on public.erros_site from anon;
revoke usage on sequence public.erros_site_id_seq from anon;
grant insert (rota, mensagem, detalhe, navegador, versao) on public.erros_site to authenticated;
grant usage on sequence public.erros_site_id_seq to authenticated;

drop policy if exists es_registrar on public.erros_site;
create policy es_registrar on public.erros_site for insert to authenticated
  with check (auth.uid() is not null);

create index if not exists erros_site_por_pessoa on public.erros_site (user_id, primeira_vez);

-- Junta repetidos, limita por pessoa (10 erros novos por hora) e no total (100 por hora),
-- e avisa no celular com um resumo FIXO. O texto do erro só aparece no Admin → 🐞 Erros.
create or replace function privado.erro_chegou() returns trigger
language plpgsql security definer set search_path = public, privado, extensions as $$
declare igual bigint; total int; da_pessoa int; topico text; msg text;
begin
  if auth.uid() is null then return null; end if;   -- sem login: ignora em silêncio
  new.user_id := auth.uid();
  new.email := auth.jwt() ->> 'email';
  new.primeira_vez := now(); new.ultima_vez := now(); new.vezes := 1; new.resolvido := false;

  select id into igual from erros_site
   where not resolvido and mensagem = new.mensagem and coalesce(rota, '') = coalesce(new.rota, '')
     and ultima_vez > now() - interval '1 day'
   order by id desc limit 1;
  if igual is not null then
    update erros_site set vezes = vezes + 1, ultima_vez = now() where id = igual returning vezes into total;
    if total = 10 then msg := 'Um erro da Central se repetiu 10 vezes. Abra o Admin, aba Erros.'; else return null; end if;
  else
    select count(*) into da_pessoa from erros_site
     where user_id = auth.uid() and primeira_vez > now() - interval '1 hour';
    if da_pessoa >= 10 then return null; end if;
    select count(*) into total from erros_site where primeira_vez > now() - interval '1 hour';
    if total >= 100 then return null; end if;
    msg := 'Erro novo na tela de uma aluna. Abra o Admin, aba Erros.';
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

-- ── 2) PDFs das aulas: mesma trava de aparelho das aulas ────────────
drop policy if exists materiais_ler on storage.objects;
create policy materiais_ler on storage.objects for select to authenticated
  using (bucket_id = 'materiais' and privado.tem_acesso(split_part(name, '/', 1)));

-- ── Conferência: todas as colunas devem dar true ───────────────────
select
  not has_any_column_privilege('anon', 'public.erros_site', 'insert')                      as anon_nao_grava_erro,
  has_column_privilege('authenticated', 'public.erros_site', 'mensagem', 'insert')         as logada_grava_erro,
  (select with_check like '%auth.uid() IS NOT NULL%' and roles = array['authenticated']::name[]
     from pg_policies where schemaname = 'public' and tablename = 'erros_site' and policyname = 'es_registrar') as regra_so_logada,
  (select prosrc not like '%left(new.mensagem%' and prosrc like '%da_pessoa >= 10%'
     from pg_proc where oid = 'privado.erro_chegou()'::regprocedure)                      as aviso_fixo_e_limite_por_pessoa,
  (select qual like '%tem_acesso%' and qual not like '%pode_baixar%'
     from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'materiais_ler') as pdf_confere_aparelho;
