/* ══════════════════════════════════════════════════════════════
   CENTRAL DA LARA · versão real (ligada ao banco)
   - Login por link mágico no e-mail (Supabase Auth)
   - O que a aluna vê vem do banco e é filtrado pelas regras (RLS)
   - Admin: alunas, vendas, acessos (só quem está em central_admins)
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── ÍCONES E PEÇAS VISUAIS (iguais ao protótipo) ─────────────── */
  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    aulas: 'M4 5h16v11H4zM9 20h6M12 16v4',
    play: 'M8 5v14l11-7z',
    loja: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
    gratis: 'M20 12v8H4v-8M2 8h20v4H2zM12 20V8M12 8H8a2 2 0 1 1 0-4c3 0 4 4 4 4zm0 0h4a2 2 0 1 0 0-4c-3 0-4 4-4 4z',
    continuar: 'M12 3a9 9 0 1 0 9 9M12 7v5l3 2M21 3v6h-6',
    vagas: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
    prompts: 'M5 4h14v16l-7-4-7 4z',
    comu: 'M4 5h16v10H9l-5 4zM8 9h8M8 12h5',
    suporte: 'M12 21a9 9 0 1 0-9-9M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
    admin: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z',
    seta: 'M6 9l6 6 6-6',
    zap: 'M13 2L4 14h7l-1 8 9-12h-7z',
    anterior: 'M15 18l-6-6 6-6',
    proxima: 'M9 6l6 6-6 6',
    teatro: 'M3 6h18v12H3zM7 6v12M17 6v12',
    elo: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    sair: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
    copiar: 'M9 9h11v11H9zM5 15H4V4h11v1',
  };
  const ic = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}><path d="${P[n]}"/></svg>`;
  function estrela(cls = '') {
    const raios = [1, .72, .92, .66, .98, .7, .88, .62, .95, .74, .85, .68];
    return `<svg class="estrela ${cls}" viewBox="0 0 100 100" fill="currentColor">${raios.map((k, i) => `<rect x="47" y="${50 - 46 * k}" width="6" height="${46 * k}" rx="3" transform="rotate(${i * 30} 50 50)"/>`).join('')}</svg>`;
  }
  function faixas(seed = 0) {
    const y = [18, 30, 44][seed % 3];
    return `<svg class="faixas" viewBox="0 0 200 120" fill="none"><path d="M-5 ${y + 30} L210 ${y - 8}" stroke="#D87058" stroke-width="10" stroke-linecap="round"/><path d="M-5 ${y + 48} L210 ${y + 10}" stroke="#D87058" stroke-width="4" stroke-linecap="round" opacity=".9"/></svg>`;
  }
  const cadeadoSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path class="arco" d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const dur = s => { s = s || 0; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; };
  const dataBR = d => d ? new Date(d).toLocaleDateString('pt-BR') : '—';
  function toast(msg, ms = 2600) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), ms);
    if (/^(Erro|Não consegui|Não deu)/.test(String(msg))) setTimeout(() => reportarErro('Aviso na tela: ' + msg), 0);
  }

  /* ── CONEXÃO ──────────────────────────────────────────────────── */
  // Cada navegador ganha um código de aparelho. Ele vai em todo pedido ao banco (x-aparelho)
  // e o banco só abre conteúdo pago pra aparelho registrado na conta (limite de 3 por aluna).
  const APARELHO = (() => { try { let id = localStorage.getItem('central-aparelho'); if (!id || id.length < 8) { id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('central-aparelho', id); } return id; } catch (_) { return 'temp-' + Date.now().toString(36); } })();
  const nomeAparelho = () => { const u = navigator.userAgent; const so = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Outro'; const nav = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'navegador'; return so + ' · ' + nav; };
  const sb = window.__CENTRAL_MOCK__ || window.supabase.createClient(window.CENTRAL.url, window.CENTRAL.anon, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    global: { headers: { 'x-aparelho': APARELHO } },
  });

  /* ── CAÇA-BUGS: erro na tela de alguém vira aviso no admin e no celular da Lara ── */
  const VERSAO = 'v16';
  const ERR = { n: 0, vistos: new Set() };
  function reportarErro(msg, detalhe = '') {
    try {
      if (window.__CENTRAL_MOCK__) return;
      msg = String(msg || 'erro sem mensagem').replace(/\s+/g, ' ').trim().slice(0, 500);
      const rota = '#/' + (location.hash.replace(/^#\/?/, '').split('/')[0] || 'home');
      const chave = msg + rota;
      if (ERR.n >= 5 || ERR.vistos.has(chave)) return;
      ERR.n++; ERR.vistos.add(chave);
      sb.from('erros_site').insert({ mensagem: msg, detalhe: String(detalhe || '').slice(0, 2000), rota, navegador: nomeAparelho(), versao: VERSAO }).then(() => {}, () => {});
    } catch (_) {}
  }
  addEventListener('error', e => {
    const f = e.filename || '';
    if (!e.message || /^Script error/i.test(e.message) || /extension:\/\//.test(f)) return; // erro de extensão do navegador não é nosso
    reportarErro(e.message, `${f.split('/').pop()}:${e.lineno}:${e.colno}\n${(e.error && e.error.stack) || ''}`);
  });
  addEventListener('unhandledrejection', e => { const r = e.reason || {}; reportarErro(r.message || String(r), r.stack || ''); });
  addEventListener('securitypolicyviolation', e => reportarErro('Bloqueado pela proteção da página: ' + e.blockedURI, e.violatedDirective));

  /* ── ESTADO ───────────────────────────────────────────────────── */
  const S = { user: null, admin: false, produtos: [], acessos: new Set(), prog: {}, notas: {}, favs: new Set(), interesses: new Set(), pronto: false };
  const ehServico = p => p?.tipo === 'servico';
  const ehMaterial = p => p?.tipo === 'material';
  const ehCurso = p => p && p.id !== 'gratis' && !ehServico(p) && !ehMaterial(p);
  const produto = id => S.produtos.find(p => p.id === id);
  const temAcesso = id => S.admin || id === 'gratis' || S.acessos.has(id);
  const listaAulas = p => (p?.modulos || []).flatMap(m => m.aulas.map(a => ({ ...a, mod: m, prod: p })));
  function acharAula(id) {
    for (const p of S.produtos) {
      const l = listaAulas(p); const i = l.findIndex(a => a.id === id);
      if (i >= 0) return { ...l[i], idx: i, lista: l };
    }
    return null;
  }
  const totalAulas = p => listaAulas(p).length;
  const feitasDe = p => listaAulas(p).filter(a => S.prog[a.id]?.concluida).length;
  const falta = p => { const sg = listaAulas(p).filter(a => !S.prog[a.id]?.concluida).reduce((t, a) => t + (a.duracao_seg || 0), 0);
    if (!totalAulas(p)) return ''; if (!sg) return 'curso concluído';
    const h = Math.floor(sg / 3600), m = Math.round(sg % 3600 / 60); return 'faltam ' + (h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${Math.max(1, m)} min`); };
  const pct = p => totalAulas(p) ? Math.round(feitasDe(p) / totalAulas(p) * 100) : 0;
  const pctMod = m => m.aulas.length ? Math.round(m.aulas.filter(a => S.prog[a.id]?.concluida).length / m.aulas.length * 100) : 0;
  const ehAluna = () => [...S.acessos].some(id => id !== 'gratis');
  const oferta = p => (ehAluna() && p.preco_aluna && p.checkout_aluna_url) ? { preco: p.preco_aluna, url: p.checkout_aluna_url, aluna: true } : { preco: p.preco, url: p.checkout_url, aluna: false };
  const nomeAluna = () => (S.user?.user_metadata?.nome || S.user?.email?.split('@')[0] || '').split(' ')[0].replace(/^./, c => c.toUpperCase());

  /* ── VER COMO ALUNA (só admin): esconde o admin e finge ter só os módulos escolhidos ── */
  function abrirSimulacao() {
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal modal-envio" role="dialog"><div class="corpo"><button class="fechar" data-fechar>✕</button>
      <h2 class="poppins" style="font-size: 18px;color:var(--creme-titulo)">👀 Ver como aluna</h2>
      <p style="color:var(--texto2)">Marque o que essa aluna comprou. A Central vira exatamente o que ela vê: o resto fica bloqueado e o Admin some. Nada muda no banco.</p>
      <div class="sim-lista">${S.produtos.filter(p => p.id !== 'gratis' && p.status !== 'em-breve').map(p => `<label class="so-contas"><input type="checkbox" value="${p.id}" class="simP"> ${esc(p.nome)}</label>`).join('')}</div>
      <div class="acoes"><button class="btn btn-terra" data-sim-ok>Ver como aluna</button><button class="btn btn-fantasma" data-fechar>Cancelar</button></div></div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) v.remove(); });
  }
  function entrarSimulacao(ids) {
    S.real = { admin: S.admin, acessos: S.acessos };
    S.simula = true; S.admin = false; S.acessos = new Set(ids);
    document.querySelectorAll('.veu').forEach(v => v.remove()); location.hash = '#/home'; render();
  }
  function sairSimulacao() {
    if (!S.simula) return;
    S.admin = S.real.admin; S.acessos = S.real.acessos; S.simula = false; S.real = null; render();
  }
  const faixaSimulacao = () => S.simula ? `<div class="sim-faixa">👀 Você está vendo como uma aluna com: <b>${[...S.acessos].map(id => esc(produto(id)?.nome || id)).join(', ') || 'só conta grátis'}</b><button data-sim-sair>Voltar a ser admin</button></div>` : '';

  async function carregar() {
    const uid = S.user.id, email = (S.user.email || '').toLowerCase();
    if (!window.__CENTRAL_MOCK__) {
      const ap = await sb.rpc('registrar_aparelho', { p_id: APARELHO, p_nome: nomeAparelho() });
      if (ap.data === 'limite') throw Object.assign(new Error('limite de aparelhos'), { limite: true });
      try { const { data: fs } = await sb.auth.mfa.listFactors(); S.mfa = (fs?.totp || []).filter(f => f.status === 'verified'); } catch (_) { S.mfa = []; }
    }
    const [prods, adm, ac, pr, an, fv] = await Promise.all([
      sb.from('produtos').select('*, modulos(*, aulas(*))').order('ordem'),
      sb.from('central_admins').select('email').limit(1),
      sb.from('acessos').select('produto_id, ativo').eq('email', email),
      sb.from('progresso').select('aula_id, concluida, posicao_seg, nota').eq('user_id', uid),
      sb.from('anotacoes').select('aula_id, texto').eq('user_id', uid),
      sb.from('favoritos').select('aula_id').eq('user_id', uid),
    ]);
    if (prods.error) throw prods.error;
    S.produtos = (prods.data || []).map(p => ({
      ...p,
      modulos: (p.modulos || []).sort((a, b) => a.ordem - b.ordem).map(m => ({ ...m, aulas: (m.aulas || []).filter(a => a.publicada !== false).sort((a, b) => a.ordem - b.ordem) })),
    }));
    S.produtos.forEach((p, i) => { p.capa_url = arte(i); p.banner_url = null; p.modulos.forEach(m => { m.foto_url = arte(i); }); });
    S.admin = !!(adm.data && adm.data.length);
    // links protegidos (sql 020): 30% OFF só pra aluna, agenda só pra quem comprou
    const [la, lg] = await Promise.all([sb.from('produtos_aluna').select('*'), sb.from('produtos_agenda').select('*')]);
    (la.data || []).forEach(x => { const p = S.produtos.find(k => k.id === x.produto_id); if (p) p.checkout_aluna_url = x.checkout_aluna_url; });
    (lg.data || []).forEach(x => { const p = S.produtos.find(k => k.id === x.produto_id); if (p) p.agenda_url = x.agenda_url; });
    S.acessos = new Set((ac.data || []).filter(x => x.ativo).map(x => x.produto_id));
    S.prog = Object.fromEntries((pr.data || []).map(x => [x.aula_id, x]));
    // prévia (thumbnail) das aulas grátis e das aulas dos cursos que a aluna tem
    const livres = S.produtos.flatMap(p => p.modulos.flatMap(m => m.aulas.filter(a => a.gratis || p.id === 'gratis' || S.acessos.has(p.id))));
    if (livres.length) {
      const { data: cs } = await sb.from('aulas_conteudo').select('aula_id, panda_video_id, youtube_id').in('aula_id', livres.map(a => a.id));
      (cs || []).forEach(c => { const a = livres.find(x => x.id === c.aula_id); const pv = (c.panda_video_id || '').match(/[?&]v=([0-9a-f-]{36})/i);
        if (a) a.thumb = c.youtube_id ? `https://i.ytimg.com/vi/${encodeURIComponent(c.youtube_id)}/maxresdefault.jpg` : pv ? `https://cdn.pandavideo.com/vz-d88ad951-ad6/${pv[1]}/thumbnail.jpg` : null; });
    }
    S.notas = Object.fromEntries((an.data || []).map(x => [x.aula_id, x.texto]));
    S.favs = new Set((fv.data || []).map(x => x.aula_id));
    sb.from('interesses').select('produto_id').eq('email', email).then(r => { S.interesses = new Set((r.data || []).map(x => x.produto_id)); });
    S.pronto = true;
    const meta = S.user.user_metadata || {};
    sb.from('perfis').upsert({ user_id: uid, nome: meta.nome || null, arroba: meta.instagram || null, origem: 'cadastro' }, { onConflict: 'user_id', ignoreDuplicates: true }).then(() => {});
  }

  /* ── ENTRADA: criar conta / entrar / esqueci a senha ──────────── */
  const ERROS = [
    [/invalid login credentials/i, 'E-mail ou senha incorretos.'],
    [/email not confirmed/i, 'Falta confirmar o seu e-mail: abra o e-mail que mandamos e clique no link.'],
    [/already registered|already been registered|user already exists/i, 'Já existe uma conta com esse e-mail. Clique em "Entrar" (ou em "Esqueci minha senha").'],
    [/password should be at least|weak password/i, 'A senha precisa ter pelo menos 8 caracteres.'],
    [/rate limit|too many/i, 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.'],
    [/invalid email|unable to validate email/i, 'Confira o e-mail digitado.'],
  ];
  const traduz = m => (ERROS.find(([r]) => r.test(m || '')) || [, m])[1];
  let modoEntrada = 'criar';
  function telaLogin(msg = '', tipo = '') {
    document.body.classList.add('tela-cheia');
    document.getElementById('menu').innerHTML = '';
    const aba = (k, t) => `<button type="button" data-modo="${k}" class="${modoEntrada === k ? 'on' : ''}">${t}</button>`;
    const campos = {
      criar: `<label class="campo"><span>Seu nome</span><input id="cNome" required autocomplete="name" placeholder="Como você quer ser chamada"></label>
        <label class="campo"><span>Seu e-mail</span><input id="cEmail" type="email" required autocomplete="email" placeholder="o mesmo da sua compra, se já comprou"></label>
        <label class="campo"><span>Seu @ do Instagram</span><input id="cIg" autocomplete="off" placeholder="@seuperfil"></label>
        <label class="campo"><span>Crie uma senha</span><input id="cSenha" type="password" required minlength="8" autocomplete="new-password" placeholder="mínimo 8 caracteres"></label>
        <label class="aceite"><input id="cAceite" type="checkbox" required> <span>Li e aceito os <a href="#/termos" target="_blank" rel="noopener">Termos de uso</a> e a <a href="#/privacidade" target="_blank" rel="noopener">Política de privacidade</a>.</span></label>
        <button class="btn btn-terra cad-bt" type="submit">Criar minha conta grátis</button>`,
      entrar: `<label class="campo"><span>Seu e-mail</span><input id="cEmail" type="email" required autocomplete="email"></label>
        <label class="campo"><span>Sua senha</span><input id="cSenha" type="password" required autocomplete="current-password"></label>
        <button class="btn btn-terra cad-bt" type="submit">Entrar</button>
        <button type="button" class="link-esqueci" data-modo="esqueci">Esqueci minha senha</button>`,
      esqueci: `<label class="campo"><span>Seu e-mail</span><input id="cEmail" type="email" required autocomplete="email"></label>
        <button class="btn btn-terra cad-bt" type="submit">Receber link pra criar nova senha</button>`,
      novaSenha: `<label class="campo"><span>Nova senha</span><input id="cSenha" type="password" required minlength="8" autocomplete="new-password" placeholder="mínimo 8 caracteres"></label>
        <button class="btn btn-terra cad-bt" type="submit">Salvar nova senha</button>`,
    };
    const titulo = { criar: 'Crie sua conta na Central.', entrar: 'Que bom te ver de volta.', esqueci: 'Vamos criar uma senha nova.', novaSenha: 'Escolha sua nova senha.' }[modoEntrada];
    const texto = { criar: 'É grátis. Se você já comprou algum módulo, use o mesmo e-mail da compra: ele aparece liberado na hora.', entrar: 'Entre com o e-mail e a senha da sua conta.', esqueci: 'Digite o e-mail da sua conta. Mandamos um link pra você criar uma senha nova.', novaSenha: 'Depois de salvar, você já entra na Central.' }[modoEntrada];
    document.getElementById('app').innerHTML = `<div class="cadastro"><div class="cad-foto"><img src="img/lara-banner.png" alt="Lara Dam">${estrela()}${faixas(2)}</div>
      <div class="cad-form"><span class="chip chip-terra">Central da Lara</span>
        ${modoEntrada !== 'novaSenha' ? `<div class="abas-entrada">${aba('criar', 'Criar conta')}${aba('entrar', 'Entrar')}</div>` : ''}
        <h1>${titulo}</h1><p>${texto}</p>
        <form id="formEntrada" ${tipo === 'ok' ? 'hidden' : ''}>${campos[modoEntrada]}</form>
        <div class="cad-nota msg-${tipo}" id="msgLogin">${msg}</div>
        ${tipo === 'ok' ? `<button type="button" class="btn btn-fantasma cad-bt" data-modo="entrar">${modoEntrada === 'criar' ? 'Já confirmei, quero entrar' : 'Voltar pra entrar'}</button>` : ''}
        <p class="cad-legal"><a href="#/termos" target="_blank" rel="noopener">Termos de uso</a> · <a href="#/privacidade" target="_blank" rel="noopener">Privacidade</a></p>
        ${modoEntrada === 'criar' ? '<div class="cad-ganha"><span>✓ Aulas gratuitas</span><span>✓ Seus módulos liberados</span><span>✓ Progresso salvo</span></div>' : ''}
      </div></div>`;
    document.getElementById('formEntrada').addEventListener('submit', enviarEntrada);
  }
  async function enviarEntrada(e) {
    e.preventDefault();
    const v = id => (document.getElementById(id)?.value || '').trim();
    const bt = e.target.querySelector('button[type=submit]'); const txt = bt.textContent; bt.disabled = true; bt.textContent = 'Aguarde…';
    const volta = location.origin + location.pathname;
    let r;
    try {
      if (modoEntrada === 'criar') {
        r = await sb.auth.signUp({ email: v('cEmail').toLowerCase(), password: v('cSenha'), options: { emailRedirectTo: volta, data: { nome: v('cNome'), instagram: v('cIg').replace(/^@/, ''), aceite_termos: new Date().toISOString() } } });
        if (!r.error && r.data?.user && !r.data.session) {
          if ((r.data.user.identities || []).length === 0) { modoEntrada = 'entrar'; telaLogin('Já existe uma conta com esse e-mail. Entre com a sua senha, ou clique em "Esqueci minha senha".', 'aviso'); return; }
          telaLogin(`<b>Conta criada!</b> Falta só 1 passo: abra o e-mail que mandamos pra <b>${esc(v('cEmail'))}</b> e clique em <b>Confirmar</b>. Depois disso você entra direto. Olhe também o spam.`, 'ok'); return;
        }
      } else if (modoEntrada === 'entrar') {
        r = await sb.auth.signInWithPassword({ email: v('cEmail').toLowerCase(), password: v('cSenha') });
      } else if (modoEntrada === 'esqueci') {
        r = await sb.auth.resetPasswordForEmail(v('cEmail').toLowerCase(), { redirectTo: volta });
        if (!r.error) { telaLogin(`Pronto! Se existir uma conta com <b>${esc(v('cEmail'))}</b>, chega um e-mail com o link pra criar a senha nova.`, 'ok'); return; }
      } else if (modoEntrada === 'novaSenha') {
        r = await sb.auth.updateUser({ password: v('cSenha') });
        if (!r.error) { modoEntrada = 'entrar'; S.recuperando = false; toast('Senha nova salva ✓'); const { data } = await sb.auth.getSession(); iniciar(data.session); return; }
      }
    } catch (err) { r = { error: err }; }
    bt.disabled = false; bt.textContent = txt;
    if (r?.error) { const m = document.getElementById('msgLogin'); m.className = 'cad-nota msg-erro'; m.textContent = traduz(r.error.message); }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-modo]'); if (b && !S.pronto) { modoEntrada = b.dataset.modo; telaLogin(); } });

  /* Capas ilustradas (prévia): cor por curso, estrela da Central e faixas. Sem foto. */
  const PALETA = [['#D87058', '#FFF6DF', '#1B1B1B'], ['#1B1B1B', '#D87058', '#FFF6DF'], ['#E9B949', '#1B1B1B', '#FFF6DF'], ['#7D8F69', '#FFF6DF', '#1B1B1B'],
    ['#2F5D62', '#E9B949', '#FFF6DF'], ['#F3E6C4', '#D87058', '#1B1B1B'], ['#B9563F', '#F3E6C4', '#1B1B1B']];
  function arte(i) {
    const cor = ['#D87058', '#1B1B1B', '#E0A93B', '#7D8F69', '#2F5D62', '#B9563F'][i % 6];
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="none"><rect width="16" height="16" fill="${cor}"/></svg>`);
  }

  /* ── MENU ─────────────────────────────────────────────────────── */
  const MEUS = (new URLSearchParams(location.search).get('meus') || 'H').toUpperCase();
  function menu(rota) {
    const cursosRotas = ['home', 'minhas', 'continuar', 'gratis', 'loja', 'produto', 'aula'];
    const item = (r, i, t, extra = '') => `<a href="#/${r}" class="${rota === r || (r === 'home' && cursosRotas.includes(rota)) ? 'ativo' : ''}">${ic(i)}<span>${t}</span>${extra}</a>`;
    const breve = S.admin ? '<span class="bolinha" style="background:var(--creme);color:#1B1B1B">prévia</span>' : '<span class="bolinha" style="background:var(--sup2);color:var(--texto2)">em breve</span>';
    document.getElementById('menu').innerHTML = `
      <div class="marca-linha"><a href="#/home" class="marca">${estrela().replace('class="estrela ', 'style="color:#D87058" class="')}<div><b>Central<br>da Lara</b><small>área das alunas</small></div></a></div>
      <div class="menu-ferr"><button data-busca title="Buscar (⌘K)">🔎 <span>Buscar</span><kbd>⌘K</kbd></button><button data-sino title="Avisos">🔔<i class="sino-n" hidden></i></button><button class="tema-ic" data-tema title="${document.body.classList.contains('claro') ? 'Mudar pro escuro' : 'Mudar pro claro'}" aria-label="Mudar tema">${document.body.classList.contains('claro') ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'}</button></div>
      <nav>
        ${item('home', 'aulas', 'Cursos e aulas')}
        ${MEUS === 'D' ? S.produtos.filter(p => ehCurso(p) && S.acessos.has(p.id)).map(p => `<a href="#/produto/${p.id}" class="menu-curso ${rota === 'produto' ? '' : ''}"><img src="${esc(p.capa_url)}" alt=""><span>${esc(p.nome)}<small>${totalAulas(p) ? pct(p) + '% assistido' : 'aulas chegando'}</small></span></a>`).join('') : ''}
        ${item('prompts', 'prompts', 'Prompts', '<span class="bolinha">novo</span>')}
        ${item('comunidade', 'comu', 'Comunidade')}
        ${item('lives', 'continuar', 'Lives')}
        ${item('indica', 'elo', 'Leva Junto')}
        <div class="menu-mini">
          <a role="button" tabindex="0" style="cursor:pointer" data-tour="0">${ic('gratis')}<span>Comece por aqui</span></a>
          ${item('suporte', 'suporte', 'Ajuda e suporte')}
          ${S.admin ? item('admin', 'admin', 'Admin') : ''}
          ${S.admin ? `<a role="button" tabindex="0" style="cursor:pointer" data-sim-abrir>${ic('teatro')}<span>Ver como aluna</span></a>` : ''}
        </div>
      </nav>
      <a href="#/perfil" class="eu"><div class="av-letra">${esc(nomeAluna().slice(0, 1))}</div><div><b>${esc(nomeAluna())}</b><small>meu perfil</small></div></a>`;
  }

  /* ── PEÇAS ────────────────────────────────────────────────────── */
  function cardModulo(p, m, i, bloqueado) {
    const n = m.aulas.length, pc = pctMod(m);
    return `<div class="mod" data-prod="${p.id}" data-mod="${i}">
      <div class="capa"><img class="ft" src="${esc(m.foto_url || p.capa_url)}" alt="" loading="lazy">${faixas(i)}
        <span class="num">MÓDULO ${String(i + 1).padStart(2, '0')}</span><div class="tit">${esc(m.titulo)}</div>
        <div class="play"><span>${ic('play', 'fill="#fff" stroke="none"')}</span></div></div>
      <div class="rodape"><b>${esc(m.titulo)}</b><small>${n ? n + ' aulas' : 'em gravação'}${!bloqueado && n ? ' · ' + pc + '%' : ''}</small>
        ${!bloqueado && n ? `<div class="barra"><i style="width:${pc}%"></i></div>` : ''}</div></div>`;
  }
  const listaTitulos = p => `<div class="mod-lista" data-desbloquear="${p.id}"><small>Dentro deste módulo</small>${listaAulas(p).map(a => `<div><span>🔒</span>${esc(a.titulo)}</div>`).join('')}</div>`;
  const painelVenda = p => `<div class="painel-venda"><div class="lock">${cadeadoSvg}</div>
      <small class="pv-eyebrow">${esc(p.selo || '')} · ${totalAulas(p)} aulas</small>
      <ul>${(p.aprende || []).slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="pv-preco">${oferta(p).aluna ? `<small style="text-decoration:line-through">${brl(p.preco)}</small>` : ''}<b>${brl(oferta(p).preco)}</b><small>${oferta(p).aluna ? 'seu preço de aluna' : 'acesso liberado na hora'}</small></div>
      <button class="btn btn-terra" data-desbloquear="${p.id}">${ic('zap')} Desbloquear</button>
      <button class="pv-ver" data-desbloquear="${p.id}">ver as ${totalAulas(p)} aulas</button></div>`;
  function secaoProduto(p) {
    const tem = temAcesso(p.id), breve = p.status === 'em-breve';
    const meta = breve ? `Lançamento: ${esc(p.lancamento || 'em breve')} · com ${esc(p.professora)}` : `${p.modulos.length} módulos · ${totalAulas(p)} aulas · com ${esc(p.professora)}`;
    const chip = tem ? `<span class="chip chip-ok">${pct(p) === 100 ? 'Concluído' : 'Liberado'}</span>` : breve ? '<span class="chip chip-breve">Em breve</span>' : '<span class="chip chip-lock">Bloqueado</span>';
    const direita = tem ? `<a class="ver-tudo" href="#/produto/${p.id}">Ver todas as aulas ${ic('proxima', 'width="14"')}</a>`
      : breve ? '' : `<button class="btn btn-terra btn-p" data-desbloquear="${p.id}">${ic('zap')} Desbloquear</button>`;
    if (!p.modulos.length) return `<section class="secao breve"><div class="secao-cab"><div><h2>${esc(p.nome)} ${tem ? '<span class="chip chip-ok">Liberado</span>' : chip}</h2><div class="meta">${esc(p.sub || p.descricao || '')} · aulas em gravação</div></div>${tem ? '' : direita}</div></section>`;
    return `<section class="secao ${tem ? '' : breve ? 'breve' : 'bloqueada com-painel'}" id="sec-${p.id}">
      <div class="secao-cab"><div><h2>${esc(p.nome)} ${chip}</h2><div class="meta">${meta}</div></div>${direita}</div>
      <div class="area"><div class="trilho">${p.modulos.map((m, i) => cardModulo(p, m, i, !tem)).join('')}${!tem && !breve ? listaTitulos(p) : ''}</div>
        ${!tem && !breve ? painelVenda(p) : ''}
        ${breve ? `<div class="cadeado-flutua"><div class="lock">${cadeadoSvg}</div><div class="preco">${esc(p.sub || '')}</div></div>` : ''}</div></section>`;
  }
  function cardLand(a, tag) {
    const v = S.prog[a.id]; const pc = v?.concluida ? 100 : 0;
    return `<div class="land" data-aula="${a.id}"><div class="th"><img src="${esc(a.thumb || a.mod.foto_url || a.prod.capa_url)}" alt="" loading="lazy"><span class="dur">${dur(a.duracao_seg)}</span>
      ${tag ? `<span class="tag chip chip-terra">${tag}</span>` : ''}${pc ? `<div class="barra"><i style="width:${pc}%"></i></div>` : ''}</div>
      <b>${esc(a.titulo)}</b><small>${esc(a.prod.nome)} · ${esc(a.mod.titulo)}</small></div>`;
  }
  function paraContinuar() {
    return S.produtos.filter(p => p.id !== 'gratis' && S.acessos.has(p.id)).map(p => listaAulas(p).find(a => !S.prog[a.id]?.concluida)).filter(Boolean);
  }

  /* ── PÁGINAS DA ALUNA ─────────────────────────────────────────── */
  const cadeadoP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  function capaCinza(p) {
    const tem = S.acessos.has(p.id), br = p.status === 'em-breve', curso = ehCurso(p) && p.modulos.length;
    if (tem) return null;
    const as = listaAulas(p), n = as.length, am = curso ? as.find(a => a.gratis) : null;
    const ir = am ? `#/aula/${am.id}` : curso ? `#/produto/${p.id}` : null;
    const capa = `<span class="pv-img"><img src="${esc(p.capa_url)}" alt="" loading="lazy"><b class="nf-tit">${esc(p.nome)}</b><i class="pv-lock">${cadeadoP}</i></span>`;
    const topo = ir ? `<a class="pv-capa-link" href="${ir}" aria-label="${esc(p.nome)}">${capa}</a>` : `<button class="pv-capa-link" data-desbloquear="${p.id}" aria-label="${esc(p.nome)}">${capa}</button>`;
    const info = br || !p.preco ? '<span class="nf-meta">em breve</span>'
      : `<span class="nf-meta">${n ? n + ' aulas' : ''}${n && am ? ' · ' : ''}${am ? `<a href="${ir}">1ª grátis</a>` : ''}</span><button class="nf-preco" data-desbloquear="${p.id}"><b>${brl(oferta(p).preco)}</b><span>Desbloquear →</span></button>`;
    return `<div class="pv-capa sem nf">${topo}${info}</div>`;
  }
  function capaPrat(p) {
    { const nv = capaCinza(p); if (nv) return nv; }
    const tem = S.acessos.has(p.id), br = p.status === 'em-breve', curso = ehCurso(p) && p.modulos.length;
    const pc = tem && totalAulas(p) ? pct(p) : null;
    const img = `<span class="pv-img"><img src="${esc(p.capa_url)}" alt="" loading="lazy"><b class="pv-tit">${esc(p.nome)}</b>${tem ? '' : `<i class="pv-lock">${cadeadoP}</i>`}</span>`;
    const amostra = !tem && curso ? listaAulas(p).find(a => a.gratis) : null;
    const topo = (tem || curso) ? `<a class="pv-capa-link" href="#/${amostra ? 'aula/' + amostra.id : 'produto/' + p.id}">${img}<span class="pv-nome">${esc(p.nome)}</span></a>`
      : `<button class="pv-capa-link" data-desbloquear="${p.id}">${img}<span class="pv-nome">${esc(p.nome)}</span></button>`;
    const pe = pc !== null ? `<span class="pv-prog"><span class="pv-c-barra"><i style="width:${pc}%"></i></span><small>${pc}%</small></span>`
      : tem ? '' : br ? '<span class="pv-pe">em breve</span>' : p.preco ? (amostra ? `<a class="pv-amostra" href="#/aula/${amostra.id}">▶ 1ª aula grátis</a>` : '<span class="pv-amostra vazio" aria-hidden="true"></span>') + `<button class="pv-venda" data-desbloquear="${p.id}"><b>${brl(oferta(p).preco)}</b><i>Desbloquear</i></button>` : '';
    return `<div class="pv-capa ${tem ? '' : 'sem'}">${topo}${pe}</div>`;
  }
  function pgHome() {
    const cursos = S.produtos.filter(ehCurso);
    const meus = cursos.filter(p => S.acessos.has(p.id));
    const outros = cursos.filter(p => !S.acessos.has(p.id) && p.status !== 'em-breve');
    const breve = cursos.filter(p => p.status === 'em-breve');
    const extras = S.produtos.filter(p => ehServico(p) || ehMaterial(p));
    const cont = paraContinuar()[0];
    const gratis = produto('gratis');
    const cadeado = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    const capa = p => capaPrat(p);
    const aulaCapa = a => `<button class="pv-capa" data-aula="${a.id}"><span class="pv-img"><img src="${esc(a.thumb || a.mod.foto_url || a.prod.capa_url)}" alt="" loading="lazy"><b class="pv-tit">${esc(a.titulo)}</b></span><span class="pv-nome">${esc(a.titulo)}</span><span class="pv-pe">${a.prod.id === 'gratis' ? 'grátis · ' : ''}${dur(a.duracao_seg)}</span></button>`;
    const aulaYt = a => `<button class="pv-yt" data-aula="${a.id}"><span class="pv-yt-img"><img src="${esc(a.thumb || a.mod.foto_url || a.prod.capa_url)}" alt="" loading="lazy"><i>${dur(a.duracao_seg)}</i>${S.prog[a.id]?.concluida ? '<u>assistida</u>' : ''}</span><b>${esc(a.titulo)}</b><small>grátis</small></button>`;
    const ytBreve = () => `<div class="pv-yt breve"><span class="pv-yt-img"><em>${ic('play', 'fill="currentColor" stroke="none"')}</em><i>em breve</i></span><b>Aula nova chegando</b><small>grátis</small></div>`;
    const ferrs = SECOES.filter(([k, , d]) => d && k !== 'outro').map(([k, , d, cor, em]) => `<a class="pv-ferr" href="#/prompts" data-ferr="${k}"><span style="background:${cor}">${em}</span><b>${esc(CATS[k].replace(/^\S+\s/, m => /[a-zà-ú]/i.test(m) ? m : ''))}</b><small>${esc(d)}</small></a>`);
    const prat = (t, itens) => itens.length ? `<section class="pv-prat"><h2>${t}</h2><div class="pv-fila">${itens.join('')}</div></section>` : '';
    const slides = [`<div class="slide slide-html"><div class="banner pv-banner">${rabisco()}${estrela('e1')}${estrela('e2')}
      <div class="txt"><div class="eyebrow">Oi, ${esc(nomeAluna())}</div><h1>Central da Lara</h1></div></div></div>`];
    cursos.filter(p => p.banner_url).sort((a, b) => (S.acessos.has(b.id) ? 1 : 0) - (S.acessos.has(a.id) ? 1 : 0)).forEach(p => {
      const tem = S.acessos.has(p.id);
      const acao = tem ? `<a class="btn btn-creme" href="#/produto/${p.id}">${ic('play', 'fill="currentColor" stroke="none"')} Assistir</a>`
        : p.status === 'em-breve' ? `<button class="btn btn-creme" data-desbloquear="${p.id}">Saber mais</button>` : `<button class="btn btn-terra" data-desbloquear="${p.id}">Desbloquear por ${brl(oferta(p).preco)}</button>`;
      slides.push(`<div class="slide"><img src="${esc(p.banner_url)}" alt="${esc(p.nome)}"><div class="slide-acao">${acao}</div></div>`);
    });
    const topo = `<div class="carrossel pv-carrossel" id="carrossel"><div class="slides">${slides.join('')}</div>
      ${slides.length > 1 ? `<button class="seta-c esq" data-slide="-1" aria-label="Anterior">${ic('anterior')}</button><button class="seta-c dir" data-slide="1" aria-label="Próximo">${ic('proxima')}</button><div class="pontos">${slides.map((_, i) => `<i data-ponto="${i}" class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div>`;
    const primeira = gratis && listaAulas(gratis).find(a => !S.prog[a.id]?.concluida);
    const alvo = cont || primeira;
    const pcAlvo = alvo ? pct(alvo.prod) : 0;
    const nMod = alvo ? alvo.prod.modulos.indexOf(alvo.mod) + 1 : 0;
    const bora = alvo ? `<h1 class="pv-bora"><em>oi, ${esc(nomeAluna())}!</em> ${cont ? `bora pro módulo ${nMod}?` : 'bora começar?'}</h1>` : '';
    const trilha = alvo && alvo.prod.modulos.length > 1 ? `<span class="pv-trilha" title="módulo ${nMod} de ${alvo.prod.modulos.length}">${alvo.prod.modulos.map(m => `<i class="${m === alvo.mod ? 'agora' : pctMod(m) === 100 ? 'ok' : ''}"></i>`).join('')}</span>` : '';
    const contCard = alvo ? `<a class="pv-cont2" href="#/aula/${alvo.id}"><img src="${esc(alvo.thumb || alvo.mod.foto_url || alvo.prod.capa_url)}" alt="">
      <span class="pv-c-txt"><small>${cont ? 'Continuar assistindo' : 'Comece por aqui'}</small><b>${esc(alvo.titulo)}</b><em>${esc(alvo.prod.nome)}${trilha ? ` · módulo ${nMod} de ${alvo.prod.modulos.length}` : ''}</em>${trilha}</span>
      <span class="pv-c-pct"><strong>${pcAlvo}%</strong><span class="pv-c-barra"><i style="width:${pcAlvo}%"></i></span></span>
      <span class="pv-c-play">${ic('play', 'fill="currentColor" stroke="none"')}</span></a>` : '';
    return `<div class="pagina pv">${topo}${contCard}
      ${meus.filter(p => totalAulas(p) && pct(p) === 100).map(p => `<div class="pv-cert"><span>🎓</span><div><b>Você terminou ${esc(p.nome)}!</b><small>Seu certificado está pronto, com o seu nome.</small></div><button class="btn btn-terra btn-p" data-certificado="${p.id}">Pegar meu certificado</button></div>`).join('')}
      ${meusBloco(meus.length ? meus : S.admin ? cursos.filter(p => totalAulas(p)) : [])}
      ${gratis ? prat('Aulas gratuitas', listaAulas(gratis).map(aulaYt).concat([ytBreve(), ytBreve(), ytBreve()])) : ''}
      ${prat('Suas ferramentas', ferrs)}
      ${prat('Minhas favoritas', [...S.favs].map(acharAula).filter(Boolean).map(aulaCapa))}
      ${prat('Pra você ir além', outros.map(p => capa(p)))}
      ${prat('Com a Lara', extras.map(p => capa(p)))}
      ${prat('Chegando em 2027', breve.map(p => capa(p)))}</div>`;
  }
  function meusBloco(meus) {
    if (!meus.length) return '';
    const tiles = p => { const as = listaAulas(p);
      return as.length ? as.map((a, i) => `<a class="pv-yt" href="#/aula/${a.id}"><span class="pv-yt-img"><img src="${esc(a.mod.foto_url || p.capa_url)}" alt="" loading="lazy"><i>${dur(a.duracao_seg)}</i>${S.prog[a.id]?.concluida ? '<u>assistida</u>' : ''}</span><b>${i + 1}. ${esc(a.titulo)}</b><small>${esc(a.mod.titulo)}</small></a>`)
        : p.modulos.map((m, i) => `<a class="pv-yt" href="#/produto/${p.id}"><span class="pv-yt-img"><img src="${esc(m.foto_url || p.capa_url)}" alt="" loading="lazy"><i>módulo ${i + 1}</i></span><b>${esc(m.titulo)}</b><small>aulas chegando</small></a>`); };
    const prox = p => listaAulas(p).find(a => !S.prog[a.id]?.concluida);
    const botao = p => { const a = prox(p); return a ? `<a class="btn btn-terra" href="#/aula/${a.id}">${ic('play', 'fill="currentColor" stroke="none"')} ${feitasDe(p) ? 'Continuar' : 'Começar'}: ${esc(a.titulo)}</a>` : `<a class="btn btn-creme" href="#/produto/${p.id}">Ver o curso</a>`; };
    if (MEUS === 'D') return '';
    const proxA = p => prox(p) || listaAulas(p)[0];
    const anel = (v, t = 64) => `<svg class="mc-anel" width="${t}" height="${t}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(127,127,127,.25)" stroke-width="3"/><circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--terra)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${v} 100" transform="rotate(-90 18 18)"/><text x="18" y="21" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">${v}%</text></svg>`;
    const trilhaMods = p => `<div class="mc-trilha">${p.modulos.map((m, i) => `<a href="#/produto/${p.id}" title="Módulo ${i + 1} · ${esc(m.titulo)}"><i style="width:${pctMod(m)}%"></i></a>`).join('')}</div>`;
    if (MEUS === 'E') return `<section class="pv-prat"><h2>Desbloqueados</h2>${meus.map(p => { const a = proxA(p); return `<div class="mc-e">
      <a class="mc-e-img" href="#/produto/${p.id}"><img src="${esc(p.banner_url || p.capa_url)}" alt=""></a>
      <div class="mc-info"><small>${esc(p.selo || 'Seu curso')}</small><h3>${esc(p.nome)}</h3><p>${p.modulos.length} módulos · ${totalAulas(p)} aulas · ${falta(p)}</p>
        <div class="mc-pct"><strong>${pct(p)}%</strong><span class="pv-c-barra"><i style="width:${pct(p)}%"></i></span></div>
        ${a ? `<a class="mc-prox" href="#/aula/${a.id}"><img src="${esc(a.mod.foto_url || p.capa_url)}" alt=""><span><small>${feitasDe(p) ? 'continuar' : 'começar'}</small><b>${esc(a.titulo)}</b></span><em>${ic('play', 'fill="currentColor" stroke="none"')}</em></a>` : ''}</div></div>`; }).join('')}</section>`;
    if (MEUS === 'F') return `<section class="pv-prat"><h2>Desbloqueados</h2>${meus.map(p => `<div class="mc-f">
      <a href="#/produto/${p.id}"><img src="${esc(p.capa_url)}" alt=""></a>
      <div class="mc-info"><small>${esc(p.selo || 'Seu curso')}</small><h3>${esc(p.nome)}</h3><p>${totalAulas(p)} aulas · ${falta(p)}</p>
        <div class="mc-mods">${p.modulos.map((m, i) => `<a href="#/produto/${p.id}">${pctMod(m) === 100 ? '✓ ' : ''}${i + 1}. ${esc(m.titulo)}</a>`).join('')}</div>${botao(p)}</div>
      ${anel(pct(p), 110)}</div>`).join('')}</section>`;
    if (MEUS === 'G') return `<section class="pv-prat"><h2>Desbloqueados</h2>${meus.map(p => { const a = proxA(p); return `<div class="mc-g">
      <div class="mc-g-topo"><a href="#/produto/${p.id}"><img src="${esc(p.capa_url)}" alt=""></a>
        <div class="mc-info"><small>${esc(p.selo || 'Seu curso')}</small><h3>${esc(p.nome)}</h3><p>${feitasDe(p)} de ${totalAulas(p)} aulas · ${falta(p)}</p>${trilhaMods(p)}
          <div class="mc-g-leg">${p.modulos.map((m, i) => `<span>${i + 1}</span>`).join('')}</div></div>
        ${a ? `<a class="mc-g-prox" href="#/aula/${a.id}"><span class="pv-yt-img"><img src="${esc(a.mod.foto_url || p.capa_url)}" alt=""><i>${dur(a.duracao_seg)}</i></span><small>próxima aula</small><b>${esc(a.titulo)}</b></a>` : ''}</div></div>`; }).join('')}</section>`;
    if (MEUS === 'H') return `<section class="pv-prat"><h2>Desbloqueados</h2>${meus.map(p => { const a = proxA(p); return `<div class="mc-h">
      <div class="mc-h-txt"><small>${esc(p.nome)}</small><h3>Você está em <em>${pct(p)}%</em> do curso</h3><p>${falta(p)} · ${feitasDe(p)} de ${totalAulas(p)} aulas</p>${botao(p)}</div>
      <a class="mc-h-img${a && a.thumb ? ' com-foto' : ''}" href="${a ? '#/aula/' + a.id : '#/produto/' + p.id}"><img src="${esc((a && a.thumb) || p.banner_url || p.capa_url)}" alt=""><span>${ic('play', 'fill="currentColor" stroke="none"')}</span>${a ? `<b class="mc-h-aula"><small>${feitasDe(p) ? 'continuar de onde parou' : 'primeira aula'}</small>${esc(a.titulo)}</b>` : ''}</a>
      <div class="mc-h-mods">${p.modulos.map((m, i) => `<div><span>Módulo ${i + 1} · ${esc(m.titulo)}</span><span class="pv-c-barra"><i style="width:${pctMod(m)}%"></i></span><small>${pctMod(m)}%</small></div>`).join('')}</div></div>`; }).join('')}</section>`;
    if (MEUS === 'B') return `<section class="pv-prat"><h2>Desbloqueados</h2>${meus.map(p => `<div class="mc-largo">
      <a href="#/produto/${p.id}"><img src="${esc(p.capa_url)}" alt=""></a>
      <div class="mc-info"><small>${esc(p.selo || 'Seu curso')}</small><h3>${esc(p.nome)}</h3><p>${p.modulos.length} módulos · ${totalAulas(p)} aulas${totalAulas(p) ? ' · ' + falta(p) : ''}</p>
        <div class="mc-pct"><strong>${pct(p)}%</strong><span class="pv-c-barra"><i style="width:${pct(p)}%"></i></span></div>
        <div class="mc-mods">${p.modulos.map((m, i) => `<a href="#/produto/${p.id}">${i + 1}. ${esc(m.titulo)}</a>`).join('')}</div>
        ${botao(p)}</div></div>`).join('')}</section>`;
    if (MEUS === 'C') return meus.map(p => `<section class="pv-prat"><h2>${esc(p.nome)} <small class="mc-sub">${pct(p)}% assistido</small></h2>${
      (listaAulas(p).length ? p.modulos.slice(0, 3) : [null]).map((m, i) => `${m ? `<div class="mc-mod">Módulo ${i + 1} · ${esc(m.titulo)}</div>` : ''}<div class="pv-fila">${m ? m.aulas.map(a => tiles({ ...p, modulos: [{ ...m, aulas: [a] }] })[0].replace(/<b>1\./, '<b>')).join('') : tiles(p).join('')}</div>`).join('')}
      ${p.modulos.length > 3 && listaAulas(p).length ? `<a class="mc-tudo" href="#/produto/${p.id}">ver os ${p.modulos.length} módulos ›</a>` : ''}</section>`).join('');
    // A (padrão): banner do curso + carrossel das aulas
    return `<section class="pv-prat"><h2>Desbloqueados</h2>${meus.map(p => `<div class="mc-banner">
      <img src="${esc(p.banner_url || p.capa_url)}" alt="">
      <div class="mc-b-txt"><h3>${esc(p.nome)}</h3><p>${feitasDe(p)} de ${totalAulas(p)} aulas · ${pct(p)}%${totalAulas(p) ? ' · ' + falta(p) : ''}</p><span class="pv-c-barra"><i style="width:${pct(p)}%"></i></span>${botao(p)}</div></div>
      <div class="pv-fila mc-fila">${tiles(p).join('')}</div>`).join('')}</section>`;
  }
  const seletorMeus = () => `<div class="mc-seletor">Meus cursos: ${['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map(k => `<a class="${MEUS === k ? 'on' : ''}" href="?meus=${k}${location.hash}">${k}</a>`).join('')}</div>`;
  const rabisco = () => `<svg class="rabisco" viewBox="0 0 400 200" fill="none" stroke="#D87058" stroke-linecap="round"><path d="M20 150 L380 40" stroke-width="16"/><path d="M60 180 L390 85" stroke-width="5"/><path d="M200 20 q 40 30 90 -6" stroke-width="4"/></svg>`;

  function pgProduto(id) {
    const p = produto(id); if (!p) return pg404();
    return pgCurso(p);
    return `<div class="pagina">
      ${p.banner_url ? `<div class="hero-banner"><img src="${esc(p.banner_url)}" alt="${esc(p.nome)}"></div>` : `<div class="hero-prod"><img src="${esc(p.capa_url)}" alt=""><span class="chip chip-ok" style="align-self:flex-start">${esc(p.selo || 'Liberado')}</span><h1>${esc(p.nome)}</h1><div style="color:#d4d4d8;max-width:560px">${esc(p.descricao || '')}</div></div>`}
      <div class="prog-geral solta"><div class="barra"><i style="width:${pct(p)}%"></i></div><span>${feitasDe(p)} de ${totalAulas(p)} aulas · ${pct(p)}%</span>${totalAulas(p) ? (pct(p) === 100 ? `<button class="btn btn-terra btn-p" data-certificado="${p.id}">🎓 Pegar meu certificado</button>` : `<small class="cert-dica">🎓 Conclua todas as aulas pra ganhar o certificado</small>`) : ''}</div>
      ${p.modulos.length ? p.modulos.map((m, i) => `<div class="modulo-bloco ${i === 0 || (pctMod(m) < 100 && pctMod(m) > 0) ? 'aberto' : ''}">
        <header data-toggle><img src="${esc(m.foto_url || p.capa_url)}" alt=""><div><small>MÓDULO ${String(i + 1).padStart(2, '0')}</small><h3>${esc(m.titulo)}</h3><small>${m.aulas.length} aulas · ${pctMod(m)}% concluído</small></div><span class="seta">${ic('seta', 'width="20"')}</span></header>
        <div class="linhas">${m.aulas.map((a, j) => `<div class="linha-aula" data-aula="${a.id}"><span class="n">${j + 1}</span><span class="t">${esc(a.titulo)}</span><span class="d">${dur(a.duracao_seg)}</span><span class="check ${S.prog[a.id]?.concluida ? 'on' : ''}" data-check="${a.id}"></span></div>`).join('')}</div></div>`).join('')
        : '<div class="card" style="margin-top:20px"><h3>As aulas estão sendo gravadas</h3><p>Assim que a primeira sair, ela aparece aqui e você recebe um aviso.</p></div>'}</div>`;
  }

  const livre = a => a.gratis || temAcesso(a.prod.id) || a.idx === 0;
  function pgCurso(p) {
    const tem = temAcesso(p.id), br = p.status === 'em-breve', of = oferta(p);
    const lista = listaAulas(p);
    const hero = `<div class="pc-hero"><img src="${esc(p.capa_url)}" alt="">
      <div class="pc-info"><small>${esc(p.selo || '')}</small><h1>${esc(p.nome)}</h1>
        <p>${p.modulos.length} módulos · ${totalAulas(p)} aulas</p>
        ${tem ? `<div class="pv-prog grande"><span class="pv-c-barra"><i style="width:${pct(p)}%"></i></span><small>${pct(p)}%</small></div><small class="pc-falta">${falta(p)}</small>
          ${pct(p) === 100 ? `<button class="btn btn-terra" data-certificado="${p.id}">🎓 Pegar meu certificado</button>` : ''}
          ${lista[0] ? `<a class="btn btn-creme" href="#/aula/${(lista.find(a => !S.prog[a.id]?.concluida) || lista[0]).id}">${ic('play', 'fill="currentColor" stroke="none"')} ${pct(p) ? 'Continuar' : 'Começar'}</a>` : ''}`
        : br ? '<p><b>Em breve</b></p>'
        : `<div class="pc-venda"><b>${brl(of.preco)}</b><button class="btn btn-terra" data-desbloquear="${p.id}">${ic('zap')} Desbloquear</button></div>
           ${lista[0] ? `<a class="pc-gratis" href="#/aula/${lista[0].id}">${ic('play', 'fill="currentColor" stroke="none"')} Assistir a primeira aula grátis</a>` : ''}`}
      </div></div>`;
    let n = 0;
    const mods = p.modulos.map((m, i) => `<section class="pc-mod"><h2><span>Módulo ${i + 1}</span>${esc(m.titulo)}</h2>
      ${m.aulas.map(a => { const x = { ...a, prod: p, idx: n++ }; const ok = livre(x);
        return `<${ok ? `a href="#/aula/${a.id}"` : `button data-desbloquear="${p.id}"`} class="pc-aula ${ok ? '' : 'trava'}">
          <span class="n">${x.idx + 1}</span><span class="t">${esc(a.titulo)}${!tem && ok ? ' <em>grátis</em>' : ''}</span><span class="d">${dur(a.duracao_seg)}</span>
          <span class="ic">${ok ? (S.prog[a.id]?.concluida ? '✓' : ic('play', 'fill="currentColor" stroke="none"')) : cadeadoP}</span></${ok ? 'a' : 'button'}>`; }).join('')}</section>`).join('');
    return `<div class="pagina pv pc">${hero}${mods || '<p class="sub-pag" style="margin-top:20px">As aulas estão sendo gravadas.</p>'}</div>`;
  }
  function pgAula(id) {
    const a = acharAula(id); if (!a) return pg404();
    if (!livre(a)) { setTimeout(() => abrirModal(a.prod.id), 50); return pgCurso(a.prod); }
    const ant = a.lista[a.idx - 1], prox = a.lista[a.idx + 1];
    const feita = !!S.prog[id]?.concluida, nota = S.prog[id]?.nota || 0;
    const dono = a.prod.id === 'gratis' || temAcesso(a.prod.id);
    const travada = x => !dono && !livre({ ...x, prod: a.prod, idx: a.lista.findIndex(y => y.id === x.id) });
    const cad = '<span class="cad-lat"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>';
    const grupos = a.prod.modulos.map((m, mi) => `<div class="gm">Módulo ${mi + 1} · ${esc(m.titulo)}</div>` + m.aulas.map(x => travada(x)
      ? `<div class="item-lat trava" data-desbloquear="${a.prod.id}" title="Aula bloqueada">${cad}<img src="${esc(m.foto_url || a.prod.capa_url)}" alt=""><div class="t">${esc(semEmoji(x.titulo))}<small>${dur(x.duracao_seg)}</small></div></div>` : `
      <div class="item-lat ${x.id === id ? 'atual' : ''}" data-aula="${x.id}">${!dono && x.id === id ? '<span class="tag-gratis">grátis</span>' : `<span class="check ${S.prog[x.id]?.concluida ? 'on' : ''}" data-check="${x.id}"></span>`}<img src="${esc(x.thumb || m.foto_url || a.prod.capa_url)}" alt=""><div class="t">${esc(semEmoji(x.titulo))}<small>${dur(x.duracao_seg)}</small></div></div>`).join('')).join('');
    setTimeout(() => carregarConteudo(id), 0);
    return `<div class="pagina">
      <div class="migalha"><a href="#/home">Home</a> › ${a.prod.id === 'gratis' ? '<a href="#/gratis">Aulas gratuitas</a>' : `<a href="#/produto/${a.prod.id}">${esc(a.prod.nome)}</a>`}${a.mod.titulo !== a.prod.nome ? ` › <span>${esc(a.mod.titulo)}</span>` : ''}</div>
      ${dono ? '' : `<div class="pv-faixa"><div><b>Gostou? Essa aula é uma amostra grátis de ${esc(a.prod.nome)}.</b><span>Pra assistir as ${a.lista.length} aulas completas, desbloqueie o curso${a.prod.preco ? ' por ' + brl(oferta(a.prod).preco) : ''}.</span></div><button class="btn btn-terra btn-p" data-desbloquear="${a.prod.id}">${ic('zap')} Desbloquear</button></div>`}
      <div class="player-wrap"><div>
        <div class="video" id="video"><img src="${esc(a.thumb || a.mod.foto_url || a.prod.capa_url)}" alt=""><div class="lousa"><h2>${esc(a.titulo)}</h2><p>Carregando o vídeo…</p></div></div>
        <div class="info-aula"><div><div class="mod-nome">${esc(a.mod.titulo)} · aula ${a.idx + 1} de ${a.lista.length}</div><h1>${esc(a.titulo)}</h1></div>
          <div class="direita">
            <button class="bt-ic ${S.favs.has(id) ? 'on' : ''}" data-fav="${id}" title="Favoritar">${S.favs.has(id) ? '♥' : '♡'}</button>
            <button class="bt-ic" data-teatro title="Modo teatro">${ic('teatro')}</button>
            ${dono ? `<div class="estrelas" title="Avalie esta aula">${[1, 2, 3, 4, 5].map(n => `<button data-nota="${n}" class="${n <= nota ? 'on' : ''}">★</button>`).join('')}</div>
            <button class="btn ${feita ? 'btn-fantasma' : 'btn-terra'} btn-p" data-concluir="${id}">${feita ? '✓ Concluída' : 'Marcar como concluída'}</button>` : ''}
          </div></div>
        <div style="display:flex;gap:10px;margin-top:16px">
          ${ant ? `<a class="btn btn-fantasma btn-p" href="#/aula/${ant.id}">${ic('anterior')} Anterior</a>` : ''}
          ${prox ? (travada(prox) ? `<button class="pv-prox-trava" data-desbloquear="${a.prod.id}"><span class="cad-lat">🔒</span><span><small>Próxima aula</small><b>${esc(prox.titulo)}</b></span><span class="btn btn-terra btn-p">${ic('zap')} Desbloquear${a.prod.preco ? ' por ' + brl(oferta(a.prod).preco) : ''}</span></button>` : `<a class="btn btn-fantasma btn-p" href="#/aula/${prox.id}" style="margin-left:auto">Próxima ${ic('proxima')}</a>`) : ''}</div>
        <div class="caixa" id="materiais" hidden></div>
        <div class="caixa"><h3>📝 Minhas anotações</h3><p style="color:var(--texto2);font-size: 14px">Só você vê. Ficam guardadas nesta aula.</p>
          <textarea class="notas" id="txtNota" placeholder="Anote o que quer lembrar desta aula…">${esc(S.notas[id] || '')}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><small style="color:var(--texto2)" id="notaSalva">${S.notas[id] ? '✓ salva' : ''}</small><button class="btn btn-fantasma btn-p" data-salvar-nota="${id}">Salvar anotação</button></div></div>
        ${ponte(a)}
      </div>
      <aside class="lateral-aulas"><header><b>${esc(a.prod.nome)}</b>${dono ? `<small style="color:var(--texto2)">${feitasDe(a.prod)} de ${totalAulas(a.prod)} concluídas</small><div class="barra"><i style="width:${pct(a.prod)}%"></i></div>` : `<small style="color:var(--texto2)">1 aula liberada · ${a.lista.length - 1} bloqueadas</small>`}</header>
        <div class="rolagem">${grupos}</div></aside></div></div>`;
  }
  // Fim da aula grátis: card do módulo pago relacionado (coluna aulas.leva_para)
  function ponte(a) {
    const p = a.leva_para && produto(a.leva_para);
    if (!p || a.prod.id !== 'gratis') return '';
    if (temAcesso(p.id)) return `<div class="ponte"><div><small>Você já tem</small><h3>${esc(p.nome)}</h3><p>Continue de onde parou: as aulas completas estão liberadas pra você.</p></div><a class="btn btn-creme" href="#/produto/${p.id}">${ic('play', 'fill="currentColor" stroke="none"')} Ir pro módulo</a></div>`;
    const of = oferta(p);
    return `<div class="ponte"><img src="${esc(p.capa_url)}" alt=""><div><small>Gostou da aula? O passo a passo completo está aqui</small><h3>${esc(p.nome)}</h3><p>${totalAulas(p)} aulas${(p.aprende || [])[0] ? ' · ' + esc(p.aprende[0]) : ''}</p></div>
      <div class="ponte-acao">${of.aluna ? `<small style="text-decoration:line-through">${brl(p.preco)}</small>` : ''}<b>${brl(of.preco)}</b><button class="btn btn-terra" data-desbloquear="${p.id}">${ic('zap')} Desbloquear</button></div></div>`;
  }
  async function carregarConteudo(id) {
    const { data } = await sb.from('aulas_conteudo').select('*').eq('aula_id', id).maybeSingle();
    const v = document.getElementById('video'); if (!v) return;
    const url = data?.panda_video_id ? (data.panda_video_id.startsWith('http') ? data.panda_video_id : null)
      : data?.youtube_id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(data.youtube_id)}?rel=0&modestbranding=1` : null;
    if (url) v.innerHTML = `<iframe src="${esc(url)}" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`;
    else { const p = v.querySelector('.lousa p'); if (p) p.textContent = 'O vídeo desta aula entra em breve.'; }
    const mats = Array.isArray(data?.materiais) ? data.materiais : [];
    // PDFs guardados no cofre (bucket privado 'materiais'): link temporário de 1 hora, só pra quem tem acesso
    const arqs = mats.filter(m => m.arquivo && !m.url);
    if (arqs.length) {
      const { data: assin } = await sb.storage.from('materiais').createSignedUrls(arqs.map(m => m.arquivo), 3600);
      (assin || []).forEach((x, i) => { if (x.signedUrl) arqs[i].url = x.signedUrl; });
    }
    const box = document.getElementById('materiais');
    const sobre = (data?.descricao || '').trim();
    if (box && (mats.length || data?.prompt || sobre)) {
      box.hidden = false;
      box.innerHTML = `${sobre ? `<h3>Sobre esta aula</h3><div class="aula-sobre">${sobre.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}</div>` : ''}${mats.length || data?.prompt ? '<h3>Materiais e links</h3>' : ''}${mats.filter(m => m.url).map(m => `<div class="material">${(m.arquivo || /\.pdf($|\?)/i.test(m.url)) ? '📄' : '🔗'} ${esc(m.nome || 'Material')}<a class="btn btn-fantasma btn-p" href="${esc(m.url)}" target="_blank" rel="noopener">Abrir</a></div>`).join('')}
        ${data?.prompt ? `<div class="material">✨ Prompt da aula<button class="btn btn-fantasma btn-p" data-copiar-prompt>Copiar</button></div>` : ''}`;
      box.dataset.prompt = data?.prompt || '';
    }
  }

  function pgMinhas() {
    const meus = S.produtos.filter(p => (ehCurso(p) || ehMaterial(p)) && S.acessos.has(p.id));
    const favs = [...S.favs].map(acharAula).filter(Boolean);
    const notas = Object.keys(S.notas).filter(k => S.notas[k]).map(acharAula).filter(Boolean);
    if (!meus.length && !favs.length) return `<div class="pagina"><h1 class="titulo-pag">Minhas aulas</h1><div class="card" style="margin-top:20px;text-align:center;padding:40px"><h3>Você ainda não tem nenhum módulo neste e-mail</h3><p>Se você comprou com outro e-mail, fale com o suporte que a gente junta as duas contas.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:16px"><a class="btn btn-terra" href="#/gratis">Aulas gratuitas</a><a class="btn btn-fantasma" href="#/suporte">Suporte</a></div></div></div>`;
    const cont = paraContinuar();
    return `<div class="pagina"><h1 class="titulo-pag">Minhas aulas</h1>
      ${cont.length ? `<section class="secao" style="margin-top:20px"><div class="secao-cab"><div><h2>Continuar assistindo</h2></div></div><div class="trilho">${cont.map(a => cardLand(a)).join('')}</div></section>` : ''}
      <p class="sub-pag" style="margin-top:24px">Tudo o que você já desbloqueou.</p>
      <div class="trilho" style="margin-top:20px;flex-wrap:wrap">${meus.map(p => `<a class="mod" href="#/produto/${p.id}" style="width:220px"><div class="capa"><img class="ft" src="${esc(p.capa_url)}" alt="">${faixas(1)}<div class="tit">${esc(p.nome)}</div><div class="play"><span>${ic('play', 'fill="#fff" stroke="none"')}</span></div></div>
        <div class="rodape"><b>${esc(p.nome)}</b><small>${totalAulas(p) ? `${feitasDe(p)} de ${totalAulas(p)} aulas · ${pct(p)}%` : 'aulas em gravação'}</small><div class="barra"><i style="width:${pct(p)}%"></i></div></div></a>`).join('')}</div>
      ${favs.length ? `<section class="secao"><div class="secao-cab"><div><h2>♥ Minhas favoritas</h2></div></div><div class="trilho">${favs.map(a => cardLand(a)).join('')}</div></section>` : ''}
      ${notas.length ? `<section class="secao"><div class="secao-cab"><div><h2>📝 Aulas com anotação</h2></div></div><div class="grade">${notas.map(a => `<a class="card" href="#/aula/${a.id}"><small style="color:var(--terra);font-weight:700;font-size: 12px">${esc(a.prod.nome)}</small><h3 style="margin-top:4px">${esc(a.titulo)}</h3><p>${esc(S.notas[a.id].slice(0, 120))}</p></a>`).join('')}</div></section>` : ''}</div>`;
  }
  const pgContinuar = () => { const c = paraContinuar(); return `<div class="pagina"><h1 class="titulo-pag">Continuar assistindo</h1><p class="sub-pag">A próxima aula de cada módulo seu.</p><div class="trilho" style="margin-top:20px;flex-wrap:wrap">${c.length ? c.map(a => cardLand(a)).join('') : '<p class="sub-pag">Nada pela metade por aqui.</p>'}</div></div>`; };
  const pgGratis = () => { const g = produto('gratis'); return `<div class="pagina"><h1 class="titulo-pag">Aulas gratuitas</h1><p class="sub-pag">Liberadas pra qualquer pessoa com conta.</p><div class="trilho" style="margin-top:20px;flex-wrap:wrap">${g ? listaAulas(g).map(a => cardLand(a, S.prog[a.id]?.concluida ? 'Assistida' : 'Grátis')).join('') : ''}</div></div>`; };
  function pgLoja() {
    const prat = (t, itens) => itens.length ? `<section class="pv-prat"><h2>${t}</h2><div class="pv-fila">${itens.map(capaPrat).join('')}</div></section>` : '';
    const cursos = S.produtos.filter(ehCurso);
    return `<div class="pagina pv"><h1 class="titulo-pag">Loja</h1>
      ${prat('Cursos', cursos.filter(p => p.status !== 'em-breve'))}
      ${prat('Com a Lara', S.produtos.filter(p => ehServico(p) || ehMaterial(p)))}
      ${prat('Chegando em 2027', cursos.filter(p => p.status === 'em-breve'))}</div>`;
  }
  // Linha compacta (mentoria, análise, contratos): clica e abre os detalhes
  function linhaExtra(p) {
    const tem = S.acessos.has(p.id), breve = p.status === 'em-breve', avisar = S.interesses.has(p.id), of = oferta(p);
    const acao = tem ? (ehMaterial(p) ? `<a class="btn btn-creme btn-p" href="#/produto/${p.id}">Abrir</a>` : `<a class="btn btn-creme btn-p" href="${esc(p.agenda_url || '#/suporte')}" ${p.agenda_url ? 'target="_blank" rel="noopener"' : ''}>📅 Agendar meu horário</a>`)
      : breve ? (avisar ? '<span class="chip chip-ok">✓ Você vai ser avisada primeiro</span>' : `<button class="btn btn-terra btn-p" data-avisar="${p.id}">🔔 Quero ser avisada</button>`)
      : `<button class="btn btn-terra btn-p" data-desbloquear="${p.id}">${ic('zap')} ${ehServico(p) ? 'Quero agendar' : 'Comprar'}</button>`;
    const preco = !breve && p.preco ? `<b class="ex-preco">${brl(of.preco)}</b>` : '';
    return `<details class="ex-linha"><summary><img src="${esc(p.capa_url)}" alt="" loading="lazy"><div class="ex-tit"><b>${esc(p.nome)}</b><small>${esc(p.selo || '')}${p.sub ? ' · ' + esc(p.sub) : ''}</small></div>
        <span class="chip ${tem ? 'chip-ok' : breve ? 'chip-breve' : 'chip-terra'}">${tem ? 'Comprado' : breve ? 'Em breve' : 'Disponível'}</span>${preco}<span class="ex-seta">${ic('seta', 'width="18"')}</span></summary>
      <div class="ex-corpo"><p>${esc(p.descricao || '')}</p>${(p.aprende || []).length ? `<ul class="lista">${p.aprende.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="ex-acao">${acao}</div></div></details>`;
  }
  function blocoExtras(lista, titulo, sub) {
    return lista.length ? `<section class="secao"><div class="secao-cab"><div><h2>${titulo}</h2>${sub ? `<div class="meta">${sub}</div>` : ''}</div></div><div class="ex-lista">${lista.map(linhaExtra).join('')}</div></section>` : '';
  }
  function pgPerfil() {
    const meus = S.produtos.filter(p => p.id !== 'gratis' && S.acessos.has(p.id));
    return `<div class="pagina"><h1 class="titulo-pag">Meu perfil</h1><a class="ver-tudo" style="margin-top:8px" href="#/minhas">Minhas aulas, favoritas e anotações ›</a>
      <div class="card" style="margin-top:20px;max-width:640px"><h3>${esc(nomeAluna())}</h3><p>${esc(S.user.email)}</p>
        <p style="margin-top:12px">Módulos liberados: <b style="color:#fff">${meus.length ? meus.map(p => esc(p.nome)).join(', ') : 'nenhum ainda'}</b></p>
        <p>Aulas concluídas: <b style="color:#fff">${Object.values(S.prog).filter(x => x.concluida).length}</b></p>
        <button class="btn btn-fantasma btn-p" style="margin-top:16px" data-sair>${ic('sair')} Sair da conta</button></div>
      ${blocoSeguranca()}</div>`;
  }

  /* ── SEGURANÇA DA CONTA: 2FA, aparelhos, excluir conta ─────────── */
  function blocoSeguranca() {
    if (S.simula) return '';
    if (X.aparelhos === undefined) { X.aparelhos = null; sb.from('aparelhos').select('*').eq('user_id', S.user.id).order('ultimo_uso', { ascending: false }).then(r => { X.aparelhos = r.data || []; if (rotaAtual()[0] === 'perfil') render(false); }); }
    const tem2fa = (S.mfa || []).length > 0, pago = ehAluna();
    return `${!S.admin ? '' : `<div class="card" style="margin-top:16px;max-width:640px"><h3>🔐 Código do celular (2FA)</h3>
        <p>${tem2fa ? '<b style="color:#86efac">Ligado.</b> Pra entrar, além da senha, você digita o código do app autenticador.' : 'Só pra admin: além da senha, pede o código do app autenticador (Google Authenticator ou Senhas do iPhone). Depois de ligado, o Admin só abre com o código.'}${!tem2fa ? ' <b style="color:#fbbf24">Ligue isto.</b>' : ''}</p>
        ${tem2fa ? '<button class="btn btn-fantasma btn-p" style="margin-top:12px" data-mfa-desligar>Desligar o código</button>' : '<button class="btn btn-terra btn-p" style="margin-top:12px" data-mfa-ligar>Ligar o código do celular</button>'}</div>`}
      ${!pago || S.admin ? '' : `<div class="card" style="margin-top:16px;max-width:640px"><h3>📱 Meus aparelhos</h3>
        <p>Seus módulos pagos abrem em até 3 aparelhos. Aparelho que fica 30 dias sem usar sai sozinho. Trocou de celular? Fala com o suporte.</p>
        ${X.aparelhos === null ? '<p>Carregando…</p>' : (X.aparelhos || []).map(a => `<div class="material">${a.aparelho_id === APARELHO ? '🟢' : '⚪'} ${esc(a.nome || 'Aparelho')} <small style="color:var(--texto2);margin-left:6px">${a.aparelho_id === APARELHO ? 'este aparelho · ' : ''}último uso ${dataBR(a.ultimo_uso)}</small></div>`).join('') || '<p>Nenhum aparelho registrado ainda.</p>'}</div>`}
      <div class="card" style="margin-top:16px;max-width:640px"><h3>Seus dados</h3>
        <p>Leia os <a href="#/termos" style="color:var(--terra)">Termos de uso</a> e a <a href="#/privacidade" style="color:var(--terra)">Política de privacidade</a>. Você pode excluir sua conta quando quiser: apagamos perfil, progresso, anotações, favoritas e mensagens da comunidade. Os registros de compra ficam guardados porque a lei fiscal exige.</p>
        <button class="btn btn-fantasma btn-p" style="margin-top:12px;color:#fca5a5" data-excluir-conta>Excluir minha conta</button></div>`;
  }
  async function ligar2fa() {
    try {
      const { data: todos } = await sb.auth.mfa.listFactors();
      for (const f of (todos?.all || []).filter(f => f.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: f.id });
      const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Celular ' + new Date().toLocaleDateString('pt-BR') + ' ' + Math.random().toString(36).slice(2, 6) });
      if (error) { toast('Não deu: ' + error.message); return; }
      veu(`<h2 class="poppins" style="font-size: 26px;color:var(--creme-titulo)">Ligar o código do celular</h2>
        <p><b>1.</b> Abra o app autenticador no celular (Google Authenticator, Authy ou Senhas do iPhone) e escaneie:</p>
        <div style="background:#fff;border-radius: 14px;padding:12px;width:fit-content;margin:12px 0"><img src="${esc(data.totp.qr_code)}" alt="QR code" width="180" height="180"></div>
        <p style="font-size: 14px;color:var(--texto2)">Não consegue escanear? Digite esta chave no app: <code style="user-select:all">${esc(data.totp.secret)}</code></p>
        <p style="margin-top:12px"><b>2.</b> Digite o código de 6 números que aparece no app:</p>
        <label class="campo"><input id="cod2fa" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>
        <button class="btn btn-terra btn-p" style="margin-top:12px" data-mfa-confirmar="${esc(data.id)}">Confirmar e ligar</button>`);
      setTimeout(() => document.getElementById('cod2fa')?.focus(), 50);
    } catch (err) { toast('Não deu: ' + (err.message || err)); }
  }
  async function confirmar2fa(factorId) {
    const code = (document.getElementById('cod2fa')?.value || '').replace(/\D/g, '');
    if (code.length !== 6) { toast('Digite os 6 números'); return; }
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code });
    if (error) { toast('Código não confere. Veja o código novo no app e tente de novo.'); return; }
    const { data: fs } = await sb.auth.mfa.listFactors(); S.mfa = (fs?.totp || []).filter(f => f.status === 'verified');
    fecharVeus(); toast('Código do celular ligado 🔐'); render(false);
  }
  async function desligar2fa() {
    if (!confirm('Desligar o código do celular? Sua conta fica protegida só pela senha.')) return;
    for (const f of (S.mfa || [])) { const { error } = await sb.auth.mfa.unenroll({ factorId: f.id }); if (error) { toast('Não deu: ' + error.message); return; } }
    S.mfa = []; toast('Código desligado'); render(false);
  }
  function excluirConta() {
    veu(`<h2 class="poppins" style="font-size: 26px;color:var(--creme-titulo)">Excluir minha conta</h2>
      <p>Isso apaga de vez seu perfil, progresso, anotações, favoritas, certificados e mensagens da comunidade. <b>Não dá pra desfazer.</b></p>
      <p>Seus módulos comprados continuam ligados ao seu e-mail: se criar uma conta nova com ele, eles voltam.</p>
      <label class="campo" style="margin-top:12px"><span>Pra confirmar, escreva EXCLUIR</span><input id="txtExcluir" autocomplete="off"></label>
      <button class="btn btn-terra btn-p" style="margin-top:12px" data-excluir-confirmar>Excluir de vez</button>`);
  }
  async function confirmarExclusao() {
    if ((document.getElementById('txtExcluir')?.value || '').trim().toUpperCase() !== 'EXCLUIR') { toast('Escreva EXCLUIR pra confirmar'); return; }
    const { data, error } = await sb.rpc('excluir_minha_conta');
    if (error || data !== 'ok') { toast(data === 'admin' ? 'Conta de admin não pode ser excluída por aqui.' : 'Não consegui excluir agora. Fala com o suporte.'); return; }
    await sb.auth.signOut(); location.hash = ''; location.reload();
  }

  /* ── TELAS DE PROTEÇÃO: código do celular e limite de aparelhos ── */
  function telaCodigo(msg = '') {
    document.body.classList.add('tela-cheia'); document.getElementById('menu').innerHTML = '';
    document.getElementById('app').innerHTML = `<div class="cadastro"><div class="cad-foto"><img src="img/lara-banner.png" alt="Lara Dam">${estrela()}${faixas(2)}</div>
      <div class="cad-form"><span class="chip chip-terra">Central da Lara</span><h1>Digite o código do celular.</h1>
        <p>Abra o app autenticador e digite o código de 6 números da Central.</p>
        <form id="formCodigo"><label class="campo"><input id="cod2faLogin" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" required></label>
          <button class="btn btn-terra cad-bt" type="submit">Entrar</button></form>
        <div class="cad-nota msg-erro">${esc(msg)}</div>
        <button type="button" class="link-esqueci" data-sair>Sair e entrar com outra conta</button></div></div>`;
    setTimeout(() => document.getElementById('cod2faLogin')?.focus(), 50);
    document.getElementById('formCodigo').addEventListener('submit', async e => {
      e.preventDefault();
      const code = document.getElementById('cod2faLogin').value.replace(/\D/g, '');
      const { data: fs } = await sb.auth.mfa.listFactors(); const f = (fs?.totp || []).find(x => x.status === 'verified');
      if (!f) { telaCodigo('Não achei o código ligado nesta conta.'); return; }
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code });
      if (error) { telaCodigo('Código não confere. Espere o próximo código e tente de novo.'); return; }
      const { data } = await sb.auth.getSession(); S.pronto = false; S.user = null; iniciar(data.session);
    });
  }
  function telaLimite() {
    document.body.classList.add('tela-cheia'); document.getElementById('menu').innerHTML = '';
    document.getElementById('app').innerHTML = `<div class="cadastro"><div class="cad-foto"><img src="img/lara-banner.png" alt="Lara Dam">${estrela()}${faixas(2)}</div>
      <div class="cad-form"><span class="chip chip-terra">Central da Lara</span><h1>Sua conta já está em 3 aparelhos.</h1>
        <p>Pra proteger o seu acesso, a Central abre em até 3 aparelhos por conta. Aparelho que fica 30 dias sem usar sai sozinho.</p>
        <p>Trocou de celular ou de computador? Chama o suporte que a gente libera rapidinho.</p>
        <a class="btn btn-terra cad-bt" href="https://instagram.com/eilaradam" target="_blank" rel="noopener">Chamar o suporte</a>
        <button type="button" class="link-esqueci" data-sair>Sair</button></div></div>`;
  }

  /* ── TERMOS E PRIVACIDADE (abrem sem login) ───────────────────── */
  const CONTATO = 'contato@ugcmanager.com.br';
  const pgTermos = () => `<div class="pagina legal"><h1 class="titulo-pag">Termos de uso</h1><p class="sub-pag">Atualizado em 13/12/2026</p>
    <div class="card" style="margin-top:20px;max-width:760px">
    <h3>1. O que é a Central</h3><p>A Central da Lara é a área das alunas dos cursos da Lara Dam: aulas, prompts, materiais, lives e comunidade. Criar conta é grátis. Os módulos pagos são comprados pela Kiwify e liberados no e-mail da compra.</p>
    <h3>2. Sua conta é só sua</h3><p>O acesso é pessoal e intransferível. Não compartilhe sua senha. Os módulos pagos abrem em até 3 aparelhos por conta. Se percebermos uso compartilhado, o acesso pode ser suspenso.</p>
    <h3>3. O conteúdo é protegido</h3><p>Aulas, prompts, modelos de portfólio e materiais são protegidos por direito autoral. Você pode usar tudo no seu próprio trabalho. Não pode copiar, revender, repassar, publicar ou gravar a tela pra distribuir. Isso vale também pra prompts e sites de modelo.</p>
    <h3>4. Comunidade</h3><p>Respeito sempre. Não é permitido spam, golpe, venda de produtos alheios, discurso de ódio nem expor outras pessoas. Mensagens podem ser apagadas e contas silenciadas.</p>
    <h3>5. Compras e reembolso</h3><p>Pagamento, nota e reembolso são feitos pela Kiwify, dentro do prazo de 7 dias garantido pelo Código de Defesa do Consumidor. No reembolso, o acesso ao módulo é retirado.</p>
    <h3>6. Resultados</h3><p>Os cursos ensinam o método da Lara. Resultados dependem da aplicação de cada aluna e não são garantidos.</p>
    <h3>7. Mudanças</h3><p>Podemos atualizar a Central e estes termos. Mudanças importantes são avisadas no sininho da Central.</p>
    <h3>8. Contato</h3><p>${CONTATO}</p></div></div>`;
  const pgPrivacidade = () => `<div class="pagina legal"><h1 class="titulo-pag">Política de privacidade</h1><p class="sub-pag">Atualizada em 13/12/2026 · segue a LGPD (Lei 13.709/2018)</p>
    <div class="card" style="margin-top:20px;max-width:760px">
    <h3>Quais dados guardamos</h3><p>Nome, e-mail, @ do Instagram, senha (guardada embaralhada, ninguém consegue ler), módulos comprados, progresso nas aulas, anotações, favoritas, certificados, mensagens na comunidade e os aparelhos onde a conta foi aberta (tipo de aparelho e navegador).</p>
    <h3>O que NÃO guardamos</h3><p>CPF, telefone, endereço e dados de cartão. O pagamento acontece na Kiwify, que tem a própria política.</p>
    <h3>Pra que usamos</h3><p>Pra liberar seus módulos, salvar seu progresso, emitir certificado, proteger sua conta e mandar e-mails da Central (acesso, senha e avisos dos cursos).</p>
    <h3>Com quem compartilhamos</h3><p>Só com os serviços que fazem a Central funcionar: Supabase (banco de dados), Kiwify (pagamentos), Resend (envio de e-mail) e a plataforma de vídeo. Nunca vendemos seus dados.</p>
    <h3>Seus direitos</h3><p>Você pode ver, corrigir e excluir seus dados. Pra excluir, vá em Meu perfil e clique em Excluir minha conta. Os registros de compra ficam guardados pelo prazo que a lei fiscal exige.</p>
    <h3>Segurança</h3><p>Banco com regras de acesso por pessoa, senha mínima de 8 caracteres, código do celular pra admin (2FA) e limite de aparelhos nos módulos pagos.</p>
    <h3>Contato</h3><p>Dúvidas sobre seus dados: ${CONTATO}</p></div></div>`;
  function telaLegal() {
    document.body.classList.add('tela-cheia'); document.getElementById('menu').innerHTML = '';
    const r = rotaAtual()[0];
    document.getElementById('app').innerHTML = (r === 'termos' ? pgTermos() : pgPrivacidade()) + '<div class="pagina"><a class="btn btn-terra" href="#/">Voltar</a></div>';
    scrollTo(0, 0);
  }
  async function carregarZap() {
    const { data } = await sb.from('config').select('valor').eq('chave', 'whatsapp_suporte').maybeSingle();
    const a = document.getElementById('zapSup'), t = document.getElementById('zapEspera'); if (!a) return;
    const ns = String(data?.valor ?? '').split(',').map(x => x.replace(/\D/g, '')).filter(x => x.length >= 12);
    if (ns.length) {
      a.href = 'https://wa.me/' + ns[0]; a.hidden = false; t.remove();
      ns.slice(1).forEach((n, i) => { const b = a.cloneNode(true); b.removeAttribute('id'); b.href = 'https://wa.me/' + n; b.className = 'btn btn-fantasma btn-p'; b.style.marginLeft = '8px'; b.textContent = 'Outro número'; a.after(b); });
    }
    else t.textContent = 'O WhatsApp de suporte entra aqui em breve. Enquanto isso, chama no Instagram @eilaradam.';
  }
  const pgSuporte = () => `<div class="pagina"><h1 class="titulo-pag">Suporte</h1><p class="sub-pag">Comprou e não apareceu? Comprou com outro e-mail? Fala com a gente.</p>
    <div class="card" style="margin-top:20px;max-width:640px"><h3>Fale com o suporte</h3><p>Mande o e-mail da compra e o print do comprovante. A gente libera o mais rápido possível.</p>
      ${[...S.acessos].some(id => id !== 'gratis') || S.admin
        ? (setTimeout(carregarZap, 0), `<a id="zapSup" class="btn btn-terra btn-p" style="margin-top:14px" target="_blank" rel="noopener" hidden>Chamar no WhatsApp</a><p id="zapEspera" style="margin-top:14px;color:var(--texto2)">Carregando o contato…</p>`)
        : `<p style="margin-top:14px;color:var(--texto2)">O WhatsApp de suporte é liberado pra quem já é aluna. Comprou com outro e-mail? Chama no Instagram:</p><a class="btn btn-fantasma btn-p" style="margin-top:10px" href="https://instagram.com/eilaradam" target="_blank" rel="noopener">Chamar no Instagram</a>`}</div></div>`;
  /* ── PROMPTS ──────────────────────────────────────────────────── */
  const semEmoji = t => (t || '').replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '');
  const PR = { lista: null, textos: {}, cat: 'todos', busca: '', so: '', grupo: '' };
  async function carregarPrompts() {
    const [v, t] = await Promise.all([
      sb.from('prompts').select('*').order('ordem').order('criado_em'),
      sb.from('prompts_texto').select('*'),
    ]);
    PR.erro = v.error?.message || '';
    PR.lista = v.data || [];
    PR.textos = Object.fromEntries((t.data || []).map(x => [x.prompt_id, x.texto]));
    // O link do site ao vivo fica junto do texto (protegido): só chega pra quem tem o módulo
    PR.demos = Object.fromEntries((t.data || []).filter(x => x.demo_url).map(x => [x.prompt_id, x.demo_url]));
    PR.demoNoTexto = (t.data || []).some(x => 'demo_url' in x);
  }
  const promptLivre = x => x.id in PR.textos && (!S.simula || (x.publicado && (!x.produto_id || S.acessos.has(x.produto_id))));
  // Seções da página (ordem = ordem na tela). Cada uma vira uma faixa que roda pro lado.
  const SECOES = [
    ['modelos', '🎨 Modelos de portfólio', 'Escolha o estilo, veja o site no ar e copie o prompt.', '#D87058', '🎨'],
    ['portfolio', 'Prompts avançados de portfólio', 'Ajustes, painel de admin, domínio, publicar e resgates.', '#3B2A2A', '🧩'],
    ['edicao', 'Prompts de edição de vídeo', 'Kit de edição, animações, Raio-X e regras pro Claude.', '#1F3A44', '🎬'],
    ['direct', 'Prompts de Direct no automático', 'ManyChat do zero e o que a Meta pede pra liberar a API.', '#2F4A2B', '💬'],
    ['prospeccao', 'Prompts de prospecção', 'Achar marcas, montar a lista e escrever a abordagem.', '#5A2A27', '🔎'],
    ['conteudo', 'Prompts de conteúdo', 'Bio, posicionamento e pauta da semana.', '#6B4E1F', '🗓️'],
    ['roteiro', 'Prompts de roteiro', 'Roteiro pra marca, ganchos e aprovação.', '#2B2B3F', '📝'],
    ['manager', 'Prompts do Manager', '', '#3F2B3A', '📊'],
    ['outro', 'Outros prompts', '', '#1B1B1B', '✨'],
  ];
  const CATS = Object.fromEntries([['todos', 'Todos'], ...SECOES.map(([k, t]) => [k, t.replace(/^Prompts (de |do |avançados de )?/, '').replace(/^./, c => c.toUpperCase())])]);
  CATS.portfolio = 'Portfólio avançado';
  const secao = k => SECOES.find(s => s[0] === k) || SECOES[SECOES.length - 1];
  const EMOJIS = [[/raio-x/i, '🩻'], [/anima/i, '🎞️'], [/foto/i, '📸'], [/gancho|legenda/i, '🪝'], [/roteiro/i, '📝'], [/github|publicar|resgate/i, '🚀'], [/domínio/i, '🌐'], [/rls|banco|tranc/i, '🔒'], [/celular/i, '📱'], [/sos/i, '🆘'], [/e-mail/i, '✉️'], [/linkedin/i, '💼'], [/planilha|achar marcas|e-commerce|crescendo/i, '🔎'], [/pacote|black|venda/i, '🏷️'], [/follow/i, '🔁'], [/bio/i, '✍️'], [/widget|pauta/i, '🗓️'], [/manychat|dm/i, '💬'], [/privacidade/i, '📜'], [/instalar|kit/i, '🧰'], [/nuvem/i, '☁️'], [/papel/i, '📄'], [/admin|painel|aba/i, '🗂️'], [/capa/i, '🖼️'], [/nicho|organizar/i, '🗃️'], [/frase|conex/i, '🤝'], [/inscri/i, '📨'], [/regras/i, '📏'], [/vídeos, números|personaliz/i, '✨'], [/ajuste|encurtar/i, '✂️'], [/esqueleto/i, '🦴']];
  const emojiDe = x => (EMOJIS.find(([r]) => r.test(x.titulo)) || [, secao(x.categoria)[4]])[1];
  function capaArte(x, i) {
    const [, , , cor] = secao(x.categoria);
    return `<div class="arte" style="--cor:${cor}">${faixas(i)}${estrela('arte-estrela')}<span class="arte-emoji">${emojiDe(x)}</span><span class="arte-tag">${esc(x.ferramenta || 'Prompt')}</span></div>`;
  }
  function cardPromptReal(x, i = 0) {
    const ok = promptLivre(x), pr = x.produto_id && produto(x.produto_id);
    return `<div class="card prompt-arte ${ok ? '' : 'travado-m'}" ${!x.publicado ? 'style="opacity:.55"' : ''}>
      <button class="arte-bt" ${ok ? `data-ver-prompt="${x.id}"` : `data-desbloquear="${esc(x.produto_id)}"`}>${capaArte(x, i)}</button>
      <div class="modelo-info"><div style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip ${ok ? (pr ? 'chip-ok' : 'chip-terra') : 'chip-lock'}">${pr ? (ok ? '✓ ' : '🔒 ') + esc(pr.nome) : 'Grátis'}</span>${!x.publicado ? '<span class="chip chip-breve">rascunho</span>' : ''}</div>
        <h3>${esc(semEmoji(x.titulo))}</h3>${x.descricao ? `<p class="resumo">${esc(x.descricao)}</p>` : ''}
        <div class="pe">${ok ? `<button class="pv-ver" data-ver-prompt="${x.id}">ver o prompt</button><button class="btn btn-terra btn-p" data-copiar-p="${x.id}">${ic('copiar')} Copiar</button>` : `<span></span><button class="btn btn-terra btn-p" data-desbloquear="${esc(x.produto_id)}">🔒 Libera com o módulo</button>`}</div>
        ${S.admin ? `<div style="text-align:right;margin-top:6px"><button class="pv-ver" data-editar-p="${x.id}">editar</button></div>` : ''}</div></div>`;
  }
  function cardModelo(x) {
    const ok = promptLivre(x), demo = ok ? (PR.demos[x.id] || x.demo_url) : null;
    const capa = `<img src="${esc(x.capa_url)}" alt="${esc(semEmoji(x.titulo))}" loading="lazy">`;
    return `<div class="card modelo-card ${ok ? '' : 'travado-m'}">
      ${demo ? `<a class="modelo-capa" href="${esc(demo)}" target="_blank" rel="noopener">${capa}<span>Ver ao vivo ↗</span></a>`
        : `<button class="modelo-capa" data-desbloquear="${esc(x.produto_id)}">${capa}<span>🔒 ${ok ? 'Site ao vivo em breve' : 'Ver ao vivo libera com o módulo'}</span></button>`}
      <div class="modelo-info"><div style="display:flex;gap:6px;flex-wrap:wrap">${x.grupo ? `<span class="chip chip-lock">${esc(x.grupo)}</span>` : ''}${!ok ? '<span class="chip chip-lock">🔒 Portfólio</span>' : ''}${!x.publicado ? '<span class="chip chip-breve">rascunho</span>' : ''}</div>
        <h3>${esc(semEmoji(x.titulo))}</h3>${x.descricao ? `<p class="resumo">${esc(x.descricao)}</p>` : ''}
        <div class="pe">${ok ? `${demo ? `<a class="pv-ver" href="${esc(demo)}" target="_blank" rel="noopener">ver o site</a>` : '<span></span>'}<button class="btn btn-terra btn-p" data-copiar-p="${x.id}">${ic('copiar')} Copiar prompt</button>` : `<span></span><button class="btn btn-terra btn-p" data-desbloquear="${esc(x.produto_id)}">🔒 Libera com o módulo</button>`}</div>
        ${S.admin ? `<div style="text-align:right;margin-top:6px"><button class="pv-ver" data-editar-p="${x.id}">editar</button></div>` : ''}</div></div>`;
  }
  const cardQualquer = (x, i) => x.capa_url ? cardModelo(x) : cardPromptReal(x, i);
  function pgPrompts() {
    if (!PR.lista) { carregarPrompts().then(() => render(false)); return '<div class="pagina"><h1 class="titulo-pag">Prompts</h1><p class="sub-pag">Carregando…</p></div>'; }
    const q = PR.busca.toLowerCase();
    const usadas = new Set(PR.lista.map(x => SECOES.some(s => s[0] === x.categoria) ? x.categoria : 'outro'));
    const catDe = x => SECOES.some(s => s[0] === x.categoria) ? x.categoria : 'outro';
    const abas = Object.entries(CATS).filter(([k]) => k === 'todos' || usadas.has(k));
    const grupos = PR.cat === 'modelos' ? [...new Set(PR.lista.filter(x => x.categoria === 'modelos' && x.grupo).map(x => x.grupo))] : [];
    const lista = PR.lista.filter(x => (PR.cat === 'todos' || catDe(x) === PR.cat) && (!PR.grupo || PR.cat !== 'modelos' || x.grupo === PR.grupo) && (!PR.so || (PR.so === 'meus' ? promptLivre(x) : !promptLivre(x))) && (!q || (x.titulo + ' ' + (x.descricao || '') + ' ' + (x.grupo || '')).toLowerCase().includes(q)));
    const livres = PR.lista.filter(promptLivre).length;
    let corpo;
    if (!PR.lista.length) corpo = '<div class="card" style="margin-top:20px;text-align:center;padding:40px"><h3>Os prompts estão chegando</h3><p>Em breve todos os prompts das aulas ficam aqui, prontos pra copiar.</p></div>';
    else if (PR.cat === 'todos') corpo = SECOES.map(([k, t, sub]) => {
      const itens = lista.filter(x => catDe(x) === k); if (!itens.length) return '';
      return `<section class="secao"><div class="secao-cab"><div><h2>${esc(t)}</h2><div class="meta">${itens.length} ${k === 'modelos' ? 'estilos' : 'prompts'}${sub ? ' · ' + esc(sub) : ''}</div></div>${itens.length > 3 ? `<button class="ver-tudo" data-cat-p="${k}">Ver todos ${ic('proxima', 'width="14"')}</button>` : ''}</div>
        <div class="trilho">${itens.slice(0, 12).map(cardQualquer).join('')}</div></section>`;
    }).join('') || '<p class="sub-pag" style="margin-top:20px">Nada encontrado.</p>';
    else {
      const [, t, sub] = secao(PR.cat);
      corpo = `<div class="secao-cab" style="margin-top:22px"><div><h2>${esc(t)}</h2>${sub ? `<div class="meta">${esc(sub)}</div>` : ''}</div><button class="ver-tudo" data-cat-p="todos">${ic('anterior', 'width="14"')} Voltar pra todos</button></div>
        ${grupos.length ? `<div class="grupos-m">${['', ...grupos].map(g => `<button data-grupo-m="${esc(g)}" class="${PR.grupo === g ? 'on' : ''}">${g ? esc(g) : 'Todos os estilos'}</button>`).join('')}</div>` : ''}
        ${PR.cat === 'modelos' ? '<p class="sub-pag" style="margin-top:10px">Clique na capa pra ver o site funcionando. Escolheu? Copie o prompt e cole no Claude Code: ele monta o seu portfólio nesse estilo, com os seus dados.</p>' : ''}
        <div class="grade grade-modelos">${lista.map(cardQualquer).join('') || '<p class="sub-pag">Nada encontrado.</p>'}</div>`;
    }
    return `<div class="pagina"><h1 class="titulo-pag">Prompts</h1><p class="sub-pag">Copie, cole no Claude (ou na IA que você usa) e troque o que estiver entre [colchetes]. ${livres} de ${PR.lista.length} liberados pra você.</p>
      ${PR.erro ? `<div class="aviso-trava"><span>Erro: ${esc(PR.erro)}</span></div>` : ''}
      <div class="abas-prompt">${abas.map(([k, t]) => `<button data-cat-p="${k}" class="${PR.cat === k ? 'on' : ''}">${esc(t)}</button>`).join('')}${S.admin ? `<button class="enviar" data-novo-p>+ Novo prompt</button>` : ''}</div>
      <div class="adm-filtros" style="margin-top:16px"><input class="adm-busca" id="buscaP" placeholder="Buscar (ex.: portfólio, legenda, gancho, ManyChat)" value="${esc(PR.busca)}">
        <select id="soP"><option value="">Todos</option><option value="meus" ${PR.so === 'meus' ? 'selected' : ''}>Só os liberados pra mim</option><option value="travados" ${PR.so === 'travados' ? 'selected' : ''}>Só os bloqueados</option></select><small>${lista.length} resultado(s)</small></div>
      ${corpo}</div>`;
  }
  function verPrompt(id) {
    const x = PR.lista.find(p => p.id === id); if (!x) return;
    if (!promptLivre(x)) { abrirModal(x.produto_id); return; }
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal modal-envio" role="dialog"><div class="corpo"><button class="fechar" data-fechar>✕</button>
      <h2 class="poppins" style="font-size: 18px;color:var(--creme-titulo)">${esc(semEmoji(x.titulo))}</h2>${x.descricao ? `<p style="color:var(--texto2)">${esc(x.descricao)}</p>` : ''}
      <pre class="previa" style="max-height:55vh;overflow:auto;-webkit-mask:none;mask:none">${esc(PR.textos[id] || '')}</pre>
      <div class="acoes"><button class="btn btn-terra" data-copiar-p="${id}">${ic('copiar')} Copiar prompt</button><button class="btn btn-fantasma" data-fechar>Fechar</button></div></div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) v.remove(); });
  }
  function editarPrompt(id) {
    const x = (id && PR.lista.find(p => p.id === id)) || { titulo: '', descricao: '', categoria: PR.cat !== 'todos' ? PR.cat : 'portfolio', produto_id: '', ferramenta: 'Claude', ordem: 0, publicado: true };
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal modal-envio" role="dialog"><div class="corpo"><button class="fechar" data-fechar>✕</button>
      <h2 class="poppins" style="font-size: 18px;color:var(--creme-titulo)">${id ? 'Editar prompt' : 'Novo prompt'}</h2>
      <label class="campo"><span>Título</span><input id="pTit" value="${esc(semEmoji(x.titulo))}"></label>
      <label class="campo"><span>Descrição curta (opcional)</span><input id="pDesc" value="${esc(x.descricao || '')}"></label>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><label class="campo" style="flex:1"><span>Categoria</span><select id="pCat">${Object.entries(CATS).filter(([k]) => k !== 'todos').map(([k, t]) => `<option value="${k}" ${x.categoria === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="campo" style="flex:1"><span>Quem vê o texto</span><select id="pProd"><option value="">Grátis (qualquer conta)</option>${S.produtos.filter(p => p.id !== 'gratis').map(p => `<option value="${p.id}" ${x.produto_id === p.id ? 'selected' : ''}>Só quem tem ${esc(p.nome)}</option>`).join('')}</select></label>
        <label class="campo" style="width:130px"><span>Ferramenta</span><input id="pFer" value="${esc(x.ferramenta || '')}"></label></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><label class="campo" style="flex:2"><span>Imagem de capa (só pra modelo)</span><input id="pCapa" value="${esc(x.capa_url || '')}" placeholder="https://…jpg"></label>
        <label class="campo" style="flex:2"><span>Link do site ao vivo</span><input id="pDemo" value="${esc(PR.demos[id] || x.demo_url || '')}" placeholder="https://…"></label>
        <label class="campo" style="flex:1"><span>Estilo</span><input id="pGrupo" value="${esc(x.grupo || '')}" placeholder="Colorido"></label></div>
      <label class="campo"><span>Texto do prompt</span><textarea id="pTxt" class="notas" style="min-height:220px">${esc(PR.textos[id] || '')}</textarea></label>
      <label class="so-contas" style="margin-top:8px"><input type="checkbox" id="pPub" ${x.publicado ? 'checked' : ''}> publicado (as alunas veem)</label>
      <div class="acoes"><button class="btn btn-terra" data-salvar-p="${id || ''}">Salvar</button>${id ? `<button class="btn btn-fantasma" data-apagar-p="${id}">Apagar</button>` : ''}<button class="btn btn-fantasma" data-fechar>Cancelar</button></div></div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) v.remove(); });
  }
  async function salvarPrompt(id) {
    const g = k => document.getElementById(k);
    const linha = { titulo: g('pTit').value.trim(), descricao: g('pDesc').value.trim() || null, categoria: g('pCat').value, produto_id: g('pProd').value || null, ferramenta: g('pFer').value.trim() || null, publicado: g('pPub').checked, capa_url: g('pCapa').value.trim() || null, grupo: g('pGrupo').value.trim() || null };
    const demo = g('pDemo').value.trim() || null;
    if (!PR.demoNoTexto) linha.demo_url = demo; // antes do sql 017, o link ainda mora na vitrine
    const texto = g('pTxt').value.trim();
    if (!linha.titulo || !texto) { toast('Preencha o título e o texto'); return; }
    const r = id ? await sb.from('prompts').update(linha).eq('id', id).select().single() : await sb.from('prompts').insert(linha).select().single();
    if (r.error) { toast('Erro: ' + r.error.message); return; }
    const t = await sb.from('prompts_texto').upsert({ prompt_id: r.data.id, texto, ...(PR.demoNoTexto ? { demo_url: demo } : {}) }, { onConflict: 'prompt_id' });
    if (t.error) { toast('Erro no texto: ' + t.error.message); return; }
    document.querySelectorAll('.veu').forEach(v => v.remove()); toast('Prompt salvo ✓'); PR.lista = null; render(false);
  }

  const NOMES_BREVE = { prompts: 'Prompts', comunidade: 'Comunidade', vagas: 'Oportunidades', indica: 'Leva Junto' };
  const pgBreve = id => S.admin && NOMES_BREVE[id] ? `<div class="pagina previa-pag"><div class="previa-aviso"><span>👀 <b>Prévia só pra admins</b> · ${esc(NOMES_BREVE[id])} com dados de exemplo (o protótipo). As alunas ainda veem "em breve".</span></div>
    <iframe class="previa-frame" src="prototipo/index.html?embed=1&p=aluna#/${id}" title="Prévia: ${esc(NOMES_BREVE[id])}"></iframe></div>`
    : `<div class="pagina"><h1 class="titulo-pag">${esc(NOMES_BREVE[id] || 'Em breve')}</h1><div class="card" style="margin-top:20px;max-width:640px;text-align:center;padding:40px">${estrela().replace('class="estrela ', 'style="width:60px;color:var(--terra);margin:0 auto" class="')}<h3 style="margin-top:14px">Chegando em breve</h3><p>Essa parte da Central está sendo construída. Você vai receber um aviso quando abrir.</p></div></div>`;
  const pg404 = () => `<div class="pagina"><h1 class="titulo-pag">Página não encontrada</h1><a class="btn btn-terra" style="margin-top:16px" href="#/home">Voltar pra Home</a></div>`;

  /* ══ RECURSOS NOVOS (018): comece por aqui · sininho · busca · lives · comunidade · certificado · Leva Junto ══ */
  const SITE = 'https://eilaradam.github.io/central-alunas/';
  const X = { avisos: null, lives: null, links: {}, canais: null, posts: {}, canal: 'geral', curtidas: {}, minhas: new Set(), certs: {} };
  const horaBR = d => new Date(d).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const linkSeguro = u => /^(https:\/\/|#\/)/.test(u || '') ? u : '#';
  const fecharVeus = () => document.querySelectorAll('.veu').forEach(v => v.remove());
  function veu(html, cls = 'modal-envio') {
    fecharVeus();
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal ${cls}" role="dialog"><div class="corpo"><button class="fechar" data-fechar>✕</button>${html}</div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) v.remove(); });
    return v;
  }
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const ler = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };

  /* Comece por aqui: aparece sozinho na 1ª vez; depois fica no menu */
  const PASSOS = [
    ['👋', 'Bem-vinda à Central', 'Aqui fica tudo o que eu ensino: seus módulos, as aulas gratuitas, os prompts e a comunidade. O que você ainda não tem aparece em preto e branco.'],
    ['▶️', 'Comece pelas suas aulas', 'Em <b>Minhas aulas</b> estão os módulos que você comprou. Marque cada aula como concluída: seu progresso fica salvo e, no fim, você ganha o certificado.'],
    ['✨', 'Prompts prontos', 'Na aba <b>Prompts</b> você copia e cola no Claude. Os modelos de portfólio têm prévia: escolhe o estilo e copia o prompt.'],
    ['💬', 'Comunidade e lives', 'Tire dúvidas no <b>#dúvidas</b>, conte suas vitórias e fique de olho no 🔔 sininho: é por ele que eu aviso de aula nova e de live.'],
    ['📱', 'Salve no celular', 'No iPhone: abra no Safari, toque em compartilhar e em <b>Adicionar à Tela de Início</b>. No Android: menu ⋮ e <b>Adicionar à tela inicial</b>. Vira um app!'],
  ];
  function comeceAqui(i = 0) {
    const [e, t, txt] = PASSOS[i];
    veu(`<div class="tour"><div class="tour-ic">${e}</div><small>${i + 1} de ${PASSOS.length}</small><h2>${t}</h2><p>${txt}</p>
      <div class="tour-pontos">${PASSOS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="acoes">${i ? `<button class="btn btn-fantasma" data-tour="${i - 1}">Voltar</button>` : ''}${i < PASSOS.length - 1 ? `<button class="btn btn-terra" data-tour="${i + 1}">Próximo</button>` : '<button class="btn btn-terra" data-fechar>Começar 🚀</button>'}</div></div>`);
    guardar('central-tour-' + S.user.id, '1');
  }

  /* Sininho */
  async function carregarAvisos() { const { data } = await sb.from('avisos').select('*').order('criado_em', { ascending: false }).limit(30); X.avisos = data || []; }
  const naoLidos = () => { const visto = ler('central-avisos-' + S.user.id) || '1970'; return (X.avisos || []).filter(a => a.criado_em > visto).length; };
  async function abrirSininho() {
    if (!X.avisos) await carregarAvisos();
    guardar('central-avisos-' + S.user.id, new Date().toISOString());
    veu(`<h2 class="poppins" style="font-size: 18px;color:var(--creme-titulo)">🔔 Avisos</h2>
      ${S.admin ? `<details class="adm-novo"><summary>+ Novo aviso (vai pro sininho de todas)</summary>
        <label class="campo"><span>Título</span><input id="avT" maxlength="120"></label><label class="campo"><span>Texto (opcional)</span><textarea id="avX" class="notas" maxlength="1000" style="min-height:70px"></textarea></label>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><label class="campo" style="flex:2"><span>Link (opcional: https://… ou #/aula/…)</span><input id="avL"></label><label class="campo" style="flex:1"><span>Pra quem</span><select id="avP"><option value="">Todas as contas</option>${S.produtos.filter(ehCurso).map(p => `<option value="${p.id}">Só quem tem ${esc(p.nome)}</option>`).join('')}</select></label></div>
        <button class="btn btn-terra btn-p" data-aviso-salvar>Publicar aviso</button></details>` : ''}
      <div class="avisos">${(X.avisos || []).map(a => `<div class="aviso-it"><small>${dataBR(a.criado_em)}${a.produto_id ? ' · ' + esc(produto(a.produto_id)?.nome || '') : ''}</small><b>${esc(a.titulo)}</b>${a.texto ? `<p>${esc(a.texto)}</p>` : ''}${a.link ? `<a href="${esc(linkSeguro(a.link))}" ${a.link.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} data-fechar>Abrir →</a>` : ''}${S.admin ? `<button class="pv-ver" data-aviso-apagar="${a.id}">apagar</button>` : ''}</div>`).join('') || '<p style="color:var(--texto2)">Nenhum aviso por enquanto.</p>'}</div>`);
    pintarSino();
  }
  function pintarSino() { const n = naoLidos(); document.querySelectorAll('.sino-n').forEach(el => { el.textContent = n; el.hidden = !n; }); }

  /* Busca geral (⌘K) */
  function abrirBusca() {
    if (!PR.lista) carregarPrompts().then(() => filtrarBusca());
    veu(`<input id="buscaG" class="adm-busca" style="width:100%" placeholder="Buscar aula, prompt, módulo ou página…" autocomplete="off"><div id="buscaR" class="busca-r"></div>`, 'modal-busca');
    const i = document.getElementById('buscaG'); i.focus(); i.addEventListener('input', filtrarBusca); filtrarBusca();
  }
  function filtrarBusca() {
    const i = document.getElementById('buscaG'), box = document.getElementById('buscaR'); if (!i || !box) return;
    const q = i.value.trim().toLowerCase();
    const paginas = [['Minhas aulas', '#/minhas'], ['Aulas gratuitas', '#/gratis'], ['Prompts', '#/prompts'], ['Comunidade', '#/comunidade'], ['Lives', '#/lives'], ['Loja', '#/loja'], ['Leva Junto', '#/indica'], ['Suporte', '#/suporte'], ['Meu perfil', '#/perfil']].map(([t, h]) => ({ t, h, tipo: 'Página' }));
    const aulas = S.produtos.flatMap(p => listaAulas(p).map(a => ({ t: a.titulo, sub: p.nome + ' · ' + a.mod.titulo, h: '#/aula/' + a.id, tipo: temAcesso(p.id) || a.gratis ? 'Aula' : '🔒 Aula' })));
    const prods = S.produtos.filter(p => p.id !== 'gratis').map(p => ({ t: p.nome, sub: p.selo || '', h: temAcesso(p.id) && ehCurso(p) ? '#/produto/' + p.id : '#/loja', tipo: 'Módulo' }));
    const prs = (PR.lista || []).map(x => ({ t: x.titulo, sub: x.descricao || '', h: '#/prompts', tipo: promptLivre(x) ? 'Prompt' : '🔒 Prompt', pid: x.id }));
    const tudo = [...paginas, ...prods, ...aulas, ...prs];
    const res = q ? tudo.filter(r => (r.t + ' ' + (r.sub || '')).toLowerCase().includes(q)).slice(0, 30) : paginas;
    box.innerHTML = res.map(r => `<a href="${r.h}" data-fechar ${r.pid ? `data-busca-prompt="${r.pid}"` : ''}><span class="chip chip-lock">${esc(r.tipo)}</span><b>${esc(r.t)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</a>`).join('') || '<p style="color:var(--texto2);padding:12px">Nada encontrado.</p>';
  }

  /* Lives */
  async function carregarLives() {
    const [l, k] = await Promise.all([sb.from('lives').select('*').order('quando'), sb.from('lives_link').select('*')]);
    X.lives = l.data || []; X.links = Object.fromEntries((k.data || []).map(x => [x.live_id, x.link]));
  }
  const proximas = () => (X.lives || []).filter(l => new Date(l.quando) > Date.now() - 3 * 3600e3);
  function cardLive(l) {
    const p = l.produto_id && produto(l.produto_id), link = X.links[l.id], falta = new Date(l.quando) - Date.now();
    const dias = Math.floor(falta / 864e5), horas = Math.floor(falta % 864e5 / 36e5);
    const quanto = falta <= 0 ? '<b class="ao-vivo">● AO VIVO</b>' : dias ? `faltam ${dias}d ${horas}h` : `faltam ${horas}h ${Math.floor(falta % 36e5 / 6e4)}min`;
    return `<div class="card live-card"><div class="live-data"><b>${new Date(l.quando).getDate()}</b><small>${new Date(l.quando).toLocaleDateString('pt-BR', { month: 'short' })}</small></div>
      <div style="flex:1;min-width:0"><small style="color:var(--terra);font-weight:700">${horaBR(l.quando)} · ${quanto}</small><h3>${esc(l.titulo)}</h3>${l.descricao ? `<p>${esc(l.descricao)}</p>` : ''}${p ? `<span class="chip chip-lock">${esc(p.nome)}</span>` : '<span class="chip chip-terra">Aberta</span>'}</div>
      <div>${link ? `<a class="btn btn-terra btn-p" href="${esc(linkSeguro(link))}" target="_blank" rel="noopener">Entrar na live</a>` : p ? `<button class="btn btn-terra btn-p" data-desbloquear="${p.id}">🔒 Libera com o módulo</button>` : '<small style="color:var(--texto2)">link em breve</small>'}${S.admin ? `<br><button class="pv-ver" data-live-apagar="${l.id}">apagar</button>` : ''}</div></div>`;
  }
  function pgLives() {
    if (!X.lives) { carregarLives().then(() => render(false)); return '<div class="pagina"><h1 class="titulo-pag">Lives</h1><p class="sub-pag">Carregando…</p></div>'; }
    const prox = proximas(), passadas = (X.lives || []).filter(l => !prox.includes(l)).reverse().slice(0, 10);
    return `<div class="pagina"><h1 class="titulo-pag">Agenda de lives</h1><p class="sub-pag">Os encontros ao vivo. O link aparece aqui na hora da live.</p>
      ${S.admin ? `<details class="adm-novo card" style="margin-top:18px"><summary>+ Marcar live</summary>
        <label class="campo"><span>Título</span><input id="lvT" maxlength="140"></label><label class="campo"><span>Descrição (opcional)</span><input id="lvD" maxlength="1000"></label>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><label class="campo" style="flex:1"><span>Dia e hora</span><input id="lvQ" type="datetime-local"></label><label class="campo" style="flex:2"><span>Link (https://… Zoom, Meet, YouTube)</span><input id="lvL"></label>
        <label class="campo" style="flex:1"><span>Pra quem</span><select id="lvP"><option value="">Todas as contas</option>${S.produtos.filter(ehCurso).map(p => `<option value="${p.id}">Só quem tem ${esc(p.nome)}</option>`).join('')}</select></label></div>
        <button class="btn btn-terra btn-p" data-live-salvar>Salvar live</button></details>` : ''}
      <div class="lives">${prox.map(cardLive).join('') || '<div class="card" style="margin-top:18px;text-align:center;padding:30px"><h3>Nenhuma live marcada</h3><p>Quando tiver, aparece aqui e no 🔔 sininho.</p></div>'}</div>
      ${passadas.length ? `<h3 class="poppins" style="margin-top:36px;font-size: 14px;letter-spacing:.14em;text-transform:uppercase;color:var(--texto2)">Já aconteceram</h3><div class="lives">${passadas.map(cardLive).join('')}</div>` : ''}</div>`;
  }

  /* Comunidade */
  async function carregarCanais() { const { data } = await sb.from('canais').select('*').order('ordem'); X.canais = data || []; }
  async function carregarPosts(c) {
    const { data } = await sb.from('posts').select('*').eq('canal', c).order('criado_em', { ascending: false }).limit(150);
    X.posts[c] = data || [];
    const ids = X.posts[c].map(p => p.id);
    if (ids.length) { const { data: cu } = await sb.from('curtidas').select('post_id, user_id').in('post_id', ids); (cu || []).forEach(x => { X.curtidas[x.post_id] = (X.curtidas[x.post_id] || 0) + 1; if (x.user_id === S.user.id) X.minhas.add(x.post_id); }); }
  }
  const podeVerCanal = c => !c.produto_id || temAcesso(c.produto_id);
  const podePostar = c => podeVerCanal(c) && (!c.so_admin_posta || S.admin) && (!c.so_alunas || S.admin || ehAluna());
  function cardPost(p, respostas) {
    const meu = p.user_id === S.user.id;
    return `<div class="post-c"><div class="av-letra">${esc((p.autor_nome || '?').slice(0, 1).toUpperCase())}</div><div style="flex:1;min-width:0">
      <div class="post-cab"><b>${esc(p.autor_nome || 'Aluna')}</b>${p.autor_arroba ? `<small>@${esc(String(p.autor_arroba).replace(/^@/, ''))}</small>` : ''}<small>· ${horaBR(p.criado_em)}</small></div>
      <p class="post-txt">${esc(p.texto)}</p>
      <div class="post-acoes"><button data-curtir="${p.id}" class="${X.minhas.has(p.id) ? 'on' : ''}">♥ ${X.curtidas[p.id] || ''}</button>${respostas ? `<button data-responder="${p.id}">💬 Responder${respostas.length ? ' (' + respostas.length + ')' : ''}</button>` : ''}${meu || S.admin ? `<button data-post-apagar="${p.id}">apagar</button>` : ''}${S.admin && !meu ? `<button data-bloquear="${p.user_id}">silenciar</button>` : ''}</div>
      ${respostas ? `<div class="respostas">${respostas.slice().reverse().map(r => cardPost(r, null)).join('')}<div class="resp-form" id="rf-${p.id}" hidden><textarea class="notas" maxlength="2000" placeholder="Sua resposta…" style="min-height:60px"></textarea><button class="btn btn-terra btn-p" data-enviar-resp="${p.id}">Responder</button></div></div>` : ''}</div></div>`;
  }
  function pgComunidade() {
    if (!X.canais) { carregarCanais().then(() => render(false)); return '<div class="pagina"><h1 class="titulo-pag">Comunidade</h1><p class="sub-pag">Carregando…</p></div>'; }
    const c = X.canais.find(k => k.id === X.canal) || X.canais[0]; if (!c) return '<div class="pagina"><h1 class="titulo-pag">Comunidade</h1><p class="sub-pag">A comunidade está sendo preparada.</p></div>';
    X.canal = c.id;
    if (podeVerCanal(c) && !X.posts[c.id]) { carregarPosts(c.id).then(() => render(false)); }
    const lista = X.posts[c.id] || [];
    const raiz = lista.filter(p => !p.parent_id), filhas = id => lista.filter(p => p.parent_id === id);
    const motivo = !podeVerCanal(c) ? '' : c.so_admin_posta && !S.admin ? 'Só a Lara posta aqui. Você pode responder.' : c.so_alunas && !ehAluna() && !S.admin ? 'Pra postar aqui você precisa ter um módulo. Você pode ler e se inspirar!' : '';
    return `<div class="pagina"><h1 class="titulo-pag">Comunidade</h1><p class="sub-pag">Converse com a turma. Seja gentil: aqui todo mundo está aprendendo.</p>
      <div class="canais-c">${X.canais.map(k => `<button data-canal="${k.id}" class="${k.id === c.id ? 'on' : ''} ${podeVerCanal(k) ? '' : 'trancado'}">#${esc(k.nome)}${podeVerCanal(k) ? '' : ' 🔒'}</button>`).join('')}</div>
      ${!podeVerCanal(c) ? `<div class="card" style="margin-top:18px;text-align:center;padding:34px"><h3>#${esc(c.nome)} é só pra quem tem ${esc(produto(c.produto_id)?.nome || 'o módulo')}</h3><button class="btn btn-terra btn-p" style="margin-top:12px" data-desbloquear="${c.produto_id}">🔒 Desbloquear</button></div>` : `
      <p class="sub-pag" style="margin-top:12px">${esc(c.descricao || '')}</p>
      ${podePostar(c) ? `<div class="card compor-c"><textarea id="txtPost" class="notas" maxlength="2000" placeholder="Escreva no #${esc(c.nome)}…" style="min-height:80px"></textarea><div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><small style="color:var(--texto2)">Sem links de venda nem dados pessoais (telefone, CPF).</small><button class="btn btn-terra btn-p" data-postar>Publicar</button></div></div>` : motivo ? `<div class="aviso-trava"><span>${motivo}</span></div>` : ''}
      <div class="posts-c">${X.posts[c.id] ? raiz.map(p => cardPost(p, filhas(p.id))).join('') || '<p class="sub-pag" style="margin-top:20px">Ninguém escreveu aqui ainda. Que tal começar?</p>' : '<p class="sub-pag">Carregando…</p>'}</div>`}</div>`;
  }
  async function postar(texto, parent) {
    if (S.simula) { toast('Na visão de aluna isso não salva nada 😉'); return false; }
    texto = (texto || '').trim(); if (!texto) return false;
    const { error } = await sb.from('posts').insert({ canal: X.canal, texto, parent_id: parent || null });
    if (error) { toast(/Calma/.test(error.message) ? error.message : 'Não deu pra publicar: ' + (/row-level|policy/i.test(error.message) ? 'você não pode postar neste canal.' : error.message)); return false; }
    X.posts[X.canal] = null; render(false); return true;
  }

  /* Certificado */
  async function abrirCertificado(pid) {
    const p = produto(pid); if (!p) return;
    let { data } = await sb.from('certificados').select('*').eq('produto_id', pid).eq('user_id', S.user.id).maybeSingle();
    if (!data) {
      veu(`<h2 class="poppins" style="font-size: 18px;color:var(--creme-titulo)">🎓 Seu certificado</h2><p style="color:var(--texto2)">Confira como seu nome vai aparecer. Depois de emitido, ele não muda.</p>
        <label class="campo"><span>Nome completo</span><input id="certNome" maxlength="120" value="${esc(S.user.user_metadata?.nome || '')}"></label>
        <div class="acoes"><button class="btn btn-terra" data-cert-emitir="${pid}">Emitir certificado</button><button class="btn btn-fantasma" data-fechar>Agora não</button></div>`);
      return;
    }
    mostrarCertificado(data, p);
  }
  function mostrarCertificado(c, p) {
      const url = SITE + '#/verificar/' + c.codigo, d = new Date(c.emitido_em);
    const li = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(p.nome)}&organizationName=${encodeURIComponent('Lara Dam')}&issueYear=${d.getFullYear()}&issueMonth=${d.getMonth() + 1}&certUrl=${encodeURIComponent(url)}&certId=${c.codigo}`;
    veu(`<div class="certificado" id="certificado">${estrela('cert-estrela')}${faixas(1)}<small class="cert-top">CERTIFICADO DE CONCLUSÃO</small>
        <p>Certificamos que</p><h1>${esc(c.nome)}</h1><p>concluiu o curso</p><h2>${esc(p.nome)}</h2>
        <p>com carga horária de <b>${String(horas).replace('.', ',')} horas</b>, em ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}.</p>
        <div class="cert-rodape"><div><b class="cert-ass">Lara Dam</b><small>Lara Dam · professora</small></div><div style="text-align:right"><small>Código</small><b>${c.codigo}</b><small>Confira em ${esc(SITE.replace('https://', ''))}#/verificar</small></div></div></div>
      <div class="acoes cert-acoes"><button class="btn btn-terra" data-imprimir>⬇️ Baixar em PDF</button><a class="btn btn-fantasma" href="${li}" target="_blank" rel="noopener">in Adicionar no LinkedIn</a><button class="btn btn-fantasma" data-copiar-texto="${esc(url)}">🔗 Copiar link de verificação</button></div>`, 'modal-cert');
  }
  async function pgVerificar(codigo) {
    const { data, error } = await sb.rpc('verificar_certificado', { p_codigo: codigo || '' });
    const c = (data || [])[0];
    return `<div class="pagina verificar"><div class="card" style="max-width:560px;margin:60px auto;text-align:center;padding:40px">${estrela().replace('class="estrela ', 'style="width:56px;color:var(--terra);margin:0 auto" class="')}
      ${c ? `<h2 style="margin-top:14px">✓ Certificado válido</h2><p style="margin-top:10px"><b>${esc(c.nome)}</b> concluiu <b>${esc(c.curso)}</b>${c.horas ? ` (${String(c.horas).replace('.', ',')} h)` : ''} em ${dataBR(c.emitido_em)}.</p><p style="color:var(--texto2);margin-top:6px">Emitido por Lara Dam · código ${esc(codigo)}</p>`
        : `<h2 style="margin-top:14px">Certificado não encontrado</h2><p style="color:var(--texto2)">${error ? 'Tente de novo em instantes.' : 'Confira o código (10 letras e números).'}</p>`}</div></div>`;
  }

  /* Leva Junto (programa de indicação = afiliados da Kiwify) */
  function pgIndica() {
    const prods = S.produtos.filter(p => ehCurso(p) && p.status === 'disponivel');
    return `<div class="pagina"><h1 class="titulo-pag">Leva Junto</h1><p class="sub-pag">Indicou, a amiga comprou, você ganha. Simples assim.</p>
      <div class="card passos-lj" style="margin-top:20px"><div><b>1</b><h3>Pegue o seu link</h3><p>Clique em "Quero meu link" no módulo que você quer indicar e faça o cadastro rapidinho na Kiwify.</p></div>
        <div><b>2</b><h3>Mande pra quem precisa</h3><p>Story, direct, WhatsApp. O link guarda a indicação por vários dias, mesmo se a pessoa comprar depois.</p></div>
        <div><b>3</b><h3>Receba sozinha</h3><p>Cada venda pelo seu link cai direto na sua conta da Kiwify. Ninguém precisa conferir nada na mão.</p></div></div>
      <div class="ex-lista" style="margin-top:22px">${prods.map(p => `<div class="ex-linha" style="padding:10px 16px 10px 10px;display:flex;align-items:center;gap:14px"><img src="${esc(p.capa_url)}" alt="" style="width:52px;height:52px;border-radius: 8px;object-fit:cover"><div class="ex-tit"><b>${esc(p.nome)}</b><small>${p.preco ? 'preço ' + brl(p.preco) : ''}</small></div>
        ${p.afiliacao_url ? `<a class="btn btn-terra btn-p" href="${esc(linkSeguro(p.afiliacao_url))}" target="_blank" rel="noopener">Quero meu link</a>` : '<span class="chip chip-breve">em breve</span>'}</div>`).join('')}</div></div>`;
  }

  /* Depoimentos na janela de Desbloquear */
  function blocoDepoimentos(p) {
    const lista = Array.isArray(p.depoimentos) ? p.depoimentos : [];
    const ex = !lista.length && S.admin;
    const itens = lista.length ? lista : ex ? [{ nome: 'Nome da aluna', arroba: 'arroba', texto: 'Aqui entra o que ela falou do curso: o resultado que teve, em uma ou duas frases.' }, { nome: 'Outra aluna', arroba: 'arroba', texto: 'Fechei minha primeira campanha duas semanas depois de colocar o portfólio no ar.' }] : [];
    if (!itens.length) return '';
    return `<h4>O que as alunas dizem ${ex ? '<span class="chip chip-breve" style="font-size: 12px">EXEMPLO · só você vê</span>' : ''}</h4><div class="depos">${itens.slice(0, 6).map(d => `<div class="depo"><p>“${esc(d.texto)}”</p><small><b>${esc(d.nome)}</b>${d.arroba ? ' · @' + esc(String(d.arroba).replace(/^@/, '')) : ''}</small></div>`).join('')}</div>`;
  }

  /* ── DESBLOQUEAR (página de venda) ────────────────────────────── */
  function abrirModal(id) {
    const p = produto(id); if (!p) return;
    document.querySelectorAll('.veu').forEach(v => v.remove());
    const breve = p.status === 'em-breve', aulas = listaAulas(p), of = oferta(p);
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal" role="dialog"><div class="lado"><img src="${esc(p.capa_url)}" alt="">${estrela()}<h3>${esc(p.nome)}</h3></div>
      <div class="corpo"><button class="fechar" data-fechar>✕</button>
        <span class="chip ${breve ? 'chip-breve' : 'chip-terra'}">${breve ? 'Em breve' : esc(p.selo || '')}</span>
        <p style="color:var(--texto2);margin-top:12px">${esc(p.descricao || '')}</p>
        ${(p.aprende || []).length ? `<h4>O que você aprende</h4><ul class="lista">${p.aprende.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${blocoDepoimentos(p)}
        ${aulas.length ? `<h4>${aulas.length} aulas · com ${esc(p.professora)}</h4><div class="aulas-prev">${aulas.map(a => a.gratis ? `<a class="gr" href="#/aula/${a.id}" data-fechar><span>▶ ${esc(a.titulo)} <em>grátis</em></span><span>${dur(a.duracao_seg)}</span></a>` : `<div><span>${esc(a.titulo)}</span><span>${dur(a.duracao_seg)}</span></div>`).join('')}</div>` : ''}
        ${breve ? '' : `<div class="valor">${of.aluna ? `<small style="text-decoration:line-through;font-size: 18px">${brl(p.preco)}</small>` : ''}<b>${brl(of.preco)}</b><small>${of.aluna ? '30% OFF por você já ser aluna' : 'ou parcelado no cartão'}</small></div>`}
        <div class="acoes">${breve ? (!S.interesses.has(p.id) ? `<button class="btn btn-terra" data-avisar="${p.id}" data-fechar>🔔 Quero ser avisada</button>` : '') : of.url ? `<a class="btn btn-terra" href="${esc(of.url)}" target="_blank" rel="noopener">${ic('zap')} Comprar e desbloquear</a>` : `<button class="btn btn-terra" disabled title="Link de compra ainda não cadastrado">${ic('zap')} Link de compra em breve</button>`}<button class="btn btn-fantasma" data-fechar>Agora não</button></div>
        <p class="nota">Compre com o mesmo e-mail desta conta (${esc(S.user.email)}). Pagamento seguro pela Kiwify; liberou, aparece colorido aqui.</p>
      </div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) v.remove(); });
  }

  /* ── ADMIN ────────────────────────────────────────────────────── */
  const A = { alunas: null, vendas: null, acessos: null, aba: 'alunas', busca: '', filtroProd: '', plat: '', ordem: 'recente' };
  const ORDENS = { recente: ['Última compra', (a, b) => new Date(b.ultima_compra || 0) - new Date(a.ultima_compra || 0)], investido: ['Quem mais investiu', (a, b) => (+b.investido || 0) - (+a.investido || 0)], modulos: ['Mais módulos', (a, b) => (b.produtos_ativos || 0) - (a.produtos_ativos || 0) || (+b.investido || 0) - (+a.investido || 0)], compras: ['Mais compras', (a, b) => (b.compras || 0) - (a.compras || 0)], nome: ['Nome (A-Z)', (a, b) => (a.nome || a.email).localeCompare(b.nome || b.email, 'pt-BR')] };
  async function carregarAdmin() {
    const [al, ve, ac, it] = await Promise.all([
      sb.from('admin_alunas').select('*').order('ultima_compra', { ascending: false, nullsFirst: false }).limit(5000),
      sb.from('admin_vendas').select('*').order('data', { ascending: false, nullsFirst: false }).limit(5000),
      sb.from('acessos').select('email, produto_id, origem, ativo').limit(10000),
      sb.from('interesses').select('produto_id').limit(10000),
    ]);
    A.interesses = it.data || [];
    const [vl, cf] = await Promise.all([sb.from('vendas').select('plataforma, venda_id, liquido, taxas').limit(10000), sb.from('config').select('*')]);
    A.liq = Object.fromEntries((vl.data || []).map(v => [v.plataforma + '|' + v.venda_id, v]));
    A.cfg = Object.fromEntries((cf.data || []).map(c => [c.chave, c.valor]));
    A.alunas = al.data || []; A.vendas = ve.data || []; A.acessos = ac.data || [];
    A.erro = al.error?.message || ve.error?.message || ac.error?.message || '';
  }
  function pgAdmin() {
    if (!S.admin) return pg404();
    if (!A.alunas) { carregarAdmin().then(() => render(false)); return '<div class="pagina"><h1 class="titulo-pag">Admin</h1><p class="sub-pag">Carregando alunas e vendas…</p></div>'; }
    const comAcesso = A.alunas.filter(a => a.produtos_ativos > 0);
    const contas = A.alunas.filter(a => a.tem_conta);
    const gratis = contas.filter(a => !a.produtos_ativos);
    const pagas = A.vendas.filter(v => v.pago);
    const ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0);
    const doMes = pagas.filter(v => v.data && new Date(v.data) >= ini);
    const fat = pagas.reduce((t, v) => t + (Number(v.valor) || 0), 0);
    const porProd = {}; A.acessos.filter(x => x.ativo).forEach(x => { porProd[x.produto_id] = (porProd[x.produto_id] || 0) + 1; });
    const maxP = Math.max(1, ...Object.values(porProd));
    const mais2 = comAcesso.filter(a => a.produtos_ativos >= 2).length;
    const media = comAcesso.length ? (comAcesso.reduce((t, a) => t + a.produtos_ativos, 0) / comAcesso.length) : 0;
    const semLigacao = {}; pagas.filter(v => !v.produto_id).forEach(v => { semLigacao[v.produto_nome] = (semLigacao[v.produto_nome] || 0) + 1; });
    const abas = [['alunas', `Alunas e cadastros (${A.alunas.length})`], ['vendas', `Vendas (${A.vendas.length})`], ['financeiro', '💰 Financeiro'], ['liberar', 'Liberar acesso'], ['registro', '🔐 Registro'], ['erros', `🐞 Erros${Array.isArray(A.erros) ? ` (${A.erros.filter(x => !x.resolvido).length})` : ''}`]];
    let corpo = '';
    if (A.aba === 'alunas') {
      const q = A.busca.toLowerCase();
      const lista = A.alunas.filter(a => (A.soContas ? a.tem_conta : true) && (!q || (a.email + ' ' + (a.nome || '') + ' ' + (a.instagram || '')).toLowerCase().includes(q)) && (!A.filtroProd || (a.produtos || '').includes(produto(A.filtroProd)?.nome || '§'))).sort(ORDENS[A.ordem][1]);
      corpo = `<div class="adm-filtros"><input class="adm-busca" id="admBusca" placeholder="Buscar por nome, e-mail ou @" value="${esc(A.busca)}">
        <select id="admProd"><option value="">Todos os módulos</option>${S.produtos.filter(p => p.id !== 'gratis').map(p => `<option value="${p.id}" ${A.filtroProd === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select><select id="admOrdem">${Object.entries(ORDENS).map(([k, [t]]) => `<option value="${k}" ${A.ordem === k ? 'selected' : ''}>Ordenar: ${t}</option>`).join('')}</select><label class="so-contas"><input type="checkbox" id="admContas" ${A.soContas ? 'checked' : ''}> só quem criou conta</label><small>${lista.length} resultado(s)</small></div>
        <div class="card adm-tabela"><table><tr><th>#</th><th>Aluna</th><th>Módulos</th><th>Compras</th><th>Investido</th><th>Última compra</th></tr>
        ${lista.slice(0, 400).map((a, i) => `<tr class="clicavel" data-ficha="${esc(a.email)}"><td style="color:var(--texto2)">${i + 1}</td><td><b>${esc(a.nome || '—')}</b><small>${esc(a.email)}${a.instagram ? ' · @' + esc(String(a.instagram).replace('@', '')) : ''}</small>${a.tem_conta ? '<span class="chip chip-ok" style="font-size: 12px;margin-top:4px;display:inline-block">tem conta</span>' : ''}</td><td>${a.produtos ? a.produtos.split(', ').map(n => `<span class="mini-chip on">${esc(n)}</span>`).join('') : '<span style="color:var(--texto2)">nenhum</span>'}</td><td>${a.compras}</td><td>${brl(a.investido)}</td><td>${dataBR(a.ultima_compra)}</td></tr>`).join('')}</table></div>`;
    } else if (A.aba === 'vendas') {
      const lista = A.vendas.filter(v => !A.plat || v.plataforma === A.plat);
      corpo = `<div class="adm-filtros"><select id="admPlat"><option value="">Kiwify e Hotmart</option><option value="kiwify" ${A.plat === 'kiwify' ? 'selected' : ''}>Só Kiwify</option><option value="hotmart" ${A.plat === 'hotmart' ? 'selected' : ''}>Só Hotmart</option></select><small>${lista.length} venda(s) · mostrando as 300 mais recentes</small></div>
        <div class="card adm-tabela"><table><tr><th>Data</th><th>Aluna</th><th>Produto</th><th>Plataforma</th><th>Status</th><th>Valor</th></tr>
        ${lista.slice(0, 300).map(v => `<tr class="clicavel" data-ficha="${esc(v.email)}"><td>${dataBR(v.data)}</td><td><b>${esc(v.nome || '—')}</b><small>${esc(v.email)}</small></td><td>${esc(v.produto_nome)}</td><td>${esc(v.plataforma)}</td><td><span class="status ${v.pago ? 'st-resolvido' : 'st-aberto'}">${esc(v.status)}</span></td><td>${v.valor != null ? brl(v.valor) : '—'}</td></tr>`).join('')}</table></div>`;
    } else if (A.aba === 'financeiro') {
      corpo = pgFinanceiro(pagas);
    } else if (A.aba === 'erros') {
      if (!A.erros) { A.erros = 'carregando'; sb.from('erros_site').select('*').order('resolvido').order('ultima_vez', { ascending: false }).limit(200).then(r => { A.erros = r.data || []; A.errosErro = r.error?.message; render(false); }); }
      const abertos = Array.isArray(A.erros) ? A.erros.filter(x => !x.resolvido) : [];
      corpo = A.erros === 'carregando' ? '<p class="sub-pag">Carregando…</p>' : A.errosErro ? `<div class="aviso-trava"><span>Ainda não dá pra ler os erros: ${esc(A.errosErro)}</span></div>` : `<p class="sub-pag">Quando algo dá errado na tela de alguém, aparece aqui (e chega aviso no seu celular). O mesmo erro só soma nas "vezes".</p>
        ${abertos.length ? '' : '<div class="card" style="max-width:640px"><h3 style="color:#86efac">Nenhum erro aberto ✓</h3><p>Tudo funcionando pras alunas.</p></div>'}
        ${A.erros.length ? `<div class="card adm-tabela" style="margin-top:12px"><table><tr><th>Último</th><th>Vezes</th><th>Onde</th><th>Erro</th><th>Quem</th><th></th></tr>${A.erros.map(x => `<tr style="${x.resolvido ? 'opacity:.45' : ''}"><td>${new Date(x.ultima_vez).toLocaleString('pt-BR')}</td><td><b>${x.vezes}</b></td><td>${esc(x.rota || '')}</td><td><b>${esc(x.mensagem)}</b><small>${esc(x.navegador || '')} · ${esc(x.versao || '')}</small></td><td><small>${esc(x.email || 'sem login')}</small></td><td>${x.resolvido ? 'resolvido' : `<button class="btn btn-fantasma btn-p" data-erro-ok="${x.id}">Resolvido</button>`}</td></tr>`).join('')}</table></div>` : ''}`;
    } else if (A.aba === 'registro') {
      if (!A.reg) { A.reg = 'carregando'; Promise.all([sb.from('registro_admin').select('*').order('quando', { ascending: false }).limit(150), sb.from('contas_excluidas').select('*').order('excluida_em', { ascending: false }).limit(50)]).then(([r, c]) => { A.reg = r.data || []; A.regErro = r.error?.message; A.excl = c.data || []; render(false); }); }
      const resumo = x => { const d = x.depois || x.antes || {}; return esc([d.email, d.produto_id, d.chave, d.id, d.ativo === false ? 'inativo' : d.ativo === true ? 'ativo' : ''].filter(Boolean).join(' · ')); };
      corpo = A.reg === 'carregando' ? '<p class="sub-pag">Carregando…</p>' : A.regErro ? `<div class="aviso-trava"><span>O registro ainda não existe no banco (falta o SQL 021).</span></div>` : `<p class="sub-pag">Tudo que mexe em acessos, admins, configurações e produtos fica gravado aqui, com quem fez e quando.</p>
        <div class="card adm-tabela"><table><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Detalhe</th></tr>${(A.reg || []).map(x => `<tr><td>${new Date(x.quando).toLocaleString('pt-BR')}</td><td>${esc(x.quem)}</td><td>${esc(x.acao)} em ${esc(x.tabela)}</td><td><small>${resumo(x)}</small></td></tr>`).join('') || '<tr><td colspan="4">Nada registrado ainda.</td></tr>'}</table></div>
        <h3 style="margin-top:20px">Contas excluídas pelas alunas (${(A.excl || []).length})</h3>${(A.excl || []).map(x => `<p>• ${esc(x.email)} · ${dataBR(x.excluida_em)}</p>`).join('') || '<p class="sub-pag">Nenhuma.</p>'}`;
    } else {
      corpo = `<div class="card" style="max-width:640px"><h3>Liberar um módulo na mão</h3><p>Pra quem comprou com outro e-mail, ganhou de presente ou é de uma turma antiga.</p>
        <label class="campo"><span>E-mail da aluna (o mesmo que ela usa pra entrar)</span><input id="libEmail" type="email" placeholder="email@da.aluna"></label>
        <label class="campo"><span>Módulo</span><select id="libProd">${S.produtos.filter(p => p.id !== 'gratis').map(p => `<option value="${p.id}">${esc(p.nome)}</option>`).join('')}</select></label>
        <button class="btn btn-terra btn-p" style="margin-top:14px" data-liberar>Liberar acesso</button></div>`;
    }
    return `<div class="pagina"><h1 class="titulo-pag">Admin</h1><p class="sub-pag">Só você e as admins veem esta página. Dados do banco, atualizados agora.</p>
      ${A.erro ? `<div class="aviso-trava"><span>Erro ao carregar: ${esc(A.erro)}</span></div>` : ''}
      <div class="kpis"><div class="kpi"><small>Alunas com acesso</small><b>${comAcesso.length}</b><em>${mais2} com 2 ou mais módulos</em></div>
        <div class="kpi"><small>Contas criadas na Central</small><b>${contas.length}</b><em>${gratis.length} grátis (sem módulo) · média ${media.toFixed(2).replace('.', ',')} módulos/aluna</em></div>
        <div class="kpi"><small>Vendas pagas (todas)</small><b>${pagas.length}</b><em>${brl(fat)}</em></div>
        <div class="kpi"><small>Vendas deste mês</small><b>${doMes.length}</b><em>${brl(doMes.reduce((t, v) => t + (Number(v.valor) || 0), 0))}</em></div></div>
      <div class="duas" style="margin-top:18px"><div class="card"><h3>Alunas por módulo</h3><div class="barras-adm">${S.produtos.filter(p => porProd[p.id]).map(p => `<div class="l"><span>${esc(p.nome)}</span><div class="b"><i style="width:${porProd[p.id] / maxP * 100}%"></i></div><span>${porProd[p.id]}</span></div>`).join('')}</div></div>
        <div class="card"><h3>Vendas sem módulo ligado</h3><p>Produtos vendidos que ainda não liberam nada na Central. Ligue na tabela <b>produtos</b> (coluna nomes_externos).</p>
          ${Object.keys(semLigacao).length ? Object.entries(semLigacao).map(([n, q]) => `<p>• ${esc(n)} <b style="color:#fff">(${q})</b></p>`).join('') : '<p style="color:#86efac">Tudo ligado ✓</p>'}
          ${S.produtos.some(p => p.status === 'em-breve') ? `<h3 style="margin-top:16px">🔔 Lista de espera</h3>${S.produtos.filter(p => p.status === 'em-breve').map(p => `<p>• ${esc(p.nome)}: <b style="color:#fff">${(A.interesses || []).filter(x => x.produto_id === p.id).length}</b> querem ser avisadas</p>`).join('')}` : ''}</div></div>
      <div class="abas-prompt" style="margin-top:26px">${abas.map(([k, t]) => `<button data-aba-adm="${k}" class="${A.aba === k ? 'on' : ''}">${t}</button>`).join('')}<button class="enviar" data-recarregar-adm>↻ Atualizar</button></div>
      <div style="margin-top:16px">${corpo}</div></div>`;
  }
  function pgFinanceiro(pagas) {
    const aliq = Number(A.cfg?.imposto_aliquota ?? 6), base = A.baseImp || 'liquido';
    const ano = A.anoFin || new Date().getFullYear();
    const linhas = pagas.filter(v => v.data).map(v => { const l = A.liq?.[v.plataforma + '|' + v.venda_id] || {}; const bruto = Number(v.valor) || 0, liq = l.liquido != null ? Number(l.liquido) : null, tx = l.taxas != null ? Number(l.taxas) : null; return { d: new Date(v.data), bruto, liq, tx, plat: v.plataforma }; });
    const anos = [...new Set(linhas.map(l => l.d.getFullYear()))].sort((a, b) => b - a);
    const meses = Array.from({ length: 12 }, (_, m) => { const ls = linhas.filter(l => l.d.getFullYear() === ano && l.d.getMonth() === m); const bruto = ls.reduce((t, l) => t + l.bruto, 0), liq = ls.reduce((t, l) => t + (l.liq ?? l.bruto), 0), tx = ls.reduce((t, l) => t + (l.tx || 0), 0); return { m, n: ls.length, bruto, liq, tx, imp: (base === 'bruto' ? bruto : liq) * aliq / 100, semLiq: ls.filter(l => l.liq == null).length }; });
    const tot = meses.reduce((t, x) => ({ n: t.n + x.n, bruto: t.bruto + x.bruto, liq: t.liq + x.liq, tx: t.tx + x.tx, imp: t.imp + x.imp, semLiq: t.semLiq + x.semLiq }), { n: 0, bruto: 0, liq: 0, tx: 0, imp: 0, semLiq: 0 });
    const max = Math.max(1, ...meses.map(x => x.bruto));
    const NM = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    return `<div class="adm-filtros"><select id="finAno">${(anos.length ? anos : [ano]).map(a => `<option ${a === ano ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <label class="so-contas">Alíquota <input id="finAliq" type="number" step="0.1" min="0" max="40" value="${aliq}" style="width:70px;background:var(--sup);border:1px solid #3f3f46;border-radius: 8px;padding:6px;color:inherit">%</label>
        <select id="finBase"><option value="liquido" ${base === 'liquido' ? 'selected' : ''}>Imposto sobre o líquido</option><option value="bruto" ${base === 'bruto' ? 'selected' : ''}>Imposto sobre o bruto</option></select><button class="btn btn-fantasma btn-p" data-fin-salvar>Salvar alíquota</button></div>
      <div class="kpis"><div class="kpi"><small>Bruto (o que as alunas pagaram)</small><b>${brl(tot.bruto)}</b><em>${tot.n} vendas em ${ano}</em></div>
        <div class="kpi"><small>Taxas da Kiwify</small><b>${brl(tot.tx)}</b><em>juros do parcelamento + taxa</em></div>
        <div class="kpi"><small>Líquido (o que cai pra você)</small><b>${brl(tot.liq)}</b><em>${tot.semLiq ? tot.semLiq + ' vendas sem líquido: contei o bruto' : 'todas com líquido real'}</em></div>
        <div class="kpi"><small>Imposto estimado (${String(aliq).replace('.', ',')}%)</small><b>${brl(tot.imp)}</b><em>sobra ${brl(tot.liq - tot.imp)}</em></div></div>
      <div class="card" style="margin-top:18px"><h3>Mês a mês · ${ano}</h3><div class="graf-fin">${meses.map(x => `<div class="gf-col" title="${NM[x.m]}: bruto ${brl(x.bruto)} · líquido ${brl(x.liq)}"><div class="gf-barras"><i class="gf-b" style="height:${x.bruto / max * 100}%"></i><i class="gf-l" style="height:${x.liq / max * 100}%"></i></div><small>${NM[x.m]}</small></div>`).join('')}</div>
        <div class="gf-leg"><span><i class="gf-b"></i>bruto</span><span><i class="gf-l"></i>líquido</span></div></div>
      <div class="card adm-tabela" style="margin-top:18px"><table><tr><th>Mês</th><th>Vendas</th><th>Bruto</th><th>Taxas</th><th>Líquido</th><th>Imposto est.</th><th>Sobra</th></tr>
        ${meses.filter(x => x.n).map(x => `<tr><td>${NM[x.m]}/${ano}</td><td>${x.n}</td><td>${brl(x.bruto)}</td><td>${brl(x.tx)}</td><td>${brl(x.liq)}</td><td>${brl(x.imp)}</td><td><b>${brl(x.liq - x.imp)}</b></td></tr>`).join('')}</table></div>
      <p class="sub-pag" style="margin-top:12px">O imposto é uma estimativa pra você se planejar. Confirme com a sua contadora a alíquota e a base (no Simples, o DAS vence todo dia 20 do mês seguinte).</p>`;
  }
  async function abrirFicha(email) {
    const al = A.alunas.find(a => a.email === email) || { email };
    const ac = A.acessos.filter(x => x.email === email);
    const ve = A.vendas.filter(x => (x.email || '').toLowerCase() === email);
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal modal-envio" role="dialog"><div class="corpo"><button class="fechar" data-fechar>✕</button>
      <h2 class="poppins" style="font-size: 26px;color:var(--creme-titulo)">${esc(al.nome || email)}</h2><p style="color:var(--texto2)">${esc(email)}${al.instagram ? ' · @' + esc(String(al.instagram).replace('@', '')) : ''}</p>
      <h4>Módulos</h4>${ac.length ? ac.map(x => `<div class="material">${x.ativo ? '✅' : '⛔'} ${esc(produto(x.produto_id)?.nome || x.produto_id)} <small style="color:var(--texto2);margin-left:6px">${esc(x.origem)}</small>
        ${x.ativo ? `<button class="btn btn-fantasma btn-p" data-tirar="${esc(email)}|${esc(x.produto_id)}">Tirar acesso</button>` : `<button class="btn btn-fantasma btn-p" data-reativar="${esc(email)}|${esc(x.produto_id)}">Reativar</button>`}</div>`).join('') : '<p>Nenhum módulo.</p>'}
      <h4>Aparelhos</h4><div id="fichaAparelhos"><p>Carregando…</p></div>
      <h4>Compras (${ve.length})</h4>${ve.map(x => `<div class="material">${dataBR(x.data)} · ${esc(x.produto_nome)} <small style="color:var(--texto2);margin-left:6px">${esc(x.plataforma)} · ${esc(x.status)}</small><b style="margin-left:auto">${x.valor != null ? brl(x.valor) : ''}</b></div>`).join('') || '<p>Nenhuma compra registrada.</p>'}
    </div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) v.remove(); });
    const { data: pf } = await sb.from('perfis').select('user_id').eq('email', email).maybeSingle();
    const caixa = v.querySelector('#fichaAparelhos'); if (!caixa) return;
    if (!pf) { caixa.innerHTML = '<p>Ainda não criou conta.</p>'; return; }
    const { data: aps } = await sb.from('aparelhos').select('*').eq('user_id', pf.user_id).order('ultimo_uso', { ascending: false });
    caixa.innerHTML = (aps || []).map(a => `<div class="material">📱 ${esc(a.nome || 'Aparelho')} <small style="color:var(--texto2);margin-left:6px">desde ${dataBR(a.primeiro_uso)} · último uso ${dataBR(a.ultimo_uso)}</small></div>`).join('') || '<p>Nenhum aparelho.</p>';
    if ((aps || []).length) caixa.innerHTML += `<button class="btn btn-fantasma btn-p" style="margin-top:8px" data-limpar-aparelhos="${esc(pf.user_id)}">Liberar aparelhos (ela registra de novo ao entrar)</button>`;
  }

  /* ── AÇÕES ────────────────────────────────────────────────────── */
  async function salvarProg(id, campos) {
    S.prog[id] = { ...(S.prog[id] || { aula_id: id }), ...campos };
    const { error } = await sb.from('progresso').upsert({ user_id: S.user.id, aula_id: id, ...campos, atualizado: new Date().toISOString() }, { onConflict: 'user_id,aula_id' });
    if (error) toast('Não consegui salvar: ' + error.message);
  }
  document.addEventListener('click', async e => {
    const q = s => e.target.closest(s); let el;
    if ((el = q('[data-check]'))) { e.stopPropagation(); const id = el.dataset.check; await salvarProg(id, { concluida: !S.prog[id]?.concluida }); render(false); return; }
    if ((el = q('[data-desbloquear]'))) { abrirModal(el.dataset.desbloquear); return; }
    if ((el = q('[data-aula]'))) { const a = acharAula(el.dataset.aula); if (a && (temAcesso(a.prod.id) || a.gratis)) location.hash = '#/aula/' + a.id; else if (a) abrirModal(a.prod.id); return; }
    if ((el = q('.mod[data-prod]'))) { const p = produto(el.dataset.prod); if (!p) return; if (temAcesso(p.id)) { const m = p.modulos[+el.dataset.mod]; if (m?.aulas[0]) location.hash = '#/aula/' + m.aulas[0].id; else location.hash = '#/produto/' + p.id; } else abrirModal(p.id); return; }
    if ((el = q('[data-toggle]'))) { el.parentElement.classList.toggle('aberto'); return; }
    if ((el = q('[data-concluir]'))) {
      const id = el.dataset.concluir, era = !!S.prog[id]?.concluida; await salvarProg(id, { concluida: !era });
      if (!era) { const a = acharAula(id), prox = a?.lista[a.idx + 1]; toast('Aula concluída! ✓'); if (prox) { location.hash = '#/aula/' + prox.id; return; } }
      render(false); return;
    }
    if ((el = q('[data-nota]'))) { const id = location.hash.split('/')[2]; await salvarProg(id, { nota: +el.dataset.nota }); el.parentElement.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i < +el.dataset.nota)); toast('Obrigada pela avaliação ⭐'); return; }
    if ((el = q('[data-fav]'))) {
      const id = el.dataset.fav;
      if (S.favs.has(id)) { S.favs.delete(id); await sb.from('favoritos').delete().eq('user_id', S.user.id).eq('aula_id', id); toast('Removida das favoritas'); }
      else { S.favs.add(id); await sb.from('favoritos').insert({ user_id: S.user.id, aula_id: id }); toast('Salva nas favoritas ♥'); }
      render(false); return;
    }
    if ((el = q('[data-teatro]'))) { document.querySelector('.player-wrap')?.classList.toggle('teatro'); return; }
    if ((el = q('[data-salvar-nota]'))) {
      const id = el.dataset.salvarNota, texto = document.getElementById('txtNota').value;
      const { error } = await sb.from('anotacoes').upsert({ user_id: S.user.id, aula_id: id, texto, atualizado: new Date().toISOString() }, { onConflict: 'user_id,aula_id' });
      if (error) { toast('Não consegui salvar: ' + error.message); return; }
      S.notas[id] = texto; document.getElementById('notaSalva').textContent = '✓ salva agora'; toast('Anotação salva'); return;
    }
    if ((el = q('[data-copiar-prompt]'))) { navigator.clipboard?.writeText(document.getElementById('materiais').dataset.prompt || ''); toast('Prompt copiado! Cola no Claude.'); return; }
    if ((el = q('[data-tema]'))) { const claro = document.body.classList.toggle('claro'); try { localStorage.setItem('central-tema', claro ? 'claro' : 'escuro'); } catch (_) {} render(false); return; }
    if ((el = q('[data-fin-salvar]'))) {
      const v = Number(document.getElementById('finAliq').value); if (!(v >= 0 && v <= 40)) { toast('Alíquota entre 0 e 40%'); return; }
      const { error } = await sb.from('config').upsert({ chave: 'imposto_aliquota', valor: v, atualizado: new Date().toISOString() }, { onConflict: 'chave' });
      if (error) { toast('Erro: ' + error.message); return; } A.cfg = { ...(A.cfg || {}), imposto_aliquota: v }; toast('Alíquota salva'); render(false); return;
    }
    if ((el = q('[data-tour]'))) { comeceAqui(+el.dataset.tour); return; }
    if ((el = q('[data-busca]'))) { abrirBusca(); return; }
    if ((el = q('[data-busca-prompt]'))) { PR.busca = (PR.lista || []).find(x => x.id === el.dataset.buscaPrompt)?.titulo || ''; PR.cat = 'todos'; fecharVeus(); location.hash = '#/prompts'; render(false); return; }
    if ((el = q('[data-sino]'))) { abrirSininho(); return; }
    if ((el = q('[data-aviso-salvar]'))) {
      const g = k => document.getElementById(k).value.trim();
      if (!g('avT')) { toast('Escreva o título'); return; }
      const { error } = await sb.from('avisos').insert({ titulo: g('avT'), texto: g('avX') || null, link: g('avL') || null, produto_id: g('avP') || null });
      if (error) { toast('Erro: ' + error.message); return; } X.avisos = null; toast('Aviso publicado 🔔'); abrirSininho(); return;
    }
    if ((el = q('[data-aviso-apagar]'))) { if (!confirm('Apagar este aviso?')) return; await sb.from('avisos').delete().eq('id', el.dataset.avisoApagar); X.avisos = null; abrirSininho(); return; }
    if ((el = q('[data-live-salvar]'))) {
      const g = k => document.getElementById(k).value.trim();
      if (!g('lvT') || !g('lvQ')) { toast('Preencha título e dia/hora'); return; }
      if (g('lvL') && !/^https:\/\//.test(g('lvL'))) { toast('O link precisa começar com https://'); return; }
      const { data, error } = await sb.from('lives').insert({ titulo: g('lvT'), descricao: g('lvD') || null, quando: new Date(g('lvQ')).toISOString(), produto_id: g('lvP') || null }).select().single();
      if (error) { toast('Erro: ' + error.message); return; }
      if (g('lvL')) await sb.from('lives_link').insert({ live_id: data.id, link: g('lvL') });
      X.lives = null; toast('Live marcada ✓'); render(false); return;
    }
    if ((el = q('[data-live-apagar]'))) { if (!confirm('Apagar esta live?')) return; await sb.from('lives').delete().eq('id', el.dataset.liveApagar); X.lives = null; render(false); return; }
    if ((el = q('[data-canal]'))) { X.canal = el.dataset.canal; render(false); return; }
    if ((el = q('[data-postar]'))) { el.disabled = true; await postar(document.getElementById('txtPost').value); el.disabled = false; return; }
    if ((el = q('[data-responder]'))) { const f = document.getElementById('rf-' + el.dataset.responder); if (f) { f.hidden = !f.hidden; f.querySelector('textarea')?.focus(); } return; }
    if ((el = q('[data-enviar-resp]'))) { const f = document.getElementById('rf-' + el.dataset.enviarResp); el.disabled = true; await postar(f.querySelector('textarea').value, el.dataset.enviarResp); el.disabled = false; return; }
    if ((el = q('[data-curtir]'))) {
      if (S.simula) return; const id = el.dataset.curtir;
      if (X.minhas.has(id)) { await sb.from('curtidas').delete().eq('post_id', id).eq('user_id', S.user.id); X.minhas.delete(id); X.curtidas[id] = Math.max(0, (X.curtidas[id] || 1) - 1); }
      else { const { error } = await sb.from('curtidas').insert({ post_id: id }); if (!error) { X.minhas.add(id); X.curtidas[id] = (X.curtidas[id] || 0) + 1; } }
      render(false); return;
    }
    if ((el = q('[data-post-apagar]'))) { if (!confirm('Apagar esta mensagem?')) return; const { error } = await sb.from('posts').delete().eq('id', el.dataset.postApagar); if (error) { toast('Erro: ' + error.message); return; } X.posts[X.canal] = null; render(false); return; }
    if ((el = q('[data-bloquear]'))) { if (!confirm('Silenciar esta pessoa na comunidade? Ela continua lendo, mas não posta mais.')) return; const { error } = await sb.from('comunidade_bloqueadas').insert({ user_id: el.dataset.bloquear, motivo: 'silenciada pela admin' }); toast(error ? 'Erro: ' + error.message : 'Silenciada'); return; }
    if ((el = q('[data-certificado]'))) { abrirCertificado(el.dataset.certificado); return; }
    if ((el = q('[data-cert-emitir]'))) {
      const nome = document.getElementById('certNome').value.trim(); if (nome.length < 2) { toast('Escreva seu nome completo'); return; }
      if (S.simula) { mostrarCertificado({ nome, codigo: 'EXEMPLO000', emitido_em: new Date().toISOString() }, produto(el.dataset.certEmitir)); toast('Prévia: na visão de aluna o certificado não é salvo 😉'); return; }
      const { data, error } = await sb.from('certificados').insert({ produto_id: el.dataset.certEmitir, nome }).select().single();
      if (error) { toast(/row-level|policy/i.test(error.message) ? 'Falta concluir alguma aula deste curso.' : 'Erro: ' + error.message); return; }
      mostrarCertificado(data, produto(el.dataset.certEmitir)); return;
    }
    if ((el = q('[data-imprimir]'))) { document.body.classList.add('imprimindo'); window.print(); setTimeout(() => document.body.classList.remove('imprimindo'), 500); return; }
    if ((el = q('[data-copiar-texto]'))) { navigator.clipboard?.writeText(el.dataset.copiarTexto); toast('Link copiado'); return; }
    if ((el = q('[data-sim-abrir]'))) { abrirSimulacao(); return; }
    if ((el = q('[data-sim-ok]'))) { entrarSimulacao([...document.querySelectorAll('.simP:checked')].map(c => c.value)); return; }
    if ((el = q('[data-sim-sair]'))) { sairSimulacao(); return; }
    if ((el = q('[data-avisar]'))) {
      if (S.simula) { toast('Na visão de aluna isso não salva nada 😉'); return; }
      const id = el.dataset.avisar; el.disabled = true;
      const { error } = await sb.from('interesses').insert({ email: (S.user.email || '').toLowerCase(), produto_id: id });
      if (error && error.code !== '23505') { el.disabled = false; toast('Não consegui salvar agora. Tenta de novo daqui a pouco.'); return; }
      S.interesses.add(id); toast('Pronto! Você é a primeira a saber quando abrir 🔔'); render(false); return;
    }
    if ((el = q('[data-copiar-p]')) && !promptLivre(PR.lista?.find(x => x.id === el.dataset.copiarP) || {})) { toast('Esse prompt libera com o módulo'); return; }
    if ((el = q('[data-copiar-p]'))) { navigator.clipboard?.writeText(PR.textos[el.dataset.copiarP] || ''); toast('Prompt copiado! Cola no Claude.'); return; }
    if ((el = q('[data-ver-prompt]'))) { verPrompt(el.dataset.verPrompt); return; }
    if ((el = q('[data-ferr]'))) { PR.cat = el.dataset.ferr; PR.grupo = ''; return; }
    if ((el = q('[data-cat-p]'))) { PR.cat = el.dataset.catP; PR.grupo = ''; render(false); return; }
    if ((el = q('[data-grupo-m]'))) { PR.grupo = el.dataset.grupoM; render(false); return; }
    if ((el = q('[data-novo-p]'))) { editarPrompt(null); return; }
    if ((el = q('[data-editar-p]'))) { editarPrompt(el.dataset.editarP); return; }
    if ((el = q('[data-salvar-p]'))) { el.disabled = true; await salvarPrompt(el.dataset.salvarP || null); el.disabled = false; return; }
    if ((el = q('[data-apagar-p]'))) { if (!confirm('Apagar este prompt?')) return; const { error } = await sb.from('prompts').delete().eq('id', el.dataset.apagarP); if (error) { toast('Erro: ' + error.message); return; } document.querySelectorAll('.veu').forEach(v => v.remove()); toast('Prompt apagado'); PR.lista = null; render(false); return; }
    if ((el = q('[data-slide]'))) { irSlide(slideAtual + +el.dataset.slide); return; }
    if ((el = q('[data-ponto]'))) { irSlide(+el.dataset.ponto); return; }
    if ((el = q('[data-sair]'))) { await sb.auth.signOut(); location.hash = ''; location.reload(); return; }
    if ((el = q('[data-aba-adm]'))) { A.aba = el.dataset.abaAdm; render(false); return; }
    if ((el = q('[data-recarregar-adm]'))) { A.alunas = null; A.reg = null; A.erros = null; render(false); return; }
    if ((el = q('[data-erro-ok]'))) { const { error } = await sb.from('erros_site').update({ resolvido: true }).eq('id', el.dataset.erroOk); if (error) { toast('Erro: ' + error.message); return; } A.erros = null; render(false); return; }
    if ((el = q('[data-limpar-aparelhos]'))) { if (!confirm('Liberar os aparelhos desta aluna? Ela registra de novo quando entrar.')) return; const { error } = await sb.from('aparelhos').delete().eq('user_id', el.dataset.limparAparelhos); toast(error ? 'Erro: ' + error.message : 'Aparelhos liberados ✓'); fecharVeus(); return; }
    if ((el = q('[data-mfa-ligar]'))) { ligar2fa(); return; }
    if ((el = q('[data-mfa-confirmar]'))) { el.disabled = true; await confirmar2fa(el.dataset.mfaConfirmar); el.disabled = false; return; }
    if ((el = q('[data-mfa-desligar]'))) { desligar2fa(); return; }
    if ((el = q('[data-excluir-conta]'))) { excluirConta(); return; }
    if ((el = q('[data-excluir-confirmar]'))) { el.disabled = true; await confirmarExclusao(); el.disabled = false; return; }
    if ((el = q('[data-recarregar-pag]'))) { location.reload(); return; }
    if ((el = q('[data-ficha]'))) { abrirFicha(el.dataset.ficha); return; }
    if ((el = q('[data-liberar]'))) {
      const email = document.getElementById('libEmail').value.trim().toLowerCase(), prod = document.getElementById('libProd').value;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('Confira o e-mail'); return; }
      const { error } = await sb.from('acessos').upsert({ email, produto_id: prod, origem: 'manual', ativo: true }, { onConflict: 'email,produto_id' });
      if (error) { toast('Erro: ' + error.message); return; }
      toast('Liberado! Ela já vê colorido quando entrar.'); A.alunas = null; render(false); return;
    }
    if ((el = q('[data-tirar]')) || (el = q('[data-reativar]'))) {
      const tirar = !!el.dataset.tirar; const [email, prod] = (el.dataset.tirar || el.dataset.reativar).split('|');
      if (tirar && !confirm('Tirar o acesso desta aluna a este módulo?')) return;
      const { error } = await sb.from('acessos').update({ ativo: !tirar }).eq('email', email).eq('produto_id', prod);
      if (error) { toast('Erro: ' + error.message); return; }
      document.querySelectorAll('.veu').forEach(v => v.remove()); toast(tirar ? 'Acesso retirado' : 'Acesso reativado'); A.alunas = null; render(false); return;
    }
    if (q('.menu nav a') && innerWidth <= 760) document.getElementById('menu').classList.remove('aberto');
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'buscaP') { PR.busca = e.target.value; clearTimeout(window.__tBuscaP); window.__tBuscaP = setTimeout(() => { render(false); const i = document.getElementById('buscaP'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); }
    if (e.target.id === 'admBusca') { A.busca = e.target.value; clearTimeout(window.__tBusca); window.__tBusca = setTimeout(() => { render(false); const i = document.getElementById('admBusca'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'admProd') { A.filtroProd = e.target.value; render(false); }
    if (e.target.id === 'admPlat') { A.plat = e.target.value; render(false); }
    if (e.target.id === 'admContas') { A.soContas = e.target.checked; render(false); }
    if (e.target.id === 'admOrdem') { A.ordem = e.target.value; render(false); }
    if (e.target.id === 'finAno') { A.anoFin = +e.target.value; render(false); }
    if (e.target.id === 'finBase') { A.baseImp = e.target.value; render(false); }
    if (e.target.id === 'soP') { PR.so = e.target.value; render(false); }
  });
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && S.pronto) { e.preventDefault(); abrirBusca(); } if (e.key === 'Escape') fecharVeus(); });
  document.getElementById('abreMenu').onclick = () => document.getElementById('menu').classList.toggle('aberto');

  /* carrossel */
  let slideAtual = 0, timerSlide;
  function irSlide(i) {
    const c = document.getElementById('carrossel'); if (!c) return;
    const n = c.querySelectorAll('.slide').length; slideAtual = (i + n) % n;
    c.querySelector('.slides').style.transform = `translateX(-${slideAtual * 100}%)`;
    c.querySelectorAll('[data-ponto]').forEach((p, k) => p.classList.toggle('on', k === slideAtual));
    clearInterval(timerSlide); timerSlide = setInterval(() => document.getElementById('carrossel') ? irSlide(slideAtual + 1) : clearInterval(timerSlide), 6000);
  }

  /* ── ROTEADOR ─────────────────────────────────────────────────── */
  const rotaAtual = () => (location.hash.replace(/^#\/?/, '') || 'home').split('/');
  function render(rolarTopo = true) {
    if (!S.user || !S.pronto) return;
    document.body.classList.remove('tela-cheia');
    const [r, id] = rotaAtual();
    const pg = { home: pgHome, minhas: pgMinhas, continuar: pgMinhas, gratis: pgGratis, loja: pgLoja, prompts: pgPrompts, perfil: pgPerfil, suporte: pgSuporte, admin: pgAdmin, breve: () => id === 'prompts' ? pgPrompts() : id === 'comunidade' ? pgComunidade() : id === 'indica' ? pgIndica() : pgBreve(id), comunidade: pgComunidade, lives: pgLives, indica: pgIndica, termos: pgTermos, privacidade: pgPrivacidade, produto: () => pgProduto(id), aula: () => pgAula(id) }[r] || pg404;
    const y = scrollY;
    document.getElementById('app').innerHTML = faixaSimulacao() + pg();
    menu(r === 'produto' || r === 'aula' ? 'home' : r === 'breve' ? (id === 'prompts' ? 'prompts' : 'breve/' + id) : r);
    if (rolarTopo) scrollTo(0, 0); else scrollTo(0, y);
    pintarSino();
    if (document.getElementById('carrossel')) irSlide(rolarTopo ? 0 : slideAtual);
  }
  addEventListener('hashchange', () => render());

  async function telaVerificar() {
    document.body.classList.add('tela-cheia'); document.getElementById('menu').innerHTML = '';
    document.getElementById('app').innerHTML = await pgVerificar(decodeURIComponent(location.hash.split('/')[2] || ''));
  }
  addEventListener('hashchange', () => { if (location.hash.startsWith('#/verificar/')) telaVerificar(); else if (!S.pronto && /^#\/(termos|privacidade)/.test(location.hash)) telaLegal(); else if (!S.pronto && !S.user && (location.hash === '#/' || location.hash === '')) telaLogin(); });
  async function iniciar(session) {
    if (location.hash.startsWith('#/verificar/')) { telaVerificar(); return; }
    if (S.recuperando) return;
    const legal = /^#\/(termos|privacidade)/.test(location.hash);
    if (!session) { S.user = null; S.pronto = false; if (legal) telaLegal(); else telaLogin(); return; }
    if (S.user?.id === session.user.id && S.pronto) return;
    if (!window.__CENTRAL_MOCK__) {
      try {
        const { data: nivel } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
        if (nivel && nivel.nextLevel === 'aal2' && nivel.currentLevel !== 'aal2') { telaCodigo(); return; }
      } catch (_) {}
    }
    S.user = session.user;
    try {
      await carregar(); render();
      Promise.all([carregarAvisos(), carregarLives()]).then(() => { const r = rotaAtual()[0]; if (r === 'home') render(false); else pintarSino(); }).catch(() => {});
      if (!ler('central-tour-' + S.user.id)) setTimeout(() => comeceAqui(0), 700);
    }
    catch (err) { if (err && err.limite) { S.pronto = false; telaLimite(); return; } reportarErro('Não carregou a Central: ' + (err.message || err), err.stack || ''); document.getElementById('app').innerHTML = `<div class="pagina"><h1 class="titulo-pag">Ops</h1><p class="sub-pag">Não consegui carregar seus dados: ${esc(err.message || err)}</p><button class="btn btn-terra" data-recarregar-pag>Tentar de novo</button></div>`; }
  }
  sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') { S.recuperando = true; modoEntrada = 'novaSenha'; S.pronto = false; telaLogin(); return; }
    setTimeout(() => iniciar(session), 0);
  });
  sb.auth.getSession().then(({ data }) => iniciar(data.session));
})();
