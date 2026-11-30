-- CENTRAL DA LARA · 012: passa os 52 prompts da mesa de apoio pras tabelas de verdade e apaga a mesa
-- (o CSV prompts_import.csv sai de ~/plataforma-alunas/central/gerar; os prompts vêm das pastas da Lara)
begin;
do $$ begin if exists (select 1 from prompts) then raise exception 'Já tem prompts cadastrados: não rode de novo (duplicaria).'; end if; end $$;
with ins as (
  insert into prompts (titulo, descricao, categoria, produto_id, ferramenta, ordem)
  select titulo, nullif(descricao,''), categoria, nullif(produto_id,''), nullif(ferramenta,''), ordem from prompts_staging order by ordem
  returning id, ordem)
insert into prompts_texto (prompt_id, texto) select ins.id, s.texto from ins join prompts_staging s using (ordem);
drop table prompts_staging;
commit;
select count(*) as prompts, count(*) filter (where produto_id is null) as gratis from prompts;
