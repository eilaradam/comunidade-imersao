/* ══════════════════════════════════════════════════════════════
   DADOS DE EXEMPLO DO PROTÓTIPO
   No sistema real, isto vem do Supabase:
   produtos → modulos → aulas, e kiwify_acessos diz quem comprou o quê.
   Preços são EXEMPLO.
   ══════════════════════════════════════════════════════════════ */

const IMG = n => `img/${n}`;

/* atalho pra montar aulas: [titulo, duração] */
function aulas(prefixo, lista) {
  return lista.map(([titulo, dur], i) => ({ id: `${prefixo}-${i + 1}`, titulo, dur }));
}

const PRODUTOS = [
  {
    id: 'edicao',
    nome: 'Edição de vídeo com Claude',
    selo: 'Turma 05',
    sub: 'aula gravada + ao vivo',
    professora: 'Lara Dam',
    preco: 497,
    status: 'disponivel',
    descricao: 'Do Claude configurado ao vídeo editado: formatos que vendem, roteiro, edição avançada e identidade da marca.',
    aprende: ['Configurar o Claude e o kit de edição', 'Os formatos de UGC que a gringa está comprando', 'Roteiro com Claude a partir do briefing', 'Edição avançada com legendas e motion', 'Criar o ID visual de cada marca'],
    capa: IMG('5-pb-rindo.webp'), banner: IMG('banner-3.jpg'),
    modulos: [
      { titulo: 'Configurando seu Claude', foto: IMG('cara-01.webp'), aulas: aulas('ed1', [['Boas-vindas e como usar a plataforma', '08:12'], ['Instalando o Claude no computador', '22:40'], ['O kit de edição: o que cada skill faz', '31:05'], ['Primeiro teste: editando um vídeo bruto', '18:27'], ['Erros comuns e como resolver', '14:50']]) },
      { titulo: 'Formatos que vendem', foto: IMG('cara-03.webp'), aulas: aulas('ed2', [['Os formatos que vendem', '26:18'], ['O que a gringa está comprando', '19:44'], ['Ganchos que seguram os 3 primeiros segundos', '23:02'], ['Formato demonstração', '16:31'], ['Formato antes e depois', '12:09']]) },
      { titulo: 'Roteiro com Claude', foto: IMG('cara-05.webp'), aulas: aulas('ed3', [['Do briefing ao roteiro', '28:55'], ['A skill de roteiro na prática', '34:12'], ['Ajustando o tom de cada marca', '17:40'], ['Cortes de 15, 30 e 60 segundos', '21:03'], ['Aula prática: roteiro ao vivo', '58:20']]) },
      { titulo: 'Edição avançada', foto: IMG('cara-07.webp'), aulas: aulas('ed4', [['Legendas que prendem', '24:16'], ['Motion e textos animados', '31:48'], ['Trilha e efeitos sonoros', '15:22'], ['Cor e acabamento', '18:05'], ['Exportando pra cada rede', '09:57'], ['Revisão de vídeos das alunas', '47:30']]) },
      { titulo: 'Bônus: ID da Marca', foto: IMG('cara-09.webp'), aulas: aulas('ed5', [['O que é o ID da marca', '12:44'], ['Montando o ID com Claude', '26:10'], ['Aula extra: gravação na prática', '38:02']]) },
    ],
  },
  {
    id: 'portfolio',
    nome: 'Portfólio com Claude',
    selo: 'Imersão · 2 dias',
    sub: 'site de portfólio no ar em 2 dias',
    professora: 'Lara Dam + Júlia',
    preco: 397,
    status: 'disponivel',
    descricao: 'Seu portfólio UGC como site próprio, feito com Claude: capa, destaques, nichos e contato. As 16 horas da imersão.',
    aprende: ['Estrutura de portfólio que fecha marca', 'Capa, destaques e nichos', 'Colocar o site no ar com domínio', 'Prospecção usando o portfólio'],
    capa: IMG('gal-pb.webp'), banner: IMG('banner-2.jpg'),
    modulos: [
      { titulo: 'Dia 1: Estrutura', foto: IMG('gal-notebook.webp'), aulas: aulas('po1', [['O funil do portfólio', '42:10'], ['Capa que faz a marca ficar', '55:31'], ['Destaques e sobre', '1:01:05'], ['Nichos e contato', '48:22']]) },
      { titulo: 'Dia 2: No ar', foto: IMG('mesa-0457.webp'), aulas: aulas('po2', [['Publicando no GitHub', '39:40'], ['Domínio próprio', '27:15'], ['Revisão ao vivo dos portfólios', '1:52:08']]) },
    ],
  },
  {
    id: 'admin',
    nome: 'Portfólio + Admin com Claude',
    selo: 'Gestão',
    sub: 'seu painel de campanhas',
    professora: 'Lara Dam',
    preco: 297,
    status: 'disponivel',
    descricao: 'Um painel só seu pra controlar campanhas, prazos, entregas e pagamentos das marcas, feito com Claude.',
    aprende: ['Painel de campanhas e prazos', 'Controle de pagamentos atrasados', 'Banco de dados sem programar', 'Proposta automática pra marca'],
    capa: IMG('gal-sofa-pb.webp'),
    modulos: [
      { titulo: 'Montando o painel', foto: IMG('caixas-0009.webp'), aulas: aulas('ad1', [['O que um admin resolve', '18:20'], ['Criando o banco', '33:45'], ['Tela de campanhas', '41:12']]) },
      { titulo: 'Pagamentos e prazos', foto: IMG('h-0489.webp'), aulas: aulas('ad2', [['Quem está me devendo', '22:30'], ['Avisos automáticos', '26:48']]) },
    ],
  },
  {
    id: 'direct',
    nome: 'Direct no automático',
    selo: 'Automação',
    sub: 'Instagram respondendo sozinho',
    professora: 'Lara Dam',
    preco: 197,
    status: 'disponivel',
    descricao: 'Automação de direct no Instagram: palavra-chave no comentário, resposta com botão e lista de leads.',
    aprende: ['Comentou, recebeu: o fluxo básico', 'Botão de link sem cair no spam', 'Capturar leads numa lista', 'Disparo para quem já interagiu'],
    capa: IMG('gal-espelho.webp'),
    modulos: [
      { titulo: 'Primeira automação', foto: IMG('gal-espelho.webp'), aulas: aulas('di1', [['Como a automação funciona', '15:10'], ['Conectando o Instagram', '19:55'], ['O fluxo do comentário', '28:40']]) },
      { titulo: 'Leads e disparo', foto: IMG('gal-porta.webp'), aulas: aulas('di2', [['Lista de espera', '17:22'], ['Disparo em lotes', '21:08']]) },
    ],
  },
  {
    id: 'fechamentos',
    nome: 'Prospecção e fechamentos',
    selo: 'Edição Black',
    sub: 'mandar proposta e fechar',
    professora: 'Lara Dam + Camila Bertolin',
    preco: 297,
    status: 'disponivel',
    descricao: 'Como achar marca, mandar a proposta certa e negociar cachê sem medo.',
    aprende: ['Onde achar marcas que contratam', 'E-mail e direct de prospecção', 'Precificação', 'Negociação e contrato'],
    capa: IMG('gal-sorriso.webp'),
    modulos: [
      { titulo: 'Achar a marca', foto: IMG('gal-sorriso.webp'), aulas: aulas('fe1', [['Biblioteca de anúncios', '24:30'], ['Lista de 50 marcas', '31:12']]) },
      { titulo: 'Fechar', foto: IMG('capa.webp'), aulas: aulas('fe2', [['A proposta', '27:44'], ['Quanto cobrar', '33:05'], ['Negociação ao vivo', '52:18']]) },
    ],
  },
  {
    id: 'manager', nome: 'Manager Club', selo: 'Turma 01', sub: 'como se tornar uma UGC Manager',
    professora: 'Lara Dam', preco: 997, status: 'em-breve', lancamento: 'Turma 01',
    descricao: 'Pra quem quer sair de creator e virar UGC Manager: montar time de creators, fechar com marca e gerir campanha.', aprende: ['Montar e gerir um time de creators', 'Fechar contratos maiores com marcas', 'Organizar campanhas do briefing ao pagamento'],
    capa: IMG('gal-porta.webp'), banner: IMG('banner-1.jpg'), modulos: [{ titulo: 'Em gravação', foto: IMG('gal-porta.webp'), aulas: [] }],
  },
  {
    id: 'carrossel', nome: 'Carrossel com Claude', selo: 'Em breve', sub: 'carrossel que salva e compartilha',
    professora: 'Lara Dam', preco: 197, status: 'em-breve', lancamento: 'Fevereiro',
    descricao: 'Capas, ganchos e o carrossel inteiro montado com Claude.', aprende: ['Ganchos de capa', 'Estrutura de slides', 'Design automático'],
    capa: IMG('cara-11.webp'), modulos: [{ titulo: 'Em gravação', foto: IMG('cara-11.webp'), aulas: [] }],
  },
  {
    id: 'trafego', nome: 'Tráfego pago para creators', selo: 'Convidada', sub: 'com uma gestora convidada',
    professora: 'Convidada', preco: 297, status: 'em-breve', lancamento: 'Março',
    descricao: 'Como seus vídeos viram anúncio, o que o gestor de tráfego espera de uma creator e como cobrar por isso.', aprende: ['Criativo que vira anúncio', 'Métricas que o gestor olha', 'Cobrar por uso em ads'],
    capa: IMG('h-0489.webp'), modulos: [{ titulo: 'Em gravação', foto: IMG('h-0489.webp'), aulas: [] }],
  },
  {
    id: 'tiktokshop', nome: 'TikTok Shop', selo: 'Convidada', sub: 'vídeo que vende na hora',
    professora: 'Convidada', preco: 297, status: 'em-breve', lancamento: 'Abril',
    descricao: 'Comissão, afiliados e vídeos de produto pro TikTok Shop.', aprende: ['Como funciona a comissão', 'Vídeo de produto que converte', 'Rotina de postagem'],
    capa: IMG('mesa-0457.webp'), modulos: [{ titulo: 'Em gravação', foto: IMG('mesa-0457.webp'), aulas: [] }],
  },
];

