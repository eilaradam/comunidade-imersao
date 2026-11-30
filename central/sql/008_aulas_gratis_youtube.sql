-- CENTRAL DA LARA · 008 (aplicado em 30/11/2026): aulas gratuitas com vídeo do YouTube
with g as (select a.id, a.ordem from aulas a join modulos m on m.id = a.modulo_id where m.produto_id = 'gratis')
update aulas set titulo = 'Aula gratuita: Edição com o Claude', duracao_seg = 5263, publicada = true where id = (select id from g where ordem = 0);
with g as (select a.id, a.ordem from aulas a join modulos m on m.id = a.modulo_id where m.produto_id = 'gratis')
update aulas set titulo = 'Pré Manager Club', duracao_seg = 5590, publicada = true where id = (select id from g where ordem = 1);
with g as (select a.id, a.ordem from aulas a join modulos m on m.id = a.modulo_id where m.produto_id = 'gratis')
update aulas set publicada = false where id in (select id from g where ordem >= 2);
insert into aulas_conteudo (aula_id, youtube_id)
select a.id, case a.ordem when 0 then 'LwM6qTQbD4c' else 'mOKlkeNdwv8' end
  from aulas a join modulos m on m.id = a.modulo_id where m.produto_id = 'gratis' and a.ordem in (0,1)
on conflict (aula_id) do update set youtube_id = excluded.youtube_id;
