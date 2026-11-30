-- CENTRAL DA LARA · 005: textos de venda dos módulos
begin;
alter table produtos add column if not exists sub text, add column if not exists aprende text[] not null default '{}', add column if not exists lancamento text;
update produtos set sub='aula gravada + ao vivo', lancamento=null, aprende=array['Configurar o Claude e o kit de edição','Os formatos de UGC que a gringa está comprando','Roteiro com Claude a partir do briefing','Edição avançada com legendas e motion','Criar o ID visual de cada marca']::text[] where id='edicao';
update produtos set sub='site de portfólio no ar em 2 dias', lancamento=null, aprende=array['Estrutura de portfólio que fecha marca','Capa, destaques e nichos','Colocar o site no ar com domínio','Prospecção usando o portfólio']::text[] where id='portfolio';
update produtos set sub='seu painel de campanhas', lancamento=null, aprende=array['Painel de campanhas e prazos','Controle de pagamentos atrasados','Banco de dados sem programar','Proposta automática pra marca']::text[] where id='admin';
update produtos set sub='Instagram respondendo sozinho', lancamento=null, aprende=array['Comentou, recebeu: o fluxo básico','Botão de link sem cair no spam','Capturar leads numa lista','Disparo para quem já interagiu']::text[] where id='direct';
update produtos set sub='mandar proposta e fechar', lancamento=null, aprende=array['Onde achar marcas que contratam','E-mail e direct de prospecção','Precificação','Negociação e contrato']::text[] where id='fechamentos';
update produtos set sub='como se tornar uma UGC Manager', lancamento='Turma 01', aprende=array['Montar e gerir um time de creators','Fechar contratos maiores com marcas','Organizar campanhas do briefing ao pagamento']::text[] where id='manager';
update produtos set sub='carrossel que salva e compartilha', lancamento='Fevereiro', aprende=array['Ganchos de capa','Estrutura de slides','Design automático']::text[] where id='carrossel';
update produtos set sub='com uma gestora convidada', lancamento='Março', aprende=array['Criativo que vira anúncio','Métricas que o gestor olha','Cobrar por uso em ads']::text[] where id='trafego';
update produtos set sub='vídeo que vende na hora', lancamento='Abril', aprende=array['Como funciona a comissão','Vídeo de produto que converte','Rotina de postagem']::text[] where id='tiktokshop';
commit;