/* Módulo das alunas: libera pra quem tem QUALQUER produto pago */
const MODULO_ALUNAS = {
  id: 'alunas', nome: 'Módulo das alunas', selo: 'Quem fez, ensina', sub: 'alunas contando como fecharam',
  descricao: 'Alunas que fecharam campanha mostram o passo a passo. Libera junto com qualquer módulo pago.',
  modulos: [{ titulo: 'Casos reais', foto: IMG('cara-03.webp'), aulas: aulas('al1', [['Como fechei minha 1ª marca em 9 dias', '22:10'], ['Do zero a 4 clientes fixos', '31:40'], ['Meu portfólio antes e depois', '18:05']]).map((a, i) => ({ ...a, foto: IMG(['cara-03.webp', 'cara-07.webp', 'cara-09.webp'][i]) })) }],
};

const GRATIS = {
  id: 'gratis', nome: 'Aulas gratuitas', sub: 'liberadas pra todo mundo',
  modulos: [{ titulo: 'Comece por aqui', foto: IMG('avatar.webp'), aulas: [
    { id: 'gr-1', foto: IMG('5-pb-rindo.webp'), titulo: 'Aula gratuita: Edição com Claude', dur: '1:12:40', relacionado: 'edicao' },
    { id: 'gr-2', foto: IMG('gal-notebook.webp'), titulo: 'Seu primeiro portfólio em 1 hora', dur: '48:15', relacionado: 'portfolio' },
    { id: 'gr-3', foto: IMG('cara-01.webp'), titulo: 'Configurando o Claude do zero', dur: '32:20', relacionado: 'edicao' },
    { id: 'gr-4', foto: IMG('gal-sorriso.webp'), titulo: 'Quanto cobrar por um vídeo UGC', dur: '27:50', relacionado: 'fechamentos' },
  ] }],
};

