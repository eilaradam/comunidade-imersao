// CENTRAL DA LARA · porteiro da Hotmart
// A Hotmart avisa aqui a cada compra, reembolso, chargeback ou cancelamento (webhook v2).
//  - Compra aprovada/completa de produto ligado -> libera o módulo (acessos, origem 'hotmart').
//  - Reembolso, chargeback, cancelamento -> tira SÓ o acesso que veio da Hotmart.
//  - Atraso de parcela (PURCHASE_DELAYED) -> não mexe (igual à importação dos CSVs).
// Segurança: a Hotmart manda o "hottok" no cabeçalho X-HOTMART-HOTTOK; ele precisa bater com o secret HOTMART_HOTTOK.
// Deploy SEM verificação de JWT (quem chama é a Hotmart).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const APROVA = new Set(['PURCHASE_APPROVED', 'PURCHASE_COMPLETE', 'APPROVED', 'COMPLETE']);
const REMOVE = new Set(['PURCHASE_REFUNDED', 'PURCHASE_CHARGEBACK', 'PURCHASE_CANCELED', 'SUBSCRIPTION_CANCELLATION', 'REFUNDED', 'CHARGEBACK', 'CANCELED', 'CANCELLED']);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const corpo = await req.text();
  let dados: Record<string, any> = {};
  try { dados = JSON.parse(corpo); } catch { /* segue: pode vir sem JSON */ }

  const esperado = (Deno.env.get('HOTMART_HOTTOK') || '').trim();
  const recebido = (req.headers.get('x-hotmart-hottok') || dados.hottok || '').toString().trim();
  if (!esperado || recebido !== esperado) {
    await db.from('kiwify_eventos').insert({ evento: 'hotmart:recusado', resultado: esperado ? 'RECUSADO: hottok inválido' : 'RECUSADO: falta o HOTMART_HOTTOK nos secrets', payload: { corpo: corpo.slice(0, 2000) } });
    return new Response('nao autorizado', { status: 401 });
  }

  const d = dados.data || dados;
  const evento = String(dados.event || '').toUpperCase();
  const status = String(d?.purchase?.status || dados.status || '').toUpperCase();
  const email = String(d?.buyer?.email || dados.email || '').trim().toLowerCase();
  const nome = String(d?.buyer?.name || dados.name || '').trim();
  const produtoNome = String(d?.product?.name || dados.prod_name || '').trim();
  const produtoId = String(d?.product?.id ?? dados.prod ?? '').trim();
  const transacao = String(d?.purchase?.transaction || dados.transaction || '').trim();
  const valor = Number(d?.purchase?.price?.value ?? d?.purchase?.full_price?.value ?? NaN);
  const registrar = (resultado: string) => db.from('kiwify_eventos').insert({ evento: 'hotmart:' + (evento || status), email, produto_kiw: produtoId, produto_nome: produtoNome, nome, resultado, payload: dados });

  const aprovou = APROVA.has(evento) || APROVA.has(status);
  const removeu = REMOVE.has(evento) || REMOVE.has(status);
  if (!email) { await registrar('ignorado: sem e-mail'); return new Response('ok'); }

  const { data: prods } = produtoNome ? await db.from('produtos').select('id').contains('nomes_externos', [produtoNome]) : { data: [] };
  const ids = [...new Set((prods || []).map((p) => p.id))];

  if (transacao && (aprovou || removeu)) {
    await db.from('vendas').upsert({
      plataforma: 'hotmart', venda_id: transacao, data: new Date().toISOString(), email,
      produto_nome: produtoNome, produto_id: ids[0] || null, status: status || evento, pago: aprovou,
      valor: Number.isFinite(valor) ? valor : null,
    }, { onConflict: 'plataforma,venda_id' });
  }
  if (nome) await db.from('pessoas').upsert({ email, nome, origem: 'hotmart' }, { onConflict: 'email', ignoreDuplicates: true });

  if (!aprovou && !removeu) { await registrar(`ignorado: "${evento || status}" não mexe em acesso`); return new Response('ok'); }
  if (!ids.length) { await registrar(`produto ainda não ligado a nenhum módulo (${produtoNome || produtoId})`); return new Response('ok'); }

  if (aprovou) {
    const { error } = await db.from('acessos').upsert(ids.map((id) => ({ email, produto_id: id, origem: 'hotmart', ativo: true })), { onConflict: 'email,produto_id' });
    await registrar(error ? `ERRO ao liberar: ${error.message}` : `liberado: ${ids.join(', ')}`);
  } else {
    const { error } = await db.from('acessos').update({ ativo: false }).eq('email', email).in('origem', ['hotmart', 'legado']).in('produto_id', ids);
    await registrar(error ? `ERRO ao tirar: ${error.message}` : `acesso retirado (${evento || status}): ${ids.join(', ')}`);
  }
  return new Response('ok');
});
