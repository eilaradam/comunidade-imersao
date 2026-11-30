-- CENTRAL DA LARA · 007 (aplicado em 30/11/2026): links de compra da Kiwify, preços reais e preço de aluna
alter table produtos add column if not exists checkout_aluna_url text, add column if not exists preco_aluna numeric(10,2);
update produtos set preco = 297, checkout_url = 'https://pay.kiwify.com.br/gdtKnAb', checkout_aluna_url = 'https://pay.kiwify.com.br/qTSJgrc', preco_aluna = 207.90, kiwify_product_ids = array['dd271500-e526-11f1-a800-a91db7ea54e7'] where id = 'edicao';
update produtos set preco = 197, checkout_url = 'https://pay.kiwify.com.br/n1DTEIm', kiwify_product_ids = array['9e1cf930-acd0-11f1-82bd-cd87b9168f1c','a0ab36f0-7100-11f1-9a93-71bffd32f693'] where id = 'portfolio';
update produtos set preco = 197, checkout_url = 'https://pay.kiwify.com.br/P4X2IfL', kiwify_product_ids = array['f1e73bb0-8161-11f1-84b6-8516696221fd'] where id = 'direct';
update produtos set preco = 697, checkout_url = 'https://pay.kiwify.com.br/R3rF6Ov', kiwify_product_ids = array['8365fb60-2afc-11f1-a30f-bdd5fe1f42ef'] where id = 'manager';
update produtos set status = 'em-breve' where id in ('admin','fechamentos');