/* Quem é quem no "Ver como" do protótipo */
const PERSONAS = {
  aluna: { nome: 'Isabella', arroba: '@isa.ugc', compras: ['edicao'], admin: false },
  nova: { nome: 'Marina', arroba: '@marina.cria', compras: [], admin: false, gratis: true },
  admin: { nome: 'Lara Dam', arroba: '@eilaradam', compras: PRODUTOS.filter(p => p.status === 'disponivel').map(p => p.id), admin: true },
};

const VAGAS = [
  { id: 'v1', marca: 'Coza', tipo: 'Pago', cache: 'R$ 450 por vídeo', nicho: 'Casa', prazo: '05/12', vagas: 8, origem: 'agencia', novo: true, desc: '2 vídeos de organizadores, roteiro enviado pela marca.' },
  { id: 'v2', marca: 'Marca de skincare', tipo: 'Pago', cache: 'R$ 600', nicho: 'Beleza', prazo: '08/12', vagas: 3, origem: 'agencia', novo: true, desc: 'Vídeo de rotina noturna, 30 s, uso em anúncio por 3 meses.' },
  { id: 'v3', marca: 'Loja de pet', tipo: 'Permuta + cachê', cache: 'R$ 200 + kit', nicho: 'Pet', prazo: '10/12', vagas: 5, origem: 'parceiro', novo: true, desc: 'Unboxing do kit de Natal. Precisa ter pet.' },
  { id: 'v4', marca: 'Agência parceira', tipo: 'Pago', cache: 'R$ 350', nicho: 'Moda', prazo: '12/12', vagas: 10, origem: 'parceiro', novo: false, desc: 'Provador de 3 looks para Reels.' },
  { id: 'v5', marca: 'App de finanças', tipo: 'Pago', cache: 'R$ 800', nicho: 'Tecnologia', prazo: '15/12', vagas: 2, origem: 'gestor', novo: false, desc: 'Gestor de tráfego procurando creator pra criativo de app.' },
  { id: 'v6', marca: 'Carol Mendes (aluna)', tipo: 'Entre alunas', cache: 'R$ 80 por vídeo', nicho: 'Edição', prazo: '06/12', vagas: 1, origem: 'aluna', novo: true, desc: 'Preciso de alguém que edite 4 vídeos por semana no estilo legenda pop. Mando o bruto e o roteiro.' },
  { id: 'v7', marca: 'Júlia R. (aluna)', tipo: 'Entre alunas', cache: 'R$ 150', nicho: 'Portfólio', prazo: '10/12', vagas: 1, origem: 'aluna', novo: false, desc: 'Quero que alguém monte meu portfólio no GitHub com domínio próprio. Já tenho os vídeos separados.' },
];

