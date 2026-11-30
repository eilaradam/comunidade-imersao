// Gera o SQL do catálogo (produtos, módulos, aulas) a partir do protótipo.
// Uso: node catalogo.js > ../sql/003_catalogo.sql
const fs = require('fs'), path = require('path');
global.window = {};
const src = fs.readFileSync(path.join(__dirname, '../../prototipo/js/dados.js'), 'utf8');
const ctx = new Function(src + '; return { PRODUTOS, GRATIS };')();
const q = s => s == null ? 'null' : "'" + String(s).replace(/'/g, "''") + "'";
const arr = a => "array[" + a.map(q).join(',') + "]::text[]";
const seg = d => { const p = d.split(':').map(Number); return p.length === 3 ? p[0]*3600+p[1]*60+p[2] : p[0]*60+p[1]; };
// produtos reais vendidos (nomes exatos da Kiwify/Hotmart) -> módulo da Central. A CONFIRMAR com a Lara.
const NOMES = {
  portfolio: ['Imersão | Portfolio Claude', 'Turma 2 | Imersão Claude', 'Portfólio de Impacto para UGCs', 'Imersão Black Friday UGC | Camila Bertolin e Lara Dan', 'Combo Black Friday | Camila Bertolin e Lara Dam'],
  direct: ['Automação Instagram | Claude'],
  manager: ['Manager Club'],
};
let out = ['-- CENTRAL DA LARA · 003: catálogo (gerado de prototipo/js/dados.js)', 'begin;',
  `do $$ begin if exists (select 1 from modulos) then raise exception 'O catálogo já existe. Não rode de novo: duplicaria aulas.'; end if; end $$;`];
out.push(`alter table produtos add column if not exists nomes_externos text[] not null default '{}';`);
const todos = [...ctx.PRODUTOS, { ...ctx.GRATIS, nome: 'Aulas gratuitas', status: 'disponivel', preco: 0, selo: 'Grátis', descricao: 'Liberadas pra todo mundo que tem conta.', professora: 'Lara Dam' }];
todos.forEach((p, i) => {
  const status = p.id === 'manager' ? 'disponivel' : p.status;
  out.push(`insert into produtos (id,nome,selo,descricao,professora,preco,status,capa_url,banner_url,ordem,nomes_externos) values (${q(p.id)},${q(p.nome)},${q(p.selo)},${q(p.descricao)},${q(p.professora)},${p.preco || 0},${q(status)},${q(p.capa)},${q(p.banner)},${i},${arr(NOMES[p.id] || [])})
  on conflict (id) do update set nome=excluded.nome, selo=excluded.selo, descricao=excluded.descricao, professora=excluded.professora, preco=excluded.preco, status=excluded.status, capa_url=excluded.capa_url, banner_url=excluded.banner_url, ordem=excluded.ordem, nomes_externos=excluded.nomes_externos;`);
  (p.modulos || []).forEach((m, mi) => {
    if (!m.aulas.length) return;
    const aulas = m.aulas.map((a, ai) => `((select id from m), ${q(a.titulo)}, ${seg(a.dur)}, ${p.id === 'gratis'}, ${ai})`).join(',\n    ');
    out.push(`with m as (insert into modulos (produto_id,titulo,foto_url,ordem) values (${q(p.id)},${q(m.titulo)},${q(m.foto)},${mi}) returning id)
  insert into aulas (modulo_id,titulo,duracao_seg,gratis,ordem) values
    ${aulas};`);
  });
});
out.push('commit;');
console.log(out.join('\n'));
