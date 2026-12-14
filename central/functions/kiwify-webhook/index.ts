// CENTRAL DA LARA · porteiro da Kiwify
// A Kiwify avisa aqui a cada compra, reembolso ou estorno.
//  - Compra aprovada de um produto cadastrado -> libera aquele produto pro e-mail (tabela acessos).
//  - Reembolso/estorno -> tira SÓ o acesso que veio da Kiwify. Nunca mexe no que foi liberado na mão.
//  - Produto que ainda não está ligado a nenhum módulo -> só registra (dá pra reprocessar depois).
// Segurança: a Kiwify assina o corpo com o token do webhook (HMAC-SHA1 no ?signature=).
// Deploy SEM verificação de JWT (quem chama é a Kiwify, não uma aluna logada).

import { createClient } from 'npm:@supabase/supabase-js@2.119.2';

const APROVA = new Set(['order_approved', 'order_paid', 'paid', 'approved', 'subscription_renewed']);
const REMOVE = new Set(['order_refunded', 'refunded', 'chargeback', 'chargedback', 'order_chargedback', 'subscription_canceled']);

async function assinaturaConfere(corpo: string, assinatura: string | null, token: string) {
  if (!assinatura || !token) return false;
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(token), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(corpo));
  const esperado = Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, '0')).join('');
  const recebido = assinatura.toLowerCase().trim();
  if (recebido.length !== esperado.length) return false;
  let dif = 0; // comparação em tempo constante
  for (let i = 0; i < esperado.length; i++) dif |= esperado.charCodeAt(i) ^ recebido.charCodeAt(i);
  return dif === 0;
}