const PROMPT_DIA = {
  titulo: 'Gancho em 3 versões a partir do briefing',
  texto: 'Leia o briefing abaixo e me dê 3 ganchos para os 3 primeiros segundos de um vídeo UGC: um de curiosidade, um de dor e um de resultado. Cada gancho com no máximo 12 palavras, na fala da creator, sem parecer anúncio.\n\nBRIEFING:\n[cole aqui]',
  produto: 'edicao',
};

// Prompts da biblioteca: cada um ligado a um módulo e, quando dá, à aula onde ele é usado.
const PROMPTS = [
  { id: 'pr1', titulo: 'Roteiro de 30 s a partir do briefing', produto: 'edicao', aula: 'ed3-1', autora: 'Lara Dam', usos: 412,
    texto: 'Leia o briefing abaixo e escreva um roteiro UGC de 30 segundos em 5 cenas. Para cada cena: o que eu falo (no meu jeito, sem cara de anúncio), o que aparece na tela e quanto tempo dura. A primeira cena tem que segurar nos 3 primeiros segundos.\n\nBRIEFING:\n[cole aqui]' },
  { id: 'pr2', titulo: 'Cortes de 15, 30 e 60 s do mesmo vídeo', produto: 'edicao', aula: 'ed3-4', autora: 'Lara Dam', usos: 233,
    texto: 'Com o vídeo bruto que vou te mandar, monte 3 versões: 15 s (só gancho + benefício + CTA), 30 s e 60 s. Use a mesma legenda nas três e me diga qual trecho saiu de cada uma.' },
  { id: 'pr3', titulo: 'Legenda queimada no padrão do kit', produto: 'edicao', aula: 'ed4-1', autora: 'Lara Dam', usos: 389,
    texto: 'Transcreva o vídeo e coloque legenda queimada palavra por palavra, centralizada a 62% da altura, Poppins ExtraBold branca com sombra suave. Máximo de 3 palavras na tela. Nunca cobrir rosto nem produto.' },
  { id: 'pr4', titulo: 'Trilha que combina com o ritmo da fala', produto: 'edicao', aula: 'ed4-3', autora: 'Lara Dam', usos: 121,
    texto: 'Sugira 3 trilhas sem direito autoral que combinem com o ritmo deste vídeo e coloque a escolhida a -22 dB, baixando mais 6 dB sempre que eu estiver falando.' },
  { id: 'pr5', titulo: 'Gancho de demonstração em 3 versões', produto: 'edicao', aula: 'ed2-4', autora: 'Lara Dam', usos: 176,
    texto: 'Me dê 3 ganchos para um vídeo de demonstração deste produto: um mostrando o problema, um mostrando o resultado e um com uma pergunta. Máximo de 10 palavras cada.\n\nPRODUTO:\n[cole aqui]' },
  { id: 'pr6', titulo: 'Bio do portfólio em 3 tons', produto: 'portfolio', aula: 'po1-3', autora: 'Lara Dam', usos: 298,
    texto: 'Escreva a seção "Sobre" do meu portfólio de creator UGC em 3 tons (leve, profissional e divertido). Até 60 palavras cada, primeira pessoa, sem clichê de "apaixonada por conteúdo".\n\nSOBRE MIM:\n[cole aqui]' },
  { id: 'pr7', titulo: 'Capa: nome à esquerda, foto à direita', produto: 'portfolio', aula: 'po1-2', autora: 'Lara Dam', usos: 264,
    texto: 'Monte a capa do meu portfólio: meu nome grande à esquerda, minha foto recortada à direita, uma frase curta do que eu entrego e um botão de contato. Nada centralizado.' },
  { id: 'pr8', titulo: 'Nichos com 3 vídeos cada', produto: 'portfolio', aula: 'po1-4', autora: 'Lara Dam', usos: 187,
    texto: 'Organize meus vídeos por nicho (beleza, casa, pet...) com no máximo 3 vídeos por nicho, do melhor pro pior. Me diga qual nicho está fraco.' },
  { id: 'pr9', titulo: 'Tela de "quem está me devendo"', produto: 'admin', aula: 'ad2-1', autora: 'Lara Dam', usos: 92,
    texto: 'Crie uma tela que lista as campanhas entregues e ainda não pagas, com quantos dias faz desde a aprovação, do mais atrasado pro mais recente.' },
  { id: 'pr10', titulo: 'Legenda que puxa pro direct', produto: 'direct', aula: 'di1-3', autora: 'Lara Dam', usos: 187,
    texto: 'Escreva uma legenda curta que termina pedindo pra comentar a palavra [PALAVRA] e recebeu o link no direct. Sem prometer o que a automação não entrega.' },
  { id: 'pr11', titulo: 'E-mail de prospecção curto', produto: 'fechamentos', aula: 'fe1-2', autora: 'Camila Bertolin', usos: 251,
    texto: 'Escreva um e-mail de prospecção de até 80 palavras pra esta marca, citando um anúncio que ela está rodando agora e oferecendo 1 vídeo de teste.\n\nMARCA E ANÚNCIO:\n[cole aqui]' },
  { id: 'pr12', titulo: 'Cálculo de cachê por uso em ads', produto: 'fechamentos', aula: 'fe2-2', autora: 'Lara Dam', usos: 143,
    texto: 'Calcule meu cachê para estes vídeos: valor base por vídeo [R$], + 30% a cada 3 meses de uso em anúncio, + 20% por exclusividade. Me mostre a conta.' },
  { id: 'pr13', titulo: 'Checklist de entrega pra marca', produto: null, autora: '@ana.ugc', aluna: true, usos: 96,
    texto: 'Antes de mandar o vídeo, confira comigo: resolução 1080x1920, áudio sem chiado, legenda revisada, logo da marca onde o briefing pede, nome do arquivo com marca_data_versao.' },
  { id: 'pr14', titulo: 'Thumbnail com eu + produto', produto: 'edicao', aula: 'ed4-4', autora: '@bialima.cria', aluna: true, usos: 58,
    texto: 'Escolha o frame em que eu e o produto aparecemos juntos, com meu rosto expressivo, e use como capa. Sem card de texto por cima.' },
];

