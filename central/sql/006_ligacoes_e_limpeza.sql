-- CENTRAL DA LARA · 006 (aplicado em 30/11/2026)
-- Liga o produto real "Turma 05 | Edição com Claude" ao módulo de Edição e reprocessa a venda que chegou antes.
update produtos set nomes_externos = array_append(nomes_externos, 'Turma 05 | Edição com Claude')
 where id = 'edicao' and not ('Turma 05 | Edição com Claude' = any(nomes_externos));
insert into acessos (email, produto_id, origem, ativo)
select distinct lower(email), 'edicao', 'kiwify', true from kiwify_eventos
 where produto_nome = 'Turma 05 | Edição com Claude' and evento in ('order_approved','paid') and email is not null
on conflict (email, produto_id) do update set ativo = true;
-- Limpeza de dados fictícios dos testes da Kiwify
delete from vendas  where email = 'johndoe@example.com';
delete from pessoas where email = 'johndoe@example.com';
