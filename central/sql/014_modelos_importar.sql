-- CENTRAL DA LARA · 014: 44 modelos da Imersão + 6 páginas de venda da Black (CSV central/gerar/modelos_import.csv)
-- Tira os 4 prompts de modelo avulsos do 012 (ordem 0, 1, 2 e 36): agora eles estão na galeria, com capa.
begin;
do $$ begin if (select count(*) from prompts_staging) <> 50 then raise exception 'A mesa de apoio não tem 50 linhas'; end if;
  if exists (select 1 from prompts where categoria = 'modelos') then raise exception 'Os modelos já foram importados.'; end if; end $$;
with ins as (
  insert into prompts (titulo, descricao, categoria, produto_id, ferramenta, ordem, capa_url, demo_url, grupo)
  select titulo, nullif(descricao,''), categoria, nullif(produto_id,''), nullif(ferramenta,''), ordem, capa_url, demo_url, grupo from prompts_staging order by ordem
  returning id, ordem)
insert into prompts_texto (prompt_id, texto) select ins.id, s.texto from ins join prompts_staging s using (ordem);
delete from prompts where categoria <> 'modelos' and ordem in (0, 1, 2, 36) and (titulo like 'Portfólio completo: modelo%' or titulo like 'Página de venda da Black%');
drop table prompts_staging;
commit;
select categoria, count(*) from prompts group by 1 order by 2 desc;