// Estilos de edição: vídeo de referência + prompts de cada parte (legenda, corte, cor...).
// No real: vídeo da Lara vai pro Bunny; referência de outra creator vira link/embed do post original.
const ESTILOS = [
  { id: 'es1', nome: 'Legenda pop palavra por palavra', origem: 'lara', quem: 'Lara Dam', foto: IMG('5-pb-rindo.webp'), demo: 'pop', amostra: 'em 7 dias', dur: '0:32', usos: 341, novo: true,
    frase: 'Esse é o creme que acabou com a minha pele seca em 7 dias', destaque: ['acabou', '7', 'dias'],
    partes: [
      { nome: 'Legenda', ic: 'Aa', prompt: 'Legenda queimada palavra por palavra, centralizada a 62% da altura. Poppins ExtraBold, caixa alta, 78 px em 1080x1920, branca com sombra preta suave (0 4px 12px, 50%). Cada palavra entra com um pop: escala de 80% pra 100% em 4 frames. A palavra mais importante de cada frase fica em #D87058. Máximo de 3 palavras na tela. Nunca cobrir rosto nem produto.' },
      { nome: 'Cortes', ic: '✂', prompt: 'Corte todas as pausas maiores que 0,25 s e as respirações. A cada 3 a 4 segundos, alterne entre o enquadramento original e um zoom de 115% no rosto, sem transição (corte seco).' },
      { nome: 'Cor', ic: '◐', prompt: 'Contraste +10, saturação -5, temperatura levemente quente (+4). Pele natural, sem filtro com cara de app.' },
    ] },
  { id: 'es2', nome: 'Caixa branca estilo nota do celular', origem: 'br', quem: 'Rafaela Chagas', foto: IMG('gal-sofa-pb.webp'), demo: 'caixa', dur: '0:45', usos: 208,
    frase: 'Três coisas que eu queria saber antes de começar no UGC', destaque: ['Três'],
    partes: [
      { nome: 'Legenda', ic: 'Aa', prompt: 'Legenda em blocos de 1 linha dentro de uma caixa branca com cantos de 14 px, texto preto em Inter SemiBold 54 px, minúsculas. A caixa aparece na parte de cima (a 22% da altura) e troca a cada frase completa, sem animação de entrada.' },
      { nome: 'Texto de lista', ic: '☰', prompt: 'Quando eu falar "um", "dois", "três", coloque o número grande (180 px, Poppins Bold) no canto esquerdo por 1 segundo, com leve rotação de -6°.' },
      { nome: 'Cortes', ic: '✂', prompt: 'Cortes secos só nas pausas longas (acima de 0,6 s). Manter o ritmo calmo, sem zoom.' },
    ] },
  { id: 'es3', nome: 'Serifada minimalista', origem: 'br', quem: 'Julia Becker', foto: IMG('gal-pb.webp'), demo: 'serif', dur: '0:28', usos: 164,
    frase: 'a rotina que eu faço toda manhã antes de gravar', destaque: ['manhã'],
    partes: [
      { nome: 'Legenda', ic: 'Aa', prompt: 'Legenda em fonte serifada itálica (Instrument Serif ou Playfair Display Italic), 64 px, branca, toda em minúsculas, uma frase por vez, entrando com fade de 6 frames. Posição: terço inferior, alinhada à esquerda com margem de 80 px.' },
      { nome: 'Ritmo', ic: '♪', prompt: 'Cortes no tempo da música (a cada batida forte), com takes de detalhe de 1 s entre as falas.' },
      { nome: 'Cor', ic: '◐', prompt: 'Tons dessaturados (-25), sombras levemente esverdeadas, grão de filme sutil (intensidade 8%).' },
    ] },
  { id: 'es4', nome: 'Karaokê amarelo (gringa)', origem: 'gringa', quem: 'TikTok · EUA', foto: IMG('gal-sorriso.webp'), demo: 'karaoke', dur: '0:21', usos: 289,
    frase: 'I tried the viral serum so you dont have to', destaque: [],
    partes: [
      { nome: 'Legenda', ic: 'Aa', prompt: 'Legenda estilo karaokê: a frase inteira aparece em branco (Montserrat Black, 70 px, caixa alta, contorno preto de 6 px) e cada palavra fica amarela (#FFE14D) no exato momento em que é falada. No máximo 5 palavras por linha, centralizada a 70% da altura.' },
      { nome: 'Gancho', ic: '⚡', prompt: 'Nos primeiros 1,5 s, mostre o resultado final (o depois) e só então volte pro começo do vídeo, com um corte seco e um som de "whoosh".' },
      { nome: 'Sons', ic: '♪', prompt: 'Coloque um "pop" curto a cada vez que um texto novo entra e um "ding" no CTA final. Volume dos efeitos a -18 dB.' },
    ] },
  { id: 'es5', nome: 'Título gigante com contorno', origem: 'gringa', quem: 'Reels · EUA', foto: IMG('gal-espelho.webp'), demo: 'contorno', dur: '0:15', usos: 117,
    frase: 'GET READY WITH ME', destaque: [],
    partes: [
      { nome: 'Título', ic: 'T', prompt: 'Título de abertura em 3 linhas, uma palavra por linha, fonte Anton 220 px, só o contorno branco (4 px) sem preenchimento, ocupando a largura toda. Fica 2 s e sai subindo.' },
      { nome: 'Transições', ic: '↔', prompt: 'Transição de "match cut": termine cada take com a mão passando na frente da câmera e comece o próximo com a mão saindo.' },
    ] },
  { id: 'es6', nome: 'Destaque com marca-texto', origem: 'aluna', quem: '@ana.ugc (aluna)', foto: IMG('cara-09.webp'), demo: 'marca', amostra: 'é usar antes de dormir', dur: '0:38', usos: 44,
    frase: 'O segredo é usar antes de dormir e não de manhã', destaque: ['antes', 'de', 'dormir'],
    partes: [
      { nome: 'Legenda', ic: 'Aa', prompt: 'Legenda em Inter Bold 60 px, branca, 2 linhas no máximo. As palavras-chave ganham um fundo de marca-texto terracota (#D87058) que "pinta" da esquerda pra direita em 8 frames.' },
    ] },
];

