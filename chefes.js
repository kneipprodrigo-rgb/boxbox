/* ===================== MODO MARCA: o dono e os chefes de equipe =====================
   Você é o dono: dinheiro, patrocínio, sócios, banco, projeto F1 e a escolha dos chefes.
   Cada equipe da marca (F3, F2, F1) tem um chefe, com estilo e atributos próprios. Ele indica os pilotos,
   recomenda renovar ou não os contratos, pede investimentos na estrutura e decide sozinho as questões
   esportivas que não custam dinheiro; as que custam chegam para a sua aprovação.
   Recusar demais deixa o chefe insatisfeito, e ele pode pedir demissão. */

const ESTILOS_CHEFE = {
  jovens: ['Aposta em jovens', 'prefere pilotos novos, com margem para crescer'],
  experientes: ['Confia na experiência', 'prefere pilotos prontos, que somam pontos já'],
  caixa: ['Olho no caixa', 'prefere pilotos que trazem patrocínio e segura gastos'],
  equilibrio: ['Equilibrado', 'pesa ritmo, idade e dinheiro por igual'],
};
const ATRIB_CHEFE = [
  ['olho', 'Olho para talento', 'acerta mais nas indicações de pilotos'],
  ['negoc', 'Negociação', 'pilotos pagantes trazem mais e as estrelas cobram menos'],
  ['tec', 'Gestão técnica', 'carro mais rápido e pedidos de investimento mais certeiros'],
  ['lider', 'Liderança', 'equipe mais unida e chefe mais paciente com recusas'],
];
const DIRETRIZES = { resultado: ['Resultado', 'o melhor piloto que der para pagar'], equilibrio: ['Equilíbrio', 'bons pilotos sem apertar o caixa'], caixa: ['Caixa', 'pilotos que trazem patrocínio'] };
const BIO_CHEFE = [['ex-piloto da F3'], ['ex-engenheiro de corrida', 'ex-engenheira de corrida'], ['veio da Fórmula E'], ['ex-diretor de equipe no kart', 'ex-diretora de equipe no kart'], ['ex-chefe de mecânicos'], ['veio do endurance'], ['ex-estrategista da F2'], ['ex-piloto de turismo'], ['ex-diretor técnico', 'ex-diretora técnica']];
const ESCALA_DIN = { base: 1000, acesso: 1500, mundial: 6000 };
const PITCH_EST = {
  eng: 'Quero reforçar a engenharia: com mais gente olhando os dados, o acerto melhora em todas as pistas.',
  box: 'Nossas paradas estão lentas e o carro quebra mais do que devia. Quero reforçar a equipe de box.',
  sim: 'Um simulador melhor deixa os pilotos prontos antes de cada etapa. É o que mais falta hoje.',
  fab: 'A fábrica e o túnel de vento definem o carro do ano que vem. Se não investirmos agora, ficamos para trás.',
};
// quem decide cada pergunta da temporada: o chefe sozinho, o chefe com a sua aprovação (custa dinheiro) ou você
const QUEM_DECIDE = { sim: 'aprova', chuva: 'aprova', mecanico: 'aprova', motor: 'aprova', pacote: 'aprova', jovens: 'chefe', batida: 'chefe', briga: 'chefe', ousadia: 'chefe' };
const CUSTO_PERG = { sim: 60, chuva: 50, mecanico: 70, motor: 90 };

// Chefes reais da F1 e da F2 em dezembro de 2026 (fontes: formula1.com, The Race, Motorsport, sites das equipes) e nomes
// conhecidos que estão fora das equipes. Os atributos e o estilo são estimativas do jogo; a F3 só tem chefes fictícios.
// [nome, sobrenome, país, ano de nascimento (null se não confirmado), nível, equipe (null = livre), histórico, olho, negociação, técnica, liderança, estilo, extras]
const CHEFES_REAIS = [
  ['Toto', 'Wolff', 'AUT', 1972, 'mundial', 'Mercedes', 'chefe e sócio da Mercedes desde 2013', 5, 5, 4, 5, 'jovens', { fixo: 1, fama: 2 }],
  ['Frédéric', 'Vasseur', 'FRA', 1968, 'mundial', 'Ferrari', 'chefe da Ferrari; fundou a ART Grand Prix', 5, 4, 4, 4, 'experientes', { fama: 1 }],
  ['Andrea', 'Stella', 'ITA', 1971, 'mundial', 'McLaren', 'chefe da McLaren desde 2023', 4, 3, 5, 5, 'equilibrio', { fama: 1 }],
  ['Laurent', 'Mekies', 'FRA', 1977, 'mundial', 'Red Bull Racing', 'chefe da Red Bull desde julho de 2025', 4, 3, 5, 4, 'jovens', {}],
  ['Alan', 'Permane', 'GBR', null, 'mundial', 'Racing Bulls', 'chefe da Racing Bulls; no paddock desde 1989, quando entrou na Benetton', 4, 3, 4, 4, 'jovens', {}],
  ['Flavio', 'Briatore', 'ITA', 1950, 'mundial', 'Alpine', 'comanda a Alpine como conselheiro executivo; campeão com Benetton e Renault', 5, 5, 2, 4, 'caixa', { fama: 2 }],
  ['Ayao', 'Komatsu', 'JPN', 1976, 'mundial', 'Haas', 'chefe da Haas desde 2024', 3, 3, 4, 4, 'equilibrio', {}],
  ['Mattia', 'Binotto', 'ITA', 1969, 'mundial', 'Audi', 'chefe do projeto Audi e, desde março de 2026, chefe da equipe; ex-chefe da Ferrari', 3, 3, 5, 3, 'experientes', { fama: 1 }],
  ['James', 'Vowles', 'GBR', 1979, 'mundial', 'Williams', 'chefe da Williams desde 2023; ex-estrategista da Mercedes', 4, 3, 4, 4, 'jovens', {}],
  ['Adrian', 'Newey', 'GBR', 1958, 'mundial', 'Aston Martin', 'projetista campeão por Williams, McLaren e Red Bull; chefe e sócio técnico da Aston Martin', 3, 2, 5, 3, 'experientes', { fama: 2 }],
  ['Marcin', 'Budkowski', 'POL', null, 'mundial', 'Cadillac', 'chefe da Cadillac desde agosto de 2026; ex-diretor executivo da Alpine', 3, 3, 4, 3, 'experientes', {}],
  ['Christian', 'Horner', 'GBR', 1973, 'mundial', null, 'chefe da Red Bull de 2005 a 2025, com oito títulos de pilotos', 5, 5, 3, 5, 'equilibrio', { fama: 2 }],
  ['Jonathan', 'Wheatley', 'GBR', null, 'mundial', null, 'deixou a Audi em março de 2026; antes, quase 19 anos na Red Bull', 3, 3, 4, 4, 'equilibrio', {}],
  ['Graeme', 'Lowdon', 'GBR', null, 'mundial', null, 'primeiro chefe da Cadillac, até agosto de 2026; antes, Marussia', 3, 4, 3, 3, 'caixa', {}],
  ['Guenther', 'Steiner', 'ITA', 1965, 'mundial', null, 'chefe da Haas de 2016 a 2023', 3, 4, 3, 3, 'caixa', { fama: 1 }],
  ['Andreas', 'Seidl', 'GER', 1976, 'mundial', null, 'ex-chefe da McLaren e ex-CEO da Sauber', 4, 3, 4, 4, 'equilibrio', {}],
  ['Cyril', 'Abiteboul', 'FRA', 1977, 'mundial', null, 'ex-chefe da Renault na F1', 3, 3, 4, 3, 'equilibrio', {}],
  ['Otmar', 'Szafnauer', 'USA', 1964, 'mundial', null, 'ex-chefe da Racing Point e da Alpine', 3, 4, 3, 3, 'equilibrio', {}],
  ['Claire', 'Williams', 'GBR', 1976, 'mundial', null, 'ex-vice-chefe da Williams, a equipe da família', 3, 4, 2, 3, 'caixa', { fem: 1 }],
  ['Monisha', 'Kaltenborn', 'AUT', 1971, 'mundial', null, 'ex-chefe da Sauber, a primeira mulher a comandar uma equipe de F1', 3, 4, 3, 3, 'caixa', { fem: 1 }],
  ['Ross', 'Brawn', 'GBR', 1954, 'mundial', null, 'campeão em 2009 como dono da Brawn GP; ex-diretor técnico da Ferrari', 4, 4, 5, 5, 'experientes', { fama: 2 }],
  ['Adrián', 'Campos Jr.', 'ESP', null, 'acesso', 'Campos Racing', 'chefe da Campos Racing, equipe fundada pelo pai', 4, 4, 3, 4, 'jovens', {}],
  ['James', 'Robinson', 'GBR', null, 'acesso', 'Invicta Racing', 'CEO e chefe da Invicta, campeã de equipes em 2024 e 2025', 4, 4, 3, 3, 'equilibrio', {}],
  ['Sander', 'Dorsman', 'NED', null, 'acesso', 'MP Motorsport', 'chefe da MP Motorsport, onde trabalha há mais de 20 anos', 4, 3, 3, 4, 'jovens', {}],
  ['Benn', 'Huntingford', 'GBR', null, 'acesso', 'Rodin Motorsport', 'diretor esportivo da Rodin Motorsport', 3, 3, 3, 3, 'equilibrio', {}],
  ['Sébastien', 'Philippe', 'FRA', 1975, 'acesso', 'ART Grand Prix', 'comanda a ART Grand Prix desde 2014', 4, 3, 4, 3, 'experientes', {}],
  ['Charles', 'Pic', 'FRA', 1990, 'acesso', 'DAMS Lucas Oil', 'ex-piloto de F1, dono e chefe da DAMS', 3, 4, 3, 3, 'caixa', {}],
  ['Giacomo', 'Ricci', 'ITA', null, 'acesso', 'Trident', 'gerente da Trident desde 2014; ex-piloto da GP2', 3, 3, 3, 3, 'equilibrio', {}],
  ['Oliver', 'Oakes', 'GBR', 1988, 'acesso', 'Hitech', 'fundador da Hitech; foi chefe da Alpine na F1 até 2025', 4, 4, 3, 3, 'jovens', {}],
  ['Stephen', 'Mitas', '', null, 'acesso', 'Prema Racing', 'engenheiro, CEO e chefe da Prema desde 2026', 3, 3, 4, 3, 'equilibrio', {}],
  ['Morne', 'Reinecke', '', null, 'acesso', 'AIX Racing', 'CEO e chefe da AIX Racing', 2, 4, 2, 3, 'caixa', {}],
  ['Brad', 'Joyce', 'GBR', 1970, 'acesso', 'Van Amersfoort Racing', 'chefe da Van Amersfoort desde 2024; ex-engenheiro de corrida na F1', 3, 3, 4, 3, 'equilibrio', {}],
  ['René', 'Rosin', '', null, 'acesso', null, 'ex-chefe da Prema, que levou Leclerc, Piastri e Antonelli à F1', 5, 4, 4, 4, 'jovens', { fama: 1 }],
];
const nomeCh = ch => `${ch.nome} ${ch.sob}`;
const iniciais = ch => (ch.nome[0] + ch.sob[0]).toUpperCase();
const somaChefe = ch => ch.olho + ch.negoc + ch.tec + ch.lider;
const ehMeu = p => !!(p.eq && G.E[p.eq] && G.E[p.eq].marca);
// concordância: chefe (ch.fem) e piloto (nome feminino da lista de nomes do país)
const pilFem = p => !!(p && NOMES[p.nac] && NOMES[p.nac][2] && NOMES[p.nac][2].includes(p.nome));
const gen = (fem, m, f) => fem ? f : m;
function humorTxt(h, fem) { return (h >= 75 ? 'Motivad' : h >= 55 ? 'Satisfeit' : h >= 35 ? 'Desconfiad' : 'Insatisfeit') + (fem ? 'a' : 'o'); }
function humorCor(h) { return h >= 55 ? '#29c46f' : h >= 35 ? '#ffb000' : '#ff5a4f'; }

