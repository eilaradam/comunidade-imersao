// CENTRAL DA LARA · porteiro da Kiwify
// A Kiwify avisa aqui a cada compra, reembolso ou estorno.
//  - Compra aprovada de um produto cadastrado -> libera aquele produto pro e-mail (tabela acessos).
//  - Reembolso/estorno -> tira SÓ o acesso que veio da Kiwify. Nunca mexe no que foi liberado na mão.
//  - Produto que ainda não está ligado a nenhum módulo -> só registra (dá pra reprocessar depois).
// Segurança: a Kiwify assina o corpo com o token do webhook (HMAC-SHA1 no ?signature=).
// Deploy SEM verificação de JWT (quem chama é a Kiwify, não uma aluna logada).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const APROVA = new Set(['order_approved', 'order_paid', 'paid', 'approved', 'subscription_renewed']);
const REMOVE = new Set(['order_refunded', 'refunded', 'chargeback', 'chargedback', 'order_chargedback', 'subscription_canceled']);

async function assinaturaConfere(corpo: string, assinatura: string | null, token: string) {
  if (!assinatura || !token) return false;
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(token), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(corpo));
  const esperado = Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return esperado === assinatura.toLowerCase().trim();
}

// A Kiwify já mudou nome de campo antes: procuramos em vários lugares.
function garimpar(p: Record<string, any>) {
  const cliente = p.Customer || p.customer || p.buyer || {};
  const produto = p.Product || p.product || {};
  return {
    email: String(cliente.email || cliente.Email || p.email || '').trim().toLowerCase(),
    nome: String(cliente.full_name || cliente.name || p.name || '').trim(),
    evento: String(p.webhook_event_type || p.event || p.type || '').trim().toLowerCase(),
    status: String(p.order_status || p.status || '').trim().toLowerCase(),
    produtoKiw: String(produto.product_id || produto.id || p.product_id || '').trim(),
    produtoNome: String(produto.product_name || produto.name || p.product_name || '').trim(),
  };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const corpo = await req.text();
  const token = (Deno.env.get('KIWIFY_TOKEN') || '').trim();
  const assinatura = new URL(req.url).searchParams.get('signature') || req.headers.get('x-kiwify-signature');

  // Sem token configurado ainda: recusa tudo (nada libera sem a tranca).
  if (!(await assinaturaConfere(corpo, assinatura, token))) {
    await db.from('kiwify_eventos').insert({ evento: 'recusado', resultado: token ? 'RECUSADO: assinatura inválida' : 'RECUSADO: falta o KIWIFY_TOKEN nos secrets', payload: { corpo: corpo.slice(0, 2000) } });
    return new Response('nao autorizado', { status: 401 });
  }

  let dados: Record<string, any> = {};
  try { dados = JSON.parse(corpo); } catch { return new Response('json invalido', { status: 400 }); }

  const { email, nome, evento, status, produtoKiw, produtoNome } = garimpar(dados);
  const registrar = (resultado: string) => db.from('kiwify_eventos').insert({ evento: evento || status, email, produto_kiw: produtoKiw, produto_nome: produtoNome, nome, resultado, payload: dados });

  const aprovou = APROVA.has(evento) || APROVA.has(status);
  const removeu = REMOVE.has(evento) || REMOVE.has(status);

  if (!email) { await registrar('ignorado: sem e-mail'); return new Response('ok'); }
  if (!aprovou && !removeu) { await registrar(`ignorado: "${evento || status}" não mexe em acesso`); return new Response('ok'); }

  // Quais módulos da Central esse produto libera? (pelo ID da Kiwify ou pelo nome exato do produto)
  const { data: porId } = produtoKiw ? await db.from('produtos').select('id').contains('kiwify_product_ids', [produtoKiw]) : { data: [] };
  const { data: porNome } = produtoNome ? await db.from('produtos').select('id').contains('nomes_externos', [produtoNome]) : { data: [] };
  const ids = [...new Set([...(porId || []), ...(porNome || [])].map((p) => p.id))];

  // Toda venda entra no histórico (o admin vê tudo, mesmo produto ainda não ligado)
  const pedido = String(dados.order_ref || dados.order_id || dados.id || '').trim(); // order_ref = o código curto que aparece na Kiwify
  const centavos = Number(dados?.Commissions?.charge_amount ?? dados?.Commissions?.product_base_price ?? NaN);
  if (pedido) {
    await db.from('vendas').upsert({
      plataforma: 'kiwify', venda_id: pedido, data: new Date().toISOString(), email,
      produto_nome: produtoNome || produtoKiw, produto_id: ids[0] || null,
      status: evento || status, pago: aprovou, valor: Number.isFinite(centavos) ? centavos / 100 : null,
    }, { onConflict: 'plataforma,venda_id' });
  }
  if (nome) await db.from('pessoas').upsert({ email, nome, origem: 'kiwify' }, { onConflict: 'email', ignoreDuplicates: true });

  if (!ids.length) { await registrar(`produto ainda não ligado a nenhum módulo (${produtoNome || produtoKiw})`); return new Response('ok'); }

  if (aprovou) {
    const { error } = await db.from('acessos').upsert(ids.map((id) => ({ email, produto_id: id, origem: 'kiwify', ativo: true })), { onConflict: 'email,produto_id' });
    await registrar(error ? `ERRO ao liberar: ${error.message}` : `liberado: ${ids.join(', ')}`);
  } else {
    const { error } = await db.from('acessos').update({ ativo: false }).eq('email', email).eq('origem', 'kiwify').in('produto_id', ids);
    await registrar(error ? `ERRO ao tirar: ${error.message}` : `acesso retirado (reembolso): ${ids.join(', ')}`);
  }
  return new Response('ok');
});