// Envios das alunas esperando a Lara aprovar (aparece pra Admin).
const ENVIOS_PENDENTES = [
  { id: 'env1', titulo: 'Legenda com emoji no fim da frase', aba: 'estilos', autora: '@carol.cria', quando: 'há 1 h', texto: 'Coloque um emoji que combine com o sentido da frase no fim de cada legenda, do mesmo tamanho do texto.', video: 'instagram.com/reel/...' },
  { id: 'env2', titulo: 'Proposta de pacote mensal', aba: 'fechamentos', autora: '@julia.ugc', quando: 'há 3 h', texto: 'Monte uma proposta de pacote mensal de 4 vídeos com desconto progressivo e prazo de entrega por semana.' },
];

const CANAIS = ['geral', 'vitorias', 'portfolio', 'edicao', 'duvidas', 'vagas'];

const POSTS = [
  { id: 'p1', autora: 'Lara Dam', arroba: '@eilaradam', foto: IMG('avatar.webp'), canal: 'geral', fixado: true, quando: 'hoje, 09:00', texto: 'Bom dia, meninas! Aula nova do módulo Edição avançada sai segunda. Hoje o prompt do dia é de gancho: testem e postem aqui o melhor que saiu 👇', curtidas: 58, comentarios: 23 },
  { id: 'p2', autora: 'Ana Souza', arroba: '@ana.ugc', foto: IMG('cara-03.webp'), canal: 'vitorias', quando: 'há 2 h', texto: 'FECHEI MINHA PRIMEIRA MARCA 😭 Mandei o portfólio que fiz na imersão e responderam em 1 dia. 3 vídeos, R$ 1.200.', curtidas: 131, comentarios: 47, imagem: IMG('gal-notebook.webp') },
  { id: 'p3', autora: 'Bia Lima', arroba: '@bialima.cria', foto: IMG('cara-07.webp'), canal: 'duvidas', quando: 'há 4 h', texto: 'Alguém sabe se dá pra usar a skill de legenda com vídeo na horizontal?', curtidas: 6, comentarios: 9 },
];


