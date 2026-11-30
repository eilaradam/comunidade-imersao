-- CENTRAL DA LARA · 015: "Com a Lara" (mentoria 1:1 e análise de portfólio) + lista de espera
-- Só acrescenta. Os dois produtos entram como "em breve", sem preço e sem link de compra.
alter table produtos add column if not exists tipo text not null default 'curso', add column if not exists agenda_url text;

insert into produtos (id, nome, selo, descricao, professora, status, capa_url, ordem, tipo, sub, aprende) values
 ('mentoria', 'Uma hora com a Lara', 'Mentoria 1:1', 'Um encontro ao vivo, só nós duas, pra tirar as suas dúvidas e destravar o próximo passo da sua carreira de UGC.', 'Lara Dam', 'em-breve', 'img/gal-sorriso.webp', 90, 'servico', '1 hora ao vivo, online',
  array['Você manda as suas dúvidas antes e eu já chego preparada','Olhamos juntas o seu momento: portfólio, marcas, preço, conteúdo','Você sai com um plano dos próximos passos','A gravação do encontro fica com você']::text[]),
 ('analise', 'Análise de portfólio e conteúdos', 'Análise individual', 'Eu olho o seu portfólio e os seus vídeos com olho de marca e te devolvo o que mudar, em ordem de prioridade.', 'Lara Dam', 'em-breve', 'img/gal-notebook.webp', 91, 'servico', 'devolutiva em vídeo',
  array['Análise do seu portfólio: capa, destaques, nichos e contato','Análise de até 5 vídeos seus','Devolutiva gravada, com o que mudar primeiro','Ajustes de preço e de posicionamento']::text[])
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
