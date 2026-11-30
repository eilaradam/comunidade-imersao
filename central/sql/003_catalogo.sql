-- CENTRAL DA LARA · 003: catálogo (gerado de prototipo/js/dados.js)
begin;
do $$ begin if exists (select 1 from modulos) then raise exception 'O catálogo já existe. Não rode de novo: duplicaria aulas.'; end if; end $$;
alter table produtos add column if not exists nomes_externos text[] not null default '{}';
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('edicao','Edição de vídeo com Claude','Turma 05','Do Claude configurado ao vídeo editado: formatos que vendem, roteiro, edição avançada e identidade da marca.','Lara Dam',497,'disponivel','img/5-pb-rindo.webp','img/banner-3.jpg',0,array[]::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('edicao','Configurando seu Claude','img/cara-01.webp',0) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Boas-vindas e como usar a plataforma', 492, false, 0),
    ((select id from m), 'Instalando o Claude no computador', 1360, false, 1),
    ((select id from m), 'O kit de edição: o que cada skill faz', 1865, false, 2),
    ((select id from m), 'Primeiro teste: editando um vídeo bruto', 1107, false, 3),
    ((select id from m), 'Erros comuns e como resolver', 890, false, 4);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('edicao','Formatos que vendem','img/cara-03.webp',1) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Os formatos que vendem', 1578, false, 0),
    ((select id from m), 'O que a gringa está comprando', 1184, false, 1),
    ((select id from m), 'Ganchos que seguram os 3 primeiros segundos', 1382, false, 2),
    ((select id from m), 'Formato demonstração', 991, false, 3),
    ((select id from m), 'Formato antes e depois', 729, false, 4);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('edicao','Roteiro com Claude','img/cara-05.webp',2) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Do briefing ao roteiro', 1735, false, 0),
    ((select id from m), 'A skill de roteiro na prática', 2052, false, 1),
    ((select id from m), 'Ajustando o tom de cada marca', 1060, false, 2),
    ((select id from m), 'Cortes de 15, 30 e 60 segundos', 1263, false, 3),
    ((select id from m), 'Aula prática: roteiro ao vivo', 3500, false, 4);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('edicao','Edição avançada','img/cara-07.webp',3) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Legendas que prendem', 1456, false, 0),
    ((select id from m), 'Motion e textos animados', 1908, false, 1),
    ((select id from m), 'Trilha e efeitos sonoros', 922, false, 2),
    ((select id from m), 'Cor e acabamento', 1085, false, 3),
    ((select id from m), 'Exportando pra cada rede', 597, false, 4),
    ((select id from m), 'Revisão de vídeos das alunas', 2850, false, 5);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('edicao','Bônus: ID da Marca','img/cara-09.webp',4) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'O que é o ID da marca', 764, false, 0),
    ((select id from m), 'Montando o ID com Claude', 1570, false, 1),
    ((select id from m), 'Aula extra: gravação na prática', 2282, false, 2);
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('portfolio','Portfólio com Claude','Imersão · 2 dias','Seu portfólio UGC como site próprio, feito com Claude: capa, destaques, nichos e contato. As 16 horas da imersão.','Lara Dam + Júlia',397,'disponivel','img/gal-pb.webp','img/banner-2.jpg',1,array['Imersão | Portfolio Claude','Turma 2 | Imersão Claude','Portfólio de Impacto para UGCs','Imersão Black Friday UGC | Camila Bertolin e Lara Dan','Combo Black Friday | Camila Bertolin e Lara Dam']::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('portfolio','Dia 1: Estrutura','img/gal-notebook.webp',0) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'O funil do portfólio', 2530, false, 0),
    ((select id from m), 'Capa que faz a marca ficar', 3331, false, 1),
    ((select id from m), 'Destaques e sobre', 3665, false, 2),
    ((select id from m), 'Nichos e contato', 2902, false, 3);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('portfolio','Dia 2: No ar','img/mesa-0457.webp',1) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Publicando no GitHub', 2380, false, 0),
    ((select id from m), 'Domínio próprio', 1635, false, 1),
    ((select id from m), 'Revisão ao vivo dos portfólios', 6728, false, 2);
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('admin','Portfólio + Admin com Claude','Gestão','Um painel só seu pra controlar campanhas, prazos, entregas e pagamentos das marcas, feito com Claude.','Lara Dam',297,'disponivel','img/gal-sofa-pb.webp',null,2,array[]::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('admin','Montando o painel','img/caixas-0009.webp',0) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'O que um admin resolve', 1100, false, 0),
    ((select id from m), 'Criando o banco', 2025, false, 1),
    ((select id from m), 'Tela de campanhas', 2472, false, 2);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('admin','Pagamentos e prazos','img/h-0489.webp',1) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Quem está me devendo', 1350, false, 0),
    ((select id from m), 'Avisos automáticos', 1608, false, 1);
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('direct','Direct no automático','Automação','Automação de direct no Instagram: palavra-chave no comentário, resposta com botão e lista de leads.','Lara Dam',197,'disponivel','img/gal-espelho.webp',null,3,array['Automação Instagram | Claude']::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('direct','Primeira automação','img/gal-espelho.webp',0) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Como a automação funciona', 910, false, 0),
    ((select id from m), 'Conectando o Instagram', 1195, false, 1),
    ((select id from m), 'O fluxo do comentário', 1720, false, 2);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('direct','Leads e disparo','img/gal-porta.webp',1) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Lista de espera', 1042, false, 0),
    ((select id from m), 'Disparo em lotes', 1268, false, 1);
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('fechamentos','Prospecção e fechamentos','Edição Black','Como achar marca, mandar a proposta certa e negociar cachê sem medo.','Lara Dam + Camila Bertolin',297,'disponivel','img/gal-sorriso.webp',null,4,array[]::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('fechamentos','Achar a marca','img/gal-sorriso.webp',0) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Biblioteca de anúncios', 1470, false, 0),
    ((select id from m), 'Lista de 50 marcas', 1872, false, 1);
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('fechamentos','Fechar','img/capa.webp',1) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'A proposta', 1664, false, 0),
    ((select id from m), 'Quanto cobrar', 1985, false, 1),
    ((select id from m), 'Negociação ao vivo', 3138, false, 2);
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('manager','Manager Club','Turma 01','Pra quem quer sair de creator e virar UGC Manager: montar time de creators, fechar com marca e gerir campanha.','Lara Dam',997,'disponivel','img/gal-porta.webp','img/banner-1.jpg',5,array['Manager Club']::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('carrossel','Carrossel com Claude','Em breve','Capas, ganchos e o carrossel inteiro montado com Claude.','Lara Dam',197,'em-breve','img/cara-11.webp',null,6,array[]::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('trafego','Tráfego pago para creators','Convidada','Como seus vídeos viram anúncio, o que o gestor de tráfego espera de uma creator e como cobrar por isso.','Convidada',297,'em-breve','img/h-0489.webp',null,7,array[]::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('tiktokshop','TikTok Shop','Convidada','Comissão, afiliados e vídeos de produto pro TikTok Shop.','Convidada',297,'em-breve','img/mesa-0457.webp',null,8,array[]::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values ('gratis','Aulas gratuitas','Grátis','Liberadas pra todo mundo que tem conta.','Lara Dam',0,'disponivel',null,null,9,array[]::text[])
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;
with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values ('gratis','Comece por aqui','img/avatar.webp',0) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ((select id from m), 'Aula gratuita: Edição com Claude', 4360, true, 0),
    ((select id from m), 'Seu primeiro portfólio em 1 hora', 2895, true, 1),
    ((select id from m), 'Configurando o Claude do zero', 1940, true, 2),
    ((select id from m), 'Quanto cobrar por um vídeo UGC', 1670, true, 3);
commit;
