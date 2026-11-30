// Gera o SQL 005: textos de venda de cada módulo (aprende, sub, lançamento) a partir do protótipo.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../../prototipo/js/dados.js'), 'utf8');
const { PRODUTOS } = new Function(src + '; return { PRODUTOS };')();
const q = s => s == null ? 'null' : "'" + String(s).replace(/'/g, "''") + "'";
const out = ['-- CENTRAL DA LARA · 005: textos de venda dos módulos', 'begin;',
  'alter table produtos add column if not exists sub text, add column if not exists aprende text[] not null default \'{}\', add column if not exists lancamento text;'];
PRODUTOS.forEach(p => out.push(`update produtos set sub=${q(p.sub)}, lancamento=${q(p.lancamento)}, aprende=array[${(p.aprende || []).map(q).join(',')}]::text[] where id=${q(p.id)};`));
out.push('commit;'); console.log(out.join('\n'));
