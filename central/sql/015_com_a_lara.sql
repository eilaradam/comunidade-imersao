-- CENTRAL DA LARA · 015: "Com a Lara" (mentoria 1:1 e análise de portfólio) + lista de espera
-- Só acrescenta. Os dois produtos entram como "em breve", sem preço e sem link de compra.
alter table produtos add column if not exists tipo text not null default 'curso', add column if not exists agenda_url text;

insert into produtos (id, nome, selo, descricao, professora, status, capa_url, ordem, tipo, sub, preco, preco_aluna, aprende) values
 ('mentoria', 'Uma hora com a Lara', 'Mentoria 1:1', 'Um encontro ao vivo, só nós duas, pra olhar o seu caso de perto e destravar o próximo passo da sua carreira de UGC.', 'Lara Dam', 'em-breve', 'img/gal-sorriso.webp', 90, 'servico', '1 hora ao vivo · só 4 vagas por mês', 997, 797,
  array['Questionário antes: eu chego sabendo o seu caso','1 hora ao vivo, online, só nós duas','Gravação do encontro pra você rever','Resumo escrito com o plano dos próximos passos','7 dias pra me mandar dúvidas depois']::text[]),
 ('analise', 'Análise de portfólio e conteúdos', 'Análise individual', 'Eu olho o seu portfólio e os seus vídeos com olho de marca e te devolvo o que mudar, em ordem de prioridade.', 'Lara Dam', 'em-breve', 'img/gal-notebook.webp', 91, 'servico', 'devolutiva em vídeo · só 8 vagas por mês', 497, 397,
  array['Análise do portfólio: capa, destaques, nichos e contato','Análise de até 5 vídeos seus','Devolutiva em vídeo, com a sua tela aberta','Lista do que mudar, em ordem de prioridade','Dicas de preço e posicionamento']::text[])
on conflict (id) do nothing;

-- Lista de espera: a aluna clica "Quero ser avisada" e o e-mail dela entra aqui
create table if not exists interesses (
  email      text not null,
  produto_id text not null references produtos(id) on delete cascade,
  criado_em  timestamptz not null default now(),
  primary key (email, produto_id)
);
alter table interesses enable row level security;
revoke all on interesses from anon;
revoke truncate, trigger, references, update on interesses from authenticated;
drop policy if exists interesses_ler on interesses;
create policy interesses_ler on interesses for select to authenticated using (lower(email) = lower(auth.jwt() ->> 'email') or privado.eh_admin());
drop policy if exists interesses_entrar on interesses;
create policy interesses_entrar on interesses for insert to authenticated with check (lower(email) = lower(auth.jwt() ->> 'email'));
drop policy if exists interesses_sair on interesses;
create policy interesses_sair on interesses for delete to authenticated using (lower(email) = lower(auth.jwt() ->> 'email') or privado.eh_admin());

select id, nome, status, tipo from produtos where tipo = 'servico';