/* ---------- o mundo dos chefes: quem não trabalha para você (empregados nas equipes da IA ou livres) ---------- */
const poolChefes = () => (G.chefesMundo ??= []);
const getCh = id => poolChefes().find(c => c.id === id);
// liga os chefes reais às equipes da F1 e da F2 do mundo da marca
function iniciaChefesMundo() {
  const pool = poolChefes();
  for (const [nome, sob, nac, nasc, nivel, eqNome, bio, olho, negoc, tec, lider, estilo, x] of CHEFES_REAIS) {
    const ch = { id: nid('c'), nome, sob, nac, idade: nasc ? G.ano - nasc : null, nivel, bio, olho, negoc, tec, lider, estilo, humor: 70, recusas: 0, anos: 2, real: 1, eq: null, ...x };
    const e = eqNome && Object.values(G.E).find(t => t.cat === nivel && t.nome === eqNome && !t.marca);
    if (e) { ch.eq = e.id; e.chefe = nomeCh(ch); e.chefeId = ch.id; }
    pool.push(ch);
  }
}
const salDe = (ch, cat) => { const q = cat === 'mundial' ? 100 : 10; return Math.round(salarioChefe(ch, cat) * (1 + 0.25 * (ch.fama || 0)) / q) * q; };
// quanto a equipe da IA cobra para liberar o chefe dela
const liberacao = ch => { const e = ch.eq && G.E[ch.eq]; return e ? Math.round(salDe(ch, e.cat) * (e.cat === 'mundial' ? 1 : 0.8) / 10) * 10 : 0; };
// quem serve para cada categoria: chefes de F1 aceitam a F2 (menos os mais famosos); os melhores da F2 podem subir para a F1
const nivelServe = (c, cat) => c.nivel === cat || (cat === 'acesso' && c.nivel === 'mundial' && !c.fama) || (cat === 'mundial' && c.nivel === 'acesso' && somaChefe(c) >= 14);
// uma equipe da IA perdeu o chefe: entra alguém livre ou um nome novo, fictício
function substituiChefeIA(e, sai) {
  const pool = poolChefes();
  const livres = pool.filter(c => !c.eq && !c.fim && c !== sai && nivelServe(c, e.cat) && c.nivel !== 'base').map(c => [c, somaChefe(c) + rnd(-2, 2)]).sort((a, b) => b[1] - a[1]);
  let novo = livres.length && R() < 0.75 ? pick(livres.slice(0, 3))[0] : null;
  if (!novo) { novo = geraChefe(e.cat); novo.idade = rint(38, 52); pool.push(novo); }
  novo.eq = e.id; e.chefe = nomeCh(novo); e.chefeId = novo.id;
  return novo;
}
// fim de ano: chefes envelhecem, alguns se aposentam e as equipes da IA que vão mal trocam de chefe
function mundoChefesAno(out) {
  const pool = poolChefes(), notas = [];
  for (const c of pool) if (c.idade) c.idade++;
  for (const c of pool) {
    if (c.fim) continue;
    const p = c.idade ? (c.idade >= 70 ? 0.45 : c.idade >= 65 ? (c.eq ? 0.12 : 0.3) : c.idade >= 60 ? 0.03 : 0.004) : (c.eq ? 0.006 : 0.04);
    if (R() >= p) continue;
    c.fim = G.ano;
    if (c.eq && G.E[c.eq]) { const e = G.E[c.eq]; c.eq = null; const n = substituiChefeIA(e, c); if (c.real || n.real) notas.push(`${nomeCh(c)} se aposenta. ${nomeCh(n)} assume a ${e.nome}.`); }
    else if (c.real) notas.push(`${nomeCh(c)} anuncia que não volta mais a comandar equipes.`);
  }
  for (const cat of ['mundial', 'acesso']) {
    const te = out.tabelas[cat].equipes, n = te.length;
    te.forEach((x, i) => {
      const e = G.E[x.e.id]; if (!e || e.marca || !e.chefeId) return;
      const ch = getCh(e.chefeId); if (!ch || ch.fixo || ch.fim) return;
      if (R() >= (i >= n - 3 ? 0.25 : 0.05)) return;
      ch.eq = null;
      const novo = substituiChefeIA(e, ch);
      if (ch.real || novo.real) notas.push(`A ${e.nome} troca de chefe: sai ${nomeCh(ch)}, entra ${nomeCh(novo)}.`);
    });
  }
  // a lista não cresce para sempre: saem aposentados antigos e fictícios livres sobrando
  const livresFic = pool.filter(c => !c.eq && !c.real && !c.fim).sort((a, b) => somaChefe(b) - somaChefe(a));
  const sobra = new Set(livresFic.slice(24));
  G.chefesMundo = pool.filter(c => !sobra.has(c) && !(c.fim && c.fim < G.ano - 1));
  return notas;
}

