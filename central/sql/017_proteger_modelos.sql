-- CENTRAL DA LARA · 017: o site ao vivo dos modelos só chega pra quem tem o módulo
-- 1) o link do site sai da vitrine (que todo mundo logado lê) e vai pra junto do texto do prompt (protegido)
alter table prompts_texto add column if not exists demo_url text;
update prompts_texto t set demo_url = p.demo_url from prompts p where p.id = t.prompt_id and p.demo_url is not null and t.demo_url is null;
update prompts set demo_url = null where demo_url is not null;
-- 2) a capa passa a vir da própria Central (o endereço antigo entregava onde fica o site)
update prompts set capa_url = 'img/modelos/' || regexp_replace(capa_url, '^.*/', '') where capa_url like 'https://eilaradam.github.io/%';
select count(*) filter (where demo_url is not null) as links_na_vitrine, (select count(*) from prompts_texto where demo_url is not null) as links_protegidos from prompts;
