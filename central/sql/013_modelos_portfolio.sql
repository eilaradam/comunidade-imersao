-- CENTRAL DA LARA · 013: galeria de modelos de portfólio na aba Prompts (só acrescenta colunas)
alter table prompts add column if not exists capa_url text, add column if not exists demo_url text, add column if not exists grupo text;
create table if not exists prompts_staging (titulo text, descricao text, categoria text, produto_id text, ferramenta text, ordem int, texto text, capa_url text, demo_url text, grupo text);
alter table prompts_staging enable row level security;
revoke all on prompts_staging from anon;