/* ---------- geração e mercado ---------- */
function nomeChefe() {
  let nac, nome, sob, k = 0;
  let fem;
  do { nac = sorteiaPais(); const [fs, ls, ff] = NOMES[nac]; fem = !!ff && R() < 0.25; nome = fem ? pick(ff) : pick(fs); sob = pick(ls); }
  while (_nomes.has(nome + ' ' + sob) && ++k < 30);
  _nomes.add(nome + ' ' + sob);
  return { nome, sob, nac, fem };
}
function salarioChefe(ch, cat) {
  const x = somaChefe(ch) - 8;
  if (cat === 'mundial') return Math.round((1200 + x * 330) / 100) * 100;
  if (cat === 'acesso') return Math.round((120 + x * 20) / 10) * 10;
  return Math.round((60 + x * 11) / 10) * 10;
}
function geraChefe(cat, ext = {}) {
  const n = ext.nome ? { nome: ext.nome, sob: ext.sob, nac: ext.nac || '', fem: /a$/.test(ext.nome) } : nomeChefe();
  const media = { base: 2.3, acesso: 2.8, mundial: 3.3 }[cat];
  const at = () => clamp(Math.round(media + rnd(-1.6, 1.9)), 1, 5);
  const ch = { id: nid('c'), ...n, idade: rint(33, 61), nivel: cat, eq: null, estilo: pick(Object.keys(ESTILOS_CHEFE)), olho: at(), negoc: at(), tec: at(), lider: at(), humor: 70, recusas: 0, bio: ext.bio || (b => b[n.fem && b[1] ? 1 : 0])(pick(BIO_CHEFE)), anos: rint(1, 3) };
  ch.sal = salarioChefe(ch, cat);
  return ch;
}
// candidatos a chefe de uma equipe (guardados por ano). F1 e F2: chefes livres (muitos reais), um ou dois que dá para tirar de
// equipes da IA pagando a liberação e nomes novos, fictícios. F3: só fictícios. O chefe da equipe comprada entra primeiro.
function mercadoChefes(cat) {
  const m = MK(), pool = poolChefes(); m.mercChefes ??= {};
  const mc = m.mercChefes[cat];
  const ok = c => c && !c.fim && (!c.eq || (G.E[c.eq] && !G.E[c.eq].marca));
  if (mc && mc.ano === G.ano && mc.ids) { const L = mc.ids.map(getCh).filter(ok); if (L.length >= 2) return L; }
  const L = [], usa = c => { if (ok(c) && !L.includes(c)) L.push(c); }, e = eqMarca(cat);
  if (e && e.chefeAntesId) usa(getCh(e.chefeAntesId));
  else if (e && e.chefeAntes && !(mc && mc.ano === G.ano)) {
    const [nome, ...resto] = e.chefeAntes.split(' ');
    const ch = geraChefe(cat, { nome, sob: resto.join(' ') || nome, bio: `chefe da ${e.antes} antes da compra` }); pool.push(ch); usa(ch);
  }
  const livres = pool.filter(c => !c.eq && !c.fim && (cat === 'base' ? c.nivel === 'base' : c.nivel !== 'base' && nivelServe(c, cat)))
    .map(c => [c, somaChefe(c) + rnd(-3, 3) + (c.real ? 2 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, cat === 'base' ? 1 : 3);
  livres.forEach(x => usa(x[0]));
  if (cat !== 'base') pool.filter(c => c.eq && G.E[c.eq] && !G.E[c.eq].marca && !c.fixo && !c.fim && (G.E[c.eq].cat === cat || (cat === 'mundial' && G.E[c.eq].cat === 'acesso' && somaChefe(c) >= 14)))
    .sort(() => R() - 0.5).slice(0, 2).forEach(usa);
  while (L.length < (cat === 'base' ? 4 : 5)) { const ch = geraChefe(cat); pool.push(ch); usa(ch); }
  m.mercChefes[cat] = { ano: G.ano, ids: L.map(c => c.id) };
  return L;
}

/* ---------- efeito do chefe na equipe ---------- */
function bonusChefe(cat) {
  const m = MK(); if (!m.chefes) return 0;
  const ch = m.chefes[cat], k = cat === 'mundial' ? 1.6 : 1;
  return Math.round((ch ? (ch.tec - 3) * 0.3 + (ch.lider - 3) * 0.12 : -0.8) * k * 100) / 100;
}
// recalcula o desempenho da equipe (fora da temporada) e guarda quanto dele veio do chefe
function poePerf(cat) { const e = eqMarca(cat); if (!e) return; e.perf = perfMarca(cat); e.bonusCh = bonusChefe(cat); }
// durante a temporada, troca de chefe só mexe na parte do desempenho que vem dele
function ajustaChefePerf(cat) { const e = eqMarca(cat); if (!e) return; const nb = bonusChefe(cat); e.perf += nb - (e.bonusCh || 0); e.bonusCh = nb; }

/* ---------- contratar, demitir, humor ---------- */
function multaChefe(ch) { const anos = Math.max(0, ch.ate - G.ano + (MK().fase === 'temp' ? 0 : 1)); return Math.round(ch.sal * anos * 0.5 / 10) * 10; }
function saiChefe(cat, aposenta) {
  const m = MK(), ch = m.chefes[cat];
  if (ch) { ch.eq = null; ch.humor = 70; ch.recusas = 0; delete ch.ate; if (aposenta) ch.fim = G.ano; if (G.chefesMundo || G.marca) poolChefes().push(ch); }
  m.chefes[cat] = null;
  m.caixaEnt = (m.caixaEnt || []).filter(n => !(n.cat === cat && n.st === 'pend'));
  ajustaChefePerf(cat); aplicaIdentidade();
}
function demiteChefe(cat) {
  const m = MK(), ch = m.chefes[cat]; if (!ch) return;
  const multa = multaChefe(ch);
  m.caixa -= multa;
  saiChefe(cat);
  m.log.push(`${nomeCh(ch)} foi ${gen(ch.fem, 'demitido', 'demitida')} do comando da equipe de ${NOME_CAT[cat]}${multa ? `; a multa do contrato foi de ${fmtUS(multa)}` : ''}.`);
}
function contrataChefe(cat, id) {
  const m = MK(), ch = getCh(id); if (!ch || ch.fim) return false;
  const lib = liberacao(ch);
  if (lib && m.caixa < lib) return false;
  if (m.chefes[cat]) demiteChefe(cat);
  if (ch.eq && G.E[ch.eq]) {
    const e = G.E[ch.eq], n = substituiChefeIA(e, ch);
    m.caixa -= lib;
    m.log.push(`A ${e.nome} liberou ${nomeCh(ch)} por ${fmtUS(lib)}; ${nomeCh(n)} assume o lugar dele lá.`);
  }
  G.chefesMundo = poolChefes().filter(c => c !== ch);
  ch.eq = null; ch.sal = salDe(ch, cat);
  ch.desde = G.ano; ch.ate = G.ano + ch.anos - (m.fase === 'temp' ? 0 : 1); ch.humor = 70; ch.recusas = 0;
  m.chefes[cat] = ch;
  m.caixaEnt = (m.caixaEnt || []).filter(n => !(n.cat === cat && n.st === 'pend'));
  if (m.fase === 'temp') m.caixa -= Math.round(ch.sal / 2);      // o orçamento do ano já estava fechado: meio ano de salário sai na hora
  ajustaChefePerf(cat); aplicaIdentidade();
  m.log.push(`${nomeCh(ch)} é ${gen(ch.fem, 'o novo', 'a nova')} chefe da equipe de ${NOME_CAT[cat]}: contrato até ${ch.ate}, ${fmtUS(ch.sal)} por ano.`);
  if (typeof ganha === 'function') ganha('chefe');
}
function mexeHumor(cat, d) {
  const m = MK(), ch = m.chefes && m.chefes[cat]; if (!ch || !d) return;
  if (d < 0) d *= 1.2 - ch.lider * 0.08;                          // quem tem liderança aguenta mais
  ch.humor = clamp(Math.round(ch.humor + d));
  if (ch.humor <= 12) {
    saiChefe(cat);
    const msg = `${nomeCh(ch)} pediu demissão da equipe de ${NOME_CAT[cat]}. Disse que não tem autonomia para trabalhar.`;
    m.log.push(msg); m.saida = msg;
  }
}

/* ---------- indicações de pilotos ---------- */
function notaChefe(ch, p, cat) {
  const m = MK(), v = valorPiloto(p), a = aporteDe(p, cat), din = a / ESCALA_DIN[cat];
  const ruido = ((hashStr(ch.id + p.id) % 1000) / 1000 - 0.5) * 2 * (5 - ch.olho) * 2.2;   // olho ruim erra a avaliação
  let n = v + ruido + Math.max(0, (p.pot || p.ritmo) - p.ritmo) * 0.06 * ch.olho;
  n += { jovens: (21 - p.idade) * 0.9 + Math.max(0, (p.pot || 0) - p.ritmo) * 0.2, experientes: clamp(p.idade - 21, 0, 10) * 0.6 + (p.cons - 70) * 0.08 + (p.serie ? 3 : 0), caixa: din * 4, equilibrio: din * 1.5 }[ch.estilo] || 0;
  n += { resultado: din * 0.5, equilibrio: din * 2.5, caixa: din * 6 }[(m.dir && m.dir[cat]) || 'equilibrio'];
  if (ehMeu(p)) n += 2 + (ch.estilo === 'jovens' ? 2 : 0);
  if (a < 0 && m.caixa + custosAno().proj + a < 0) n -= 60;      // não indica quem a marca não consegue pagar
  return n;
}
function maisCandidatos(cat) {
  const m = MK();
  for (let i = 0; i < 4; i++) {
    const p = gerarPiloto(cat === 'mundial' ? 'acesso' : cat, cat === 'base' ? rint(16, 19) : rint(19, 24));
    if (cat === 'mundial') p.ritmo = clamp(p.ritmo + 4, 0, 99);
    p.eq = null; p.cand = G.ano; G.P[p.id] = p; m.merc[cat].ids.push(p.id);
  }
}
function candidatosChefe(cat) {
  const m = MK(), e = eqMarca(cat);
  const pend = new Set((m.caixaEnt || []).filter(n => n.st === 'pend' && n.pid).map(n => n.pid));
  const rec = new Set((m.recusados && m.recusados[cat]) || []);
  return mercadoMarca(cat).filter(p => !e.pil.includes(p.id) && !pend.has(p.id) && !rec.has(p.id) && !(ehMeu(p) && ORDEM_CATS.indexOf(p.cat) >= ORDEM_CATS.indexOf(cat)) && p.funcao !== 'reserva' && p.funcao !== 'teste');
}
function indica(cat) {
  const ch = MK().chefes[cat]; if (!ch) return null;
  let L = candidatosChefe(cat);
  if (!L.length) { maisCandidatos(cat); L = candidatosChefe(cat); }
  if (!L.length) return null;
  return L.map(p => [p, notaChefe(ch, p, cat)]).sort((x, y) => y[1] - x[1])[0][0];
}
function argumento(ch, p, cat) {
  const a = aporteDe(p, cat), r = [], e = eqMarca(cat), f = pilFem(p), L = mercadoMarca(cat).filter(x => !e.pil.includes(x.id));
  if (p.serie) r.push(`Vem da ${p.serie}: ${p.serieNota}.`);
  if (ehMeu(p)) r.push(`Já corre pela nossa equipe da ${CATS[p.cat].curto} e está ${gen(f, 'pronto', 'pronta')} para subir.`);
  if (L.length > 2 && L.every(x => x === p || x.ritmo < p.ritmo)) r.push(`É ${gen(f, 'o mais rápido', 'a mais rápida')} entre os que estão no mercado.`);
  if (p.idade <= 19 && (p.pot || 0) - p.ritmo >= 8) r.push(`Tem só ${p.idade} anos e ainda vai crescer muito.`);
  if (p.chuva >= 86) r.push('Na chuva, faz diferença.');
  if (p.cons >= 86) r.push('Quase não erra: soma pontos com regularidade.');
  if (p.pneus >= 86) r.push('Cuida muito bem dos pneus.');
  if (p.idade >= 27 && !p.serie) r.push(`Tem ${p.idade} anos e experiência para puxar a equipe.`);
  if (a > 0 && a / ESCALA_DIN[cat] >= 1.6) r.push(`Traz ${fmtUS(a)} de patrocínio pessoal, o que alivia o caixa.`);
  if (!r.length) r.push(p.ritmo >= CATS[cat === 'mundial' ? 'acesso' : cat].ritmo[1] - 6 ? 'Tem ritmo para brigar lá na frente.' : 'É regular e cabe no orçamento.');
  const v = hashStr(p.id + ch.id) % 3;
  const est = (ch.estilo === 'experientes' && p.idade <= 21) || (ch.estilo === 'jovens' && p.idade >= 25) ? 'equilibrio' : ch.estilo;
  const abre = ch.humor < 35 ? 'Mais uma indicação. Espero que desta vez a gente feche.'
    : p.idade <= 19 && ch.estilo === 'jovens' ? [gen(f, 'Esse garoto é muito bom.', 'Essa garota é muito boa.'), 'Vi de perto e não tenho dúvida.', `${gen(f, 'Esse', 'Essa')} tem futuro.`][v]
    : { jovens: ['Achei alguém com futuro para a vaga.', 'Tenho uma aposta para essa vaga.', 'Esse nome vai crescer com a gente.'], experientes: ['Tenho o nome certo para a vaga.', 'Para essa vaga, quero alguém pronto.', 'Precisamos de pontos já, e esse nome entrega.'], caixa: ['Encontrei uma boa opção, que ainda ajuda nas contas.', 'Esse nome fecha a vaga e o orçamento.', 'Achei alguém que cabe no caixa e anda bem.'], equilibrio: ['Fiz as contas e esse é o meu nome para a vaga.', 'Olhei o mercado inteiro. Minha indicação é esta.', 'Para a vaga, esse é o melhor equilíbrio.'] }[est][v];
  return `${abre} ${r.slice(0, 2).join(' ')}`;
}
function recomendaRenovar(ch, p, cat) {
  const L = candidatosChefe(cat);
  if (!L.length) return true;
  const melhor = Math.max(...L.map(x => notaChefe(ch, x, cat)));
  return notaChefe(ch, p, cat) >= melhor - 2;
}

/* ---------- caixa de entrada: o chefe trabalha e manda os pedidos ---------- */
function notif(o) { const m = MK(); m.caixaEnt ??= []; const n = { id: nid('n'), st: 'pend', ano: G.ano, ...o }; m.caixaEnt.push(n); return n; }
const pendentes = (cat, tipo) => (MK().caixaEnt || []).filter(n => n.st === 'pend' && (!cat || n.cat === cat) && (!tipo || n.tipo === tipo));
function candsReserva() {
  const m = MK();
  m.cands ??= {};
  if (!m.cands.ano || m.cands.ano !== G.ano) {
    const ids = []; for (let i = 0; i < 4; i++) { const p = gerarPiloto('acesso', rint(23, 30)); p.eq = null; p.funcao = 'cand'; p.cand = G.ano; G.P[p.id] = p; ids.push(p.id); }
    m.cands = { ano: G.ano, ids };
  }
  return m.cands.ids.map(piloto).filter(p => p && m.reserva !== p.id && m.teste !== p.id);
}
function chefesTrabalham() {
  const m = MK(); if (m.fase !== 'pre') return;
  m.caixaEnt ??= [];
  const jaFez = (tipo, f) => m.caixaEnt.some(n => n.tipo === tipo && n.ano === G.ano && f(n));
  for (const cat of catsMarca()) {
    const ch = m.chefes[cat], e = eqMarca(cat); if (!ch) continue;
    // o contrato do próprio chefe
    if (ch.ate < G.ano && !jaFez('renchefe', n => n.cat === cat)) {
      const novo = cat === 'mundial' ? Math.round(ch.sal * (ch.humor >= 60 ? 1.1 : 1.25) / 100) * 100 : Math.round(ch.sal * (ch.humor >= 60 ? 1.1 : 1.25) / 10) * 10;
      notif({ tipo: 'renchefe', cat, ch: ch.id, sal: novo, txt: ch.humor >= 50 ? `Meu contrato terminou e quero continuar o trabalho. Proponho mais 2 anos, com salário de ${fmtUS(novo)} por ano.` : `Meu contrato terminou. Só fico por mais 2 anos se o salário subir para ${fmtUS(novo)} por ano.` });
    }
    // renovação dos pilotos
    for (const id of e.pil) {
      const p = piloto(id);
      if (!p.fimContrato || jaFez('renova', n => n.pid === id)) continue;
      const fica = recomendaRenovar(ch, p, cat);
      notif({ tipo: 'renova', cat, ch: ch.id, pid: id, rec: fica ? 0 : 1, txt: fica ? `O contrato de ${nomeP(p)} terminou. Recomendo renovar: ${gen(pilFem(p), 'ele', 'ela')} conhece o carro e a equipe, e no mercado não vi ninguém melhor.` : `O contrato de ${nomeP(p)} terminou. Eu não renovaria: tenho opções melhores no mercado para essa vaga.` });
    }
    // vagas abertas: uma indicação por vaga
    const vagas = CATS[cat].porEq - e.pil.length - pendentes(cat, 'piloto').length;
    for (let i = 0; i < vagas; i++) { const p = indica(cat); if (!p) break; notif({ tipo: 'piloto', cat, ch: ch.id, pid: p.id, txt: argumento(ch, p, cat) }); }
    // investimento na estrutura (um por ano; dois se o chefe for bom de gestão técnica)
    m.pedidos ??= {};
    if ((m.pedidos[cat] || 0) < 1 + (ch.tec >= 4 ? 1 : 0) && !pendentes(cat, 'investe').length) {
      const areas = ['eng', 'sim', 'box', ...(cat === 'mundial' ? ['fab'] : [])].filter(k => m.est[cat][k] < 5);
      const custoDe = k => EST[k].custo[cat] * (m.est[cat][k] + 1);
      if (areas.length) {
        const k = ch.tec >= 4 ? areas.sort((x, y) => (EST[y].perf || 0.5) / custoDe(y) - (EST[x].perf || 0.5) / custoDe(x))[0] : pick(areas);
        const custo = custoDe(k);
        if (m.caixa >= custo * (ch.estilo === 'caixa' ? 2.5 : 1.2)) { m.pedidos[cat] = (m.pedidos[cat] || 0) + 1; notif({ tipo: 'investe', cat, ch: ch.id, area: k, custo, txt: PITCH_EST[k] }); }
      }
    }
  }
  // reserva e piloto de testes: quem pede é o chefe da categoria mais alta da marca
  const top = catAlvo(), chT = m.chefes[top];
  if (!chT) return;
  const f1 = !!m.eqs.mundial;
  const melhorCand = () => candsReserva().sort((a, b) => valorPiloto(b) - valorPiloto(a))[0];
  if (!m.reserva && (f1 || chT.lider >= 4) && !pendentes(null, 'reserva').length && !jaFez('reserva', () => true)) {
    const p = melhorCand(), custo = f1 ? 1200 : 200;
    if (p) notif({ tipo: 'reserva', cat: top, ch: chT.id, pid: p.id, custo, txt: f1 ? `Na F1, o reserva é obrigatório. Indico ${nomeP(p)}: está ${gen(pilFem(p), 'pronto', 'pronta')} para assumir o carro se precisarmos.` : `Ter um reserva pronto passa profissionalismo e salva pontos quando alguém se machuca. Indico ${nomeP(p)}.` });
  }
  if (!m.teste && chT.tec >= 3 && !pendentes(null, 'teste').length && !jaFez('teste', () => true)) {
    const p = candsReserva().filter(x => !pendentes(null, 'reserva').some(n => n.pid === x.id)).sort((a, b) => b.cons - a.cons)[0], custo = f1 ? 900 : 150;
    if (p) notif({ tipo: 'teste', cat: top, ch: chT.id, pid: p.id, custo, txt: `Quero um piloto de testes e simulador: o acerto melhora em todas as nossas equipes. Indico ${nomeP(p)}, que é muito ${gen(pilFem(p), 'metódico', 'metódica')}.` });
  }
}
function responde(id, i) {
  const m = MK(), n = (m.caixaEnt || []).find(x => x.id === id); if (!n || n.st !== 'pend') return '';
  const ch = m.chefes[n.cat], quem = ch ? ch.nome : 'O chefe';
  let msg = '';
  if (n.tipo === 'piloto') {
    const p = piloto(n.pid), e = eqMarca(n.cat);
    if (i === 0) {
      if (e.pil.length >= CATS[n.cat].porEq) return 'Não há vaga aberta nessa equipe.';
      contrata(n.cat, n.pid); p.indicado = ch ? ch.id : 1; mexeHumor(n.cat, 2);
      msg = `${nomeP(p)} assinou com a ${nomeMarca()} na ${NOME_CAT[n.cat]}: ${txtAporte(p.aporte || 0)} por temporada.`;
    } else {
      ((m.recusados ??= {})[n.cat] ??= []).push(n.pid);
      if (ch) { ch.recusas = (ch.recusas || 0) + 1; mexeHumor(n.cat, -(2 + 3 * ch.recusas)); }
      msg = m.chefes[n.cat] ? `${quem} vai procurar outro nome${m.chefes[n.cat].humor < 35 ? ', mas não gostou nada da recusa' : ''}.` : '';
    }
  } else if (n.tipo === 'renova') {
    const p = piloto(n.pid);
    if (i === 0) { p.contrato = G.ano + 1; p.fimContrato = 0; p.aporte = aporteDe(p, n.cat); msg = `${nomeP(p)} renovou: ${txtAporte(p.aporte)} por temporada.`; }
    else { libera(n.cat, n.pid); msg = `${nomeP(p)} deixa a equipe. ${quem} vai indicar um substituto.`; }
    if (i !== n.rec) mexeHumor(n.cat, -3);
  } else if (n.tipo === 'investe') {
    if (i === 0) {
      if (m.caixa < n.custo) return 'O caixa não cobre esse investimento.';
      m.caixa -= n.custo; m.est[n.cat][n.area]++; poePerf(n.cat); mexeHumor(n.cat, 2);
      msg = `${EST[n.area].nome} da equipe de ${NOME_CAT[n.cat]} no nível ${m.est[n.cat][n.area]}.`;
    } else { mexeHumor(n.cat, -2); msg = `${quem} entendeu, mas vai pedir de novo.`; }
  } else if (n.tipo === 'reserva' || n.tipo === 'teste') {
    if (i === 0) { m[n.tipo] = n.pid; piloto(n.pid).funcao = n.tipo; for (const c of catsMarca()) poePerf(c); mexeHumor(n.cat, 1); msg = `${nomeP(piloto(n.pid))} é ${gen(pilFem(piloto(n.pid)), 'o novo', 'a nova')} piloto ${n.tipo === 'reserva' ? 'reserva' : 'de testes'}: ${fmtUS(n.custo)} por ano.`; }
    else { mexeHumor(n.cat, -1); msg = 'Pedido recusado.'; }
  } else if (n.tipo === 'renchefe') {
    if (i === 0 && ch) { ch.sal = n.sal; ch.ate = G.ano + 1; ch.humor = clamp(ch.humor + 8); msg = `${nomeCh(ch)} renovou até ${ch.ate}, por ${fmtUS(ch.sal)} por ano.`; }
    else if (ch) { saiChefe(n.cat); msg = `${nomeCh(ch)} deixa a equipe de ${NOME_CAT[n.cat]}. Contrate outro chefe.`; m.log.push(msg); }
  }
  if (n.st === 'pend') { n.st = i === 0 ? 'ok' : 'nao'; n.resp = i; }
  salvaMarca();
  return msg;
}

/* ---------- temporada: o chefe decide o esportivo, você aprova o que custa dinheiro ---------- */
const PREF = {
  jovens: (c, ch) => ch.estilo === 'experientes' && ch.tec >= 4 ? 1 : 0,
  batida: (c, ch) => { const r = MK().reserva && piloto(MK().reserva); return r && r.ritmo >= c.p.ritmo - 3 - ch.lider ? 1 : 0; },
  briga: (c, ch) => ch.lider >= 3 ? 0 : 1,
  ousadia: (c, ch) => ch.tec >= 3 ? 1 : 0,
};
const OPINA = {
  pneus: (c, ch) => ch.tec >= 3 ? [1, 'Eu recusaria: um dia de trabalho perdido custa caro na pista.'] : [0, 'Dinheiro bem-vindo. A gente recupera o dia perdido.'],
  influencer: (c, ch) => ch.lider >= 4 ? [0, 'A equipe aguenta a câmera. Pode aceitar.'] : [1, 'Eu preferia o box fechado nesse fim de semana.'],
  kartista: (c, ch) => ch.estilo === 'jovens' ? [0, 'Eu assinaria. Talento assim não aparece todo dia.'] : null,
  pintura: (c, ch) => [0, 'Patrocinador feliz renova. Eu faria.'],
};
function custoPergunta(id, cat) { return id === 'pacote' ? 6000 : CUSTO_PERG[id] ? dinCat(cat, CUSTO_PERG[id]) : 0; }
function recomendaGasto(id, cat, ch) {
  if (id === 'sim' && ch.estilo === 'caixa') return 1;
  return MK().caixa >= custoPergunta(id, cat) * (ch.estilo === 'caixa' ? 3 : 1.5) ? 0 : 1;
}
function decideChefe(q, c) {
  const m = MK(), ch = m.chefes && m.chefes[c.cat];
  let i = ch ? (PREF[q.id] ? PREF[q.id](c, ch) : 0) : q.ops.length - 1;   // sem chefe, o interino escolhe o caminho mais cauteloso
  if (q.ops[i].off && q.ops[i].off()) i = i ? 0 : 1;
  const op = q.ops[i], escolha = op.t(c), res = op.f(c), quem = ch ? nomeCh(ch) : 'O chefe interino';
  m.log.push(`${quem} (${CATS[c.cat].curto}) decidiu: ${escolha}. ${res}`);
  return { cat: c.cat, quem, txt: q.txt(c), escolha, res };
}
// prepara a pergunta para a tela: de quem é a decisão e o que o chefe recomenda
function anotaPergunta(pg) {
  const m = MK(), ch = m.chefes && m.chefes[pg.cat], q = PERGUNTAS.find(x => x.id === pg.id), c = { cat: pg.cat, p: piloto(pg.pid) };
  pg.quem = QUEM_DECIDE[pg.id] === 'aprova' && ch ? 'aprova' : 'dono';
  if (pg.quem === 'aprova') { pg.rec = recomendaGasto(pg.id, pg.cat, ch); pg.fala = pg.rec === 0 ? 'Recomendo aprovar.' : 'Com o caixa como está, eu seguraria esse gasto.'; }
  else if (ch && OPINA[pg.id]) { const o = OPINA[pg.id](c, ch); if (o) { pg.rec = o[0]; pg.fala = o[1]; } }
  if (ch) pg.ch = ch.id;
  return pg;
}
// comentário do chefe depois de cada bloco
function comentaBloco(cat, x) {
  const m = MK(), ch = m.chefes && m.chefes[cat]; if (!ch) return '';
  const esp = (m.espPos && m.espPos[cat]) || x.posEq, d = esp - x.posEq;
  const areas = ['eng', 'sim', 'box'].filter(k => m.est[cat][k] < 5).sort((a, b) => m.est[cat][a] - m.est[cat][b]);
  const k = (m.bloco || 0) % 3;
  const t = d >= 2 ? ['Estamos acima do esperado. Carro e pilotos estão encaixando.', 'Melhor do que a gente imaginava. Vamos manter o foco.', 'A equipe está rendendo além do carro. Orgulho desse grupo.'][k]
    : d >= -1 ? ['Dentro do esperado. Dá para buscar mais no próximo bloco.', 'Estamos onde o carro permite. Agora é lapidar os detalhes.', 'Nem mais, nem menos do que o esperado. Seguimos trabalhando.'][k]
    : areas.length ? [`Abaixo do esperado. Precisamos de reforço: ${EST[areas[0]].nome.toLowerCase()}.`, `Ainda abaixo do que eu queria. O ponto fraco continua sendo: ${EST[areas[0]].nome.toLowerCase()}.`, 'Não está saindo como planejei. Os pilotos precisam errar menos.'][k] : 'Abaixo do esperado. Os pilotos precisam render mais.';
  return `<p class="ch-fala"><b>${esc(nomeCh(ch))}</b> <span>chefe na ${CATS[cat].curto}</span> "${esc(t)}"</p>`;
}

/* ---------- migração de marcas salvas antes dos chefes ---------- */
function migraMarca() {
  const m = MK(); if (!m) return;
  if (!G.chefesMundo) iniciaChefesMundo();
  if (m.chefes) return;
  m.chefes = { base: null, acesso: null, mundial: null }; m.dir = { base: 'equilibrio', acesso: 'equilibrio', mundial: 'resultado' }; m.caixaEnt = []; m.v = 2;
  const nomes = [];
  for (const c of catsMarca()) {
    const ch = geraChefe(c); ch.desde = G.ano; ch.ate = G.ano + 1; ch.humor = 65;
    m.chefes[c] = ch; nomes.push(`${nomeCh(ch)} (${CATS[c].curto})`);
    const e = eqMarca(c); e.bonusCh = 0; ajustaChefePerf(c);
  }
  aplicaIdentidade();
  m.log.push(`A marca agora tem um chefe em cada equipe: ${nomes.join(', ')}. Eles indicam os pilotos e pedem investimentos; o dinheiro continua com você.`);
  salvaMarca();
}

/* =====================  TELAS  ===================== */
function cardChefe(ch, cat, { botao = '', compacto = false } = {}) {
  const est = ESTILOS_CHEFE[ch.estilo], sal = ch.ate ? ch.sal : salDe(ch, cat), emp = !ch.ate && ch.eq && G.E[ch.eq];
  return `<div class="ch-card" style="--c:${CATS[cat].cor}"><div class="ch-av" aria-hidden="true">${esc(iniciais(ch))}</div>
    <div class="ch-info"><div class="ch-nome"><b>${esc(nomeCh(ch))}</b><span class="chip" title="${esc(est[1])}">${est[0]}</span></div>
      <small>${ch.nac ? esc(ch.nac) + ' · ' : ''}${ch.idade ? ch.idade + ' anos · ' : ''}${esc(ch.bio)} · ${fmtUS(sal)} por ano${ch.ate ? ` · contrato até ${ch.ate}` : ` · contrato de ${ch.anos} ano${ch.anos > 1 ? 's' : ''}`}</small>
      ${emp ? `<small class="ch-emp">Hoje na ${esc(emp.nome)}: a equipe cobra ${fmtUS(liberacao(ch))} para liberar</small>` : ''}
      <dl class="ch-at">${ATRIB_CHEFE.map(([k, n, d]) => `<div title="${esc(d)}"><dt>${n}</dt><dd>${estrelas(ch[k])}</dd></div>`).join('')}</dl>
      ${ch.ate && !compacto ? `<div class="ch-humor"><span>Satisfação</span>${barra(ch.humor, humorCor(ch.humor), 'Satisfação do chefe')}<b style="color:${humorCor(ch.humor)}">${humorTxt(ch.humor, ch.fem)}</b></div>` : ''}</div>
    ${botao ? `<div class="ch-bt">${botao}</div>` : ''}</div>`;
}
function painelContrata(cat, rotulo) {
  const L = mercadoChefes(cat), atual = MK().chefes[cat];
  return `<div class="ch-merc">${L.map(ch => { const lib = liberacao(ch); return cardChefe(ch, cat, { compacto: true, botao: `<button class="bt mini am" data-chefe="${cat}:${ch.id}" type="button" ${lib && MK().caixa < lib ? 'disabled' : ''}>${atual ? 'Contratar no lugar' : 'Contratar'}${lib ? `<small>liberação ${fmtUS(lib)}</small>` : ''}</button>` }); }).join('')}</div>${rotulo ? `<p class="nota">${rotulo}</p>` : ''}`;
}
function ligaContrata(raiz, volta) {
  raiz.querySelectorAll('[data-chefe]').forEach(b => b.onclick = () => {
    const [cat, id] = b.dataset.chefe.split(':'), m = MK();
    if (m.chefes[cat] && !confirm(`Demitir ${nomeCh(m.chefes[cat])} e contratar outro chefe? A multa é de ${fmtUS(multaChefe(m.chefes[cat]))}.`)) return;
    contrataChefe(cat, id); salvaMarca(); SOM.toca && SOM.toca('ok'); volta();
  });
}
function msgCaixa(n) {
  const m = MK(), ch = m.chefes[n.cat];
  const tit = { piloto: 'Indicação de piloto', renova: 'Renovação de contrato', investe: 'Pedido de investimento', reserva: 'Piloto reserva', teste: 'Piloto de testes', renchefe: 'Contrato do chefe' }[n.tipo];
  let extra = '', bts = [];
  if (n.tipo === 'piloto' || n.tipo === 'renova') {
    const p = piloto(n.pid), e = eqMarca(n.cat), a = aporteDe(p, n.cat);
    const onde = n.tipo === 'renova' ? 'renova por mais dois anos' : p.eq ? (G.E[p.eq].marca ? `hoje na sua equipe da ${CATS[p.cat].curto}` : `hoje na ${esc(equipe(p.eq).nome)}, multa de ${fmtUS(n.cat === 'mundial' ? 1500 : 150)}`) : 'livre no mercado';
    extra = `<div class="cx-pil">${cartaPiloto(p, e)}<div>${linhaPiloto(p)}<p class="cx-din"><b>${txtAporte(a)}</b> por temporada<small>${onde}</small></p></div></div>`;
    bts = n.tipo === 'piloto' ? ['Contratar', 'Pedir outra indicação'] : ['Renovar', 'Deixar sair'];
  }
  if (n.tipo === 'investe') { extra = `<p class="cx-din"><b>${fmtUS(n.custo)}</b> · ${EST[n.area].nome} do nível ${m.est[n.cat][n.area]} para o ${m.est[n.cat][n.area] + 1}<small>${EST[n.area].txt} · caixa hoje: ${fmtUS(m.caixa)}</small></p>`; bts = [`Aprovar · ${fmtUS(n.custo)}`, 'Recusar']; }
  if (n.tipo === 'reserva' || n.tipo === 'teste') { const p = piloto(n.pid); extra = `<div class="cx-pil">${linhaPiloto(p)}<p class="cx-din"><b>${fmtUS(n.custo)}</b> por ano</p></div>`; bts = ['Contratar', 'Recusar']; }
  if (n.tipo === 'renchefe') bts = [`Renovar · ${fmtUS(n.sal)}/ano`, 'Deixar sair'];
  const rec = n.rec !== undefined ? n.rec : 0;
  const off0 = n.tipo === 'investe' && m.caixa < n.custo;
  return `<article class="cx-msg" style="--c:${CATS[n.cat].cor}"><div class="ch-av" aria-hidden="true">${ch ? esc(iniciais(ch)) : '?'}</div>
    <div class="cx-corpo"><header><b>${ch ? esc(nomeCh(ch)) : 'Chefe'}</b><span>chefe na ${CATS[n.cat].curto}</span><em>${tit}</em></header>
      <p class="cx-fala">"${esc(n.txt)}"</p>${extra}
      <div class="acoes">${bts.map((t, i) => `<button class="bt ${i === 0 ? 'am' : 'cl'}" data-resp="${n.id}:${i}" type="button" ${i === 0 && off0 ? 'disabled' : ''}>${t}${(n.tipo === 'renova') && i === rec ? `<small>recomendação ${gen(ch && ch.fem, 'do', 'da')} chefe</small>` : ''}</button>`).join('')}</div></div></article>`;
}
function desenhaCaixa(a, volta) {
  const m = MK();
  chefesTrabalham();
  const sem = catsMarca().filter(c => !m.chefes[c]), pend = pendentes();
  let h = '';
  for (const c of sem) h += `<div class="mk-card ch-falta" style="--c:${CATS[c].cor};margin-top:12px"><span class="k">${NOME_CAT[c]} · equipe sem chefe</span><h3>Contrate o chefe da equipe de ${NOME_CAT[c]}</h3>
    <p class="nota">O chefe indica os pilotos, recomenda renovações, pede investimentos e decide o esportivo durante a temporada. Patrocínio, sócios e dinheiro continuam com você.</p>${painelContrata(c)}</div>`;
  h += `<h3 class="cx-tit">Pedidos dos chefes${pend.length ? ` <span class="chip">${pend.length}</span>` : ''}</h3>`;
  h += pend.length ? `<div class="cx-lista">${pend.map(msgCaixa).join('')}</div>` : `<p class="nota cx-vazio">${sem.length ? 'Os pedidos começam a chegar assim que a equipe tiver um chefe.' : 'Nenhum pedido pendente. Quando abrir uma vaga ou um contrato terminar, o chefe manda uma mensagem aqui.'}</p>`;
  a.innerHTML = h;
  ligaContrata(a, volta);
  a.querySelectorAll('[data-resp]').forEach(b => b.onclick = () => {
    const [id, i] = b.dataset.resp.split(':');
    const msg = responde(id, +i);
    if (+i === 0 && SOM.toca) SOM.toca('ok');
    volta(msg);
  });
}
function desenhaEquipes(a, volta) {
  const m = MK();
  let h = catsMarca().map(c => {
    const e = eqMarca(c), ch = m.chefes[c], dir = (m.dir && m.dir[c]) || 'equilibrio';
    return `<div class="mk-card" style="--c:${CATS[c].cor};margin-top:12px"><span class="k">${NOME_CAT[c]} · desempenho da equipe ${estrelas(estEquipe({ perf: perfMarca(c) }))}</span>
      ${ch ? cardChefe(ch, c, { botao: `<button class="bt mini cl" data-demite="${c}" type="button">Demitir${multaChefe(ch) ? ` · multa ${fmtUS(multaChefe(ch))}` : ''}</button>` }) : `<p class="mk-ruim">Equipe sem chefe. Contrate um na aba Notificações.</p>`}
      <div class="ch-dir"><span>Prioridade para os pilotos</span><span class="chips" role="radiogroup" aria-label="Prioridade da equipe de ${NOME_CAT[c]}">${Object.entries(DIRETRIZES).map(([k, [n, d]]) => `<button class="bt mini ${dir === k ? 'am' : 'cl'}" role="radio" aria-checked="${dir === k}" data-dir="${c}:${k}" type="button" title="${esc(d)}">${n}</button>`).join('')}</span><small class="nota">${esc(DIRETRIZES[dir][1])}. O chefe leva isso em conta nas indicações.</small></div>
      <h4 class="ch-sub">Pilotos · ${e.pil.length}/${CATS[c].porEq}</h4>
      ${e.pil.map(id => { const p = piloto(id), ind = p.indicado && ch && p.indicado === ch.id; return `<div class="mk-seat">${linhaPiloto(p, ` · ${txtAporte(p.aporte || 0)} · contrato até ${p.contrato}${ind ? ` · indicação ${gen(ch.fem, 'do', 'da')} chefe` : ''}`)}</div>`; }).join('') || '<p class="nota">Nenhum piloto ainda.</p>'}
      <h4 class="ch-sub">Estrutura</h4><p class="nota">${['eng', 'box', 'sim', ...(c === 'mundial' ? ['fab'] : [])].map(k => `${EST[k].nome} <b>${m.est[c][k]}/5</b>`).join(' · ')}. Os investimentos chegam como pedidos do chefe.</p>
      ${c === 'mundial' ? `<div class="mk-seat"><span><b>Orçamento da F1</b> · ${fmtUS(m.orcF1)}<small>decisão sua: o teto de gastos é de US$ 215 milhões, e quanto mais perto, mais o carro evolui de um ano para o outro</small></span><span class="chips">${[100000, 140000, 175000, 215000].map(v => `<button class="bt mini ${m.orcF1 === v ? 'am' : 'cl'}" aria-pressed="${m.orcF1 === v}" data-orc="${v}" type="button">${fmtUS(v)}</button>`).join('')}</span></div>` : ''}
      ${ch ? `<details class="ch-outros"><summary>Outros chefes no mercado</summary>${painelContrata(c)}</details>` : ''}
    </div>`;
  }).join('');
  const f1 = !!m.eqs.mundial, atual = (k, txt) => m[k] ? `<div class="mk-seat">${linhaPiloto(piloto(m[k]))}<button class="bt mini cl" data-tira="${k}" type="button">Dispensar</button></div>` : `<p class="nota">${txt}</p>`;
  h += `<div class="mk-grid" style="margin-top:12px"><div class="mk-card"><span class="k">Piloto reserva · ${fmtUS(f1 ? 1200 : 200)}/ano</span>${atual('reserva', 'Nenhum. O chefe indica um quando achar necessário; na F1 ele é obrigatório.')}</div>
    <div class="mk-card"><span class="k">Piloto de testes e simulador · ${fmtUS(f1 ? 900 : 150)}/ano</span>${atual('teste', 'Nenhum. Chefes com boa gestão técnica pedem um.')}</div>
    <div class="mk-card"><span class="k">Academia de pilotos · nível ${m.acad}/5</span><p class="nota">Investimento seu: acelera a evolução dos pilotos de até 25 anos. Custo anual de ${fmtUS(f1 ? 1500 : 120)} por nível.</p>${m.acad < 5 ? `<button class="bt mini am" id="mkAcad" type="button" ${m.caixa < (m.acad + 1) * (f1 ? 4000 : 300) ? 'disabled' : ''}>Abrir mais um nível · ${fmtUS((m.acad + 1) * (f1 ? 4000 : 300))}</button>` : ''}</div></div>`;
  a.innerHTML = h;
  ligaContrata(a, volta);
  a.querySelectorAll('[data-demite]').forEach(b => b.onclick = () => { const c = b.dataset.demite, ch = m.chefes[c]; if (!confirm(`Demitir ${nomeCh(ch)}? A multa é de ${fmtUS(multaChefe(ch))}, e a equipe fica sem chefe até você contratar outro.`)) return; demiteChefe(c); salvaMarca(); volta(); });
  a.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { const [c, k] = b.dataset.dir.split(':'); (m.dir ??= {})[c] = k; m.caixaEnt = m.caixaEnt.filter(n => !(n.cat === c && n.tipo === 'piloto' && n.st === 'pend')); salvaMarca(); volta(); });
  a.querySelectorAll('[data-orc]').forEach(b => b.onclick = () => { m.orcF1 = +b.dataset.orc; salvaMarca(); volta(); });
  a.querySelectorAll('[data-tira]').forEach(b => b.onclick = () => { const k = b.dataset.tira; piloto(m[k]).funcao = 'cand'; m[k] = null; for (const c of catsMarca()) poePerf(c); salvaMarca(); volta(); });
  if ($('#mkAcad')) $('#mkAcad').onclick = () => { m.caixa -= (m.acad + 1) * (f1 ? 4000 : 300); m.acad++; salvaMarca(); volta(); };
}
// durante a temporada: equipe sem chefe pode contratar um entre os blocos
function painelSemChefe() {
  const m = MK(), sem = catsMarca().filter(c => !m.chefes[c]);
  return sem.map(c => `<div class="mk-card ch-falta" style="--c:${CATS[c].cor};margin-top:12px"><span class="k">${NOME_CAT[c]} · sem chefe</span><p>Um interino segura a equipe, mas o carro rende menos e ele não arrisca nada. Contratar agora custa meio ano de salário.</p>${painelContrata(c)}</div>`).join('');
}

(function estilosChefes() {
  const st = document.createElement('style');
  st.textContent = `
.ch-card{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:start;background:var(--painel2);border:1px solid var(--linha);border-left:4px solid var(--c);padding:14px;margin:10px 0;clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}
.ch-av{width:52px;height:52px;display:grid;place-items:center;background:var(--c);color:#111214;font:900 20px/1 var(--corpo);font-stretch:118%;font-style:italic;clip-path:polygon(0 0,100% 0,100% 72%,72% 100%,0 100%)}
.ch-nome{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.ch-nome b{font:800 19px/1.1 var(--corpo);font-stretch:108%}
.ch-info small{display:block;color:var(--sub);margin-top:2px}.ch-info small.ch-emp{color:var(--amb)}.ch-bt .bt small{display:block;font-size:11.5px;opacity:.85}
.ch-at{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:2px 16px;margin:8px 0 0}
.ch-at div{display:flex;justify-content:space-between;align-items:center;gap:8px}.ch-at dt{font:650 13px var(--cond);font-stretch:82%;color:var(--sub)}.ch-at dd{margin:0}
.ch-humor{display:grid;grid-template-columns:auto minmax(80px,1fr) auto;gap:10px;align-items:center;margin-top:8px;font:650 13px var(--cond);font-stretch:82%;color:var(--sub)}
.ch-humor .barra{margin:0}
.ch-bt{align-self:center}
.ch-merc{display:grid;gap:0}
.ch-dir{display:grid;gap:6px;margin:10px 0}.ch-dir>span:first-child{font:650 14px var(--cond);font-stretch:82%}
.ch-sub{margin:14px 0 4px;font-size:16px}
.ch-outros{margin-top:12px}.ch-outros summary{cursor:pointer;color:var(--sub);font:650 14px var(--cond);font-stretch:82%}
.ch-falta{border-top-width:5px}
.ch-fala{background:var(--painel2);border-left:3px solid var(--amb);padding:8px 12px;margin:10px 0 0}.ch-fala span{color:var(--sub);font-size:13px;margin-right:6px}
.cx-tit{display:flex;align-items:center;gap:10px;margin-top:18px}
.cx-lista{display:grid;gap:12px}
.cx-msg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;background:var(--painel);border:1px solid var(--linha);border-left:4px solid var(--c);padding:14px 16px}
.cx-corpo header{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}.cx-corpo header b{font:800 17px var(--corpo);font-stretch:106%}.cx-corpo header span{color:var(--sub);font-size:14px}
.cx-corpo header em{margin-left:auto;font:650 13px var(--cond);font-stretch:82%;font-style:normal;color:var(--c)}
.cx-fala{font-size:17px;line-height:1.45;margin:8px 0 10px}
.cx-pil{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-bottom:10px}.cx-pil .carta-p{zoom:.76}
.cx-din{margin:6px 0}.cx-din small{display:block;color:var(--sub)}
.cx-corpo .acoes{margin-top:6px}
.cx-corpo .acoes .bt small{display:block;font-size:12px;opacity:.85}
.cx-vazio{padding:16px;border:1px dashed var(--linha)}
.mk-dec{display:grid;gap:8px;margin:10px 0}.mk-dec p{margin:0;background:var(--painel2);padding:8px 12px;border-left:3px solid var(--c,var(--amb))}
.mk-ev .ch-pede{display:flex;gap:12px;align-items:center;margin:0 0 6px}.mk-ev .ch-pede small{display:block;color:var(--sub)}
.mk-ev .bt small.rec{display:block;font-size:12px;opacity:.85}
@media (max-width:640px){.ch-card{grid-template-columns:auto minmax(0,1fr)}.ch-bt{grid-column:1/-1}.cx-msg{grid-template-columns:1fr}.cx-msg>.ch-av{display:none}}`;
  document.head.appendChild(st);
})();