// Prompts que saem dos Reels: comentou a palavra → recebe o link na DM → cria conta grátis → o prompt está aqui.
const PROMPTS_GRATIS = [
  { id: 'pg1', palavra: 'GANCHO', reel: 'Reels de 28/11', views: '84 mil', foto: IMG('5-pb-rindo.webp'), titulo: 'Gancho em 3 versões a partir do briefing', texto: 'Leia o briefing abaixo e me dê 3 ganchos para os 3 primeiros segundos de um vídeo UGC: um de curiosidade, um de dor e um de resultado. Cada um com no máximo 12 palavras, na fala da creator.\n\nBRIEFING:\n[cole aqui]' },
  { id: 'pg2', palavra: 'LEGENDA', reel: 'Reels de 21/11', views: '126 mil', foto: IMG('gal-sorriso.webp'), titulo: 'Legenda palavra por palavra em 1 comando', texto: 'Transcreva este vídeo e coloque legenda palavra por palavra, branca, em negrito, no meio da tela, com no máximo 3 palavras por vez.' },
  { id: 'pg3', palavra: 'BIO', reel: 'Reels de 14/11', views: '52 mil', foto: IMG('gal-notebook.webp'), titulo: 'Bio de creator que marca entende', texto: 'Escreva 3 opções de bio de Instagram pra uma creator UGC do nicho [nicho]. Até 150 caracteres, dizendo o que ela entrega pra marca, sem emoji demais.' },
  { id: 'pg4', palavra: 'CACHE', reel: 'Reels de 07/11', views: '98 mil', foto: IMG('mesa-0457.webp'), titulo: 'Quanto cobrar pelo primeiro vídeo', texto: 'Sou creator UGC iniciante. Me ajude a montar uma tabela de preço simples: 1 vídeo, pacote de 3, e quanto somar se a marca quiser usar em anúncio.' },
];

