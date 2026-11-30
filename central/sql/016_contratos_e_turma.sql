-- CENTRAL DA LARA · 016: contratos (produtos baratinhos) + "Da Turma pra Turma" (aulas das alunas, bônus)
-- Só acrescenta. Tudo entra "em breve": aparece com "Quero ser avisada" e conta na lista de espera do Admin.
insert into produtos (id, nome, selo, descricao, professora, status, capa_url, ordem, tipo, sub, preco, aprende) values
 ('contrato-ugc', 'Contrato de UGC', 'Feito com advogado', 'Modelo de contrato pra creator UGC, feito com um advogado especialista no mercado de conteúdo. É só preencher e mandar pra marca.', 'Lara Dam + advogado convidado', 'em-breve', 'img/mesa-0457.webp', 95, 'material', 'modelo editável · orgânico e tráfego pago', 67,
  array['Cláusulas pra conteúdo orgânico e pra uso em tráfego pago','Direito de imagem: por quanto tempo e onde a marca pode usar','Prazos, rodadas de ajuste e exclusividade','Pagamento, atraso e cancelamento','Arquivo editável, é só preencher']::text[]),
 ('contrato-manager', 'Contrato para UGC Manager e agência', 'Feito com advogado', 'Os modelos de contrato de quem agencia creators: com a marca e com cada creator do seu time.', 'Lara Dam + advogado convidado', 'em-breve', 'img/caixas-0009.webp', 96, 'material', 'modelo editável · marca e creators', 97,
  array['Contrato entre a agência e a marca','Contrato entre a agência e a creator','Repasse, comissão e prazo de pagamento','Uso de imagem em tráfego pago','Arquivos editáveis, é só preencher']::text[])
on conflict (id) do nothing;

insert into produtos (id, nome, selo, descricao, professora, status, capa_url, ordem, tipo, sub, aprende) values
 ('turma', 'Da Turma pra Turma', 'Bônus · aulas das alunas', 'Alunas que criaram algo que funciona ensinam o caminho delas, numa aula de uma horinha cada.', 'Alunas convidadas', 'em-breve', 'img/gal-pb.webp', 20, 'curso', 'aulas das alunas',
  array['Ferramentas e atalhos que as alunas criaram','Caminhos que já deram certo na prática','Uma aula curta de cada convidada']::text[])
on conflict (id) do nothing;
insert into modulos (produto_id, titulo, foto_url, ordem)
select 'turma', t.titulo, t.foto, t.ordem from (values
  ('Vitória · Canvas de UGC', 'img/cara-01.webp', 0),
  ('Ryan · TikTok Shop: plataforma e admin', 'img/cara-03.webp', 1),
  ('Luana · Tráfego pago', 'img/cara-05.webp', 2),
  ('Nayara · Grupo de WhatsApp de afiliado', 'img/cara-07.webp', 3),
  ('Edilaine · Planilha financeira pra casal', 'img/cara-09.webp', 4)
) as t(titulo, foto, ordem)
where not exists (select 1 from modulos where produto_id = 'turma');

select id, nome, status, tipo, preco from produtos where id in ('contrato-ugc','contrato-manager','turma','carrossel','trafego','tiktokshop','admin','fechamentos') order by ordem;
