/* ══════════════════════════════════════════════════════════════
   CENTRAL DA LARA · protótipo navegável (sem banco)
   Tudo o que a aluna faz aqui fica salvo só neste navegador.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── ÍCONES ──────────────────────────────────────────────────── */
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
    lock: 'M6 11h12v9H6z',
    seta: 'M6 9l6 6 6-6',
    copiar: 'M9 9h11v11H9zM5 15H4V4h11v1',
    coracao: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    balao: 'M4 5h16v11H9l-5 4z',
    medalha: 'M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 14l-2 7 5-3 5 3-2-7',
    zap: 'M13 2L4 14h7l-1 8 9-12h-7z',
    anterior: 'M15 18l-6-6 6-6',
    proxima: 'M9 6l6 6-6 6',
    whats: 'M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z',
    mais: 'M12 5v14M5 12h14',
    sino: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
    lupa: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
    teatro: 'M3 6h18v12H3zM7 6v12M17 6v12',
    elo: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  };
  const ic = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}><path d="${P[n]}"/></svg>`;

  /* estrela laranja (raios irregulares, como a da marca) */
  function estrela(cls = '') {
    const raios = [1, .72, .92, .66, .98, .7, .88, .62, .95, .74, .85, .68];
    const r = raios.map((k, i) => {
      const a = i * 30;
      return `<rect x="47" y="${50 - 46 * k}" width="6" height="${46 * k}" rx="3" transform="rotate(${a} 50 50)"/>`;
    }).join('');
    return `<svg class="estrela ${cls}" viewBox="0 0 100 100" fill="currentColor">${r}</svg>`;
  }
  /* faixas de pincel em cima das capas */
  function faixas(seed = 0) {
    const y = [18, 30, 44][seed % 3];
    return `<svg class="faixas" viewBox="0 0 200 120" fill="none">
      <path d="M-5 ${y + 30} L210 ${y - 8}" stroke="#D87058" stroke-width="10" stroke-linecap="round"/>
      <path d="M-5 ${y + 48} L210 ${y + 10}" stroke="#D87058" stroke-width="4" stroke-linecap="round" opacity=".9"/>
    </svg>`;
  }
  const cadeadoSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path class="arco" d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;

  /* ── ESTADO (salvo no navegador) ─────────────────────────────── */
  const CHAVE = 'central-proto-v1';
  const novoEstado = () => ({
    persona: 'aluna',
    compras: { aluna: [...PERSONAS.aluna.compras], nova: [], admin: [...PERSONAS.admin.compras] },
    feitas: Object.fromEntries(['ed1-1', 'ed1-2', 'ed1-3', 'ed1-4', 'ed1-5', 'ed2-1', 'ed2-2', 'ed2-3', 'gr-1'].map(k => [k, true])),
    vendo: { 'ed2-4': 42 },
    notas: { 'ed1-2': 5 },
    curtidas: {}, inscritas: {}, postsNovos: [], envios: [], aprovados: [], decididos: {}, copiou: false, vendasSim: 0, avisos: [], favs: {}, anotacoes: {}, lembretes: {}, lidas: false,
    tickets: [{ id: 1, assunto: 'Não acho o material da aula 3', status: 'respondido', quando: 'ontem' }],
    sequencia: { aluna: 12, nova: 1, admin: 40 },
  });
  let E;
  try { E = JSON.parse(localStorage.getItem(CHAVE)) || novoEstado(); } catch { E = novoEstado(); }
  E = { ...novoEstado(), ...E };
  const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(E));
  const qp = new URLSearchParams(location.search).get('p');
  if (qp && PERSONAS[qp]) E.persona = qp;

  const eu = () => PERSONAS[E.persona];
  const compras = () => E.compras[E.persona] || [];
  const todos = () => [...PRODUTOS, MODULO_ALUNAS, GRATIS];
  const produto = id => todos().find(p => p.id === id);
  const temAcesso = id => id === 'gratis' || (id === 'alunas' ? compras().length > 0 : compras().includes(id));
  const listaAulas = p => p.modulos.flatMap((m, mi) => m.aulas.map(a => ({ ...a, mi, mod: m, prod: p })));
  const totalAulas = p => listaAulas(p).length;
  const feitasDe = p => listaAulas(p).filter(a => E.feitas[a.id]).length;
  const pct = p => totalAulas(p) ? Math.round(feitasDe(p) / totalAulas(p) * 100) : 0;
  const pctMod = m => m.aulas.length ? Math.round(m.aulas.filter(a => E.feitas[a.id]).length / m.aulas.length * 100) : 0;
  const acharAula = id => { for (const p of todos()) { const l = listaAulas(p); const i = l.findIndex(a => a.id === id); if (i >= 0) return { ...l[i], idx: i, lista: l }; } return null; };
  const brl = v => 'R$ ' + v.toLocaleString('pt-BR');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function toast(msg, ms = 2400) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), ms);
  }

  /* ── MENU ────────────────────────────────────────────────────── */
  function menu(rota) {
    const novasVagas = VAGAS.filter(v => v.novo && !E.inscritas[v.id]).length;
    const item = (r, i, t, extra = '') => `<a href="#/${r}" class="${rota === r ? 'ativo' : ''}">${ic(i)}<span>${t}</span>${extra}</a>`;
    document.getElementById('menu').innerHTML = `
      <div class="marca-linha"><a href="#/home" class="marca">${estrela().replace('class="estrela ', 'style="color:#D87058" class="')}<div><b>Central<br>da Lara</b><small>área das alunas</small></div></a>
        <button class="sino" data-sino aria-label="Notificações">${ic('sino')}${E.lidas ? '' : `<span>${notificacoes().length}</span>`}</button></div>
      <button class="busca-bt" data-busca>${ic('lupa')}<span>Buscar…</span><kbd>⌘K</kbd></button>
      <nav>
        ${item('home', 'home', 'Home')}
        ${item('minhas', 'aulas', 'Minhas aulas')}
        ${item('continuar', 'continuar', 'Continuar assistindo')}
        ${item('gratis', 'gratis', 'Aulas gratuitas')}
        ${item('loja', 'loja', 'Loja de aulas')}
        <div class="grupo">Todo dia</div>
        ${item('vagas', 'vagas', 'Oportunidades', novasVagas ? `<span class="bolinha">${novasVagas}</span>` : '')}
        ${item('prompts', 'prompts', 'Prompts', '<span class="bolinha">1</span>')}
        ${item('comunidade', 'comu', 'Comunidade')}
        ${item('indica', 'elo', NOME_INDICA, '<span class="bolinha bol-creme">30%</span>')}
        <div class="grupo">Ajuda</div>
        ${item('suporte', 'suporte', 'Suporte')}
        ${eu().admin ? item('admin', 'admin', 'Admin') : ''}
      </nav>
      <a href="#/perfil" class="eu"><img src="${E.persona === 'admin' ? 'img/avatar.webp' : E.persona === 'nova' ? 'img/cara-11.webp' : 'img/cara-05.webp'}" alt=""><div><b>${eu().nome}</b><small>${eu().arroba}</small></div><span class="fogo">🔥 ${E.sequencia[E.persona]}</span></a>`;
  }

  function verComo() {
    const op = [['aluna', 'Aluna da Turma 05'], ['nova', 'Conta grátis'], ['admin', 'Admin']];
    document.getElementById('vercomo').innerHTML = `<span>Ver como</span>${op.map(([k, t]) => `<button data-p="${k}" class="${E.persona === k ? 'on' : ''}">${t}</button>`).join('')}<button data-reset title="Zerar o protótipo">↺</button>`;
  }
  document.getElementById('vercomo').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.reset !== undefined) { E = novoEstado(); salvar(); toast('Protótipo zerado'); }
    else { E.persona = b.dataset.p; salvar(); }
    render();
  });
  document.getElementById('abreMenu').onclick = () => document.getElementById('menu').classList.toggle('aberto');

  /* ── COMPONENTES ─────────────────────────────────────────────── */
  function cardModulo(p, m, i, bloqueado) {
    const n = m.aulas.length; const pc = pctMod(m);
    return `<div class="mod" data-prod="${p.id}" data-mod="${i}">
      <div class="capa"><img class="ft" src="${m.foto}" alt="" loading="lazy">${faixas(i)}
        <span class="num">MÓDULO ${String(i + 1).padStart(2, '0')}</span>
        <div class="tit">${esc(m.titulo)}</div>
        <div class="play"><span>${ic('play', 'fill="#fff" stroke="none"')}</span></div>
      </div>
      <div class="rodape"><b>${esc(m.titulo)}</b><small>${n ? n + ' aulas' : 'em gravação'}${!bloqueado && n ? ' · ' + pc + '%' : ''}</small>
        ${!bloqueado && n ? `<div class="barra"><i style="width:${pc}%"></i></div>` : ''}</div>
    </div>`;
  }

  function listaTitulos(p) {
    return `<div class="mod-lista" data-desbloquear="${p.id}"><small>Dentro deste módulo</small>${listaAulas(p).map(a => `<div><span>🔒</span>${esc(a.titulo)}</div>`).join('')}</div>`;
  }

  function painelVenda(p) {
    return `<div class="painel-venda"><div class="lock">${cadeadoSvg}</div>
      <small class="pv-eyebrow">${esc(p.selo)} · ${totalAulas(p)} aulas</small>
      <ul>${p.aprende.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="pv-preco"><b>${brl(p.preco)}</b><small>acesso liberado na hora</small></div>
      <button class="btn btn-terra" data-desbloquear="${p.id}">${ic('zap')} Desbloquear</button>
      <button class="pv-ver" data-desbloquear="${p.id}">ver as ${totalAulas(p)} aulas</button></div>`;
  }

  function secaoProduto(p) {
    const tem = temAcesso(p.id);
    const breve = p.status === 'em-breve';
    const meta = breve ? `Lançamento em ${p.lancamento} · com ${p.professora}` : `${p.modulos.length} módulos · ${totalAulas(p)} aulas · com ${p.professora}`;
    const chip = tem ? (pct(p) === 100 ? '<span class="chip chip-ok">Concluído</span>' : '<span class="chip chip-ok">Liberado</span>')
      : breve ? '<span class="chip chip-breve">Em breve</span>' : '<span class="chip chip-lock">Bloqueado</span>';
    const direita = tem ? `<a class="ver-tudo" href="#/produto/${p.id}">Ver todas as aulas ${ic('proxima', 'width="14"')}</a>`
      : breve ? `<button class="btn btn-fantasma btn-p" data-espera="${p.id}">Me avisa quando abrir</button>`
        : `<button class="btn btn-terra btn-p" data-desbloquear="${p.id}">${ic('zap')} Desbloquear</button>`;
    return `<section class="secao ${tem ? '' : breve ? 'breve' : 'bloqueada com-painel'}" id="sec-${p.id}">
      <div class="secao-cab"><div><h2>${esc(p.nome)} ${chip}</h2><div class="meta">${meta}</div></div>${direita}</div>
      <div class="area">
        <div class="trilho">${p.modulos.map((m, i) => cardModulo(p, m, i, !tem)).join('')}${!tem && !breve ? listaTitulos(p) : ''}</div>
        ${!tem && !breve ? painelVenda(p) : ''}
        ${breve ? `<div class="cadeado-flutua"><div class="lock">${cadeadoSvg}</div><div class="preco">${esc(p.sub)}</div></div>` : ''}
      </div>
    </section>`;
  }

  function cardLand(a, extra = {}) {
    const fz = a.foto || a.mod?.foto || 'img/avatar.webp';
    const v = E.vendo[a.id] || 0;
    return `<div class="land" data-aula="${a.id}">
      <div class="th"><img src="${fz}" alt="" loading="lazy"><span class="dur">${a.dur}</span>
        ${extra.tag ? `<span class="tag chip chip-terra">${extra.tag}</span>` : ''}
        ${v ? `<div class="barra"><i style="width:${v}%"></i></div>` : ''}</div>
      <b>${esc(a.titulo)}</b><small>${esc(a.prod.nome)} · ${esc(a.mod.titulo)}</small>
    </div>`;
  }

  function paraContinuar() {
    const out = [];
    Object.keys(E.vendo).forEach(id => { const a = acharAula(id); if (a && temAcesso(a.prod.id) && !E.feitas[id]) out.push(a); });
    PRODUTOS.filter(p => temAcesso(p.id)).forEach(p => {
      const prox = listaAulas(p).find(a => !E.feitas[a.id]);
      if (prox && !out.some(o => o.id === prox.id)) out.push(prox);
    });
    return out;
  }

  /* ── PÁGINAS ─────────────────────────────────────────────────── */
  function pgHome() {
    const meus = PRODUTOS.filter(p => temAcesso(p.id));
    const bloqueados = PRODUTOS.filter(p => !temAcesso(p.id) && p.status === 'disponivel');
    const breve = PRODUTOS.filter(p => p.status === 'em-breve');
    const cont = paraContinuar();
    const nova = meus.length === 0;
    const destaque = meus[0];
    const seq = E.sequencia[E.persona];
    const novas = VAGAS.filter(v => v.novo).length;

    const banner = nova ? `
      <div class="banner">${rabisco()}<img class="foto" src="img/lara-banner.png" alt="Lara Dam">${estrela('e1')}${estrela('e2')}
        <div class="txt"><div class="eyebrow">Oi, ${eu().nome} 👋</div><h1>Central da Lara</h1><span class="fita">comece pelas aulas gratuitas</span>
        <p>Tudo o que eu ensino sobre UGC, num lugar só. Assista de graça, e quando quiser ir além, é só desbloquear.</p>
        <a class="btn btn-creme" href="#/aula/gr-1">${ic('play', 'fill="currentColor" stroke="none"')} Assistir aula gratuita</a></div></div>` : `
      <div class="banner">${rabisco()}<img class="foto" src="img/lara-banner.png" alt="Lara Dam">${estrela('e1')}${estrela('e2')}
        <div class="txt"><div class="eyebrow">${esc(destaque.selo)} · aula nova segunda</div><h1>${esc(destaque.nome)}</h1><span class="fita">${esc(destaque.sub)}</span>
        <p>${cont[0] ? `Você parou em <b>${esc(cont[0].titulo)}</b>.` : 'Você concluiu tudo por aqui! 🎉'}</p>
        ${cont[0] ? `<a class="btn btn-creme" href="#/aula/${cont[0].id}">${ic('play', 'fill="currentColor" stroke="none"')} Continuar assistindo</a>` : ''}</div></div>`;

    const slides = [];
    if (nova) slides.push(`<div class="slide slide-html">${banner}</div>`);
    const comBanner = PRODUTOS.filter(p => p.banner).sort((a, b) => (temAcesso(b.id) ? 1 : 0) - (temAcesso(a.id) ? 1 : 0));
    comBanner.forEach(p => {
      const tem = temAcesso(p.id); const c = paraContinuar().find(a => acharAula(a.id)?.prod.id === p.id);
      const acao = tem ? (c ? `<a class="btn btn-creme" href="#/aula/${c.id}">${ic('play', 'fill="currentColor" stroke="none"')} Continuar: ${esc(c.titulo)}</a>` : `<a class="btn btn-creme" href="#/produto/${p.id}">${ic('play', 'fill="currentColor" stroke="none"')} Assistir</a>`)
        : p.status === 'em-breve' ? `<button class="btn btn-creme" data-desbloquear="${p.id}">Entrar na lista de espera</button>` : `<button class="btn btn-terra" data-desbloquear="${p.id}">🔒 Desbloquear por ${brl(p.preco)}</button>`;
      slides.push(`<div class="slide"><img src="${p.banner}" alt="${esc(p.nome)}"><div class="slide-acao">${tem ? `<span class="chip chip-ok">${pct(p)}% concluído</span>` : p.status === 'em-breve' ? '<span class="chip chip-breve">Em breve</span>' : ''}${acao}</div></div>`);
    });
    const carrossel = `<div class="carrossel" id="carrossel"><div class="slides">${slides.join('')}</div>
      ${slides.length > 1 ? `<button class="seta-c esq" data-slide="-1" aria-label="Anterior">${ic('anterior')}</button><button class="seta-c dir" data-slide="1" aria-label="Próximo">${ic('proxima')}</button><div class="pontos">${slides.map((_, i) => `<i data-ponto="${i}" class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div>`;
    const hoje = `<div class="hoje">
      <a class="tile" href="#/perfil"><div class="ic">🔥</div><div><b>${seq} ${seq === 1 ? 'dia' : 'dias'} seguidos</b><small>Entre amanhã pra não perder</small>
        <div class="dias">${[...Array(7)].map((_, i) => `<i class="${i < Math.min(seq, 7) ? 'on' : ''}"></i>`).join('')}</div></div></a>
      <a class="tile" href="#/prompts"><span class="tag">hoje</span><div class="ic">✨</div><div><b>Prompt do dia</b><small>Some em <span class="relogio" data-relogio></span></small></div></a>
      <a class="tile" href="#/vagas"><span class="tag">${novas} novas</span><div class="ic">💼</div><div><b>Oportunidades</b><small>Campanhas abertas pra alunas</small></div></a>
      <a class="tile" href="#/comunidade"><div class="ic">🏆</div><div><b>Ana fechou a 1ª marca</b><small>131 curtidas no #vitórias</small></div></a>
    </div>`;

    const contSec = cont.length ? `<section class="secao"><div class="secao-cab"><div><h2>Continuar assistindo</h2></div><a class="ver-tudo" href="#/continuar">Ver tudo ${ic('proxima', 'width="14"')}</a></div>
      <div class="trilho">${cont.map(a => cardLand(a)).join('')}</div></section>` : '';

    const gratis = `<section class="secao"><div class="secao-cab"><div><h2>Aulas gratuitas <span class="chip chip-terra">Grátis</span></h2><div class="meta">Liberadas pra todo mundo que tem conta</div></div><a class="ver-tudo" href="#/gratis">Ver todas ${ic('proxima', 'width="14"')}</a></div>
      <div class="trilho">${listaAulas(GRATIS).map(a => cardLand(a, { tag: E.feitas[a.id] ? 'Assistida' : 'Grátis' })).join('')}</div></section>`;

    const alunas = temAcesso('alunas') ? secaoAlunas() : '';
    const passos = [
      ['Criar sua conta', true, '#/perfil'],
      ['Copiar o prompt do Reels', E.copiou, '#/prompts'],
      ['Assistir a 1ª aula gratuita', !!E.feitas['gr-1'] || E.vendo['gr-1'] > 0, '#/aula/gr-1'],
      ['Se apresentar na comunidade', E.postsNovos.some(x => x.autora === eu().nome), '#/comunidade'],
      ['Completar seu perfil', false, '#/perfil'],
    ];
    const feitos = passos.filter(x => x[1]).length;
    const comece = eu().gratis ? `<div class="comece"><div class="cc-cab"><div><small>COMECE POR AQUI</small><h2 class="poppins">${feitos} de ${passos.length} feitos</h2></div><div class="cc-barra"><i style="width:${feitos / passos.length * 100}%"></i></div></div>
      <div class="cc-passos">${passos.map(([t, ok, h], i) => `<a href="${h}" class="${ok ? 'ok' : ''}"><i>${ok ? '✓' : i + 1}</i>${t}</a>`).join('')}</div>
      <p>Completando os 5, você ganha <b>10% de desconto</b> no primeiro módulo.</p></div>` : '';

    return `<div class="pagina">${carrossel}${comece}${hoje}${contSec}
      ${meus.map(secaoProduto).join('')}
      ${alunas}
      ${gratis}
      ${bloqueados.length ? `<h3 class="poppins" style="margin-top:56px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--texto2)">Pra você ir além</h3>` : ''}
      ${bloqueados.map(secaoProduto).join('')}
      ${!temAcesso('alunas') ? secaoAlunas(true) : ''}
      <h3 class="poppins" style="margin-top:56px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--texto2)">Chegando em 2027</h3>
      ${breve.map(secaoProduto).join('')}
    </div>`;
  }

  function secaoAlunas(bloq) {
    const p = MODULO_ALUNAS;
    return `<section class="secao ${bloq ? 'bloqueada' : ''}" id="sec-alunas">
      <div class="secao-cab"><div><h2>${p.nome} ${bloq ? '<span class="chip chip-lock">Bloqueado</span>' : '<span class="chip chip-terra">Novo</span>'}</h2><div class="meta">${esc(p.descricao)}</div></div></div>
      <div class="area"><div class="trilho">${listaAulas(p).map(a => cardLand(a)).join('')}</div>
      ${bloq ? `<div class="cadeado-flutua"><div class="lock">${cadeadoSvg}</div><div class="preco">Libera junto com qualquer módulo pago</div></div>` : ''}</div></section>`;
  }

  function rabisco() {
    return `<svg class="rabisco" viewBox="0 0 400 200" fill="none" stroke="#D87058" stroke-linecap="round">
      <path d="M20 150 L380 40" stroke-width="16"/><path d="M60 180 L390 85" stroke-width="5"/><path d="M200 20 q 40 30 90 -6" stroke-width="4"/></svg>`;
  }

  function pgProduto(id) {
    const p = produto(id); if (!p) return pg404();
    if (!temAcesso(id)) { setTimeout(() => abrirModal(id), 50); location.hash = '#/home'; return ''; }
    return `<div class="pagina">
      ${p.banner ? `<div class="hero-banner"><img src="${p.banner}" alt="${esc(p.nome)}"></div><div class="prog-geral solta"><div class="barra"><i style="width:${pct(p)}%"></i></div><span>${feitasDe(p)} de ${totalAulas(p)} aulas · ${pct(p)}%</span></div>` : `<div class="hero-prod"><img src="${p.capa || p.modulos[0].foto}" alt="">
        <span class="chip chip-ok" style="align-self:flex-start">${esc(p.selo || 'Liberado')}</span>
        <h1>${esc(p.nome)}</h1><div style="color:#d4d4d8;max-width:560px">${esc(p.descricao || '')}</div>
        <div class="prog-geral"><div class="barra"><i style="width:${pct(p)}%"></i></div><span>${feitasDe(p)} de ${totalAulas(p)} aulas</span></div>
      </div>`}
      ${p.modulos.map((m, i) => `<div class="modulo-bloco ${i === 0 || pctMod(m) < 100 && pctMod(m) > 0 ? 'aberto' : ''}">
        <header data-toggle><img src="${m.foto}" alt=""><div><small>MÓDULO ${String(i + 1).padStart(2, '0')}</small><h3>${esc(m.titulo)}</h3><small>${m.aulas.length} aulas · ${pctMod(m)}% concluído</small></div><span class="seta">${ic('seta', 'width="20"')}</span></header>
        <div class="linhas">${m.aulas.map((a, j) => `<div class="linha-aula" data-aula="${a.id}"><span class="n">${j + 1}</span><span class="t">${esc(a.titulo)}</span><span class="d">${a.dur}</span><span class="check ${E.feitas[a.id] ? 'on' : ''}" data-check="${a.id}"></span></div>`).join('')}</div>
      </div>`).join('')}
    </div>`;
  }

  function pgAula(id) {
    const a = acharAula(id); if (!a) return pg404();
    if (!temAcesso(a.prod.id)) { setTimeout(() => abrirModal(a.prod.id), 50); location.hash = '#/home'; return ''; }
    if (!E.vendo[id] && !E.feitas[id]) { E.vendo[id] = 8; salvar(); }
    const ant = a.lista[a.idx - 1], prox = a.lista[a.idx + 1];
    const nota = E.notas[id] || 0;
    const gratis = a.prod.id === 'gratis';
    const rel = gratis && a.relacionado ? produto(a.relacionado) : null;
    const relCard = rel ? `<div class="cardzinho"><img src="${rel.capa}" alt=""><div><small style="color:var(--terra);font-weight:700;letter-spacing:.08em;font-size:11px">QUER IR ALÉM?</small><b style="display:block;font-family:Poppins;font-size:18px;margin:4px 0">${esc(rel.nome)}</b><small style="color:var(--texto2)">${totalAulas(rel)} aulas · ${esc(rel.descricao)}</small><div style="margin-top:10px">${temAcesso(rel.id) ? `<a class="btn btn-creme btn-p" href="#/produto/${rel.id}">Você já tem, assistir</a>` : `<button class="btn btn-terra btn-p" data-desbloquear="${rel.id}">Desbloquear por ${brl(rel.preco)}</button>`}</div></div></div>` : '';

    const grupos = a.prod.modulos.map((m, mi) => `<div class="gm">Módulo ${mi + 1} · ${esc(m.titulo)}</div>` + m.aulas.map(x => `
      <div class="item-lat ${x.id === id ? 'atual' : ''}" data-aula="${x.id}"><span class="check ${E.feitas[x.id] ? 'on' : ''}" data-check="${x.id}"></span><img src="${m.foto}" alt=""><div class="t">${esc(x.titulo)}<small>${x.dur}</small></div></div>`).join('')).join('');

    return `<div class="pagina">
      <div class="migalha"><a href="#/home">Home</a> › ${gratis ? '<a href="#/gratis">Aulas gratuitas</a>' : `<a href="#/produto/${a.prod.id}">${esc(a.prod.nome)}</a>`} › <span>${esc(a.mod.titulo)}</span></div>
      <div class="player-wrap"><div>
        <div class="video" id="video"><img src="${a.mod.foto}" alt="">
          <div class="lousa"><h2>${esc(a.titulo)}</h2><p>${esc(a.prod.nome)}</p></div>
          <span class="selo-protecao">${gratis ? '▶ YouTube · não listado (custo zero)' : '🔒 vídeo protegido contra download'}</span>
          <button class="bplay" id="bplay" aria-label="Assistir">${ic('play', 'fill="#fff" stroke="none"')}</button>
          <div class="ctrl"><span>${ic('play', 'width="16" fill="#fff" stroke="none"')}</span><span id="tempo">00:00</span><div class="barra"><i id="pbar" style="width:${E.vendo[id] || 0}%"></i></div><span>${a.dur}</span><span>1x</span><span>⛶</span></div>
          ${rel ? `<div class="fim-gratis" id="fimGratis" hidden><div><h2 class="poppins" style="font-size:26px;color:var(--creme-titulo)">Essa foi a aula gratuita ✨</h2><p style="color:var(--texto2);margin-top:6px">A aula completa, com o passo a passo inteiro, está no módulo:</p>${relCard}</div></div>` : ''}
        </div>
        <div class="info-aula"><div><div class="mod-nome">${esc(a.mod.titulo)} · aula ${a.idx + 1} de ${a.lista.length}</div><h1>${esc(a.titulo)}</h1></div>
          <div class="direita">
            <button class="bt-ic ${E.favs[id] ? 'on' : ''}" data-fav="${id}" title="Favoritar">${E.favs[id] ? '♥' : '♡'}</button>
            <button class="bt-ic" data-teatro title="Modo teatro">${ic('teatro')}</button>
            <div class="estrelas" title="Avalie esta aula">${[1, 2, 3, 4, 5].map(n => `<button data-nota="${n}" class="${n <= nota ? 'on' : ''}">★</button>`).join('')}</div>
            <button class="btn ${E.feitas[id] ? 'btn-fantasma' : 'btn-terra'} btn-p" data-concluir="${id}">${E.feitas[id] ? '✓ Concluída' : 'Marcar como concluída'}</button>
          </div></div>
        <div style="display:flex;gap:10px;margin-top:16px">
          ${ant ? `<a class="btn btn-fantasma btn-p" href="#/aula/${ant.id}">${ic('anterior')} Anterior</a>` : ''}
          ${prox ? `<a class="btn btn-fantasma btn-p" href="#/aula/${prox.id}" style="margin-left:auto">Próxima ${ic('proxima')}</a>` : ''}
        </div>
        ${rel ? `<div class="caixa"><h3>Gostou dessa aula?</h3>${relCard.replace('class="cardzinho"', 'class="cardzinho" style="margin-top:4px;max-width:none;border-color:var(--linha)"')}</div>` : ''}
        <div class="caixa"><h3>Materiais da aula</h3>
          <div class="material">📄 Slides da aula (PDF)<button class="btn btn-fantasma btn-p" data-toast="No real, baixa o PDF">Baixar</button></div>
          ${todosPrompts().filter(x => x.aula === id).map(x => `<div class="material">✨ ${esc(x.titulo)}<button class="btn btn-fantasma btn-p" data-copia-prompt="${x.id}">${ic('copiar')} Copiar</button></div>`).join('') || '<div class="material">✨ Prompt usado na aula<button class="btn btn-fantasma btn-p" data-toast="Prompt copiado!">Copiar</button></div>'}
          ${a.prod.id === 'edicao' && a.mod.titulo === 'Edição avançada' ? '<div class="material">🎬 Estilos de edição pra copiar (legenda, corte, cor)<a class="btn btn-terra btn-p" href="#/prompts" data-ir-estilos>Ver estilos</a></div>' : ''}</div>
        <div class="caixa"><h3>📝 Minhas anotações</h3><p style="color:var(--texto2);font-size:13.5px">Só você vê. Ficam guardadas nesta aula.</p>
          <textarea class="notas" id="txtNota" placeholder="Anote o que quer lembrar desta aula…">${esc(E.anotacoes[id] || '')}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><small style="color:var(--texto2)" id="notaSalva">${E.anotacoes[id] ? '✓ salva' : ''}</small><button class="btn btn-fantasma btn-p" data-salvar-nota="${id}">Salvar anotação</button></div></div>
        <div class="caixa"><h3>Dúvidas desta aula</h3><p style="color:var(--texto2);font-size:14px">As perguntas feitas aqui aparecem também no canal #duvidas da comunidade.</p>
          <div class="compor" style="margin-top:12px;border:1px solid var(--linha)"><img src="img/cara-05.webp" alt=""><textarea placeholder="Escreva sua dúvida…"></textarea><button class="btn btn-terra btn-p" data-toast="Dúvida enviada pra comunidade">Enviar</button></div></div>
      </div>
      <aside class="lateral-aulas"><header><b>${esc(a.prod.nome)}</b><small style="color:var(--texto2)">${feitasDe(a.prod)} de ${totalAulas(a.prod)} concluídas</small><div class="barra"><i style="width:${pct(a.prod)}%"></i></div></header>
        <div class="rolagem">${grupos}</div></aside>
      </div></div>`;
  }

  function pgMinhas() {
    const meus = [...PRODUTOS.filter(p => temAcesso(p.id)), ...(temAcesso('alunas') ? [MODULO_ALUNAS] : [])];
    if (!meus.length) return `<div class="pagina"><h1 class="titulo-pag">Minhas aulas</h1><div class="card" style="margin-top:20px;text-align:center;padding:40px"><h3>Você ainda não tem nenhum módulo</h3><p>Comece pelas aulas gratuitas ou veja a loja.</p><div style="display:flex;gap:10px;justify-content:center;margin-top:16px"><a class="btn btn-terra" href="#/gratis">Aulas gratuitas</a><a class="btn btn-fantasma" href="#/loja">Ver a loja</a></div></div></div>`;
    const favs = Object.keys(E.favs).map(acharAula).filter(Boolean);
    const notas = Object.keys(E.anotacoes).filter(k => E.anotacoes[k]).map(acharAula).filter(Boolean);
    const extra = (favs.length ? `<section class="secao"><div class="secao-cab"><div><h2>♥ Minhas favoritas</h2></div></div><div class="trilho">${favs.map(a => cardLand(a)).join('')}</div></section>` : '')
      + (notas.length ? `<section class="secao"><div class="secao-cab"><div><h2>📝 Aulas com anotação</h2></div></div><div class="grade">${notas.map(a => `<a class="card" href="#/aula/${a.id}"><small style="color:var(--terra);font-weight:700;font-size:11px">${esc(a.prod.nome)}</small><h3 style="margin-top:4px">${esc(a.titulo)}</h3><p>${esc(E.anotacoes[a.id].slice(0, 120))}</p></a>`).join('')}</div></section>` : '');
    return `<div class="pagina"><h1 class="titulo-pag">Minhas aulas</h1><p class="sub-pag">Tudo o que você já desbloqueou.</p>
      <div class="trilho" style="margin-top:20px;flex-wrap:wrap">${meus.map(p => `<div class="mod" data-prod="${p.id}" data-mod="0" style="width:220px"><div class="capa"><img class="ft" src="${p.capa || p.modulos[0].foto}" alt="">${faixas(1)}<div class="tit">${esc(p.nome)}</div><div class="play"><span>${ic('play', 'fill="#fff" stroke="none"')}</span></div></div>
        <div class="rodape"><b>${esc(p.nome)}</b><small>${feitasDe(p)} de ${totalAulas(p)} aulas · ${pct(p)}%</small><div class="barra"><i style="width:${pct(p)}%"></i></div></div></div>`).join('')}</div>${extra}</div>`;
  }

  function pgContinuar() {
    const c = paraContinuar();
    return `<div class="pagina"><h1 class="titulo-pag">Continuar assistindo</h1><p class="sub-pag">De onde você parou em cada módulo.</p>
      <div class="trilho" style="margin-top:20px;flex-wrap:wrap">${c.length ? c.map(a => cardLand(a)).join('') : '<p class="sub-pag">Nada pela metade por aqui.</p>'}</div></div>`;
  }

  function pgGratis() {
    return `<div class="pagina"><h1 class="titulo-pag">Aulas gratuitas</h1><p class="sub-pag">Liberadas pra qualquer pessoa com conta. No fim de cada uma, você vê o módulo completo relacionado.</p>
      <div class="trilho" style="margin-top:20px;flex-wrap:wrap">${listaAulas(GRATIS).map(a => cardLand(a, { tag: E.feitas[a.id] ? 'Assistida' : 'Grátis' })).join('')}</div></div>`;
  }

  function pgLoja() {
    return `<div class="pagina"><h1 class="titulo-pag">Loja de aulas</h1><p class="sub-pag">Cada módulo é vendido separado. Comprou, liberou na hora, aqui mesmo.</p>
      <div class="anual"><div class="an-txt">${estrela()}<span class="chip chip-terra">Plano anual</span><h2 class="poppins">${PLANO_ANUAL.nome}</h2><p>Em vez de comprar um por um, libere tudo por 12 meses. Renova sozinho, e você pode cancelar quando quiser.</p>
        <ul>${PLANO_ANUAL.inclui.map(x => `<li>✓ ${x}</li>`).join('')}</ul></div>
        <div class="an-preco"><small>Comprando avulso: ${brl(PRODUTOS.filter(p => p.status === 'disponivel').reduce((t, p) => t + p.preco, 0))}</small><b>${brl(PLANO_ANUAL.preco)}<em>/ano</em></b><span>${PLANO_ANUAL.parcela}</span><button class="btn btn-terra" data-toast="No real, abre o checkout de assinatura anual da Kiwify">Assinar a Central Completa</button></div></div>
      <h2 class="poppins secao-tit">Ou escolha um módulo</h2>
      <div class="grade">${PRODUTOS.map(p => {
        const tem = temAcesso(p.id), breve = p.status === 'em-breve';
        return `<div class="card prod-card ${tem ? 'tem' : ''}"><div class="mini"><img src="${p.capa}" alt="">${estrela()}</div>
          <div><span class="chip ${tem ? 'chip-ok' : breve ? 'chip-breve' : 'chip-lock'}">${tem ? 'Liberado' : breve ? 'Em breve · ' + p.lancamento : esc(p.selo)}</span>
          <h3 style="margin-top:8px">${esc(p.nome)}</h3><p>${esc(p.descricao)}</p>
          <div class="pe">${tem ? `<a class="btn btn-creme btn-p" href="#/produto/${p.id}">Acessar</a>` : breve ? `<button class="btn btn-fantasma btn-p" data-espera="${p.id}">Me avisa</button>` : `<b class="poppins" style="font-size:18px;color:var(--creme-titulo)">${brl(p.preco)}</b><button class="btn btn-terra btn-p" data-desbloquear="${p.id}">Desbloquear</button>`}</div></div></div>`;
      }).join('')}</div>
      <div class="proto">Preços de exemplo. No sistema real, o botão abre o checkout da Kiwify daquele produto.</div></div>`;
  }

  let filtroVaga = 'todas';
  function pgVagas() {
    const f = { todas: () => true, agencia: v => v.origem === 'agencia', parceiro: v => v.origem === 'parceiro', gestor: v => v.origem === 'gestor', aluna: v => v.origem === 'aluna' }[filtroVaga];
    const origemTxt = { agencia: 'Agência Lara Dam', parceiro: 'Parceiro', gestor: 'Gestor de tráfego', aluna: 'Entre alunas' };
    return `<div class="pagina"><h1 class="titulo-pag">Oportunidades</h1><p class="sub-pag">Campanhas abertas pra alunas, atualizadas todo dia. As da minha agência aparecem aqui primeiro.</p>
      <div class="filtros">${[['todas', 'Todas'], ['agencia', 'Agência Lara Dam'], ['parceiro', 'Parceiros'], ['gestor', 'Gestores e social media'], ['aluna', '🤝 Entre alunas']].map(([k, t]) => `<button data-filtro="${k}" class="${filtroVaga === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="grade">${VAGAS.filter(f).map(v => `<div class="card vaga ${E.inscritas[v.id] ? 'inscrita' : ''}">
        <div class="marca-v"><div class="logo-v">${v.marca[0]}</div><div><h3>${esc(v.marca)}</h3><small style="color:var(--texto2)">${origemTxt[v.origem]}</small></div>${v.novo ? '<span class="chip chip-novo">Novo hoje</span>' : ''}</div>
        <div class="cache">${esc(v.cache)}</div><p>${esc(v.desc)}</p>
        <div class="info-v"><span>📁 ${v.nicho}</span><span>⏳ até ${v.prazo}</span><span>👥 ${v.vagas} vagas</span><span>${esc(v.tipo)}</span></div>
        <div class="pe">${E.inscritas[v.id] ? '<span class="chip chip-ok">✓ Inscrita</span><button class="btn btn-fantasma btn-p" data-vaga="' + v.id + '">Cancelar</button>' : `<button class="btn btn-terra btn-p" data-vaga="${v.id}" style="margin-left:auto">Quero participar</button>`}</div></div>`).join('')}</div>
      ${filtroVaga === 'aluna' ? `<div class="aviso-trava" style="margin-top:18px"><span>🤝 Aqui uma aluna contrata a outra: quem não gosta de editar chama quem fez o módulo de Edição; quem não tem tempo de montar o portfólio chama quem já montou o dela.</span><button class="btn btn-terra btn-p" data-toast="No real, abre o formulário: o que precisa, prazo e valor">Publicar um trabalho</button></div>` : ''}
      <div class="card" style="margin-top:22px;display:flex;align-items:center;gap:18px;flex-wrap:wrap"><div style="font-size:30px">🤝</div><div style="flex:1;min-width:240px"><h3>É marca, social media ou gestor de tráfego?</h3><p>Publique sua vaga e receba creators formadas aqui dentro.</p></div><button class="btn btn-creme" data-toast="No real, abre o formulário de vaga (passa pela aprovação do admin)">Publicar uma vaga</button></div></div>`;
  }

  /* ── NOTIFICAÇÕES ────────────────────────────────────────────── */
  function notificacoes() {
    const n = [];
    if (E.avisos.length) n.push(['🎉', E.avisos[0][1], E.avisos[0][3], '#/indica']);
    E.envios.filter(x => x.persona === E.persona).forEach(x => n.push(['✨', `Seu prompt "${x.titulo}" está em análise`, 'agora', '#/prompts']));
    n.push(['🔴', 'Live amanhã: Revisão ao vivo dos vídeos das alunas', 'qui, 20h', '#/comunidade']);
    if (temAcesso('edicao')) n.push(['🎬', 'Aula nova em Edição avançada: Cor e acabamento', 'hoje', '#/aula/ed4-4']);
    n.push(['💬', 'Ana Souza respondeu sua dúvida em #dúvidas', 'há 1 h', '#/comunidade']);
    n.push(['💼', '3 oportunidades novas hoje', 'hoje', '#/vagas']);
    if (eu().gratis) n.push(['🎁', 'Seu prompt GANCHO está guardado em Prompts', 'ontem', '#/prompts']);
    return n;
  }
  function abrirSino() {
    document.querySelector('.painel-sino')?.remove();
    const p = document.createElement('div'); p.className = 'painel-sino';
    p.innerHTML = `<header><b>Notificações</b><button data-fechar-sino>✕</button></header>${notificacoes().map(([i, t, q, h]) => `<a href="${h}" data-fechar-sino><span>${i}</span><div>${esc(t)}<small>${q}</small></div></a>`).join('')}
      <p class="proto" style="margin:10px">No real, as mesmas chegam no celular (push) e por e-mail, se ela quiser.</p>`;
    document.body.appendChild(p);
    E.lidas = true; salvar(); menu(rotaAtual()[0] === 'produto' || rotaAtual()[0] === 'aula' ? 'minhas' : rotaAtual()[0]);
  }

  /* ── BUSCA (⌘K) ─────────────────────────────────────────────── */
  function abrirBusca() {
    if (document.querySelector('.veu-busca')) return;
    const v = document.createElement('div'); v.className = 'veu veu-busca';
    v.innerHTML = `<div class="busca"><div class="campo-busca">${ic('lupa')}<input id="qBusca" placeholder="Busque por aula, prompt ou estilo… (ex.: legenda)" autocomplete="off"><kbd>esc</kbd></div><div class="res" id="resBusca"></div></div>`;
    document.body.appendChild(v);
    const inp = v.querySelector('#qBusca'), res = v.querySelector('#resBusca');
    const fechar = () => v.remove();
    const tudo = [
      ...[...PRODUTOS, GRATIS].flatMap(p => listaAulas(p).map(a => ({ tipo: 'Aula', t: a.titulo, sub: p.nome, h: '#/aula/' + a.id, trava: p.id !== 'gratis' && !temAcesso(p.id) }))),
      ...todosPrompts().map(x => ({ tipo: 'Prompt', t: x.titulo, sub: produto(x.produto)?.nome || 'Das alunas', h: '#/prompts', aba: x.produto || 'comunidade', trava: x.produto && !temAcesso(x.produto) })),
      ...PROMPTS_GRATIS.map(x => ({ tipo: 'Prompt grátis', t: x.titulo, sub: 'Dos meus vídeos · ' + x.palavra, h: '#/prompts', aba: 'gratis' })),
      ...ESTILOS.map(x => ({ tipo: 'Estilo', t: x.nome, sub: x.quem, h: '#/prompts', aba: 'estilos', estilo: x.id })),
    ];
    const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const mostra = () => {
      const q = norm(inp.value.trim());
      const lista = q ? tudo.filter(x => norm(x.t + ' ' + x.sub).includes(q)).slice(0, 12) : tudo.filter(x => x.tipo === 'Estilo' || x.tipo === 'Prompt grátis').slice(0, 6);
      res.innerHTML = (q ? '' : '<small class="dica">Sugestões</small>') + (lista.length ? lista.map((x, i) => `<a href="${x.h}" data-res="${i}" ${x.aba ? `data-res-aba="${x.aba}"` : ''} ${x.estilo ? `data-res-estilo="${x.estilo}"` : ''}><span class="tp">${x.tipo}</span><div><b>${esc(x.t)}</b><small>${esc(x.sub)}</small></div>${x.trava ? '<em>🔒</em>' : ''}</a>`).join('') : '<p class="vazio">Nada encontrado. Tente outra palavra.</p>');
    };
    inp.addEventListener('input', mostra); mostra(); setTimeout(() => inp.focus(), 30);
    v.addEventListener('click', e => {
      if (e.target === v) return fechar();
      const a = e.target.closest('[data-res]'); if (!a) return;
      if (a.dataset.resAba) abaPrompt = a.dataset.resAba;
      fechar();
      if (a.dataset.resEstilo) setTimeout(() => abrirEstilo(a.dataset.resEstilo), 250);
      if (location.hash === a.getAttribute('href')) { e.preventDefault(); render(); }
    });
    v.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  }
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); abrirBusca(); } if (e.key === 'Escape') document.querySelector('.painel-sino')?.remove(); });

  /* ── CADASTRO GRÁTIS (vem do Reels ou do link de presente) ───── */
  function pgCadastro(slug = 'GANCHO') {
    const presente = slug.startsWith('presente-');
    const quem = presente ? slug.replace('presente-', '') : null;
    const pg = PROMPTS_GRATIS.find(x => x.palavra === slug.toUpperCase()) || PROMPTS_GRATIS[0];
    return `<div class="cadastro"><div class="cad-foto"><img src="img/lara-banner.png" alt="Lara Dam">${estrela()}${faixas(2)}</div>
      <div class="cad-form">
        ${presente ? `<span class="chip chip-terra">🎁 Presente da @${esc(quem)}</span><h1>Ela te deu uma aula de presente.</h1>
          <p>Crie sua conta grátis e ganhe a aula <b>"Seu primeiro portfólio em 1 hora"</b> + <b>10% de desconto</b> no primeiro módulo.</p>`
        : `<span class="chip chip-terra">Você comentou ${esc(pg.palavra)} 👇</span><h1>Seu prompt está aqui dentro.</h1>
          <p>Crie sua conta grátis em 10 segundos. Além do prompt, você ganha as aulas gratuitas, a comunidade e todos os prompts dos meus vídeos.</p>`}
        <label class="campo"><span>Seu nome</span><input id="cadNome" value="Marina"></label>
        <label class="campo"><span>Seu melhor e-mail</span><input id="cadEmail" placeholder="voce@email.com"></label>
        <label class="campo"><span>Seu @ do Instagram</span><input id="cadIg" placeholder="@seuperfil"></label>
        <label class="ok-email"><input type="checkbox" checked> Quero receber os prompts novos por e-mail</label>
        <button class="btn btn-terra cad-bt" data-cadastrar="${presente ? 'presente' : pg.id}">Entrar de graça</button>
        <small class="cad-nota">Sem cartão. Você entra na hora pelo link mágico no e-mail, sem senha.</small>
        <div class="cad-ganha"><span>✓ ${presente ? 'Aula de presente' : 'O prompt ' + esc(pg.palavra)}</span><span>✓ 4 aulas gratuitas</span><span>✓ Comunidade</span><span>✓ Prompts dos Reels</span></div>
        <div class="proto">Protótipo: na vida real, quem comenta a palavra no Reels recebe este link na DM (pela automação que você já tem). O cadastro vira lead com a origem marcada${presente ? ' e a indicação vai pra conta da @' + esc(quem) : ''}.</div>
      </div></div>`;
  }

  /* ── CERTIFICADO ─────────────────────────────────────────────── */
  function pgCertificado(id) {
    const p = produto(id); if (!p || !temAcesso(id)) return pg404();
    const falta = totalAulas(p) - feitasDe(p);
    const horas = { edicao: 10, portfolio: 16, admin: 5, direct: 5, fechamentos: 6 }[id] || 5;
    return `<div class="pagina"><div class="migalha"><a href="#/perfil">Perfil</a> › <span>Certificado</span></div>
      ${falta > 0 ? `<div class="aviso-trava"><span>👀 Prévia: faltam <b>${falta} aulas</b> pra liberar o seu certificado de verdade.</span><a class="btn btn-terra btn-p" href="#/produto/${p.id}">Continuar o módulo</a></div>` : ''}
      <div class="certificado ${falta > 0 ? 'previa-cert' : ''}">${estrela('c1')}${estrela('c2')}
        <div class="c-topo"><span class="c-logo">✺ Central da Lara</span><span class="c-num">nº ${String(1000 + horas * 37).padStart(6, '0')}</span></div>
        <small class="c-eyebrow">CERTIFICADO DE CONCLUSÃO</small>
        <p class="c-txt">Certifico que</p><h1 class="c-nome">${esc(eu().nome === 'Isabella' ? 'Isabella Natali' : eu().nome)}</h1>
        <p class="c-txt">concluiu o módulo</p><h2 class="c-curso">${esc(p.nome)}</h2>
        <p class="c-det">${horas} horas · ${totalAulas(p)} aulas · com ${esc(p.professora)} · 30 de novembro de 2026</p>
        <div class="c-pe"><div class="c-ass"><span class="assinatura">Lara Dam</span><i></i><small>Lara Dam · @eilaradam</small></div><div class="c-qr"><div class="qr"></div><small>confira em central.laradam.com/c/${String(1000 + horas * 37)}</small></div></div>
        ${falta > 0 ? '<div class="marca-dagua">PRÉVIA</div>' : ''}
      </div>
      <div class="cert-bts"><button class="btn btn-terra" data-toast="${falta > 0 ? 'Libera quando você concluir todas as aulas' : 'No real, gera a imagem 1080x1920 pro story'}">📱 Postar no story</button><button class="btn btn-fantasma" onclick="window.print()">⬇ Baixar PDF</button><button class="btn btn-fantasma" data-toast="No real, abre o LinkedIn com o certificado">in Adicionar no LinkedIn</button></div>
      <p class="sub-pag" style="margin-top:12px;font-size:13px">Quem posta o certificado marcando @eilaradam ganha +50 pontos e aparece no #vitórias.</p></div>`;
  }

  /* ── INDICAÇÃO (o "afiliada" com nome próprio) ──────────────── */
  const NOME_INDICA = 'Leva Junto';
  const COMISSAO = .3;
  function nivelHtml(qtd) {
    const atual = [...NIVEIS].reverse().find(n => qtd >= n.meta);
    const prox = NIVEIS.find(n => qtd < n.meta);
    return `<div class="niveis"><div class="niv-cab"><div><small>Seu nível</small><b>${atual ? atual.nome : 'Ainda sem nível'}</b></div>${prox ? `<p>Faltam <b>${prox.meta - qtd}</b> pra virar <b>${prox.nome}</b>: ${prox.premio}.</p>` : '<p>Você chegou no topo 👑</p>'}</div>
      <div class="niv-trilha">${NIVEIS.map(n => `<div class="niv ${qtd >= n.meta ? 'on' : ''}"><i>${qtd >= n.meta ? '✓' : n.meta}</i><b>${n.nome}</b><small>${n.premio}</small></div>`).join('')}<div class="niv-barra"><span style="width:${Math.min(100, (NIVEIS.filter(n => qtd >= n.meta).length - 1) / (NIVEIS.length - 1) * 100 + (prox ? ((qtd - (atual?.meta || 0)) / (prox.meta - (atual?.meta || 0))) * (100 / (NIVEIS.length - 1)) : 0))}%"></span></div></div></div>`;
  }
  function pgIndica() {
    const meus = PRODUTOS.filter(p => p.status === 'disponivel');
    const tem = meus.some(p => temAcesso(p.id));
    const arroba = eu().arroba.replace('@', '');
    const nums = E.persona === 'admin' ? [1840, 61, 'R$ 9.120', 'R$ 2.400'] : E.persona === 'aluna' ? [212, 4, 'R$ 596', 'R$ 149'] : [0, 0, 'R$ 0', 'R$ 0'];
    const ganho = E.persona === 'aluna' ? brl(596 + E.vendasSim * 149) : nums[2];
    nums[2] = ganho;
    const avisos = [...E.avisos, ...(E.persona === 'aluna' ? [['🎉', 'Júlia comprou Edição de vídeo pelo seu link', '+R$ 149', 'há 2 dias'], ['🎁', 'Carol criou a conta grátis pelo seu presente', '', 'ontem'], ['👀', '38 pessoas clicaram no seu link esta semana', '', 'domingo']] : [])];
    const kit = [
      ['Story pronto', 'Arte 1080x1920 com o seu @ e espaço pro link.', 'Baixar', 'No real, baixa a arte com o @ dela'],
      ['Legenda pronta', 'Texto de post contando como o módulo te ajudou.', 'Copiar', 'Legenda copiada!'],
      ['Roteiro de depoimento', 'Roteiro de 30 s pra gravar o seu antes e depois.', 'Copiar', 'Roteiro copiado!'],
    ];
    const ranking = [['Ana Souza', 'cara-03.webp', 14], ['Bia Lima', 'cara-07.webp', 9], ['Carol Mendes', 'cara-09.webp', 7], [eu().nome.split(' ')[0] + ' (você)', E.persona === 'nova' ? 'cara-11.webp' : 'cara-05.webp', nums[1] + E.vendasSim]];
    return `<div class="pagina"><div class="indica-topo">${estrela()}<span class="chip chip-terra">${NOME_INDICA}</span>
        <h1 class="titulo-pag" style="margin-top:10px">Levou uma amiga, ganhou ${Math.round(COMISSAO * 100)}%.</h1>
        <p class="sub-pag" style="max-width:620px">Indique um módulo que você já fez. Quem comprar pelo seu link entra na plataforma, e ${Math.round(COMISSAO * 100)}% da venda cai direto na sua conta da Kiwify, sem você precisar me cobrar nada.</p></div>
      ${tem ? '' : `<div class="aviso-trava" style="margin-top:20px"><span>🔒 O seu link libera quando você tiver o primeiro módulo. Só indica quem já fez, por isso funciona.</span><button class="btn btn-terra btn-p" data-ir="loja">Ver módulos</button></div>`}
      <div class="kpis" style="margin-top:22px"><div class="kpi"><small>Cliques no seu link (30 dias)</small><b>${nums[0]}</b></div><div class="kpi"><small>Amigas que entraram</small><b>${nums[1] + E.vendasSim}</b></div><div class="kpi"><small>Você já ganhou</small><b>${nums[2]}</b></div><div class="kpi"><small>Liberando nos próximos dias</small><b>${nums[3]}</b><em>a Kiwify segura 7 dias (garantia)</em></div></div>
      ${tem ? `<div class="presente"><div class="pres-ic">🎁</div><div class="pres-t"><b>Seu link de presente</b><small>Pra quem ainda não está pronta pra comprar: a amiga cria a conta grátis e ganha uma aula + 10% no primeiro módulo. Se ela comprar depois, a venda continua sendo sua.</small></div><code>central.laradam.com/presente/${arroba}</code><button class="btn btn-creme btn-p" data-copia-link="central.laradam.com/presente/${arroba}">Copiar</button><a class="btn btn-fantasma btn-p" href="#/cadastro/presente-${arroba}">Ver como a amiga vê</a></div>` : ''}
      ${nivelHtml(nums[1] + E.vendasSim)}
      <h2 class="poppins secao-tit">Seus links</h2>
      <div class="links-ind">${meus.map(p => { const ok = temAcesso(p.id); const link = `pay.kiwify.com.br/${p.id}?afid=${arroba}`; return `<div class="link-ind ${ok ? '' : 'off'}"><img src="${p.capa}" alt=""><div class="t"><b>${esc(p.nome)}</b><small>${brl(p.preco)} · você ganha <em>${brl(Math.round(p.preco * COMISSAO))}</em> por venda</small></div>
        ${ok ? `<code>${link}</code><button class="btn btn-terra btn-p" data-copia-link="${link}">${ic('copiar')} Copiar link</button>` : `<span class="so-quem">Faça o módulo pra poder indicar</span><button class="btn btn-fantasma btn-p" data-desbloquear="${p.id}">🔒 Desbloquear</button>`}</div>`; }).join('')}</div>
      <div class="duas" style="margin-top:26px"><div><h2 class="poppins secao-tit" style="margin-top:0">Material pronto pra divulgar</h2>
        ${kit.map(([t, d, b, msg]) => `<div class="material" style="background:var(--sup);border:1px solid var(--linha);border-radius:12px;margin-top:10px;padding:14px 16px"><div><b style="display:block">${t}</b><small style="color:var(--texto2)">${d}</small></div><button class="btn btn-fantasma btn-p" data-toast="${msg}" ${tem ? '' : 'disabled'}>${b}</button></div>`).join('')}
        <h2 class="poppins secao-tit">Como funciona</h2>
        <ol class="passos"><li><b>Copie o link</b> do módulo que você fez.</li><li><b>Conte a sua história</b> no story, no direct ou no grupo. Use o material pronto.</li><li><b>A amiga compra</b> e entra aqui na hora. A sua parte cai na sua conta Kiwify depois dos 7 dias de garantia.</li></ol></div>
        <div><div class="card"><h3>🔔 Avisos do seu link</h3>${avisos.length ? avisos.map(([i, t, v, q]) => `<div class="aviso-lj"><span>${i}</span><div>${esc(t)}<small>${q}</small></div>${v ? `<b>${v}</b>` : ''}</div>`).join('') : '<p>Quando alguém entrar pelo seu link, você fica sabendo aqui e no celular.</p>'}
          ${tem ? '<button class="btn btn-fantasma btn-p" style="margin-top:12px" data-simular-venda>Simular uma venda agora</button>' : ''}</div>
        <div class="card" style="margin-top:14px"><h3>🏆 Quem mais levou junto em dezembro</h3><p>A primeira do mês ganha uma mentoria de 1 hora comigo.</p>
          <div class="rank">${ranking.sort((a, b) => b[2] - a[2]).map(([n, f, v], i) => `<div class="${n.includes('você') ? 'eu-rank' : ''}"><span class="pos">${i + 1}º</span><img src="img/${f}" alt=""><span>${esc(n)}</span><b>${v}</b></div>`).join('')}</div></div></div></div>
      <div class="proto">Protótipo: os números são de exemplo. No real, usa o programa de afiliados da própria Kiwify: a aluna pede afiliação (aprovação automática pra quem já comprou), a Kiwify gera o link, conta as vendas e divide o pagamento sozinha. A plataforma só mostra o link e os números.</div></div>`;
  }

  /* ── PROMPTS: abas por módulo + estilos de edição + envios ─────── */
  let abaPrompt = 'estilos', origemEstilo = 'todos';
  const ORIGEM_TXT = { lara: 'Da Lara', br: 'Creators BR', gringa: 'Gringa', aluna: 'Das alunas' };
  function legendaDemo(es, palavras) {
    const ds = es.destaque.map(x => x.toLowerCase());
    return palavras.map(w => `<i class="${ds.includes(w.toLowerCase()) ? 'hl' : ''}">${esc(w)}</i>`).join(' ');
  }
  function cardEstilo(es) {
    const ok = temAcesso('edicao') || es.origem === 'aluna' && false;
    const amostra = (es.amostra || es.frase).split(' ').slice(0, es.demo === 'pop' ? 3 : es.demo === 'contorno' ? 1 : 6);
    return `<div class="estilo ${ok ? '' : 'travado-e'}">
      <div class="reel" data-estilo="${es.id}"><img src="${es.foto}" alt="" loading="lazy">
        ${es.novo ? '<span class="chip chip-novo-e">Novo</span>' : ''}<span class="dur">${es.dur}</span>
        <div class="leg leg-${es.demo}">${es.demo === 'karaoke' ? amostra.map((w, j) => `<i class="${j < 3 ? 'dito' : ''}">${esc(w)}</i>`).join(' ') : legendaDemo(es, amostra)}</div>
        <div class="play"><span>${ic('play', 'fill="#fff" stroke="none"')}</span></div></div>
      <div class="info-e"><small class="org org-${es.origem}">${ORIGEM_TXT[es.origem]} · ${esc(es.quem)}</small><h3>${esc(es.nome)}</h3>
        <div class="partes">${es.partes.map((pt, i) => ok
          ? `<button class="parte" data-copia-estilo="${es.id}:${i}"><b>${pt.ic}</b>Copiar ${pt.nome.toLowerCase()}</button>`
          : `<button class="parte lock" data-desbloquear="edicao"><b>🔒</b>${pt.nome}</button>`).join('')}</div>
        <small class="usos">${es.usos} alunas copiaram</small></div></div>`;
  }
  function cardPrompt(x) {
    const ok = !x.produto || temAcesso(x.produto); const pr = x.produto && produto(x.produto);
    const au = x.aula && acharAula(x.aula);
    return `<div class="card prompt-card ${ok ? '' : 'travado-p'}">
      <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip ${ok ? 'chip-terra' : 'chip-lock'}">${pr ? esc(pr.nome) : 'Da comunidade'}</span>${x.aluna ? '<span class="chip chip-ok">Enviado por aluna</span>' : ''}</div>
      <h3 style="margin-top:10px">${esc(x.titulo)}</h3>
      ${au ? `<a class="da-aula" ${ok ? `href="#/aula/${au.id}"` : `data-desbloquear="${x.produto}"`}>▶ Aula: ${esc(au.titulo)}</a>` : ''}
      <pre class="previa">${esc(x.texto)}</pre>
      <div class="pe"><small style="color:var(--texto2)">por ${esc(x.autora)} · ${x.usos} usos</small>${ok ? `<button class="btn btn-fantasma btn-p" data-copia-prompt="${x.id}">${ic('copiar')} Copiar</button>` : `<button class="btn btn-terra btn-p" data-desbloquear="${x.produto}">🔒 Libera com o módulo</button>`}</div></div>`;
  }
  function todosPrompts() { return [...PROMPTS, ...E.aprovados.map(x => ({ ...x, aluna: true, usos: 0 }))]; }
  function pgPrompts() {
    const pd = PROMPT_DIA;
    const prods = PRODUTOS.filter(p => p.status === 'disponivel');
    const abas = [['gratis', '🎁 Dos meus vídeos'], ['estilos', '🎬 Estilos de edição'], ['todos', 'Todos'], ...prods.map(p => [p.id, { edicao: 'Edição de vídeo', portfolio: 'Portfólio', admin: 'Admin', direct: 'Direct', fechamentos: 'Fechamentos' }[p.id] || p.nome]), ['comunidade', 'Das alunas']];
    const pend = ENVIOS_PENDENTES.filter(x => !E.decididos[x.id]);
    let corpo;
    if (abaPrompt === 'gratis') {
      corpo = `<div class="intro-estilos"><div><h2 class="poppins">Comentou no Reels? O prompt está aqui.</h2><p>Todo prompt que eu ensino nos vídeos fica guardado aqui, aberto pra todo mundo. Os completos, de cada aula, ficam nas outras abas.</p></div></div>
        <div class="grade-gratis">${PROMPTS_GRATIS.map(x => `<div class="pg-card"><div class="pg-reel"><img src="${x.foto}" alt=""><span class="palavra">${x.palavra}</span><small>${x.reel} · ${x.views} views</small></div>
          <div class="pg-corpo"><h3>${esc(x.titulo)}</h3><pre class="previa">${esc(x.texto)}</pre><div class="pe"><button class="btn btn-terra btn-p" data-copia-gratis="${x.id}">${ic('copiar')} Copiar prompt</button><a class="link-reel" data-toast="No real, abre o Reels no Instagram">Ver o Reels ↗</a></div></div></div>`).join('')}</div>`;
    } else if (abaPrompt === 'estilos') {
      const lista = ESTILOS.filter(es => origemEstilo === 'todos' || es.origem === origemEstilo);
      corpo = `<div class="intro-estilos"><div><h2 class="poppins">Copie o estilo, não o vídeo</h2><p>Assista à referência e copie só a parte que você quer: a legenda, o corte, a cor. Cola no seu Claude de edição junto com o seu vídeo bruto e ele aplica igual.</p></div>
          ${eu().admin ? `<button class="btn btn-creme" data-novo-estilo>${ic('mais')} Subir referência</button>` : `<button class="btn btn-fantasma" data-enviar="estilos">${ic('mais')} Sugerir uma referência</button>`}</div>
        <div class="filtros">${[['todos', 'Todos'], ['lara', 'Da Lara'], ['br', 'Creators BR'], ['gringa', 'Gringa'], ['aluna', 'Das alunas']].map(([k, t]) => `<button data-origem="${k}" class="${origemEstilo === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        ${temAcesso('edicao') ? '' : `<div class="aviso-trava"><span>🔒 Você pode assistir às referências. Os prompts de cada estilo liberam com <b>Edição de vídeo com Claude</b>.</span><button class="btn btn-terra btn-p" data-desbloquear="edicao">Desbloquear</button></div>`}
        <div class="grade-estilos">${lista.map(cardEstilo).join('')}</div>`;
    } else {
      const base = todosPrompts();
      const lista = abaPrompt === 'todos' ? base : abaPrompt === 'comunidade' ? base.filter(x => x.aluna) : base.filter(x => x.produto === abaPrompt);
      const pr = produto(abaPrompt);
      // agrupa por aula quando é aba de módulo
      let grade;
      if (pr) {
        const grupos = {};
        lista.forEach(x => { const k = x.aula ? acharAula(x.aula)?.mod.titulo || 'Outros' : 'Outros'; (grupos[k] = grupos[k] || []).push(x); });
        const ordem = pr.modulos.map(m => m.titulo).concat('Outros').filter(k => grupos[k]);
        grade = ordem.map(k => `<h3 class="grupo-prompt">${esc(k)}</h3><div class="grade" style="margin-top:10px">${grupos[k].map(cardPrompt).join('')}</div>`).join('');
        if (!temAcesso(pr.id)) grade = `<div class="aviso-trava"><span>🔒 Dá pra ver os títulos. Os prompts completos liberam com <b>${esc(pr.nome)}</b>.</span><button class="btn btn-terra btn-p" data-desbloquear="${pr.id}">Desbloquear por ${brl(pr.preco)}</button></div>` + grade;
      } else grade = `<div class="grade">${lista.map(cardPrompt).join('')}</div>`;
      corpo = lista.length ? grade : '<p class="sub-pag" style="margin-top:20px">Nada aqui ainda.</p>';
    }
    const meus = E.envios.filter(x => x.persona === E.persona);
    return `<div class="pagina"><h1 class="titulo-pag">Prompts</h1><p class="sub-pag">Os prompts de cada aula, os estilos de edição pra copiar e os melhores que as alunas mandaram.</p>
      <div class="prompt-dia compacto">${estrela()}<div class="pd-txt"><span class="chip chip-terra">Prompt do dia</span> <small style="color:var(--texto2);margin-left:8px">some em <span class="relogio" data-relogio></span></small>
        <h2 class="poppins">${esc(pd.titulo)}</h2></div>
        <div class="pd-bt"><button class="btn btn-terra" data-copiar>${ic('copiar')} Copiar prompt</button><a class="btn btn-fantasma" href="#/comunidade">Postar o que saiu</a></div></div>
      ${eu().admin && pend.length ? `<div class="aprovar"><h3>✋ Pra você aprovar (${pend.length})</h3>${pend.map(x => `<div class="env"><div><b>${esc(x.titulo)}</b><small>${esc(x.autora)} · ${x.quando} · aba ${x.aba === 'estilos' ? 'Estilos de edição' : esc(produto(x.aba)?.nome || x.aba)}${x.video ? ' · 🎥 ' + esc(x.video) : ''}</small><p>${esc(x.texto)}</p></div><div class="bts"><button class="btn btn-terra btn-p" data-decidir="${x.id}:sim">Aprovar</button><button class="btn btn-fantasma btn-p" data-decidir="${x.id}:nao">Recusar</button></div></div>`).join('')}</div>` : ''}
      <div class="abas-prompt">${abas.map(([k, t]) => `<button data-aba-prompt="${k}" class="${abaPrompt === k ? 'on' : ''}">${t}${k !== 'gratis' && k !== 'estilos' && k !== 'todos' && k !== 'comunidade' && !temAcesso(k) ? ' 🔒' : ''}</button>`).join('')}
        <button class="enviar" data-enviar="${['todos', 'comunidade', 'gratis'].includes(abaPrompt) ? 'edicao' : abaPrompt}">${ic('mais')} <span>Enviar meu prompt</span></button></div>
      ${meus.length ? `<div class="meus-envios"><b>Seus envios:</b> ${meus.map(x => `<span>${esc(x.titulo)} <em class="st-${x.status}">${{ analise: 'em análise', aprovado: 'aprovado ✓', recusado: 'não entrou' }[x.status]}</em></span>`).join('')}</div>` : ''}
      ${corpo}</div>`;
  }

  function abrirEstilo(id) {
    const es = ESTILOS.find(x => x.id === id); if (!es) return;
    const ok = temAcesso('edicao');
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal modal-estilo" role="dialog"><div class="tela-reel"><img src="${es.foto}" alt=""><div class="leg leg-${es.demo}" id="legViva"></div><div class="barra-reel"><i id="barraReel"></i></div></div>
      <div class="corpo"><button class="fechar" data-fechar>✕</button>
        <small class="org org-${es.origem}">${ORIGEM_TXT[es.origem]} · ${esc(es.quem)}</small>
        <h2 class="poppins" style="font-size:24px;color:var(--creme-titulo);margin-top:6px">${esc(es.nome)}</h2>
        <p style="color:var(--texto2);font-size:14px;margin-top:6px">Copie a parte que você quer e cole no seu Claude de edição junto com o seu vídeo bruto.</p>
        ${es.partes.map((pt, i) => `<div class="parte-bloco"><div class="cab"><b>${pt.ic}</b><span>${pt.nome}</span>${ok ? `<button class="btn btn-terra btn-p" data-copia-estilo="${es.id}:${i}">${ic('copiar')} Copiar prompt ${pt.nome === 'Legenda' ? 'da legenda' : 'de ' + pt.nome.toLowerCase()}</button>` : `<button class="btn btn-fantasma btn-p" data-desbloquear="edicao">🔒 Libera com Edição</button>`}</div>
          <pre class="${ok ? '' : 'borrado'}">${esc(pt.prompt)}</pre></div>`).join('')}
        ${ok ? `<button class="btn btn-creme btn-p" style="margin-top:14px" data-copia-estilo="${es.id}:*">${ic('copiar')} Copiar o estilo inteiro</button>` : ''}
        <div class="proto">Protótipo: a legenda acima é uma simulação. No real, os vídeos da Lara ficam no Bunny; referência de outra creator entra como link ou embed do post original (sem baixar o vídeo dela).</div>
      </div></div>`;
    document.body.appendChild(v);
    // legenda animada no estilo
    const palavras = es.frase.split(' '); const el = v.querySelector('#legViva'); const barra = v.querySelector('#barraReel');
    const pedaco = { pop: 3, caixa: 5, serif: 5, karaoke: 5, contorno: 1, marca: 4 }[es.demo] || 3;
    let i = 0;
    const passo = () => {
      if (!document.body.contains(v)) { clearInterval(t); return; }
      const ini = Math.floor(i / pedaco) * pedaco; const bloco = palavras.slice(ini, ini + pedaco);
      if (es.demo === 'karaoke' || es.demo === 'caixa' || es.demo === 'serif' || es.demo === 'marca') el.innerHTML = bloco.map((w, j) => `<i class="${es.demo === 'karaoke' ? (ini + j <= i ? 'dito' : '') : es.destaque.map(x => x.toLowerCase()).includes(w.toLowerCase()) && ini + j <= i ? 'hl' : ''}">${esc(w)}</i>`).join(' ');
      else el.innerHTML = bloco.slice(0, i - ini + 1).map(w => `<i class="${es.destaque.map(x => x.toLowerCase()).includes(w.toLowerCase()) ? 'hl' : ''}">${esc(w)}</i>`).join(' ');
      el.classList.remove('entra'); void el.offsetWidth; if (i % pedaco === 0 || es.demo === 'pop') el.classList.add('entra');
      barra.style.width = ((i + 1) / palavras.length * 100) + '%';
      i = (i + 1) % palavras.length;
    };
    passo(); const t = setInterval(passo, es.demo === 'serif' ? 520 : 380);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) { clearInterval(t); v.remove(); } });
  }

  function abrirEnvio(aba) {
    const prods = PRODUTOS.filter(p => p.status === 'disponivel');
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal modal-envio" role="dialog"><div class="corpo"><button class="fechar" data-fechar>✕</button>
      <h2 class="poppins" style="font-size:22px;color:var(--creme-titulo)">${aba === 'estilos' ? 'Sugerir uma referência de edição' : 'Enviar meu prompt'}</h2>
      <p style="color:var(--texto2);font-size:14px;margin-top:6px">A Lara revisa antes de entrar na biblioteca. Se aprovar, aparece com o seu @ e você ganha +20 pontos.</p>
      <label class="campo"><span>Título</span><input id="envTit" placeholder="${aba === 'estilos' ? 'Ex.: legenda com emoji no fim da frase' : 'Ex.: roteiro de unboxing em 20 s'}"></label>
      <label class="campo"><span>Aba</span><select id="envAba"><option value="estilos" ${aba === 'estilos' ? 'selected' : ''}>Estilos de edição</option>${prods.map(p => `<option value="${p.id}" ${aba === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>
      <label class="campo"><span>${aba === 'estilos' ? 'Link do vídeo de referência' : 'Aula onde ele se encaixa (opcional)'}</span><input id="envExtra" placeholder="${aba === 'estilos' ? 'instagram.com/reel/...' : 'Ex.: Legendas que prendem'}"></label>
      <label class="campo"><span>O prompt</span><textarea id="envTxt" rows="5" placeholder="Cole aqui o prompt que funcionou pra você"></textarea></label>
      <label class="campo"><span>Print ou vídeo do resultado (opcional)</span><input type="file" disabled title="No protótipo não sobe arquivo"></label>
      <div class="acoes" style="margin-top:18px;display:flex;gap:10px"><button class="btn btn-terra" data-mandar-envio>Enviar pra aprovação</button><button class="btn btn-fantasma" data-fechar>Cancelar</button></div></div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => {
      if (e.target === v || e.target.closest('[data-fechar]')) { v.remove(); return; }
      if (e.target.closest('[data-mandar-envio]')) {
        const tit = v.querySelector('#envTit').value.trim(), txt = v.querySelector('#envTxt').value.trim();
        if (!tit || !txt) { toast('Preencha o título e o prompt'); return; }
        E.envios.unshift({ id: 'm' + Date.now(), persona: E.persona, titulo: tit, texto: txt, aba: v.querySelector('#envAba').value, status: 'analise' });
        salvar(); v.remove(); render(false); toast('Enviado! A Lara avisa quando aprovar.');
      }
    });
  }

  let canal = 'geral';
  function pgComunidade() {
    const todosPosts = [...E.postsNovos, ...POSTS];
    const lista = todosPosts.filter(p => canal === 'geral' ? true : p.canal === canal).sort((a, b) => (b.fixado ? 1 : 0) - (a.fixado ? 1 : 0));
    const meuAv = E.persona === 'admin' ? 'img/avatar.webp' : E.persona === 'nova' ? 'img/cara-11.webp' : 'img/cara-05.webp';
    const podePostar = !eu().gratis || ['geral', 'duvidas'].includes(canal);
    return `<div class="pagina"><h1 class="titulo-pag">Comunidade</h1><p class="sub-pag">Todas as alunas de todas as turmas, num lugar só.</p>
      <div class="comu"><div class="canais">${CANAIS.map(c => `<button data-canal="${c}" class="${canal === c ? 'on' : ''}"># ${c === 'vitorias' ? 'vitórias' : c === 'duvidas' ? 'dúvidas' : c === 'portfolio' ? 'portfólio' : c === 'edicao' ? 'edição' : c}</button>`).join('')}</div>
      <div>${podePostar ? `<div class="compor"><img src="${meuAv}" alt=""><textarea id="txtPost" placeholder="Compartilhe uma vitória, dúvida ou resultado em #${canal}…"></textarea><button class="btn btn-terra btn-p" data-postar>Publicar</button></div>` : `<div class="aviso-trava" style="margin-top:0;margin-bottom:14px"><span>👀 Com a conta grátis você lê tudo e posta em <b>#geral</b> e <b>#dúvidas</b>. Os outros canais abrem com qualquer módulo.</span><button class="btn btn-terra btn-p" data-ir="loja">Ver módulos</button></div>`}
        ${lista.map(p => `<article class="post ${p.fixado ? 'fixado' : ''}"><header><img src="${p.foto}" alt=""><div><b>${esc(p.autora)} ${p.autora === 'Lara Dam' ? '<span class="chip chip-terra" style="font-size:9.5px">Professora</span>' : ''}</b><small>${esc(p.arroba)} · #${p.canal} · ${p.quando}</small></div>${p.fixado ? '<span class="chip chip-breve" style="margin-left:auto">📌 Fixado</span>' : ''}</header>
          <div class="txt">${esc(p.texto)}</div>${p.imagem ? `<img class="img-post" src="${p.imagem}" alt="">` : ''}
          <footer><button data-curtir="${p.id}" class="${E.curtidas[p.id] ? 'on' : ''}"><span class="cor">${ic('coracao', `width="17" ${E.curtidas[p.id] ? 'fill="currentColor"' : ''}`)}</span>${p.curtidas + (E.curtidas[p.id] ? 1 : 0)}</button><button data-toast="No real, abre os comentários">${ic('balao', 'width="17"')}${p.comentarios}</button>${eu().admin ? '<button data-toast="Moderação: fixar, apagar ou silenciar" style="margin-left:auto">⋯ Moderar</button>' : ''}</footer></article>`).join('')}
      </div>
      <div class="lado-dir"><div class="card"><h3>🔴 Próximas lives</h3>${LIVES.map(l => `<div class="live"><div class="dia"><b>${l.dia}</b><small>dez</small></div><div><b>${esc(l.titulo)}</b><small>${l.quando} · ${esc(l.quem)}</small></div><button class="btn ${E.lembretes[l.id] ? 'btn-fantasma' : 'btn-creme'} btn-p" data-lembrar="${l.id}" title="Me lembrar">${E.lembretes[l.id] ? '✓' : '🔔'}</button></div>`).join('')}</div>
        <div class="card" style="margin-top:14px"><h3>🏆 Ranking da semana</h3><ul class="ranking" style="margin-top:8px">${[['Ana Souza', 'cara-03', 340], ['Bia Lima', 'cara-07', 295], ['Isabella', 'cara-05', 270], ['Carol M.', 'cara-09', 210], ['Júlia R.', 'cara-01', 180]].map(([n, f, pts], i) => `<li><b style="width:16px;color:var(--texto2)">${i + 1}</b><img src="img/${f}.webp" alt="">${n}<span class="pts">${pts} pts</span></li>`).join('')}</ul>
        <p style="font-size:12px;margin-top:10px">Pontos: postar, ajudar e manter a sequência. Viram desconto no próximo módulo.</p></div>
        <div class="card" style="margin-top:14px"><h3>Combinados</h3><p>Sem divulgação de outros cursos, sem print de conversa de marca sem permissão. Dúvida de aula vai em #dúvidas.</p></div></div>
      </div></div>`;
  }

  function pgPerfil() {
    const meus = PRODUTOS.filter(p => p.status === 'disponivel');
    const feitasTotal = Object.keys(E.feitas).length;
    const av = E.persona === 'admin' ? 'img/avatar.webp' : E.persona === 'nova' ? 'img/cara-11.webp' : 'img/cara-05.webp';
    return `<div class="pagina">
      <div class="capa-perfil"><img src="img/gal-sofa-pb.webp" alt="">${estrela()}</div>
      <div class="perfil-cab"><img class="av" src="${av}" alt=""><div><h1>${eu().nome}</h1><div style="color:var(--texto2)">${eu().arroba} · creator UGC de casa e beleza</div><a href="#" style="color:var(--terra);font-size:14px;font-weight:600">🔗 meuportfolio.com</a></div>
        <div class="acoes"><button class="btn btn-fantasma btn-p" data-toast="No real, abre a edição do perfil">Editar perfil</button><button class="btn btn-creme btn-p" data-toast="Link do perfil copiado!">Compartilhar</button></div></div>
      <div class="kpis" style="margin-top:28px"><div class="kpi stat"><b>🔥 ${E.sequencia[E.persona]}</b><small>dias seguidos</small></div><div class="kpi stat"><b>${feitasTotal}</b><small>aulas concluídas</small></div><div class="kpi stat"><b>270</b><small>pontos</small></div><div class="kpi stat"><b>${Object.keys(E.inscritas).length}</b><small>oportunidades</small></div></div>
      <h2 class="poppins" style="font-size:18px;margin-top:30px;color:var(--creme-titulo)">Selos</h2>
      <div class="selos">${meus.map(p => { const tem = temAcesso(p.id); const c = pct(p) === 100; return `<div class="selo ${tem ? '' : 'cinza'}"><div class="med">${ic('medalha')}</div><div><b style="font-size:13px">${esc(p.nome)}</b><br><small style="color:var(--texto2)">${!tem ? 'bloqueado' : c ? 'concluído ✓' : pct(p) + '% concluído'}</small></div></div>`; }).join('')}</div>
      <h2 class="poppins" style="font-size:18px;margin-top:30px;color:var(--creme-titulo)">Certificados</h2>
      <div class="certs">${meus.filter(p => temAcesso(p.id)).map(p => { const falta = totalAulas(p) - feitasDe(p); return `<a class="cert-mini ${falta ? '' : 'pronto'}" href="#/certificado/${p.id}"><div class="cm-ic">${falta ? '📜' : '🏅'}</div><div><b>${esc(p.nome)}</b><small>${falta ? `faltam ${falta} aulas · ver prévia` : 'liberado · postar no story'}</small></div></a>`; }).join('') || '<p class="sub-pag">Quando você terminar um módulo, o certificado aparece aqui.</p>'}</div>
      <h2 class="poppins" style="font-size:18px;margin-top:30px;color:var(--creme-titulo)">O que eu criei</h2>
      <div class="vitrine">${[['gal-notebook', 'Meu portfólio no ar'], ['mesa-0457', 'Vídeo editado com Claude'], ['gal-espelho', 'Campanha Coza'], ['caixas-0009', 'Unboxing de casa']].map(([f, t]) => `<div class="it"><img src="img/${f}.webp" alt=""><span>${t}</span></div>`).join('')}<button class="it add" data-toast="No real, sobe vídeo, print ou link">+ Adicionar trabalho</button></div>
    </div>`;
  }

  function pgSuporte() {
    return `<div class="pagina"><h1 class="titulo-pag">Suporte</h1><p class="sub-pag">Manda aqui que a gente responde em até 1 dia útil.</p>
      <div class="duas" style="margin-top:20px"><div class="card"><h3>Abrir um chamado</h3>
        <label class="campo"><span>Assunto</span><select id="tAss"><option>Não consigo acessar um módulo</option><option>Comprei com outro e-mail</option><option>Dúvida sobre pagamento</option><option>Outro</option></select></label>
        <label class="campo"><span>Mensagem</span><textarea id="tMsg" rows="4" placeholder="Conta o que aconteceu"></textarea></label>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-terra" data-ticket>Enviar</button><button class="btn btn-fantasma" data-toast="No real, abre o WhatsApp do suporte">${ic('whats')} Falar no WhatsApp</button></div></div>
      <div class="card"><h3>Meus chamados</h3>${E.tickets.map(t => `<div style="display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--linha)"><div style="flex:1"><b style="font-size:14px">${esc(t.assunto)}</b><br><small style="color:var(--texto2)">${t.quando}</small></div><span class="status st-${t.status}">${t.status}</span></div>`).join('')}
        <h3 style="margin-top:22px">Perguntas frequentes</h3><p><b>Comprei e não liberou.</b> Confira se usou o mesmo e-mail da conta. Se não, abra um chamado "Comprei com outro e-mail" que a gente junta os dois.</p></div></div></div>`;
  }

  /* admin: dados de exemplo */
  const ALUNAS_ADM = [
    ['Isabella N.', 'isa@exemplo.com', ['edicao', 'portfolio'], 'hoje'],
    ['Ana Souza', 'ana@exemplo.com', ['portfolio', 'fechamentos', 'edicao'], 'hoje'],
    ['Bia Lima', 'bia@exemplo.com', ['edicao'], 'ontem'],
    ['Carol M.', 'carol@exemplo.com', ['portfolio', 'admin'], 'há 3 dias'],
    ['Júlia R.', 'julia@exemplo.com', ['direct'], 'há 9 dias'],
    ['Marina', 'marina@exemplo.com', [], 'hoje'],
  ];
  function pgAdmin() {
    if (!eu().admin) return `<div class="pagina"><h1 class="titulo-pag">Admin</h1><p class="sub-pag">Só a Lara e a Isa veem esta área. Troque pra "Admin" no canto da tela.</p></div>`;
    const vendas = [['Edição de vídeo com Claude', 70], ['Portfólio com Claude', 112], ['Prospecção e fechamentos', 54], ['Portfólio + Admin', 38], ['Direct no automático', 41]];
    const max = Math.max(...vendas.map(v => v[1]));
    return `<div class="pagina"><h1 class="titulo-pag">Admin</h1><p class="sub-pag">Números de exemplo. No real, vêm das compras da Kiwify e do uso da plataforma.</p>
      <div class="kpis"><div class="kpi"><small>Alunas ativas (7 dias)</small><b>184</b><em>▲ 12% na semana</em></div><div class="kpi"><small>Entraram hoje</small><b>96</b><em>52% das ativas</em></div><div class="kpi"><small>Vendas de módulos (mês)</small><b>R$ 18,4 mil</b><em>▲ 31 desbloqueios</em></div><div class="kpi"><small>Compraram 2+ módulos</small><b>27%</b><em>meta: 35%</em></div></div>
      <div class="duas" style="margin-top:18px"><div class="card"><h3>Alunas por módulo</h3><div class="barras-adm">${vendas.map(([n, v]) => `<div class="l"><span>${n}</span><div class="b"><i style="width:${v / max * 100}%"></i></div><span>${v}</span></div>`).join('')}</div></div>
        <div class="card"><h3>Vincular e-mail de compra</h3><p>Pra quem comprou na Kiwify com um e-mail diferente do da conta.</p>
          <label class="campo"><span>E-mail da conta</span><input placeholder="email da aluna na plataforma"></label><label class="campo"><span>E-mail usado na compra</span><input placeholder="email que aparece na Kiwify"></label>
          <button class="btn btn-terra btn-p" style="margin-top:14px" data-toast="Vinculado: as compras do outro e-mail foram liberadas">Vincular</button></div></div>
      <div class="duas" style="margin-top:18px"><div class="card"><h3>Conta grátis: de onde vêm</h3><p>Quem comentou no Reels, criou a conta e depois comprou.</p>
          <table style="margin-top:10px"><tr><th>Origem</th><th>Contas grátis</th><th>Compraram</th><th>Conversão</th></tr>
          ${[['Reels LEGENDA (21/11)', 412, 38], ['Reels GANCHO (28/11)', 296, 19], ['Reels CACHE (07/11)', 233, 21], ['Presente das alunas (Leva Junto)', 88, 17], ['Site / bio', 141, 6]].map(([o, c, v]) => `<tr><td>${o}</td><td>${c}</td><td>${v}</td><td><b style="color:${v / c > .1 ? '#86efac' : 'var(--creme-titulo)'}">${(v / c * 100).toFixed(1).replace('.', ',')}%</b></td></tr>`).join('')}</table></div>
        <div class="card"><h3>E-mails automáticos da conta grátis</h3><p>Saem sozinhos depois do cadastro.</p>
          <div class="emails">${[['Na hora', 'Boas-vindas + o prompt que ela pediu + link mágico'], ['Dia 1', 'Assista à aula gratuita mais ligada ao prompt'], ['Dia 3', 'Vitória de uma aluna (prova de que funciona)'], ['Dia 5', '"Você ainda não se apresentou na comunidade"'], ['Dia 7', 'Oferta do módulo ligado ao prompt, com 10% por 48 h']].map(([q, t]) => `<div><span>${q}</span>${t}</div>`).join('')}</div></div></div>
      <div class="card" style="margin-top:18px"><h3>Alunas</h3><table><tr><th>Nome</th><th>E-mail</th><th>Módulos</th><th>Último acesso</th><th></th></tr>
        ${ALUNAS_ADM.map(([n, e, ps, u]) => `<tr><td>${n}</td><td style="color:var(--texto2)">${e}</td><td>${PRODUTOS.filter(p => p.status === 'disponivel').map(p => `<span class="mini-chip ${ps.includes(p.id) ? 'on' : ''}">${p.nome.split(' ')[0]}</span>`).join('')}</td><td>${u}</td><td><button class="btn btn-fantasma btn-p" data-toast="No real, abre a ficha pra liberar ou remover módulo">Gerenciar</button></td></tr>`).join('')}</table></div>
      <div class="duas" style="margin-top:18px"><div class="card"><h3>Últimos eventos da Kiwify</h3><table><tr><th>Quando</th><th>Evento</th><th>Produto</th><th>Resultado</th></tr>
        <tr><td>09:12</td><td>compra aprovada</td><td>Edição com Claude</td><td><span class="status st-resolvido">liberada</span></td></tr>
        <tr><td>08:40</td><td>compra aprovada</td><td>Portfólio com Claude</td><td><span class="status st-resolvido">liberada</span></td></tr>
        <tr><td>ontem</td><td>reembolso</td><td>Direct no automático</td><td><span class="status st-aberto">acesso removido</span></td></tr></table></div>
        <div class="card"><h3>Pra você olhar</h3><p>🎫 3 chamados abertos no suporte</p><p>💼 2 vagas de parceiros esperando aprovação</p><p>✨ Prompt de amanhã ainda não agendado</p><p>🎥 Aula nova da segunda: rascunho</p></div></div></div>`;
  }

  const pg404 = () => `<div class="pagina"><h1 class="titulo-pag">Página não encontrada</h1><a class="btn btn-terra" style="margin-top:16px" href="#/home">Voltar pra Home</a></div>`;

  /* ── MODAL DESBLOQUEAR ───────────────────────────────────────── */
  function abrirModal(id) {
    const p = produto(id); if (!p) return;
    const breve = p.status === 'em-breve';
    const prev = listaAulas(p);
    const v = document.createElement('div'); v.className = 'veu';
    v.innerHTML = `<div class="modal" role="dialog"><div class="lado"><img src="${p.capa}" alt="">${estrela()}<h3>${esc(p.nome)}</h3></div>
      <div class="corpo"><button class="fechar" data-fechar>✕</button>
        <span class="chip ${breve ? 'chip-breve' : 'chip-terra'}">${breve ? 'Em breve · ' + p.lancamento : esc(p.selo)}</span>
        <p style="color:var(--texto2);margin-top:12px">${esc(p.descricao)}</p>
        <h4>O que você aprende</h4><ul class="lista">${p.aprende.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        ${DEPOIMENTOS[p.id] ? `<div class="nota-mod"><b>★ ${String(DEPOIMENTOS[p.id].nota).replace('.', ',')}</b><span>${DEPOIMENTOS[p.id].avaliacoes} alunas avaliaram</span></div>
          <h4>O que as alunas dizem</h4><div class="depos">${DEPOIMENTOS[p.id].lista.map(([n, f, t]) => `<div class="depo"><img src="img/${f}" alt=""><div><p>"${esc(t)}"</p><small>${esc(n)} · ★★★★★</small></div></div>`).join('')}</div>` : ''}
        ${prev.length ? `<h4>${prev.length} aulas · com ${esc(p.professora)}</h4><div class="aulas-prev">${prev.map(a => `<div><span>${esc(a.titulo)}</span><span>${a.dur}</span></div>`).join('')}</div>` : ''}
        <div class="valor"><b>${brl(p.preco)}</b><small>ou em até 12x no cartão</small></div>
        <div class="acoes">${breve ? `<button class="btn btn-terra" data-espera="${p.id}">Entrar na lista de espera</button>` : `<button class="btn btn-terra" data-comprar="${p.id}">${ic('zap')} Comprar e desbloquear</button>`}<button class="btn btn-fantasma" data-fechar>Agora não</button></div>
        <p class="nota">Pagamento seguro pela Kiwify. Liberou, aparece colorido aqui na hora.</p>
        <h4>Sobre a professora</h4><div class="prof"><img src="img/${p.professora.includes('Lara Dam') ? 'avatar.webp' : 'cara-09.webp'}" alt=""><div><b>${esc(p.professora)}</b><small>${p.professora.includes('Lara Dam') ? 'Creator UGC e dona da agência Lara Dam. Mais de 1.000 vídeos entregues pra marcas.' : 'Professora convidada. Apresentação completa no lançamento.'}</small></div></div>
        ${breve ? '' : `<div class="anual-mini"><div><small>OU LIBERE TUDO DE UMA VEZ</small><b>${PLANO_ANUAL.nome} · ${brl(PLANO_ANUAL.preco)}/ano</b><span>todos os módulos + os que saírem em 2027</span></div><a class="btn btn-creme btn-p" href="#/loja" data-fechar>Ver plano</a></div>`}
        <div class="proto">Protótipo: o botão simula a compra aprovada. No real, abre o checkout da Kiwify e o webhook libera sozinho.</div>
      </div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fechar]')) v.remove(); });
  }

  function comprar(id) {
    document.querySelector('.veu')?.remove();
    toast('Abrindo checkout da Kiwify… (simulado)', 1300);
    setTimeout(() => {
      E.compras[E.persona] = [...new Set([...compras(), id])]; salvar();
      const irPra = () => {
        const sec = document.getElementById('sec-' + id);
        if (!sec) { render(); return; }
        sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => desbloquearAnimado(sec, id), 550);
      };
      if (rotaAtual()[0] !== 'home') { location.hash = '#/home'; setTimeout(irPra, 200); } else irPra();
    }, 1300);
  }

  function desbloquearAnimado(sec, id) {
    const lock = sec.querySelector('.lock');
    if (lock) {
      const r = lock.getBoundingClientRect();
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('div'); s.className = 'faisca';
        s.innerHTML = estrela().replace('class="estrela ', 'class="');
        const ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 160;
        s.style.left = r.left + r.width / 2 - 8 + 'px'; s.style.top = r.top + r.height / 2 - 8 + 'px';
        s.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
        s.style.animationDelay = (Math.random() * .2) + 's';
        document.body.appendChild(s); setTimeout(() => s.remove(), 1400);
      }
    }
    sec.classList.add('desbloqueando');
    setTimeout(() => sec.classList.remove('bloqueada'), 350);
    setTimeout(() => {
      const p = produto(id);
      const h2 = sec.querySelector('.secao-cab h2');
      h2.querySelector('.chip').outerHTML = '<span class="chip chip-ok">Liberado agora ✨</span>';
      sec.querySelector('.secao-cab > button')?.replaceWith(Object.assign(document.createElement('a'), { className: 'ver-tudo', href: '#/produto/' + id, innerHTML: 'Ver todas as aulas ›' }));
      sec.querySelector('.cadeado-flutua')?.remove(); sec.querySelector('.painel-venda')?.remove(); sec.classList.remove('com-painel');
      sec.classList.remove('desbloqueando');
      menu(rotaAtual()[0]);
      toast(`🎉 ${p.nome} liberado!`);
    }, 1500);
  }

  /* ── EVENTOS GERAIS (delegação) ──────────────────────────────── */
  document.addEventListener('click', e => {
    const t = e.target;
    const q = s => t.closest(s);
    let el;
    if ((el = q('[data-check]'))) { e.stopPropagation(); const id = el.dataset.check; E.feitas[id] = !E.feitas[id]; if (!E.feitas[id]) delete E.feitas[id]; salvar(); render(false); return; }
    if ((el = q('[data-desbloquear]'))) { document.querySelectorAll('.veu').forEach(v => v.remove()); abrirModal(el.dataset.desbloquear); return; }
    if ((el = q('[data-comprar]'))) { comprar(el.dataset.comprar); return; }
    if ((el = q('[data-espera]'))) { document.querySelector('.veu')?.remove(); toast('Pronto! Você vai saber antes de todo mundo 💌'); return; }
    if ((el = q('[data-toast]'))) { toast(el.dataset.toast); return; }
    if ((el = q('.mod'))) {
      const id = el.dataset.prod;
      if (temAcesso(id)) {
        const p = produto(id); const m = p.modulos[+el.dataset.mod || 0];
        const alvo = m.aulas.find(a => !E.feitas[a.id]) || m.aulas[0];
        location.hash = alvo ? '#/aula/' + alvo.id : '#/produto/' + id;
      } else if (id !== 'alunas') abrirModal(id);
      return;
    }
    if ((el = q('[data-aula]'))) {
      const a = acharAula(el.dataset.aula);
      if (a && temAcesso(a.prod.id)) location.hash = '#/aula/' + a.id;
      else if (a && a.prod.id !== 'alunas') abrirModal(a.prod.id);
      else toast('Libera junto com qualquer módulo pago');
      return;
    }
    if ((el = q('[data-toggle]'))) { el.parentElement.classList.toggle('aberto'); return; }
    if ((el = q('[data-nota]'))) { const id = rotaAtual()[1]; E.notas[id] = +el.dataset.nota; salvar(); el.parentElement.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i < +el.dataset.nota)); toast('Obrigada pela avaliação ⭐'); return; }
    if ((el = q('[data-concluir]'))) {
      const id = el.dataset.concluir; const era = E.feitas[id];
      if (era) delete E.feitas[id]; else { E.feitas[id] = true; delete E.vendo[id]; }
      salvar();
      if (!era) { const a = acharAula(id); const prox = a.lista[a.idx + 1]; toast('Aula concluída! +10 pontos'); if (prox) { location.hash = '#/aula/' + prox.id; return; } }
      render(false); return;
    }
    if ((el = q('#bplay'))) { tocar(); return; }
    if ((el = q('[data-filtro]'))) { filtroVaga = el.dataset.filtro; render(false); return; }
    if ((el = q('[data-vaga]'))) { const id = el.dataset.vaga; E.inscritas[id] = !E.inscritas[id]; if (!E.inscritas[id]) delete E.inscritas[id]; salvar(); if (E.inscritas[id]) toast('Inscrição enviada! A marca recebe seu perfil e portfólio.'); render(false); return; }
    if ((el = q('[data-canal]'))) { canal = el.dataset.canal; render(false); return; }
    if ((el = q('[data-curtir]'))) { const id = el.dataset.curtir; E.curtidas[id] = !E.curtidas[id]; salvar(); render(false); return; }
    if ((el = q('[data-postar]'))) {
      const txt = document.getElementById('txtPost').value.trim(); if (!txt) { toast('Escreva alguma coisa primeiro'); return; }
      E.postsNovos.unshift({ id: 'n' + Date.now(), autora: eu().nome, arroba: eu().arroba, foto: E.persona === 'admin' ? 'img/avatar.webp' : E.persona === 'nova' ? 'img/cara-11.webp' : 'img/cara-05.webp', canal: canal === 'geral' ? 'geral' : canal, quando: 'agora', texto: txt, curtidas: 0, comentarios: 0 });
      salvar(); render(false); toast('Publicado! +5 pontos'); return;
    }
    if ((el = q('[data-sino]'))) { document.querySelector('.painel-sino') ? document.querySelector('.painel-sino').remove() : abrirSino(); return; }
    if ((el = q('[data-fechar-sino]'))) { document.querySelector('.painel-sino')?.remove(); if (el.tagName !== 'A') return; }
    if ((el = q('[data-busca]'))) { abrirBusca(); return; }
    if ((el = q('[data-fav]'))) { const id = el.dataset.fav; E.favs[id] = !E.favs[id]; if (!E.favs[id]) delete E.favs[id]; salvar(); render(false); toast(E.favs[id] ? 'Salva nas favoritas ♥ (Minhas aulas)' : 'Removida das favoritas'); return; }
    if ((el = q('[data-teatro]'))) { document.querySelector('.player-wrap')?.classList.toggle('teatro'); return; }
    if ((el = q('[data-salvar-nota]'))) { E.anotacoes[el.dataset.salvarNota] = document.getElementById('txtNota').value; salvar(); document.getElementById('notaSalva').textContent = '✓ salva agora'; toast('Anotação salva'); return; }
    if ((el = q('[data-lembrar]'))) { const id = el.dataset.lembrar; E.lembretes[id] = !E.lembretes[id]; salvar(); render(false); if (E.lembretes[id]) toast('Pronto! Você recebe um aviso 1 hora antes 🔔'); return; }
    if ((el = q('[data-slide]'))) { moverSlide(+el.dataset.slide); return; }
    if ((el = q('[data-ponto]'))) { irSlide(+el.dataset.ponto); return; }
    if ((el = q('[data-ir-estilos]'))) { abaPrompt = 'estilos'; }
    if ((el = q('[data-aba-prompt]'))) { abaPrompt = el.dataset.abaPrompt; render(false); return; }
    if ((el = q('[data-origem]'))) { origemEstilo = el.dataset.origem; render(false); return; }
    if ((el = q('[data-estilo]'))) { abrirEstilo(el.dataset.estilo); return; }
    if ((el = q('[data-copia-estilo]'))) {
      const [eid, ix] = el.dataset.copiaEstilo.split(':'); const es = ESTILOS.find(x => x.id === eid);
      const txt = ix === '*' ? es.partes.map(p => p.nome.toUpperCase() + ':\n' + p.prompt).join('\n\n') : es.partes[+ix].prompt;
      navigator.clipboard?.writeText(`Aplique este estilo no meu vídeo (${es.nome}):\n\n${txt}`);
      toast(ix === '*' ? 'Estilo inteiro copiado! Cola no seu Claude de edição.' : `Prompt ${es.partes[+ix].nome === 'Legenda' ? 'da legenda' : 'de ' + es.partes[+ix].nome.toLowerCase()} copiado! Cola no Claude de edição.`); return;
    }
    if ((el = q('[data-copia-gratis]'))) { const x = PROMPTS_GRATIS.find(p => p.id === el.dataset.copiaGratis); navigator.clipboard?.writeText(x.texto); E.copiou = true; salvar(); toast('Prompt copiado! Cola no Claude.'); return; }
    if ((el = q('[data-cadastrar]'))) {
      E.persona = 'nova'; E.boasVindas = true; salvar();
      location.hash = el.dataset.cadastrar === 'presente' ? '#/aula/gr-2' : '#/prompts';
      if (el.dataset.cadastrar !== 'presente') abaPrompt = 'gratis';
      setTimeout(() => toast(el.dataset.cadastrar === 'presente' ? 'Conta criada! Sua aula de presente já está liberada 🎁' : 'Conta criada! Seu prompt está aqui em cima 👆', 3200), 200); return;
    }
    if ((el = q('[data-simular-venda]'))) {
      E.vendasSim++; E.avisos.unshift(['🎉', ['Fernanda', 'Lívia', 'Paula', 'Duda'][E.vendasSim % 4] + ' comprou Edição de vídeo pelo seu link', '+R$ 149', 'agora']); salvar(); render(false);
      const n = document.createElement('div'); n.className = 'notif-venda'; n.innerHTML = `${estrela()}<div><small>LEVA JUNTO · agora</small><b>Mais uma entrou pelo seu link 🎉</b><span>+R$ 149 na sua conta Kiwify</span></div>`;
      document.body.appendChild(n); setTimeout(() => n.remove(), 4200); return;
    }
    if ((el = q('[data-copia-link]'))) { navigator.clipboard?.writeText('https://' + el.dataset.copiaLink); toast('Link copiado! Agora é só contar a sua história.'); return; }
    if ((el = q('[data-ir]'))) { location.hash = '#/' + el.dataset.ir; return; }
    if ((el = q('[data-copia-prompt]'))) { const x = todosPrompts().find(p => p.id === el.dataset.copiaPrompt); navigator.clipboard?.writeText(x.texto); E.copiou = true; salvar(); toast('Prompt copiado! Cola no Claude.'); return; }
    if ((el = q('[data-enviar]'))) { abrirEnvio(el.dataset.enviar); return; }
    if ((el = q('[data-novo-estilo]'))) { toast('No real: você sobe o vídeo (ou cola o link) e escreve o prompt de cada parte'); return; }
    if ((el = q('[data-decidir]'))) {
      const [eid, d] = el.dataset.decidir.split(':'); const x = ENVIOS_PENDENTES.find(y => y.id === eid);
      E.decididos[eid] = d;
      if (d === 'sim') E.aprovados.unshift({ id: 'ap-' + eid, titulo: x.titulo, texto: x.texto, autora: x.autora, produto: x.aba === 'estilos' ? 'edicao' : x.aba });
      salvar(); render(false); toast(d === 'sim' ? 'Aprovado! Entrou na biblioteca e a aluna recebe aviso.' : 'Recusado. A aluna recebe uma mensagem gentil.'); return;
    }
    if ((el = q('[data-copiar]'))) { navigator.clipboard?.writeText(PROMPT_DIA.texto); toast('Prompt copiado! Cola no Claude.'); return; }
    if ((el = q('[data-ticket]'))) { E.tickets.unshift({ id: Date.now(), assunto: document.getElementById('tAss').value, status: 'aberto', quando: 'agora' }); salvar(); render(false); toast('Chamado aberto. Respondemos em até 1 dia útil.'); return; }
    if (q('.menu nav a') && innerWidth <= 760) document.getElementById('menu').classList.remove('aberto');
  });

  /* carrossel de banners */
  let slideAtual = 0, timerSlide;
  function irSlide(i) {
    const c = document.getElementById('carrossel'); if (!c) return;
    const n = c.querySelectorAll('.slide').length; slideAtual = (i + n) % n;
    c.querySelector('.slides').style.transform = `translateX(-${slideAtual * 100}%)`;
    c.querySelectorAll('[data-ponto]').forEach((p, k) => p.classList.toggle('on', k === slideAtual));
    clearInterval(timerSlide); timerSlide = setInterval(() => document.getElementById('carrossel') ? irSlide(slideAtual + 1) : clearInterval(timerSlide), 6000);
  }
  const moverSlide = d => irSlide(slideAtual + d);

  /* player simulado */
  let timer;
  function tocar() {
    const id = rotaAtual()[1]; const a = acharAula(id);
    const b = document.getElementById('bplay'); b.style.opacity = 0; b.style.pointerEvents = 'none';
    const bar = document.getElementById('pbar'); const tempo = document.getElementById('tempo');
    let v = E.vendo[id] || 0; clearInterval(timer);
    const gratis = a.prod.id === 'gratis';
    timer = setInterval(() => {
      if (!document.getElementById('pbar')) { clearInterval(timer); return; }
      v = Math.min(100, v + (gratis ? 4 : 1.2));
      bar.style.width = v + '%'; tempo.textContent = `${String(Math.floor(v * .4)).padStart(2, '0')}:${String(Math.floor(v * 7) % 60).padStart(2, '0')}`;
      E.vendo[id] = Math.round(v);
      if (v >= 100) {
        clearInterval(timer); E.feitas[id] = true; delete E.vendo[id]; salvar();
        const fim = document.getElementById('fimGratis'); if (fim) fim.hidden = false; else toast('Fim da aula ✓');
      }
    }, 120);
    if (!gratis) toast('Aqui entra o player do Bunny ou Panda (protegido)');
  }

  /* relógio do prompt do dia */
  function relogio() {
    const agora = new Date(), fim = new Date(agora); fim.setHours(24, 0, 0, 0);
    const s = Math.floor((fim - agora) / 1000);
    const t = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    document.querySelectorAll('[data-relogio]').forEach(el => el.textContent = t);
  }
  setInterval(relogio, 1000);

  /* ── ROTEADOR ────────────────────────────────────────────────── */
  const rotaAtual = () => (location.hash.replace(/^#\/?/, '') || 'home').split('/');
  function render(rolarTopo = true) {
    const [r, id] = rotaAtual();
    const pg = { home: pgHome, minhas: pgMinhas, continuar: pgContinuar, gratis: pgGratis, loja: pgLoja, vagas: pgVagas, prompts: pgPrompts, indica: pgIndica, cadastro: () => pgCadastro(id), certificado: () => pgCertificado(id), comunidade: pgComunidade, perfil: pgPerfil, suporte: pgSuporte, admin: pgAdmin, produto: () => pgProduto(id), aula: () => pgAula(id) }[r] || pg404;
    document.body.classList.toggle('tela-cheia', r === 'cadastro');
    const y = scrollY;
    const html = pg();
    if (html) document.getElementById('app').innerHTML = html;
    menu(r === 'aula' && id && id.startsWith('gr-') ? 'gratis' : r === 'produto' || r === 'aula' ? 'minhas' : r); verComo(); relogio();
    if (rolarTopo) scrollTo(0, 0); else scrollTo(0, y);
    if (document.getElementById('carrossel')) irSlide(rolarTopo ? 0 : slideAtual);
  }
  addEventListener('hashchange', () => { clearInterval(timer); render(); });
  const qa = new URLSearchParams(location.search).get('aba'); if (qa) abaPrompt = qa;
  if (new URLSearchParams(location.search).get('embed')) document.body.classList.add('embed');
  render();
  const qe = new URLSearchParams(location.search).get('e'); if (qe) abrirEstilo(qe);
  const qm = new URLSearchParams(location.search).get('m');
  if (qm) abrirModal(qm);
})();