// Leva Junto: níveis de quem indica
const NIVEIS = [
  { n: 1, nome: 'Semente', meta: 1, premio: 'seu primeiro link compartilhado' },
  { n: 2, nome: 'Madrinha', meta: 3, premio: 'selo no perfil e destaque na comunidade' },
  { n: 3, nome: 'Embaixadora', meta: 10, premio: 'um módulo de graça à sua escolha' },
  { n: 4, nome: 'Sócia', meta: 25, premio: 'sua parte sobe pra 40%' },
];


// Depoimentos e nota de cada módulo (aparecem na página de venda do Desbloquear)
const DEPOIMENTOS = {
  edicao: { nota: 4.9, avaliacoes: 70, lista: [['Ana Souza', 'cara-03.webp', 'Eu levava 3 horas por vídeo. Hoje mando o bruto pro Claude e em 20 minutos está pronto.'], ['Bia Lima', 'cara-07.webp', 'A aula de legenda sozinha já pagou o módulo. A marca elogiou o primeiro vídeo.']] },
  portfolio: { nota: 4.9, avaliacoes: 112, lista: [['Júlia R.', 'cara-01.webp', 'Fiz o portfólio no dia 2 da imersão e fechei a primeira marca na mesma semana.'], ['Carol M.', 'cara-09.webp', 'Nunca imaginei ter um site com domínio meu. Ficou lindo.']] },
  admin: { nota: 4.8, avaliacoes: 38, lista: [['Paula S.', 'cara-05.webp', 'Agora eu sei quem está me devendo sem abrir 5 planilhas.']] },
  direct: { nota: 4.7, avaliacoes: 41, lista: [['Duda F.', 'cara-11.webp', 'Coloquei a automação num Reels e entraram 300 pessoas na minha lista.']] },
  fechamentos: { nota: 4.9, avaliacoes: 54, lista: [['Lívia T.', 'cara-03.webp', 'Mandei o e-mail do modelo pra 20 marcas e 4 responderam.']] },
};

// Agenda de lives
const LIVES = [
  { id: 'l1', titulo: 'Revisão ao vivo dos vídeos das alunas', quando: 'qui, 04/12 · 20h', dia: 4, quem: 'Lara Dam', produto: 'edicao' },
  { id: 'l2', titulo: 'Plantão de dúvidas: portfólio', quando: 'ter, 09/12 · 19h', dia: 9, quem: 'Lara Dam', produto: 'portfolio' },
  { id: 'l3', titulo: 'Convidada: tráfego pago pra creators', quando: 'qua, 17/12 · 20h', dia: 17, quem: 'Convidada', produto: null },
];

// Plano anual com tudo liberado
const PLANO_ANUAL = { nome: 'Central Completa', preco: 1497, parcela: 'ou 12x de R$ 154,80', inclui: ['Todos os módulos de hoje', 'Todo módulo novo que sair em 2027', 'Lives mensais e revisões', 'Certificados de tudo'] };
