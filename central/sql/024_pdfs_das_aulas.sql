-- 1) cofre fechado pros PDFs das aulas (só PDF, até 50 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materiais', 'materiais', false, 52428800, array['application/pdf'])
on conflict (id) do nothing;

-- quem pode baixar: admin ou quem tem o curso (a pasta do arquivo é o id do curso)
create or replace function privado.pode_baixar(p_produto text) returns boolean
language sql stable security definer set search_path = public, privado as $$
  select privado.eh_admin() or exists (
    select 1 from acessos
    where lower(email) = lower(auth.jwt() ->> 'email') and produto_id = p_produto and ativo);
$$;
revoke all on function privado.pode_baixar(text) from public, anon;
grant execute on function privado.pode_baixar(text) to authenticated;

drop policy if exists materiais_ler on storage.objects;
create policy materiais_ler on storage.objects for select to authenticated
  using (bucket_id = 'materiais' and privado.pode_baixar(split_part(name, '/', 1)));
drop policy if exists materiais_admin_sobe on storage.objects;
create policy materiais_admin_sobe on storage.objects for insert to authenticated
  with check (bucket_id = 'materiais' and privado.eh_admin());
drop policy if exists materiais_admin_troca on storage.objects;
create policy materiais_admin_troca on storage.objects for update to authenticated
  using (bucket_id = 'materiais' and privado.eh_admin());
drop policy if exists materiais_admin_apaga on storage.objects;
create policy materiais_admin_apaga on storage.objects for delete to authenticated
  using (bucket_id = 'materiais' and privado.eh_admin());

-- 2) liga cada PDF na aula certa
update aulas_conteudo c
set materiais = c.materiais || jsonb_build_array(jsonb_build_object('nome', x.nome, 'arquivo', x.arquivo))
from (values
  ('edicao', 'como instalar e usar as skills do curso computador e celular', 'Guia do kit (PDF)', 'edicao/guia-do-kit.pdf'),
  ('edicao', 'os formatos que vendem', 'Ficha de ângulos (PDF)', 'edicao/ficha-de-angulos.pdf'),
  ('edicao', 'formatos da gringa e jeitos de vender ugc', 'Resumo dos formatos (PDF)', 'edicao/resumo-dos-formatos.pdf'),
  ('edicao', 'gravar rapido caneta fone luz e b roll', 'Luz de três pontos (PDF)', 'edicao/luz-de-tres-pontos.pdf'),
  ('edicao', 'entregar o roteiro como profissional', 'Prompt de aprovação pelo site (PDF)', 'edicao/prompt-aprovacao-pelo-site.pdf'),
  ('edicao', 'do celular ao primeiro pedido', 'Entrega e limpeza de disco (PDF)', 'edicao/entrega-e-limpeza-de-disco.pdf'),
  ('edicao', 'acabamento avancado animacoes desfoque e versoes', 'Produto aparecendo na mão (PDF)', 'edicao/produto-aparecendo-na-mao.pdf'),
  ('edicao', 'editar pelo celular controle remoto e nuvem', 'Prompts pra editar pelo celular (PDF)', 'edicao/prompts-editar-pelo-celular.pdf'),
  ('edicao', 'o claude le a marca', 'Prompts do módulo 5 (PDF)', 'edicao/prompts-modulo-05.pdf'),
  ('edicao', 'desmontar uma referencia', 'Prompts do módulo 5 (PDF)', 'edicao/prompts-modulo-05.pdf'),
  ('manager', 'os elementos essenciais do briefing', 'Formulário de briefing (PDF)', 'manager/formulario-briefing.pdf')
) as x(produto, titulo, nome, arquivo), aulas a join modulos mo on mo.id = a.modulo_id
where c.aula_id = a.id and mo.produto_id = x.produto
  and btrim(regexp_replace(translate(lower(a.titulo),'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc'),'[^a-z0-9]+',' ','g')) = x.titulo
  and not c.materiais @> jsonb_build_array(jsonb_build_object('arquivo', x.arquivo));

select count(*) as aulas_com_pdf from aulas_conteudo where materiais::text like '%"arquivo"%';
