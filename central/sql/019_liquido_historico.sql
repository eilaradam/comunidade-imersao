-- CENTRAL DA LARA · 019: líquido e taxas do histórico (CSV central/gerar/liquido_import.csv, só id + valores)
begin;
update vendas v set liquido = s.liquido, taxas = s.taxas from liquido_staging s where v.plataforma = 'kiwify' and v.venda_id = s.venda_id and s.liquido is not null;
drop table liquido_staging;
commit;
select count(*) filter (where liquido is not null) as com_liquido, count(*) filter (where pago and plataforma = 'kiwify') as pagas_kiwify from vendas;