// LGPD: guardamos só o necessário. CPF, telefone, IP e endereço nunca entram no banco.
const SENSIVEIS = ['mobile', 'CPF', 'cpf', 'cnpj', 'CNPJ', 'ip', 'street', 'number', 'complement', 'neighborhood', 'city', 'state', 'zipcode', 'phone', 'document'];
function semDadosPessoais(p: Record<string, any>) {
  const copia = structuredClone(p);
  for (const k of ['Customer', 'customer', 'buyer']) {
    if (copia[k] && typeof copia[k] === 'object') for (const s of SENSIVEIS) delete copia[k][s];
  }
  return copia;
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

// ── Boas-vindas por e-mail (Resend). Só envia se config.boas_vindas_ativo = true E existir o secret RESEND_API_KEY.
const escHtml = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
async function boasVindas(db: any, email: string, nome: string, ids: string[]) {
  try {
    const chave = (Deno.env.get('RESEND_API_KEY') || '').trim();
    if (!chave) return;
    const { data: cfg } = await db.from('config').select('valor').eq('chave', 'boas_vindas_ativo').maybeSingle();
    if (cfg?.valor !== true) return;
    const { data: prods } = await db.from('produtos').select('nome').in('id', ids);
    const cursos = (prods || []).map((p: any) => p.nome).join(' + ') || 'seu módulo';
    const primeiro = escHtml((nome || '').split(' ')[0] || 'oi');
    const site = 'https://eilaradam.github.io/central-alunas/';
    const html = `<div style="background:#F7F3EC;padding:32px 16px;font-family:Arial,sans-serif"><div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:32px">
      <p style="color:#D87058;font-weight:bold;letter-spacing:.08em;font-size:12px;margin:0">CENTRAL DA LARA</p>
      <h1 style="font-size:24px;color:#1B1B1B;margin:10px 0">${primeiro}, seu acesso está liberado! 🎉</h1>
      <p style="color:#444;font-size:15px;line-height:1.6">Você agora tem <b>${escHtml(cursos)}</b> na Central, junto com as aulas gratuitas, os prompts e a comunidade.</p>
      <p style="color:#444;font-size:15px;line-height:1.6"><b>Como entrar:</b> clique no botão e crie sua conta com <b>este mesmo e-mail</b> (${escHtml(email)}). Se já tem conta, é só entrar.</p>
      <p style="text-align:center;margin:28px 0"><a href="${site}" style="background:#D87058;color:#fff;text-decoration:none;padding:14px 26px;border-radius:99px;font-weight:bold">Entrar na Central</a></p>
      <p style="color:#888;font-size:13px">Qualquer dúvida, responda este e-mail. Um beijo, Lara.</p></div></div>`;
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Central da Lara <contato@ugcmanager.com.br>', to: [email], subject: 'Seu acesso na Central está liberado 🎉', html }) });
    await db.from('kiwify_eventos').insert({ evento: 'boas_vindas', email, resultado: r.ok ? 'e-mail de boas-vindas enviado' : `ERRO no e-mail: ${r.status}` });
  } catch (e) { await db.from('kiwify_eventos').insert({ evento: 'boas_vindas', email, resultado: `ERRO no e-mail: ${String(e).slice(0, 200)}` }); }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const corpo = await req.text();
  const token = (Deno.env.get('KIWIFY_TOKEN') || '').trim();
  const assinatura = new URL(req.url).searchParams.get('signature') || req.headers.get('x-kiwify-signature');

  // Sem token configurado ainda: recusa tudo (nada libera sem a tranca).
  if (!(await assinaturaConfere(corpo, assinatura, token))) {
    // Não grava nada: senão qualquer um lotaria o banco mandando lixo pra cá.
    return new Response('nao autorizado', { status: 401 });
  }

  let dados: Record<string, any> = {};
  try { dados = JSON.parse(corpo); } catch { return new Response('json invalido', { status: 400 }); }

  const { email, nome, evento, status, produtoKiw, produtoNome } = garimpar(dados);
  const registrar = (resultado: string) => db.from('kiwify_eventos').insert({ evento: evento || status, email, produto_kiw: produtoKiw, produto_nome: produtoNome, nome, resultado, payload: semDadosPessoais(dados) });

  // Reembolso/estorno vence: se o aviso disser as duas coisas, tira o acesso.
  const removeu = REMOVE.has(evento) || REMOVE.has(status);
  let aprovou = !removeu && (APROVA.has(evento) || APROVA.has(status));

  if (!email) { await registrar('ignorado: sem e-mail'); return new Response('ok'); }
  if (!aprovou && !removeu) { await registrar(`ignorado: "${evento || status}" não mexe em acesso`); return new Response('ok'); }

  // Quais módulos da Central esse produto libera? (pelo ID da Kiwify ou pelo nome exato do produto)
  const { data: porId } = produtoKiw ? await db.from('produtos').select('id').contains('kiwify_product_ids', [produtoKiw]) : { data: [] };
  const { data: porNome } = produtoNome ? await db.from('produtos').select('id').contains('nomes_externos', [produtoNome]) : { data: [] };
  const ids = [...new Set([...(porId || []), ...(porNome || [])].map((p) => p.id))];

  // Toda venda entra no histórico (o admin vê tudo, mesmo produto ainda não ligado)
  const pedido = String(dados.order_ref || dados.order_id || dados.id || '').trim(); // order_ref = o código curto que aparece na Kiwify
  const centavos = Number(dados?.Commissions?.charge_amount ?? dados?.Commissions?.product_base_price ?? NaN);
  const liquidoC = Number(dados?.Commissions?.my_commission ?? NaN), taxaC = Number(dados?.Commissions?.kiwify_fee ?? NaN);
  // Aviso repetido de "aprovada" de um pedido que já foi reembolsado não religa o acesso.
  if (pedido && aprovou) {
    const { data: antes } = await db.from('vendas').select('status').eq('plataforma', 'kiwify').eq('venda_id', pedido).maybeSingle();
    if (antes && REMOVE.has(String(antes.status || '').toLowerCase())) { await registrar('ignorado: aprovação repetida de pedido já reembolsado'); return new Response('ok'); }
  }
  if (pedido) {
    await db.from('vendas').upsert({
      plataforma: 'kiwify', venda_id: pedido, data: new Date().toISOString(), email,
      produto_nome: produtoNome || produtoKiw, produto_id: ids[0] || null,
      status: evento || status, pago: aprovou, valor: Number.isFinite(centavos) ? centavos / 100 : null,
      liquido: Number.isFinite(liquidoC) ? liquidoC / 100 : null, taxas: Number.isFinite(taxaC) ? taxaC / 100 : null,
    }, { onConflict: 'plataforma,venda_id' });
  }
  if (nome) await db.from('pessoas').upsert({ email, nome, origem: 'kiwify' }, { onConflict: 'email', ignoreDuplicates: true });

  if (!ids.length) { await registrar(`produto ainda não ligado a nenhum módulo (${produtoNome || produtoKiw})`); return new Response('ok'); }

  if (aprovou) {
    const { error } = await db.from('acessos').upsert(ids.map((id) => ({ email, produto_id: id, origem: 'kiwify', ativo: true })), { onConflict: 'email,produto_id' });
    await registrar(error ? `ERRO ao liberar: ${error.message}` : `liberado: ${ids.join(', ')}`);
    if (!error) await boasVindas(db, email, nome, ids);
  } else {
    const { error } = await db.from('acessos').update({ ativo: false }).eq('email', email).eq('origem', 'kiwify').in('produto_id', ids);
    await registrar(error ? `ERRO ao tirar: ${error.message}` : `acesso retirado (reembolso): ${ids.join(', ')}`);
  }
  return new Response('ok');
});
