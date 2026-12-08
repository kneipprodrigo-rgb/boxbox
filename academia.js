/* ===================== DIRETOR DA ACADEMIA: do kart à Fórmula 1 =====================
   Você dirige a academia de pilotos de uma equipe da F1. A equipe paga o orçamento e quer os seus pilotos no carro dela.
   Escada: kart, Fórmula 4 e Fórmula Regional (simuladas, com campos fictícios) e depois F3, F2 e F1 (as do jogo, com as
   equipes reais). Os jovens da academia são todos fictícios. A temporada roda em 4 blocos sobre o calendário da F1,
   com decisões entre eles, e dá para assistir ao vivo às corridas da F3 e da F2 dos seus pilotos.
   Dinheiro em milhares de dólares, como no resto do jogo. Valores de referência: temporada de F3 por piloto cerca de
   £ 1,15 milhão; F2 € 2 a 3 milhões. Superlicença: 40 pontos em três anos e pelo menos 18 anos de idade. */
const CHAVE_ACAD = 'boxbox_academia_v1';

/* ---------- dados ---------- */
// categorias abaixo da F3 (simuladas): idade de referência, número de corridas, força do campo (valor do piloto) e custo da temporada por nível de equipe
const BASE_AC = {
  kart: { nome: 'Kart', curto: 'Kart', corridas: 12, campo: [38, 54], cor: '#b36bff', custo: { ponta: 330, media: 210, modesta: 120 }, idadeMin: 0 },
  f4: { nome: 'Fórmula 4', curto: 'F4', corridas: 18, campo: [47, 62], cor: '#ff8a3d', custo: { ponta: 560, media: 400, modesta: 260 }, idadeMin: 14 },
  reg: { nome: 'Fórmula Regional', curto: 'FR', corridas: 20, campo: [52, 67], cor: '#1fc7a8', custo: { ponta: 1000, media: 780, modesta: 550 }, idadeMin: 15 },
};
const NIVEIS_AC = ['kart', 'f4', 'reg', 'base', 'acesso', 'mundial'];
const DA_NIVEL = nv => nv === 'kart' ? 'do kart' : `da ${NOME_NIVEL[nv]}`;
const NOME_NIVEL = { kart: 'Kart', f4: 'Fórmula 4', reg: 'Fórmula Regional', base: 'Fórmula 3', acesso: 'Fórmula 2', mundial: 'Fórmula 1' };
const CURTO_NIVEL = { kart: 'Kart', f4: 'F4', reg: 'FR', base: 'F3', acesso: 'F2', mundial: 'F1' };
const COR_NIVEL = { kart: '#b36bff', f4: '#ff8a3d', reg: '#1fc7a8', base: CATS.base.cor, acesso: CATS.acesso.cor, mundial: CATS.mundial.cor };
const TIER_AC = { ponta: ['Equipe de ponta', 3.6], media: ['Equipe média', 1.4], modesta: ['Equipe modesta', -0.8] };
// pontos de superlicença por posição no campeonato (tabela simplificada da FIA; o kart não dá pontos)
const SL_TAB = { f4: [12, 10, 7, 5, 3, 2, 1], reg: [25, 20, 15, 10, 7, 5, 3, 2, 1], base: [30, 25, 20, 15, 12, 9, 7, 5, 3, 2], acesso: [40, 40, 40, 30, 20, 10, 8, 6, 4, 3] };
// orçamento anual que cada equipe dá à academia
const ORC_ACAD = { Mercedes: 7200, Ferrari: 7200, McLaren: 6800, 'Red Bull Racing': 7200, 'Racing Bulls': 4800, Alpine: 5200, Haas: 3800, Audi: 5600, Williams: 4800, 'Aston Martin': 6400, Cadillac: 4800 };
const REGIOES_AC = {
  eur: ['Europa', ['GBR', 'NED', 'ESP', 'FRA', 'ITA', 'GER', 'FIN'], 300, 1.5],
  sam: ['América do Sul', ['BRA', 'ARG'], 220, 0],
  nam: ['América do Norte', ['EUA', 'MEX'], 260, 0.5],
  asia: ['Ásia', ['JPN', 'CHN'], 240, 0],
  oce: ['Oceania', ['AUS'], 200, -0.5],
};
const FOCOS_AC = { ritmo: ['Velocidade', 'mais ritmo puro'], cons: ['Técnica', 'erra menos e larga melhor'], chuva: ['Chuva', 'rende mais no molhado'], pneus: ['Pneus', 'gasta menos pneu'], fisico: ['Físico e cabeça', 'confiança mais estável'] };
const STAFF_AC = {
  olheiro: ['Olheiros', 'estimativa de potencial mais precisa'],
  treino: ['Treinadores', 'pilotos evoluem mais rápido'],
  sim: ['Simulador', 'mais rendimento na F3, na F2 e na F1'],
  psico: ['Psicólogo esportivo', 'confiança cai menos e volta mais rápido'],
};

/* ---------- estado ---------- */
const AC = () => G.acad;
const membros = () => AC().mem.map(id => G.P[id] || AC().J[id]).filter(Boolean);
const membro = id => G.P[id] || AC().J[id];
const eqMae = () => G.E[AC().eqF1];
const ehJovem = m => ['kart', 'f4', 'reg'].includes(m.nivelAc);
function salvaAcad() { try { localStorage.setItem(CHAVE_ACAD, JSON.stringify({ G, _id })); } catch (e) { } }
function carregaAcad() { try { const s = localStorage.getItem(CHAVE_ACAD); if (!s) return null; const d = JSON.parse(s); return d && d.G && d.G.modo === 'academia' ? d : null; } catch (e) { return null; } }
function abreAcad(d) { G = d.G; _id = d._id; _nomes.clear(); for (const p of Object.values(G.P)) _nomes.add(p.nome + ' ' + p.sob); for (const p of Object.values(G.acad.J)) _nomes.add(p.nome + ' ' + p.sob); }

/* ---------- jovens fictícios ---------- */
function nomeJovem(paises) {
  let nac, nome, sob, fem, k = 0;
  do { nac = paises ? pick(paises) : sorteiaPais(); const [fs, ls, ff] = NOMES[nac]; fem = !!ff && R() < 0.12; nome = fem ? pick(ff) : pick(fs); sob = pick(ls); }
  while (_nomes.has(nome + ' ' + sob) && ++k < 40);
  _nomes.add(nome + ' ' + sob);
  return { nome, sob, nac, fem };
}
// gera um jovem com idade e potencial; quanto mais novo, mais longe do potencial
function geraJovem(idade, { paises, bonus = 0, nivel = 'kart' } = {}) {
  const n = nomeJovem(paises);
  let pot = Math.round(71 + rnd(-13, 13) + bonus + (R() < 0.1 ? rint(6, 15) : 0));
  pot = clamp(pot, 56, 99);
  const ritmo = clamp(Math.round(pot - Math.max(1, 19 - idade) * rnd(3.8, 6.2)), 28, pot);
  const at = () => clamp(Math.round(50 + (idade - 12) * 3.4 + rnd(-8, 12)), 30, 92);
  const p = { id: nid('p'), ...n, idade, ritmo, pot, cons: at(), chuva: at(), pneus: at(), agres: rint(30, 90), temp: pick(PERSONALIDADES), titulos: 0, vit: 0, contrato: 0,
    nivelAc: nivel, eq: null, cat: null, acad: 1, moral: rint(58, 75), foco: 'ritmo', erroPot: rnd(-1, 1), apoio: R() < 0.25 ? rint(2, 8) * 25 : 0, sl: [], entrou: G.ano };
  p.larg = clamp(largBase(p) + rint(-8, 8), 35, 97);
  return p;
}
// a estimativa de potencial só fica precisa com a idade e com bons olheiros
function faixaPot(m) {
  const inc = clamp((18 - m.idade) * (5.5 - AC().st.olheiro) * 1.1, 0, 22), meio = m.pot + (m.erroPot || 0) * inc * 0.8;
  return [clamp(meio - inc / 2, 40, 99), clamp(meio + inc / 2, 40, 99)];
}
const estrelaDe = v => estrelasNum((v - 50) / 9.6);
// teto estimado: até onde o piloto pode chegar (o potencial é o ritmo que ele terá quando maduro)
const tetoDe = v => v >= 86 ? 'estrela da F1' : v >= 78 ? 'F1' : v >= 71 ? 'F2' : v >= 64 ? 'F3' : 'F4';
function potTxt(m) { const [a, b] = faixaPot(m), x = tetoDe(a), y = tetoDe(b); return x === y ? x : `${x} a ${y}`; }
const forcaJovem = m => valorPiloto(m) + (TIER_AC[(m.plano && m.plano.tier) || 'media'][1]) + ((m.moral ?? 60) - 60) / 12;

/* ---------- criação ---------- */
function novaAcademia(cfg) {
  _id = 1; _nomes.clear();
  const ano = ANO_INICIAL;
  G = { v: 2, modo: 'academia', ano, cat: 'base', P: null, E: null, eng: { nome: cfg.dono, st: { acerto: 1.5, estrategia: 1.5, radio: 1.5 }, rep: 0, titulos: [], equipes: [] },
    afin: {}, flags: {}, hist: [], noticias: [], respeito: 50, inicio: ano };
  Object.assign(G, mundoNovo(ano));
  for (const c of ORDEM_CATS) codigos(c);
  if (typeof iniciaChefesMundo === 'function') iniciaChefesMundo();
  const e = Object.values(G.E).find(x => x.cat === 'mundial' && x.nome === cfg.eq) || equipesCat('mundial')[0];
  G.eqId = e.id;
  const orc = ORC_ACAD[e.nome] || 6000;
  G.acad = { v: 1, dono: cfg.dono, eqF1: e.id, eqNome: e.nome, orc, caixa: Math.round(orc * 0.35), conf: 60, rep: 20, mem: [], J: {}, st: { olheiro: 1, treino: 1, sim: 0, psico: 0 },
    fase: 'pre', bloco: 0, hist: [], titulos: [], formados: [], log: [], efeitos: [], usados: [], pros: null, inicio: ano, equipes: [e.nome],
    meta: { txt: 'Colocar um piloto da academia na F1', ate: ano + 4, tipo: 'f1' } };
  // elenco inicial (todos fictícios): dois no kart, um na F4, um na Regional, um na F3 e, se o orçamento deixar, um na F2
  const A = G.acad, add = m => { A.J[m.id] = m; A.mem.push(m.id); return m; };
  add(geraJovem(12, { bonus: 5 })).plano = { nivel: 'kart', tier: 'media' };
  add(geraJovem(13, { bonus: 5 })).plano = { nivel: 'kart', tier: 'media' };
  add(geraJovem(15, { nivel: 'f4', bonus: 6 })).plano = { nivel: 'f4', tier: 'media' };
  add(geraJovem(16, { nivel: 'reg', bonus: 7 })).plano = { nivel: 'reg', tier: 'media' };
  const f3 = add(geraJovem(17, { nivel: 'base', bonus: 9 }));
  f3.plano = { nivel: 'base', eq: escolheEquipeMedia('base') };
  if (orc >= 5000) { const f2 = add(geraJovem(19, { nivel: 'acesso', bonus: 10 })); f2.plano = { nivel: 'acesso', eq: escolheEquipeMedia('acesso') }; f2.sl = [{ ano: ano - 1, pts: 20, fonte: 'F3' }]; }
  for (const m of membros()) m.nivelAc = m.plano.nivel;
  A.log.push(`Você assume a academia da ${e.nome}. O orçamento é de ${fmtUS(orc)} por ano, e a diretoria quer um piloto da academia na F1 até ${A.meta.ate}.`);
  return G;
}
function escolheEquipeMedia(cat) { const L = equipesCat(cat).slice().sort((a, b) => b.perf - a.perf); return L[Math.floor(L.length / 2)].id; }

/* ---------- vagas na F3, na F2 e na F1 ---------- */
// a academia paga a vaga: equipe mais forte, vaga mais cara
const precoAssento = e => e.cat === 'base' ? Math.round((900 + (e.perf - 60) * 45) / 10) * 10 : Math.round((1800 + (e.perf - 63) * 95) / 10) * 10;
// põe o piloto da academia numa equipe da F3/F2/F1; o piloto mais fraco dessa equipe (fora da academia) perde a vaga
function colocaNaEquipe(m, cat, eqId) {
  const A = AC(), e = G.E[eqId]; if (!e) return false;
  if (m.eq === eqId && m.cat === cat) return true;
  if (m.eq) tiraDaEquipe(m);
  if (A.J[m.id]) { delete A.J[m.id]; G.P[m.id] = m; }
  if (e.pil.length >= CATS[cat].porEq) {
    const sai = e.pil.map(piloto).filter(p => !p.acad).sort((a, b) => valorPiloto(a) - valorPiloto(b))[0];
    if (!sai) return false;
    e.pil = e.pil.filter(x => x !== sai.id); sai.eq = null; sai.livre = cat;
  }
  m.eq = e.id; m.cat = cat; m.nivelAc = cat; m.contrato = G.ano; e.pil.push(m.id);
  if (!m.num) m.num = rint(2, 99);
  codigos(cat);
  return true;
}
// tira da equipe e completa a vaga com quem está livre na categoria (ou um piloto novo)
function tiraDaEquipe(m) {
  const e = G.E[m.eq]; if (!e) return;
  e.pil = e.pil.filter(x => x !== m.id); m.eq = null;
  preencheVaga(e);
}
function preencheVaga(e) {
  while (e.pil.length < CATS[e.cat].porEq) {
    const livre = Object.values(G.P).filter(p => !p.eq && !p.acad && p.livre === e.cat && p.idade < 36).sort((a, b) => valorPiloto(b) - valorPiloto(a))[0];
    const p = livre || (() => { const n = gerarPiloto(e.cat === 'mundial' ? 'acesso' : e.cat); if (e.cat === 'mundial') n.ritmo = clamp(n.ritmo + 6, 0, 99); G.P[n.id] = n; return n; })();
    p.eq = e.id; p.cat = e.cat; p.livre = null; p.contrato = G.ano + 1; e.pil.push(p.id);
  }
  codigos(e.cat);
}
// superlicença: pontos dos três últimos anos, mais os treinos livres (até 10)
const slTotal = m => (m.sl || []).filter(x => x.ano >= G.ano - 3).reduce((a, x) => a + x.pts, 0);
const prontoF1 = m => m.idade >= 18 && slTotal(m) >= 40;

/* ---------- plano de cada piloto para o ano ---------- */
// opções de categoria para o ano que vem, conforme o nível e a idade
function opcoesNivel(m) {
  const i = NIVEIS_AC.indexOf(m.nivelAc), L = [m.nivelAc];
  const prox = NIVEIS_AC[i + 1];
  if (prox && prox !== 'mundial') {
    const minIdade = { f4: 14, reg: 15, base: 16, acesso: 17 }[prox] || 0;
    if (m.idade >= minIdade) L.push(prox);
  }
  if (m.nivelAc === 'f4' && m.idade >= 16 && valorPiloto(m) >= 62) L.push('base');   // pula a Regional
  return L;
}
function custoPlano(m) {
  const pl = m.plano || {};
  if (BASE_AC[pl.nivel]) return BASE_AC[pl.nivel].custo[pl.tier || 'media'];
  if (pl.nivel === 'base' || pl.nivel === 'acesso') return G.E[pl.eq] ? precoAssento(G.E[pl.eq]) : 0;
  if (pl.nivel === 'mundial' && pl.f1 && pl.f1.startsWith('empresta')) return -1000;   // a equipe que recebe o piloto paga a taxa de empréstimo
  return 0;
}
function custosAcad() {
  const A = AC();
  let cus = 0, rec = A.orc;
  for (const m of membros()) { const c = custoPlano(m); if (c >= 0) cus += c; else rec -= c; rec += m.apoio || 0; }
  for (const k of Object.keys(A.st)) cus += A.st[k] * 60;
  return { rec, cus, saldo: rec - cus };
}
function faltaAcad() {
  const A = AC(), falta = [];
  for (const m of membros()) {
    const pl = m.plano;
    if (!pl || !pl.nivel) { falta.push(`definir o ano de ${nomeP(m)}`); continue; }
    if ((pl.nivel === 'base' || pl.nivel === 'acesso') && !G.E[pl.eq]) falta.push(`escolher a equipe de ${nomeP(m)}`);
  }
  const lista = membros().filter(m => m.plano && (m.plano.nivel === 'base' || m.plano.nivel === 'acesso'));
  for (const cat of ['base', 'acesso']) {
    const porEq = {}; for (const m of lista.filter(x => x.plano.nivel === cat)) porEq[m.plano.eq] = (porEq[m.plano.eq] || 0) + 1;
    for (const [id, n] of Object.entries(porEq)) if (n > CATS[cat].porEq) falta.push(`a ${G.E[id].nome} tem só ${CATS[cat].porEq} vagas na ${CATS[cat].curto}`);
  }
  const c = custosAcad();
  if (A.caixa + c.saldo < 0) falta.push(`dinheiro: o ano fecharia em ${fmtUS(A.caixa + c.saldo)}`);
  return falta;
}
// aplica os planos: cada um vai para a categoria e a equipe escolhidas
function aplicaPlanos() {
  const A = AC(), msgs = [];
  for (const m of membros()) {
    const pl = m.plano; if (!pl) continue;
    if (BASE_AC[pl.nivel]) {
      if (m.eq) tiraDaEquipe(m);
      if (G.P[m.id] && !m.eq) { delete G.P[m.id]; A.J[m.id] = m; }
      m.nivelAc = pl.nivel; m.cat = null;
    } else if (pl.nivel === 'base' || pl.nivel === 'acesso') {
      colocaNaEquipe(m, pl.nivel, pl.eq);
    } else if (pl.nivel === 'mundial') {
      const alvo = pl.f1 === 'promove' ? A.eqF1 : (pl.f1 || '').split(':')[1];
      if (alvo && colocaNaEquipe(m, 'mundial', alvo)) {
        m.f1Desde ??= G.ano; m.contrato = G.ano + 1;
        if (!A.formados.some(x => x.id === m.id)) { A.formados.push({ id: m.id, nome: nomeP(m), ano: G.ano, eq: G.E[alvo].nome }); msgs.push(`${nomeP(m)} estreia na F1 pela ${G.E[alvo].nome}!`); if (typeof ganha === 'function') ganha('acad-f1'); }
      }
    }
  }
  return msgs;
}

/* ---------- temporada ---------- */
function novaSerie(nivel) {
  const b = BASE_AC[nivel], campo = [];
  for (let i = 0; i < 25; i++) { const n = nomeJovem(); campo.push({ nome: n.nome, sob: n.sob, nac: n.nac, s: Math.round(rnd(b.campo[0], b.campo[1]) * 10) / 10, pts: 0, vit: 0 }); }
  return { nivel, campo, pts: {}, vit: {}, pod: {}, feitas: 0, total: b.corridas };
}
function corridaSerie(sr) {
  const nossos = membros().filter(m => m.nivelAc === sr.nivel && !m.fora);
  const lista = sr.campo.map((x, i) => ({ k: 'c' + i, s: x.s + rnd(-7, 7), dnf: R() < 0.07 }))
    .concat(nossos.map(m => ({ k: m.id, s: forcaJovem(m) + efeitoDe(m) + rnd(-7, 7) * (1.2 - m.cons / 200), dnf: R() < 0.05 + (m.agres - 50) / 900 })));
  lista.filter(x => !x.dnf).sort((a, b) => b.s - a.s).forEach((x, i) => {
    const pts = PONTOS[i] || 0;
    if (x.k[0] === 'c') { const c = sr.campo[+x.k.slice(1)]; c.pts += pts; if (i === 0) c.vit++; return; }
    sr.pts[x.k] = (sr.pts[x.k] || 0) + pts; if (i === 0) sr.vit[x.k] = (sr.vit[x.k] || 0) + 1; if (i < 3) sr.pod[x.k] = (sr.pod[x.k] || 0) + 1;
  });
}
function tabelaSerie(sr) {
  return sr.campo.map(c => ({ nome: `${c.nome} ${c.sob}`, pts: c.pts, vit: c.vit, meu: false }))
    .concat(membros().filter(m => m.nivelAc === sr.nivel).map(m => ({ id: m.id, nome: nomeP(m), pts: sr.pts[m.id] || 0, vit: sr.vit[m.id] || 0, meu: true })))
    .sort((a, b) => b.pts - a.pts || b.vit - a.vit);
}
// posição atual de um piloto da academia no campeonato dele
function posAtual(m) {
  const A = AC();
  if (ehJovem(m)) { const sr = A.series && A.series[m.nivelAc]; if (!sr) return null; const t = tabelaSerie(sr), i = t.findIndex(x => x.id === m.id); return { pos: i + 1, pts: (t[i] || {}).pts || 0, n: t.length }; }
  const t = A.temps && A.temps[m.cat]; if (!t) return null;
  const tp = tabelaPilotos(t), i = tp.findIndex(x => x.p.id === m.id);
  return { pos: i + 1, pts: (tp[i] || {}).pts || 0, n: tp.length };
}
const efeitoDe = m => AC().efeitos.filter(f => f.id === m.id).reduce((a, f) => a + (f.d || 0), 0);
function aplicaEfeitosAc(sinal) {
  const A = AC();
  for (const m of membros()) if (m.eq) {
    const d = Math.round((efeitoDe(m) + ((m.moral ?? 60) - 60) / 12 + A.st.sim * 0.35) * 10) / 10;
    m.ritmo += sinal * d;
  }
}
function comecaTemporadaAcad() {
  const A = AC();
  const msgs = aplicaPlanos();
  const c = custosAcad();
  A.fluxo = { rec: c.rec, cus: c.cus };
  A.temps = {}; for (const k of ORDEM_CATS) A.temps[k] = novaTempOutra(k);
  A.series = {}; for (const k of Object.keys(BASE_AC)) A.series[k] = novaSerie(k);
  for (const e of Object.values(G.E)) e.perf0 = e.perf;
  for (const p of Object.values(G.P)) p.evoTemp = 0;
  A.fase = 'temp'; A.bloco = 0; A.efeitos = []; A.usados = []; A.blocos = []; A.vivo = {};
  for (const m of membros()) { m.fora = 0; m.ini = { nivel: m.nivelAc, eq: m.eq, ritmo: Math.round(m.ritmo) }; }
  A.log = msgs; A.ev = sorteiaEventosAc();
  A.ptsBloco = {};
  salvaAcad();
}
function simulaBlocoAcad() {
  const A = AC(), k = A.bloco, ate = BLOCOS_F1[k];
  aplicaEfeitosAc(1);
  for (const cat of ORDEM_CATS) { const t = A.temps[cat]; while (t.rodada < t.cal.length && idxF1(t.cal[t.rodada]) <= ate) rodadaRapida(t); }
  aplicaEfeitosAc(-1);
  for (const nv of Object.keys(BASE_AC)) { const sr = A.series[nv], n = Math.round(sr.total * (k + 1) / BLOCOS_F1.length) - sr.feitas; for (let i = 0; i < n; i++) corridaSerie(sr); sr.feitas += n; }
  A.efeitos = A.efeitos.map(f => ({ ...f, blocos: f.blocos - 1 })).filter(f => f.blocos > 0);
  for (const m of membros()) { m.fora = 0; m.moral = clamp((m.moral ?? 60) + (60 - (m.moral ?? 60)) * (0.15 + A.st.psico * 0.05)); }
  const parc = Math.round((A.fluxo.rec - A.fluxo.cus) / BLOCOS_F1.length);
  A.caixa += parc;
  // resumo do bloco para cada piloto
  const linhas = membros().map(m => {
    const pa = posAtual(m) || { pos: 0, pts: 0, n: 0 };
    let vit = 0, pod = 0;
    if (ehJovem(m)) { const sr = A.series[m.nivelAc]; vit = sr.vit[m.id] || 0; pod = sr.pod[m.id] || 0; }
    else { const t = A.temps[m.cat]; for (const r of t.res) if (r.tipo !== 'sprint') { const i = r.ordem.indexOf(m.id); if (i === 0) vit++; if (i >= 0 && i <= 2) pod++; } }
    return { id: m.id, nivel: m.nivelAc, pos: pa.pos, n: pa.n, pts: pa.pts, ganho: pa.pts - ((A.ptsBloco || {})[m.id] || 0), vit, pod };
  });
  A.ptsBloco = Object.fromEntries(linhas.map(l => [l.id, l.pts]));
  const res = { bloco: k, linhas, caixa: parc };
  // vitória e moral: quem vence sobe a confiança
  for (const l of linhas) { const m = membro(l.id); if (l.pos && l.pos <= 3) m.moral = clamp(m.moral + 4); else if (l.pos > l.n * 0.7) m.moral = clamp(m.moral - 3 * (1 - AC().st.psico * 0.12)); }
  A.blocos.push(res); A.bloco++;
  if (A.bloco < BLOCOS_F1.length) A.ev = sorteiaEventosAc();
  salvaAcad();
  return res;
}

/* ---------- ao vivo: assistir à próxima corrida de um piloto seu na F3, na F2 ou na F1 ---------- */
function proximaAoVivo(m) {
  const A = AC(); if (!m.eq || A.fase !== 'temp' || A.bloco >= BLOCOS_F1.length) return null;
  const t = A.temps[m.cat]; if (!t || t.rodada >= t.cal.length) return null;
  const cid = t.cal[t.rodada]; if (idxF1(cid) > BLOCOS_F1[A.bloco]) return null;
  return cid;
}
function assistirAoVivo(id) {
  const A = AC(), m = G.P[id], cat = m.cat, t = A.temps[cat], cid = proximaAoVivo(m); if (!cid) return;
  // as etapas anteriores das outras categorias correm antes, para o calendário seguir em ordem
  for (const c of ORDEM_CATS) if (c !== cat) { const o = A.temps[c]; while (o.rodada < o.cal.length && idxF1(o.cal[o.rodada]) < idxF1(cid)) rodadaRapida(o); }
  const circ = CIRC[cid];
  aplicaEfeitosAc(1);
  let sprint = null;
  if (temSprint(cat, cid)) {
    const q0 = qualiRapida(cat), gs = cat === 'mundial' ? qualiRapida(cat) : inverteGrid(q0, INVERTE[cat]);
    const sp = corridaRapida(cat, circ, gs, true); sprint = { ...sp, vr: sp.ordem[rint(0, Math.min(9, sp.ordem.length - 1))] };
  }
  const grid = qualiRapida(cat);
  aplicaEfeitosAc(-1);
  const eq0 = G.eqId; G.cat = cat; G.temp = t; G.eqId = m.eq; G.pilotoId = m.id;
  const comp = equipe(m.eq).pil.find(x => x !== m.id);
  const S = novaCorrida({ cat, circ, grid, setup: 0.78, largada: null, meu: m.id, comp, sprint: false, duracao: 'curta' });
  S.espectador = true;
  const c = S.carros.find(x => x.meu); c.setup = rnd(0.6, 0.9) * (0.85 + equipe(m.eq).perf / 600); c.alvoPit = cat === 'base' ? 1e9 : vidaPneu(cat, circ, c.pneu) * rnd(0.8, 1.0);
  S.grid = grid.indexOf(m.id) + 1; S.exp = esperado(m.id);
  cortina();
  corridaAoVivo(S, S => {
    const { ordem, dnf } = classificacao(S);
    fechaRodada(t, cid, ordem.map(x => x.id), dnf.map(x => x.id), grid[0], S.melhorVolta.id, sprint);
    G.eqId = eq0; G.cat = 'base'; G.temp = null; G.pilotoId = null;
    A.vivo[cid + cat] = 1;
    salvaAcad();
    telaAcadVivoFim(S, m, circ, ordem, dnf);
  });
}
// grava no campeonato uma etapa corrida ao vivo (a sprint, se houver, é simulada)
function fechaRodada(t, cid, ordem, dnf, pole, vr, sprint) {
  const cat = t.cat;
  if (sprint) { somaPontos(t, cat, 'sprint', sprint.ordem, sprint.vr); t.res.push({ circ: cid, ordem: sprint.ordem, dnf: sprint.dnf, tipo: 'sprint', rodada: t.rodada }); }
  addPts(t, pole, PONTOS_CAT[cat].pole);
  somaPontos(t, cat, 'principal', ordem, vr);
  if (ordem[0]) piloto(ordem[0]).vit++;
  t.res.push({ circ: cid, ordem, dnf, tipo: 'principal', rodada: t.rodada, pole, vivo: 1 });
  t.rodada++;
  evolucaoNaTemporada(t, ordem);
  if (cat === 'mundial' && t.rodada % 4 === 0 && t.rodada < t.cal.length) atualizacoesF1(t);
}

/* ---------- eventos da temporada ---------- */
const jovemAleat = f => { const L = membros().filter(f); return L.length ? pick(L) : null; };
const PERG_AC = [
  { id: 'familia', alvo: m => ehJovem(m), txt: m => `A família de ${nomeP(m)} recebeu uma proposta de outra academia e está balançada.`,
    ops: [{ t: () => 'Prometer uma equipe de ponta no ano que vem', f: m => { m.promessa = 'ponta'; m.moral = clamp(m.moral + 8); return `A família fica. Agora é cumprir a promessa no ano que vem.`; } },
      { t: () => 'Deixar a decisão com eles', f: m => { if (R() < 0.45) { saiDaAcademia(m, 'foi para outra academia'); return `${m.nome} deixa a academia.`; } m.moral = clamp(m.moral - 5); return 'Eles decidiram ficar, mas o clima esfriou.'; } }] },
  { id: 'rival', alvo: m => faixaPot(m)[1] >= 82, txt: m => `A academia de uma equipe rival oferece ${fmtUS(valorVenda(m))} por ${nomeP(m)}.`,
    ops: [{ t: m => `Vender (+${fmtUS(valorVenda(m))})`, f: m => { const v = valorVenda(m); AC().caixa += v; saiDaAcademia(m, 'vendido para uma academia rival'); return `Negócio fechado: ${fmtUS(v)} no caixa.`; } },
      { t: () => 'Recusar', f: m => { m.moral = clamp(m.moral + 5); return `${m.nome} gostou de ver a academia apostando nele.`; } }] },
  { id: 'batida', alvo: () => true, txt: m => `${nomeP(m)} sofreu uma batida forte e perdeu a confiança.`,
    ops: [{ t: () => `Sessões com o psicólogo (${fmtUS(40)})`, f: m => { AC().caixa -= 40; m.moral = clamp(m.moral + 6); return 'A cabeça volta ao lugar.'; } },
      { t: () => 'Seguir em frente', f: m => { m.moral = clamp(m.moral - 12 * (1 - AC().st.psico * 0.12)); AC().efeitos.push({ id: m.id, d: -1.5, blocos: 1 }); return 'Ele vai precisar de tempo para voltar a arriscar.'; } }] },
  { id: 'escola', alvo: m => m.idade <= 15, txt: m => `A família de ${nomeP(m)} pede que ele falte a uma etapa por causa das provas da escola.`,
    ops: [{ t: () => 'Liberar', f: m => { AC().efeitos.push({ id: m.id, d: -3, blocos: 1 }); m.moral = clamp(m.moral + 6); return 'Perde pontos, mas a família agradece.'; } },
      { t: () => `Pagar aulas particulares no paddock (${fmtUS(25)})`, f: m => { AC().caixa -= 25; return 'Estuda entre as sessões e não perde nada na pista.'; } }] },
  { id: 'treinolivre', alvo: m => m.nivelAc === 'acesso' || m.nivelAc === 'base', txt: m => `A ${AC().eqNome} quer colocar ${nomeP(m)} num treino livre de sexta-feira com o carro de F1.`,
    ops: [{ t: () => 'Liberar', f: m => { (m.sl ??= []).push({ ano: G.ano, pts: 1, fonte: 'treino livre' }); m.ritmo = clamp(m.ritmo + 1, 0, m.pot); m.moral = clamp(m.moral + 5); return '+1 ponto de superlicença e +1 de ritmo.'; } },
      { t: () => 'Não, foco no campeonato', f: () => 'Ele fica concentrado na categoria dele.' }] },
  { id: 'patro', alvo: m => !m.apoio, txt: m => `Uma empresa do país de ${nomeP(m)} (${m.nac}) quer patrocinar a carreira dele.`,
    ops: [{ t: () => 'Aceitar', f: m => { m.apoio = rint(3, 10) * 25; return `${fmtUS(m.apoio)} por ano a partir da próxima temporada.`; } },
      { t: () => 'Recusar: a imagem é da equipe', f: () => { AC().conf = clamp(AC().conf + 2); return 'A diretoria gostou da firmeza.'; } }] },
  { id: 'simulador', alvo: m => !!m.eq, txt: m => `${nomeP(m)} quer passar a semana livre no simulador da equipe de F1.`,
    ops: [{ t: () => `Liberar (${fmtUS(30)})`, f: m => { AC().caixa -= 30; AC().efeitos.push({ id: m.id, d: 1.5, blocos: 1 }); return 'Chega afiado nas próximas etapas.'; } },
      { t: () => 'Não, descanso', f: m => { m.moral = clamp(m.moral + 2); return 'Ele descansa.'; } }] },
  { id: 'chuva', alvo: () => true, txt: m => `Previsão de muita chuva nas próximas etapas ${DA_NIVEL(m.nivelAc)}. Treinar ${nomeP(m)} no molhado?`,
    ops: [{ t: () => `Treinar (${fmtUS(35)})`, f: m => { AC().caixa -= 35; m.chuva = clamp(m.chuva + 1, 0, 97); AC().efeitos.push({ id: m.id, d: 1, blocos: 1 }); return '+1 de chuva e mais confiança para o fim de semana.'; } },
      { t: () => 'Arriscar sem treino', f: m => { if (R() < 0.5) { AC().efeitos.push({ id: m.id, d: -1.2, blocos: 1 }); return 'Choveu, e ele sofreu.'; } return 'A chuva não veio tão forte.'; } }] },
  { id: 'midia', alvo: () => true, txt: () => 'Um canal de streaming quer gravar um documentário sobre a academia.',
    ops: [{ t: () => `Aceitar (+${fmtUS(60)})`, f: () => { AC().caixa += 60; AC().rep = clamp(AC().rep + 2); return 'Mais gente conhecendo a academia: +2 de reputação.'; } },
      { t: () => 'Recusar', f: () => 'Portas fechadas, foco no trabalho.' }] },
  { id: 'diretoria', alvo: () => true, txt: () => `A diretoria da ${AC().eqNome} quer um relatório: os resultados da academia estão aparecendo?`,
    ops: [{ t: () => 'Apresentar um plano ambicioso', f: () => { const A = AC(); if (A.conf >= 50) { A.conf = clamp(A.conf + 4); return 'O plano agradou: +4 de confiança.'; } A.conf = clamp(A.conf - 2); return 'Não convenceu: −2 de confiança.'; } },
      { t: () => 'Pedir paciência', f: () => { AC().conf = clamp(AC().conf - 1); return 'A diretoria aceita, mas vai cobrar no fim do ano.'; } }] },
  { id: 'lesao', alvo: () => true, txt: m => `${nomeP(m)} se machucou no treino físico.`,
    ops: [{ t: () => `Tratamento intensivo (${fmtUS(50)})`, f: m => { AC().caixa -= 50; AC().efeitos.push({ id: m.id, d: -1, blocos: 1 }); return 'Volta logo, ainda sem ritmo total.'; } },
      { t: () => 'Esperar a recuperação', f: m => { AC().efeitos.push({ id: m.id, d: -4, blocos: 1 }); m.moral = clamp(m.moral - 4); return 'Perde as próximas etapas.'; } }] },
];
function sorteiaEventosAc() {
  const A = AC(), out = [];
  for (const q of PERG_AC.filter(q => !A.usados.includes(q.id)).sort(() => R() - 0.5)) {
    const m = jovemAleat(q.alvo); if (!m && q.id !== 'midia' && q.id !== 'diretoria') continue;
    const mm = m || membros()[0]; if (!mm) continue;
    out.push({ id: q.id, mid: mm.id, txt: q.txt(mm) }); A.usados.push(q.id);
    if (out.length >= 2) break;
  }
  return out;
}
function respondeEventoAc(i) {
  const A = AC(), ev = A.ev.shift(), q = PERG_AC.find(x => x.id === ev.id), m = membro(ev.mid);
  const msg = m ? q.ops[i].f(m) : '';
  A.log.push(msg); salvaAcad();
  return msg;
}
// valor de venda: potencial, idade e categoria
function valorVenda(m) { const [a, b] = faixaPot(m); return Math.round(((a + b) / 2 - 55) * 12 * (1 + NIVEIS_AC.indexOf(m.nivelAc) * 0.6) / 10) * 10 + 50; }
function saiDaAcademia(m, motivo) {
  const A = AC();
  A.mem = A.mem.filter(x => x !== m.id);
  m.acad = 0;
  if (A.J[m.id]) delete A.J[m.id];
  else if (G.P[m.id]) { m.contrato = G.ano + 1; }
  A.log.push(`${nomeP(m)} ${motivo}.`);
}

/* ---------- fim de ano ---------- */
function fimAnoAcad() {
  const A = AC(), ano = G.ano, out = { ano, tabelas: {}, novidades: [] }, res = { ano, linhas: [], titulos: [], sl: [], noticias: [] };
  for (const c of ORDEM_CATS) { const t = A.temps[c]; while (t.rodada < t.cal.length) rodadaRapida(t); }
  for (const nv of Object.keys(BASE_AC)) { const sr = A.series[nv]; while (sr.feitas < sr.total) { corridaSerie(sr); sr.feitas++; } }
  for (const c of ORDEM_CATS) { const t = A.temps[c]; out.tabelas[c] = { pilotos: tabelaPilotos(t), equipes: tabelaEquipes(t) }; }
  for (const c of ORDEM_CATS) { const camp = out.tabelas[c].pilotos[0]; if (camp) camp.p.titulos++; }
  out.campeoes = Object.fromEntries(ORDEM_CATS.map(c => [c, out.tabelas[c].pilotos[0] ? out.tabelas[c].pilotos[0].p.id : null]));
  // cada piloto da academia: posição final, superlicença e títulos
  let dConf = 0;
  for (const m of membros()) {
    const pa = posAtual(m) || { pos: 0, pts: 0, n: 0 }, nv = m.nivelAc;
    const sl = SL_TAB[nv] && pa.pos ? (SL_TAB[nv][pa.pos - 1] || 0) : 0;
    if (sl) { (m.sl ??= []).push({ ano, pts: sl, fonte: CURTO_NIVEL[nv] }); res.sl.push(`${nomeP(m)}: +${sl} pontos de superlicença (${CURTO_NIVEL[nv]})`); }
    let vit = 0, pod = 0;
    if (ehJovem(m)) { const sr = A.series[nv]; vit = sr.vit[m.id] || 0; pod = sr.pod[m.id] || 0; }
    else if (A.temps[m.cat]) for (const r0 of A.temps[m.cat].res) if (r0.tipo !== 'sprint') { const i = r0.ordem.indexOf(m.id); if (i === 0) vit++; if (i >= 0 && i <= 2) pod++; }
    res.linhas.push({ id: m.id, nome: nomeP(m), nivel: nv, pos: pa.pos, n: pa.n, pts: pa.pts, vit, pod });
    if (pa.pos === 1) {
      const t = `${nomeP(m)} campeão da ${NOME_NIVEL[nv]} ${ano}`;
      A.titulos.push(t); res.titulos.push(t); m.titulos++;
      dConf += { kart: 4, f4: 6, reg: 8, base: 12, acesso: 16, mundial: 30 }[nv];
      A.rep = clamp(A.rep + { kart: 2, f4: 3, reg: 4, base: 6, acesso: 8, mundial: 15 }[nv]);
      if (typeof ganha === 'function') { if (nv === 'mundial') ganha('acad-campeao'); else ganha('acad-titulo'); }
    } else if (pa.pos && pa.pos <= 3) dConf += { kart: 1, f4: 2, reg: 3, base: 4, acesso: 6, mundial: 10 }[nv];
    else if (pa.pos && pa.pos > pa.n * 0.7 && (nv === 'base' || nv === 'acesso')) dConf -= 2;
  }
  dConf += Math.min(6, Math.round(res.sl.reduce((a, t) => a + (+(t.match(/\+(\d+)/) || [0, 0])[1]), 0) / 12));
  // campeões formados aqui que já saíram da academia também contam
  for (const f of A.formados) { const p = G.P[f.id]; if (p && !p.acad && out.campeoes.mundial === p.id) { A.titulos.push(`${f.nome}, formado na academia, campeão mundial de F1 ${ano}`); res.titulos.push(`${f.nome}, formado na academia, é campeão mundial!`); if (typeof ganha === 'function') ganha('acad-campeao'); dConf += 10; } }
  // mercado do mundo (equipes da IA) e evolução de quem está na F3, na F2 e na F1
  out.mercado = mercado(out);
  res.noticias = (out.mercado || []).slice(0, 6);
  evoluiJovens();
  // formados: quem está na F1 há duas temporadas segue a carreira por conta própria
  for (const m of membros().filter(m => m.nivelAc === 'mundial' && m.f1Desde && ano - m.f1Desde >= 1)) { saiDaAcademia(m, 'se formou na academia e segue a carreira na F1'); m.contrato = ano + 2; }
  // quem passou dos 23 sem chegar à F1 deixa a academia e segue a carreira por conta própria
  for (const m of membros().filter(m => m.nivelAc !== 'mundial' && m.idade >= 24)) { saiDaAcademia(m, `deixou a academia aos ${m.idade} anos, sem vaga na F1`); res.noticias.unshift(`${nomeP(m)} deixou a academia aos ${m.idade} anos.`); }
  // meta da diretoria
  const temF1 = A.formados.some(f => f.ano <= ano);
  if (A.meta.tipo === 'f1' && temF1) { dConf += 10; res.meta = `Meta cumprida: um piloto da academia chegou à F1.`; A.meta = { txt: `Ter um piloto da academia no carro da ${A.eqNome}`, ate: ano + 4, tipo: 'mae' }; }
  else if (A.meta.tipo === 'mae' && A.formados.some(f => f.eq === A.eqNome && f.ano > ano - 4)) { dConf += 12; res.meta = `Meta cumprida: um piloto da academia no carro da ${A.eqNome}.`; A.meta = { txt: 'Formar um campeão da Fórmula 2', ate: ano + 4, tipo: 'f2' }; }
  else if (A.meta.tipo === 'f2' && res.titulos.some(t => /Fórmula 2/.test(t))) { dConf += 12; res.meta = 'Meta cumprida: título na Fórmula 2.'; A.meta = { txt: 'Colocar mais um piloto da academia na F1', ate: ano + 4, tipo: 'f1b', base: A.formados.length }; }
  else if (A.meta.tipo === 'f1b' && A.formados.length > (A.meta.base || 0)) { dConf += 10; res.meta = 'Meta cumprida: mais um piloto na F1.'; A.meta = { txt: 'Formar um campeão da Fórmula 2', ate: ano + 4, tipo: 'f2' }; }
  else if (ano >= A.meta.ate) { dConf -= 12; res.meta = `Meta não cumprida (${A.meta.txt} até ${A.meta.ate}). A diretoria dá mais um prazo.`; A.meta.ate = ano + 2; }
  dConf -= 2;   // a diretoria cobra todo ano
  A.conf = clamp(Math.round(A.conf + dConf));
  res.dConf = dConf;
  // orçamento do ano que vem: confiança da diretoria
  const base = ORC_ACAD[A.eqNome] || 6000;
  A.orc = Math.round(base * (0.75 + A.conf / 200) / 50) * 50;
  res.orc = A.orc;
  // a verba é anual: o que sobra acima de metade dela volta para a equipe
  if (A.caixa > A.orc * 0.5) { res.devolve = Math.round(A.caixa - A.orc * 0.5); A.caixa = Math.round(A.orc * 0.5); }
  if (A.conf <= 8) { A.demitido = 1; res.demitido = 1; }
  A.hist.unshift({ ano, eq: A.eqNome, titulos: res.titulos.length, f1: A.formados.filter(f => f.ano === ano).length, conf: A.conf, caixa: Math.round(A.caixa) });
  for (const l of res.linhas) { const m = membro(l.id); if (m) l.evo = Math.round(m.ritmo) - ((m.ini && m.ini.ritmo) || Math.round(m.ritmo)); }
  A.fim = res; A.fase = 'fim';
  for (const m of membros()) { if (A.J[m.id]) m.idade++; if (m.promessa && m.plano) m.plano.tier = 'ponta'; }
  G.ano++;
  A.pros = null;
  salvaAcad();
  return res;
}
// evolução dos jovens (kart, F4 e Regional); na F3 em diante quem cuida é a evolução normal do jogo (com o bônus da academia)
function evoluiJovens() {
  const A = AC();
  for (const m of membros().filter(ehJovem)) {
    const pa = posAtual(m) || { pos: 0, n: 1 };
    const desemp = pa.pos ? clamp((pa.n / 2 - pa.pos) / (pa.n / 2), -1, 1) : 0;
    let g = Math.max(0, m.pot - m.ritmo) * rnd(0.12, 0.21) * (1 + A.st.treino * 0.08) + desemp * 1.2 + (m.foco === 'ritmo' ? 1 : 0);
    m.ritmo = clamp(Math.round(m.ritmo + Math.max(0, g)), 0, m.pot);
    const sobe = (k, base) => { m[k] = clamp(m[k] + (R() < base ? 1 : 0) + (m.foco === k ? rint(1, 3) : 0), 30, 95); };
    sobe('cons', 0.6); sobe('pneus', 0.55); sobe('chuva', 0.45);
    if (m.foco === 'fisico') m.moral = clamp(m.moral + 6);
    if (m.foco === 'cons') m.larg = clamp((m.larg || largBase(m)) + 1, 35, 97);
    if (desemp > 0.5 && m.idade <= 16 && R() < 0.35) m.pot = clamp(m.pot + rint(1, 3), m.ritmo, 99);   // jovem que domina ainda surpreende
  }
}
// bônus de evolução dos pilotos da academia na F3, na F2 e na F1 (chamado pela evolução normal do jogo)
function bonusTreinoAcad(p) { const A = G.acad; return A ? A.st.treino * 0.25 + (p.foco === 'ritmo' ? 0.6 : 0) : 0; }

/* ---------- olheiros ---------- */
function mandaOlheiro(reg) {
  const A = AC(), R0 = REGIOES_AC[reg];
  A.pros ??= { ano: G.ano };
  if (A.pros[reg]) return;
  A.caixa -= R0[2];
  A.pros[reg] = [0, 1, 2].map(() => { const j = geraJovem(rint(12, 14), { paises: R0[1], bonus: R0[3] + A.st.olheiro * 0.6 }); j.plano = { nivel: 'kart', tier: 'media' }; return j; });
  salvaAcad();
}
function assinaJovem(reg, id) {
  const A = AC(), L = (A.pros && A.pros[reg]) || [], j = L.find(x => x.id === id); if (!j) return;
  A.caixa -= 60;
  A.pros[reg] = L.filter(x => x !== j);
  A.J[j.id] = j; A.mem.push(j.id); j.entrou = G.ano;
  A.log.push(`${nomeP(j)} (${j.nac}, ${j.idade} anos) assina com a academia.`);
  salvaAcad();
}

/* ---------- demissão e troca de equipe ---------- */
function propostasAcad() {
  const A = AC();
  return equipesCat('mundial').filter(e => e.nome !== A.eqNome).sort(() => R() - 0.5).slice(0, A.rep >= 40 ? 3 : 2).map(e => e.nome);
}
function mudaDeEquipe(nome) {
  const A = AC(), e = equipesCat('mundial').find(x => x.nome === nome); if (!e) return;
  for (const m of membros()) saiDaAcademia(m, `fica na academia da ${A.eqNome}`);
  A.eqF1 = e.id; A.eqNome = e.nome; G.eqId = e.id; A.conf = 55; A.demitido = 0; A.equipes.push(e.nome);
  A.orc = ORC_ACAD[e.nome] || 6000; A.caixa = Math.max(A.caixa, Math.round(A.orc * 0.3));
  A.meta = { txt: 'Colocar um piloto da academia na F1', ate: G.ano + 4, tipo: 'f1' };
  const add = m => { A.J[m.id] = m; A.mem.push(m.id); return m; };
  add(geraJovem(13)).plano = { nivel: 'kart', tier: 'media' };
  add(geraJovem(15, { nivel: 'f4' })).plano = { nivel: 'f4', tier: 'media' };
  const f3 = add(geraJovem(17, { nivel: 'base', bonus: 4 })); f3.plano = { nivel: 'base', eq: escolheEquipeMedia('base') };
  A.log = [`Você assume a academia da ${e.nome}. Os pilotos da ${A.equipes[A.equipes.length - 2]} ficam lá; aqui começa outro grupo.`];
  salvaAcad();
}

/* =====================  TELAS  ===================== */
(function estilosAcad() {
  const st = document.createElement('style');
  st.textContent = `
body.espectador .c-ctrl .seg,body.espectador .c-boxw,body.espectador #cRadio,body.espectador .c-ctrl .mic-mini,body.espectador .c-radio .radio-bar{display:none}
.ac-esp{display:inline-flex;align-items:center;gap:6px;font:700 13px var(--cond);font-stretch:82%;color:#17130a;background:var(--amb);padding:3px 10px}
.ac-nivel{margin-top:14px}
.ac-nivel>h3{display:flex;align-items:center;gap:10px}.ac-nivel>h3 i{width:12px;height:12px;background:var(--c);transform:skewX(-20deg)}
.ac-pil{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;background:var(--painel2);border:1px solid var(--linha);border-left:4px solid var(--c);padding:12px 14px;margin:8px 0}
.ac-pil .carta-p{zoom:.62}
.ac-pil h4{margin:0;font:800 18px/1.15 var(--corpo);font-stretch:106%}
.ac-pil .ac-dados{display:flex;flex-wrap:wrap;gap:4px 14px;color:var(--sub);font-size:14px;margin:2px 0 8px}
.ac-pil .ac-dados b{color:var(--texto)}
.ac-linha{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:6px 0}.ac-linha>span:first-child{font:650 13px var(--cond);font-stretch:82%;color:var(--sub);min-width:84px}
.ac-linha select{background:var(--fundo);color:var(--texto);border:1px solid var(--linha);padding:6px 8px;font:inherit;max-width:100%}
.ac-custo{font:700 14px var(--mono);color:var(--amb)}
.ac-moral{display:inline-block;width:140px}.ac-moral .barra{margin:0}
.ac-reg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.ac-pros{display:grid;gap:8px;margin-top:8px}
.ac-pro{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--painel2);border:1px solid var(--linha);padding:8px 12px}
.ac-pro small{display:block;color:var(--sub)}
.ac-tab{width:100%;border-collapse:collapse;font-size:14px}.ac-tab td{padding:4px 6px;border-bottom:1px solid var(--linha)}.ac-tab tr.meu td{color:var(--amb);font-weight:700}
.ac-vivo{display:grid;gap:8px;margin:10px 0}.ac-vivo button{justify-content:space-between}
.ac-mae{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
@media (max-width:640px){.ac-pil{grid-template-columns:1fr}.ac-pil .carta-p{display:none}}`;
  document.head.appendChild(st);
})();

function cabAcad(sub) {
  const A = AC(), e = eqMae(), ch = e && e.chefeId && typeof getCh === 'function' && getCh(e.chefeId);
  return `<div class="mk-kpis"><div><span class="k">Academia</span><b class="mk-num mk-nome" style="color:${e.cor}">${esc(A.eqNome)}</b><small class="nota">${esc(A.dono)}, diretor${ch ? ` · chefe da equipe: ${esc(nomeCh(ch))}` : ''}</small></div>
    <div><span class="k">Caixa</span><b class="mk-num ${A.caixa < 0 ? 'mk-ruim' : ''}">${fmtUS(A.caixa)}</b><small class="nota">orçamento ${fmtUS(A.orc)}/ano</small></div>
    <div><span class="k">Confiança da diretoria</span><b class="mk-num">${Math.round(A.conf)}</b>${barra(A.conf, A.conf >= 50 ? '#29c46f' : A.conf >= 25 ? '#ffb000' : '#ff5a4f', 'Confiança da diretoria')}</div>
    <div><span class="k">Meta</span><b class="mk-num" style="font-size:18px;line-height:1.2">${esc(A.meta.txt)}</b><small class="nota">até ${A.meta.ate}</small></div></div>${sub ? `<p class="nota">${sub}</p>` : ''}`;
}
function telaAcademiaNova() {
  const s = carregaAcad();
  const nomes = EQUIPES0.mundial.map(x => x[0]);
  let escolha = (s && s.G.acad.eqNome) || 'Ferrari';
  tela(`<section class="painel largo"><span class="k">Diretor da academia</span><h2>Assuma a academia de uma equipe da F1</h2>
    <p class="lead">Você descobre crianças no kart e as leva até a Fórmula 1: escolhe a categoria e a equipe de cada uma, manda olheiros pelo mundo, administra o orçamento e responde à diretoria. A meta é ver os seus pilotos no carro da equipe.</p>
    ${s ? `<p class="aviso">Você já dirige a academia da ${esc(s.G.acad.eqNome)} (${s.G.ano}). Começar outra apaga a atual. <button class="bt mini" id="acCont" type="button">Continuar</button></p>` : ''}
    <form class="mk-form" id="acForm">
      <label>Seu nome<input id="acDono" maxlength="24" placeholder="Ex.: Romulo Freitas" autocomplete="off"></label>
      <span class="k">Equipe</span>
      <div class="mk-grid" id="acEqs">${nomes.map(n => { const x = EQUIPES0.mundial.find(y => y[0] === n); return `<button type="button" class="mk-opcao" role="radio" aria-checked="${n === escolha}" data-eq="${esc(n)}" style="border-left:6px solid ${x[1]}"><span><b>${esc(n)}</b><small class="nota">orçamento ${fmtUS(ORC_ACAD[n] || 6000)}/ano</small></span></button>`; }).join('')}</div>
      <p class="nota">Os jovens da academia são fictícios. Na F3, na F2 e na F1 eles correm contra os pilotos e equipes reais do jogo. O jogo vai até a temporada ${ANO_FINAL}.</p>
      <button class="bt am grande" type="submit">Assumir a academia<small id="acSub"></small></button>
    </form></section><p class="rodape"><button class="link" id="acVolta" type="button">Voltar ao menu</button></p>`);
  const sub = () => $('#acSub').textContent = `${escolha} · ${fmtUS(ORC_ACAD[escolha] || 6000)} por ano`;
  document.querySelectorAll('#acEqs .mk-opcao').forEach(b => b.onclick = () => { escolha = b.dataset.eq; document.querySelectorAll('#acEqs .mk-opcao').forEach(x => x.setAttribute('aria-checked', x === b)); sub(); });
  sub();
  if (s) $('#acCont').onclick = () => { abreAcad(s); telaAcademia(); };
  $('#acVolta').onclick = () => irAoMenu();
  $('#acForm').onsubmit = ev => {
    ev.preventDefault();
    if (carregaAcad() && !confirm('Começar outra academia apaga a atual. Continuar?')) return;
    novaAcademia({ dono: $('#acDono').value.trim() || 'Diretor', eq: escolha });
    if (typeof ganha === 'function') ganha('acad');
    salvaAcad(); abaAc = 'pilotos'; telaAcademia();
  };
}
function telaAcademia(aviso) {
  const A = AC();
  if (A.encerrada) return telaLegadoAcad();
  if (A.demitido && A.fase !== 'temp') return telaAcadDemitido();
  if (A.fase === 'temp') return telaAcadTemp(aviso);
  if (A.fase === 'fim') return telaAcadFim();
  return telaAcadPre(aviso);
}

/* ---------- pré-temporada ---------- */
let abaAc = 'pilotos';
function telaAcadPre(aviso) {
  const A = AC(), c = custosAcad(), falta = faltaAcad();
  tela(`${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}${A.log.length ? `<div class="novid" role="status">${A.log.slice(-4).map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}
    <section class="painel largo"><span class="k">Pré-temporada ${G.ano}</span><h2>Academia ${esc(A.eqNome)}</h2>${cabAcad()}
    <div class="tabs" role="tablist">${[['pilotos', `Pilotos (${A.mem.length})`], ['olheiros', 'Olheiros'], ['estrutura', 'Estrutura'], ['mae', 'Equipe e histórico']].map(([k, n]) => `<button role="tab" type="button" aria-selected="${abaAc === k}" data-aba="${k}">${n}</button>`).join('')}</div>
    <div id="acAba"></div>
    <div class="mk-card" style="margin-top:14px"><span class="k">Orçamento do ano</span>
      <p>Entra: <b class="mk-ok">${fmtUS(c.rec)}</b> (verba da ${esc(A.eqNome)}${membros().some(m => m.apoio) ? ', patrocínio dos pilotos' : ''}${membros().some(m => m.plano && (m.plano.f1 || '').startsWith('empresta')) ? ' e empréstimos' : ''}) · Sai: <b class="mk-ruim">${fmtUS(c.cus)}</b> (temporadas, vagas na F3 e na F2, estrutura)</p>
      <p>Saldo do ano: <b class="${c.saldo >= 0 ? 'mk-ok' : 'mk-ruim'}">${fmtUS(c.saldo)}</b> <span class="nota">(entra e sai em 4 parcelas, uma por bloco)</span></p>
      ${falta.length ? `<p class="mk-ruim">Para começar falta: ${falta.map(esc).join('; ')}.</p>` : ''}
      <div class="acoes"><button class="bt am grande" id="acComeca" type="button" ${falta.length ? 'disabled' : ''}>Começar a temporada ${G.ano}<small>4 blocos de etapas, com decisões entre eles</small></button></div></div>
    </section><p class="rodape"><button class="link" id="acSair" type="button">Sair para o menu</button> · <button class="link" id="acOutra" type="button">Começar outra academia</button></p>`);
  document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { abaAc = b.dataset.aba; telaAcadPre(); });
  $('#acSair').onclick = () => { salvaAcad(); irAoMenu(); };
  $('#acOutra').onclick = () => { salvaAcad(); telaAcademiaNova(); };
  $('#acComeca').onclick = () => { comecaTemporadaAcad(); telaAcademia(); };
  desenhaAbaAc();
}
function cartaMembro(m) {
  const e = m.eq ? G.E[m.eq] : { cor: COR_NIVEL[m.nivelAc], cor2: '#111' };
  return typeof cartaPiloto === 'function' ? cartaPiloto(m, e) : '';
}
function desenhaAbaAc() {
  const A = AC(), a = $('#acAba');
  if (abaAc === 'pilotos') {
    if (!A.mem.length) { a.innerHTML = '<p class="nota cx-vazio">A academia está vazia. Mande olheiros atrás de kartistas.</p>'; return; }
    a.innerHTML = NIVEIS_AC.slice().reverse().map(nv => {
      const L = membros().filter(m => m.nivelAc === nv); if (!L.length) return '';
      return `<div class="ac-nivel" style="--c:${COR_NIVEL[nv]}"><h3><i></i>${NOME_NIVEL[nv]}</h3>${L.map(m => fichaPlano(m)).join('')}</div>`;
    }).join('');
    ligaPlanos(a);
  }
  if (abaAc === 'olheiros') {
    a.innerHTML = `<p class="nota">Cada viagem traz três kartistas de 12 a 14 anos. O teto é a categoria que o olheiro acha que ele alcança quando maduro: quanto mais novo o piloto e mais fracos os olheiros, maior a margem de erro. Assinar custa ${fmtUS(60)}.</p>
      <div class="ac-reg">${Object.entries(REGIOES_AC).map(([k, [nome, , custo]]) => { const L = A.pros && A.pros.ano === G.ano && A.pros[k]; return `<div class="mk-card"><span class="k">${nome}</span>
        ${L ? `<div class="ac-pros">${L.length ? L.map(j => `<div class="ac-pro"><span><b>${esc(nomeP(j))}</b> ${estrelas(estPiloto(j))}<small>${j.nac} · ${j.idade} anos · teto estimado ${potTxt(j)}${j.apoio ? ` · traz ${fmtUS(j.apoio)}/ano` : ''}</small></span><button class="bt mini am" data-assina="${k}:${j.id}" type="button" ${A.caixa < 60 ? 'disabled' : ''}>Assinar</button></div>`).join('') : '<p class="nota">Você já assinou com os destaques daqui.</p>'}</div>`
        : `<button class="bt am" data-olheiro="${k}" type="button" ${A.caixa < custo ? 'disabled' : ''}>Mandar olheiros · ${fmtUS(custo)}</button>`}</div>`; }).join('')}</div>`;
    a.querySelectorAll('[data-olheiro]').forEach(b => b.onclick = () => { mandaOlheiro(b.dataset.olheiro); telaAcadPre(); });
    a.querySelectorAll('[data-assina]').forEach(b => b.onclick = () => { const [r, id] = b.dataset.assina.split(':'); assinaJovem(r, id); SOM.toca && SOM.toca('ok'); telaAcadPre(); });
  }
  if (abaAc === 'estrutura') {
    a.innerHTML = `<div class="mk-grid" style="margin-top:12px">${Object.entries(STAFF_AC).map(([k, [nome, txt]]) => { const n = A.st[k], custo = (n + 1) * 150; return `<div class="mk-card"><span class="k">${nome} · nível ${n}/5</span><p class="nota">${txt}. Custa ${fmtUS(60)} por nível ao ano.</p>${n < 5 ? `<button class="bt mini am" data-st="${k}" type="button" ${A.caixa < custo ? 'disabled' : ''}>Melhorar · ${fmtUS(custo)}</button>` : '<span class="chip">máximo</span>'}</div>`; }).join('')}</div>`;
    a.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const k = b.dataset.st, custo = (A.st[k] + 1) * 150; A.caixa -= custo; A.st[k]++; salvaAcad(); telaAcadPre(); });
  }
  if (abaAc === 'mae') {
    const e = eqMae(), pil = e.pil.map(piloto);
    a.innerHTML = `<div class="ac-mae" style="margin-top:12px"><div class="mk-card" style="--c:${e.cor}"><span class="k">${esc(e.nome)} na F1</span>${pil.map(p => `<div class="mk-seat">${linhaPiloto(p, ` · contrato até ${p.contrato}${p.acad ? ' · <span class="tag">ACADEMIA</span>' : ''}`)}</div>`).join('')}
        <p class="nota">Um piloto da academia com 18 anos ou mais e ${40} pontos de superlicença pode ser promovido a uma destas vagas ou emprestado a outra equipe.</p></div>
      <div class="mk-card"><span class="k">Pilotos formados</span>${A.formados.length ? `<ul class="nota">${A.formados.map(f => `<li><b>${esc(f.nome)}</b>: estreia na F1 em ${f.ano}, pela ${esc(f.eq)}</li>`).join('')}</ul>` : '<p class="nota">Nenhum ainda.</p>'}</div>
      <div class="mk-card"><span class="k">Títulos da academia</span>${A.titulos.length ? `<ul class="nota">${A.titulos.slice(-10).reverse().map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="nota">Nenhum ainda.</p>'}</div></div>
      ${(A.relatorios || []).length ? `<h3>Último relatório (${A.relatorios[0].ano})</h3><ul class="nota">${A.relatorios[0].linhas.map(l => `<li><b>${esc(l.nome)}</b> · ${CURTO_NIVEL[l.nivel]} ${l.pos ? l.pos + 'º' : ''}${l.rec ? ` · ${REC_AC[l.rec]}` : ''}</li>`).join('')}${A.relatorios[0].resposta.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${A.hist.length ? `<h3>Histórico</h3><table class="ac-tab"><tr><td><b>Ano</b></td><td><b>Equipe</b></td><td><b>Títulos</b></td><td><b>Estreias na F1</b></td><td><b>Confiança</b></td></tr>${A.hist.map(h => `<tr><td>${h.ano}</td><td>${esc(h.eq)}</td><td>${h.titulos}</td><td>${h.f1}</td><td>${h.conf}</td></tr>`).join('')}</table>` : ''}`;
  }
}
// ficha de um piloto com o plano do ano: categoria, equipe e foco
function fichaPlano(m) {
  const A = AC(), pl = m.plano || (m.plano = { nivel: m.nivelAc, tier: 'media' }), ops = opcoesNivel(m), sl = slTotal(m);
  const dados = `<span>${m.nac}</span><span>${m.idade} anos</span><span>ritmo <b>${Math.round(m.ritmo)}</b></span><span>teto estimado <b>${potTxt(m)}</b></span>${sl ? `<span>superlicença <b>${sl}</b>/40</span>` : ''}${m.apoio ? `<span>traz ${fmtUS(m.apoio)}/ano</span>` : ''}${m.promessa ? '<span class="mk-ruim">prometeu equipe de ponta</span>' : ''}`;
  let destino = '';
  const nivelSel = `<span class="chips" role="radiogroup" aria-label="Categoria de ${esc(nomeP(m))}">${ops.map(nv => `<button class="bt mini ${pl.nivel === nv ? 'am' : 'cl'}" role="radio" aria-checked="${pl.nivel === nv}" data-niv="${m.id}:${nv}" type="button">${CURTO_NIVEL[nv]}</button>`).join('')}${prontoF1(m) && m.nivelAc === 'acesso' ? `<button class="bt mini ${pl.nivel === 'mundial' ? 'am' : 'cl'}" role="radio" aria-checked="${pl.nivel === 'mundial'}" data-niv="${m.id}:mundial" type="button">F1</button>` : ''}</span>`;
  if (BASE_AC[pl.nivel]) destino = `<div class="ac-linha"><span>Equipe</span><span class="chips">${Object.entries(TIER_AC).map(([k, [n]]) => `<button class="bt mini ${pl.tier === k ? 'am' : 'cl'}" data-tier="${m.id}:${k}" type="button">${n} · ${fmtUS(BASE_AC[pl.nivel].custo[k])}</button>`).join('')}</span></div>`;
  else if (pl.nivel === 'base' || pl.nivel === 'acesso') {
    const L = equipesCat(pl.nivel).slice().sort((a, b) => b.perf - a.perf);
    destino = `<div class="ac-linha"><span>Equipe</span><select data-eqsel="${m.id}" aria-label="Equipe de ${esc(nomeP(m))}"><option value="">Escolha a equipe</option>${L.map(e => `<option value="${e.id}" ${pl.eq === e.id ? 'selected' : ''}>${esc(e.nome)} · carro ${'★'.repeat(Math.round(estrelasNum(estEquipe(e))))} · vaga ${fmtUS(precoAssento(e))}</option>`).join('')}</select></div>`;
  } else if (pl.nivel === 'mundial') {
    const mae = eqMae(), outras = equipesCat('mundial').filter(e => e.id !== mae.id && e.pil.some(id => !piloto(id).acad && valorPiloto(piloto(id)) < valorPiloto(m) + 3)).slice(0, 4);
    destino = `<div class="ac-linha"><span>Vaga na F1</span><select data-f1sel="${m.id}" aria-label="Vaga na F1 de ${esc(nomeP(m))}"><option value="promove" ${pl.f1 === 'promove' ? 'selected' : ''}>Promover para a ${esc(mae.nome)}</option>${outras.map(e => `<option value="empresta:${e.id}" ${pl.f1 === 'empresta:' + e.id ? 'selected' : ''}>Emprestar para a ${esc(e.nome)} (+${fmtUS(1000)})</option>`).join('')}</select></div>`;
  }
  const foco = `<div class="ac-linha"><span>Foco do treino</span><span class="chips">${Object.entries(FOCOS_AC).map(([k, [n, d]]) => `<button class="bt mini ${m.foco === k ? 'am' : 'cl'}" data-foco="${m.id}:${k}" type="button" title="${esc(d)}">${n}</button>`).join('')}</span></div>`;
  const custo = custoPlano(m);
  return `<article class="ac-pil" style="--c:${COR_NIVEL[pl.nivel] || COR_NIVEL[m.nivelAc]}">${cartaMembro(m)}<div>
    <h4>${esc(nomeP(m))} ${estrelas(estPiloto(m))}</h4><div class="ac-dados">${dados}</div>
    <div class="ac-linha"><span>Ano que vem</span>${nivelSel}<span class="ac-custo">${custo < 0 ? '+' + fmtUS(-custo) : fmtUS(custo)}</span></div>${destino}${foco}
    <div class="ac-linha"><span>Confiança</span><span class="ac-moral">${barra(m.moral ?? 60, (m.moral ?? 60) >= 55 ? '#29c46f' : '#ffb000', 'Confiança do piloto')}</span><button class="bt mini cl" data-dispensa="${m.id}" type="button" style="margin-left:auto">Dispensar</button></div></div></article>`;
}
function ligaPlanos(a) {
  const volta = () => telaAcadPre();
  a.querySelectorAll('[data-niv]').forEach(b => b.onclick = () => { const [id, nv] = b.dataset.niv.split(':'), m = membro(id); m.plano = { nivel: nv, tier: m.promessa ? 'ponta' : (m.plano && m.plano.tier) || 'media', eq: nv === m.nivelAc ? m.eq : null, f1: nv === 'mundial' ? 'promove' : null }; salvaAcad(); volta(); });
  a.querySelectorAll('[data-tier]').forEach(b => b.onclick = () => { const [id, k] = b.dataset.tier.split(':'), m = membro(id); m.plano.tier = k; if (k === 'ponta') m.promessa = null; salvaAcad(); volta(); });
  a.querySelectorAll('[data-eqsel]').forEach(s => s.onchange = () => { const m = membro(s.dataset.eqsel); m.plano.eq = s.value || null; salvaAcad(); volta(); });
  a.querySelectorAll('[data-f1sel]').forEach(s => s.onchange = () => { const m = membro(s.dataset.f1sel); m.plano.f1 = s.value; salvaAcad(); volta(); });
  a.querySelectorAll('[data-foco]').forEach(b => b.onclick = () => { const [id, k] = b.dataset.foco.split(':'); membro(id).foco = k; salvaAcad(); volta(); });
  a.querySelectorAll('[data-dispensa]').forEach(b => b.onclick = () => { const m = membro(b.dataset.dispensa); if (!confirm(`Dispensar ${nomeP(m)} da academia?`)) return; saiDaAcademia(m, 'foi dispensado da academia'); salvaAcad(); volta(); });
}

/* ---------- temporada ---------- */
function telaAcadTemp(aviso) {
  const A = AC();
  if (A.bloco >= BLOCOS_F1.length) { fimAnoAcad(); return telaAcadFim(); }
  const ev = A.ev && A.ev[0];
  if (ev) {
    const q = PERG_AC.find(x => x.id === ev.id), m = membro(ev.mid);
    if (!m) { A.ev.shift(); return telaAcadTemp(aviso); }
    tela(`${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}<section class="mk-ev"><span class="k">Temporada ${G.ano} · bloco ${A.bloco + 1} de 4 · ${NOME_NIVEL[m.nivelAc]}</span>
      <p class="q">${esc(ev.txt)}</p><div class="acoes col">${q.ops.map((o, i) => `<button class="bt ${i ? 'cl' : 'am'} grande" data-op="${i}" type="button">${esc(o.t(m))}</button>`).join('')}</div></section>`);
    document.querySelectorAll('[data-op]').forEach(b => b.onclick = () => telaAcadTemp(respondeEventoAc(+b.dataset.op)));
    return;
  }
  const prox = A.bloco, vivos = membros().filter(m => m.eq && proximaAoVivo(m));
  tela(`${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}<section class="painel largo"><span class="k">Temporada ${G.ano}</span><h2>Bloco ${prox + 1} de 4</h2>${cabAcad()}
    ${vivos.length ? `<h3>Assistir ao vivo</h3><p class="nota">A corrida principal passa ao vivo, com o seu piloto em destaque; ele e a equipe decidem a estratégia. O resultado vale para o campeonato.</p>
      <div class="ac-vivo">${vivos.map(m => { const cid = proximaAoVivo(m); return `<button class="bt cl grande" data-vivo="${m.id}" type="button"><span>${esc(nomeP(m))} · ${CATS[m.cat].curto} · ${esc(G.E[m.eq].nome)}</span><small>${esc(CIRC[cid].gp)}</small></button>`; }).join('')}</div>` : ''}
    <div class="acoes"><button class="bt am grande" id="acSim" type="button">Correr ${vivos.length ? 'o resto do' : 'o'} bloco ${prox + 1}</button></div></section>`);
  document.querySelectorAll('[data-vivo]').forEach(b => b.onclick = () => assistirAoVivo(b.dataset.vivo));
  $('#acSim').onclick = () => telaAcadBloco(simulaBlocoAcad());
}
function telaAcadVivoFim(S, m, circ, ordem, dnf) {
  const c = S.carros.find(x => x.meu), pos = c.dnf ? 0 : ordem.indexOf(c) + 1;
  tela(`<section class="painel largo"><span class="k">${esc(circ.gp)} · ${CATS[S.cat].nome}</span><h2>${c.dnf ? `${esc(m.sob)} abandonou` : pos === 1 ? `Vitória de ${esc(m.sob)}!` : `${esc(m.sob)} terminou em ${pos}º`}</h2>
    <ol class="res">${ordem.slice(0, 12).map((x, i) => `<li class="${x.meu ? 'meu' : ''}"><b>${i + 1}</b><i style="background:${x.e.cor}"></i><span>${esc(nomeP(x.p))}${x.p.acad ? ' <span class="tag">ACADEMIA</span>' : ''}<small>${esc(x.e.nome)}</small></span><em></em></li>`).join('')}</ol>
    <div class="acoes"><button class="bt am grande" id="acVolta" type="button">Voltar à academia</button></div></section>`);
  if (typeof heroResultado === 'function') try { heroResultado(S, pos, ordem); } catch (e) { }
  if (pos === 1) m.moral = clamp(m.moral + 6);
  $('#acVolta').onclick = () => telaAcadTemp();
}
function telaAcadBloco(r) {
  const A = AC(), ultimo = A.bloco >= BLOCOS_F1.length;
  tela(`<section class="painel largo"><span class="k">Temporada ${G.ano} · fim do bloco ${r.bloco + 1}</span><h2>Como foi o bloco</h2>${cabAcad()}
    ${NIVEIS_AC.slice().reverse().map(nv => { const L = r.linhas.filter(l => l.nivel === nv); if (!L.length) return ''; return `<div class="mk-card" style="--c:${COR_NIVEL[nv]};margin-top:10px"><span class="k">${NOME_NIVEL[nv]}</span>${L.map(l => { const m = membro(l.id); return m ? `<div class="mk-seat"><span><b>${esc(nomeP(m))}</b><small>${l.pos ? `${l.pos}º de ${l.n} no campeonato · ${l.pts} pts${l.ganho ? ` (+${l.ganho} no bloco)` : ''}` : 'sem corridas ainda'}</small></span><span>${l.vit ? `<b class="mk-ok">${l.vit} vitória${l.vit > 1 ? 's' : ''}</b> ` : ''}${l.pod ? `${l.pod} pódio${l.pod > 1 ? 's' : ''}` : ''}</span></div>` : ''; }).join('')}</div>`; }).join('')}
    <p>Caixa no bloco: <b class="${r.caixa >= 0 ? 'mk-ok' : 'mk-ruim'}">${r.caixa >= 0 ? '+' : ''}${fmtUS(r.caixa)}</b></p>
    <div class="acoes"><button class="bt am grande" id="acSeg" type="button">${ultimo ? 'Ver o fim da temporada' : `Ir para o bloco ${r.bloco + 2}`}</button></div></section>`);
  $('#acSeg').onclick = () => { if (ultimo) { fimAnoAcad(); telaAcadFim(); } else telaAcadTemp(); };
}
function telaAcadFim() {
  const A = AC(), r = A.fim, anoT = G.ano - 1, acabou = anoT >= ANO_FINAL;
  const serie = nv => { const sr = A.series && A.series[nv]; if (!sr) return ''; const t = tabelaSerie(sr), i = t.findIndex(x => x.meu); if (i < 0) return ''; const lin = (x, k) => `<tr class="${x.meu ? 'meu' : ''}"><td>${k + 1}º</td><td>${esc(x.nome)}</td><td>${x.pts}</td></tr>`; return `<div class="mk-card" style="--c:${COR_NIVEL[nv]}"><span class="k">${NOME_NIVEL[nv]}</span><table class="ac-tab">${t.slice(0, 5).map(lin).join('')}${i >= 5 ? t.slice(5).map((x, k) => x.meu ? lin(x, k + 5) : '').join('') : ''}</table></div>`; };
  tela(`<section class="painel largo"><span class="k">Fim da temporada ${anoT}</span><h2>${r.titulos.length ? 'Ano de títulos!' : 'Balanço do ano'}</h2>${cabAcad()}
    ${r.titulos.length ? `<div class="novid subida" role="status">${r.titulos.map(t => `<p><b>${esc(t)}</b></p>`).join('')}</div>` : ''}
    <div class="mk-card" style="margin-top:12px"><span class="k">Seus pilotos</span><table class="ac-tab">${r.linhas.map(l => `<tr><td>${esc(l.nome)}</td><td>${CURTO_NIVEL[l.nivel]}</td><td>${l.pos ? `${l.pos}º de ${l.n}` : '–'}</td><td>${l.pts} pts</td></tr>`).join('')}</table>
      ${r.sl.length ? `<ul class="nota">${r.sl.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>
    <div class="mk-grid" style="margin-top:12px">${['reg', 'f4', 'kart'].map(serie).join('')}</div>
    <div class="mk-card" style="margin-top:12px"><span class="k">Diretoria da ${esc(A.eqNome)}</span><p>Confiança ${r.dConf >= 0 ? 'subiu' : 'caiu'} ${Math.abs(r.dConf)} pontos e está em <b>${A.conf}</b>. Orçamento do ano que vem: <b>${fmtUS(r.orc)}</b>.${r.devolve ? ` A verba é anual: ${fmtUS(r.devolve)} que sobraram voltaram para a equipe.` : ''}</p>${r.meta ? `<p>${esc(r.meta)}</p>` : ''}${r.demitido ? '<p class="mk-ruim"><b>A diretoria decidiu trocar o diretor da academia.</b></p>' : ''}</div>
    ${r.noticias.length ? `<h3>Mercado</h3><ul class="news">${r.noticias.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
    ${r.resposta ? `<div class="mk-card" style="margin-top:12px"><span class="k">Resposta ao seu relatório</span><ul class="nota">${r.resposta.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    <div class="acoes"><button class="bt am grande" id="acPre" type="button">${acabou ? 'Ver o legado' : r.demitido ? 'Ver propostas' : !r.resposta && A.mem.length ? `Escrever o relatório para a ${esc(A.eqNome)}<small>e depois a pré-temporada ${G.ano}</small>` : `Ir para a pré-temporada ${G.ano}`}</button></div></section>`);
  $('#acPre').onclick = () => { if (acabou) { A.encerrada = 1; salvaAcad(); return telaLegadoAcad(); } if (!r.demitido && !r.resposta && A.mem.length) return telaRelatorioAcad(); A.fase = 'pre'; abaAc = 'pilotos'; salvaAcad(); telaAcademia(); };
}
/* ---------- relatório de fim de ano para o chefe da equipe ---------- */
const REC_AC = { subir: 'Subir de categoria', manter: 'Mais um ano na categoria', f1: 'Pronto para a F1', dispensar: 'Dispensar' };
function opcoesRelatorio(m) {
  if (m.nivelAc === 'mundial') return ['manter'];
  const ops = opcoesNivel(m), L = [];
  if (ops.some(nv => nv !== m.nivelAc)) L.push('subir');
  L.push('manter');
  if (m.nivelAc === 'acesso' && prontoF1(m)) L.unshift('f1');
  L.push('dispensar');
  return L;
}
function recPadrao(m, l) {
  const ops = opcoesRelatorio(m);
  if (ops.includes('f1')) return 'f1';
  if (ops.includes('subir') && l && l.pos && l.pos <= Math.max(3, Math.round(l.n * 0.2))) return 'subir';
  return 'manter';
}
const desempenho = l => !l || !l.pos ? 'sem' : l.pos <= 3 ? 'bom' : l.pos <= l.n / 2 ? 'medio' : 'fraco';
function enviaRelatorio(recs) {
  const A = AC(), r = A.fim, resp = []; let d = 1;
  for (const l of r.linhas) {
    const m = membro(l.id); if (!m || !A.mem.includes(m.id)) continue;
    const rec = recs[m.id] || 'manter', q = desempenho(l), nome = nomeP(m);
    l.rec = rec;
    if (rec === 'f1') { d += prontoF1(m) ? 4 : -2; resp.push(prontoF1(m) ? `A equipe aprovou: ${nome} vai disputar uma vaga na F1.` : `A equipe estranhou a indicação de ${nome} para a F1 sem a superlicença.`); m.plano = { nivel: 'mundial', f1: 'promove' }; }
    else if (rec === 'subir') {
      const prox = opcoesNivel(m).filter(nv => nv !== m.nivelAc).pop();
      if (q === 'fraco') { d -= 2; resp.push(`A equipe questionou a subida de ${nome}, que terminou em ${l.pos}º.`); } else if (q === 'bom') d += 1;
      m.plano = { nivel: prox, tier: (m.plano && m.plano.tier) || 'media', eq: null };
    }
    else if (rec === 'dispensar') { d += q === 'fraco' ? 1 : q === 'bom' ? -2 : 0; if (q === 'bom') resp.push(`A equipe não entendeu a dispensa de ${nome}, que terminou em ${l.pos}º.`); saiDaAcademia(m, 'foi dispensado depois do relatório'); }
    else { m.plano = { nivel: m.nivelAc, tier: (m.plano && m.plano.tier) || 'media', eq: m.eq || (m.plano && m.plano.eq) || null }; if (q === 'bom' && opcoesRelatorio(m).includes('subir') && m.idade >= 16) resp.push(`A equipe sugere pensar na subida de ${nome} no ano que vem.`); }
  }
  A.conf = clamp(Math.round(A.conf + d));
  resp.unshift(d >= 3 ? `A diretoria da ${A.eqNome} elogiou o relatório: +${d} de confiança.` : d >= 0 ? `A diretoria da ${A.eqNome} recebeu o relatório e aprovou o plano (${d >= 1 ? '+' + d : d} de confiança).` : `A diretoria da ${A.eqNome} ficou com dúvidas sobre o plano: ${d} de confiança.`);
  r.resposta = resp;
  (A.relatorios ??= []).unshift({ ano: r.ano, linhas: r.linhas.map(l => ({ nome: l.nome, nivel: l.nivel, pos: l.pos, n: l.n, rec: l.rec || '' })), resposta: resp });
  A.relatorios = A.relatorios.slice(0, 12);
  salvaAcad();
}
function telaRelatorioAcad() {
  const A = AC(), r = A.fim, e = eqMae(), ch = e && e.chefeId && typeof getCh === 'function' && getCh(e.chefeId);
  const linhas = r.linhas.filter(l => A.mem.includes(l.id) && membro(l.id));
  tela(`<section class="painel largo relatorio"><span class="k">Relatório da academia · temporada ${r.ano}</span><h2>Relatório para a ${esc(A.eqNome)}</h2>
    <p class="lead">Para: ${ch ? `${esc(nomeCh(ch))}, chefe da equipe` : 'chefe da equipe'}, e diretoria da ${esc(A.eqNome)}. De: ${esc(A.dono)}, diretor da academia.</p>
    <p class="nota">Recomende o caminho de cada piloto para ${G.ano}. As recomendações viram o plano da pré-temporada (você ainda pode mudar lá), e a diretoria avalia se elas batem com os resultados.</p>
    ${linhas.map(l => { const m = membro(l.id), ops = opcoesRelatorio(m), pad = recPadrao(m, l), sl = slTotal(m), prox = opcoesNivel(m).filter(nv => nv !== m.nivelAc).pop(); return `<article class="ac-pil" style="--c:${COR_NIVEL[l.nivel]}">${cartaMembro(m)}<div>
      <h4>${esc(l.nome)} ${estrelas(estPiloto(m))}</h4>
      <div class="ac-dados"><span>${NOME_NIVEL[l.nivel]}</span><span>${l.pos ? `<b>${l.pos}º</b> de ${l.n}` : 'sem classificação'}</span><span>${l.pts} pts</span>${l.vit ? `<span><b>${l.vit}</b> vitória${l.vit > 1 ? 's' : ''}</span>` : ''}${l.pod ? `<span>${l.pod} pódio${l.pod > 1 ? 's' : ''}</span>` : ''}<span>ritmo ${Math.round(m.ritmo)} (${l.evo >= 0 ? '+' : ''}${l.evo || 0} no ano)</span><span>${m.idade} anos</span><span>teto ${potTxt(m)}</span>${sl ? `<span>superlicença ${sl}/40</span>` : ''}</div>
      <div class="ac-linha"><span>Recomendação</span><span class="chips" role="radiogroup" aria-label="Recomendação para ${esc(l.nome)}">${ops.map(k => `<button class="bt mini ${k === pad ? 'am' : 'cl'}" role="radio" aria-checked="${k === pad}" data-rec="${m.id}:${k}" type="button">${k === 'subir' && prox ? `Subir para a ${CURTO_NIVEL[prox]}` : REC_AC[k]}</button>`).join('')}</span></div></div></article>`; }).join('')}
    <div class="acoes"><button class="bt am grande" id="acEnvia" type="button">Enviar o relatório</button><button class="bt cl" id="acVoltaFim" type="button">Voltar ao balanço do ano</button></div></section>`);
  const recs = Object.fromEntries(linhas.map(l => [l.id, recPadrao(membro(l.id), l)]));
  document.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => {
    const [id, k] = b.dataset.rec.split(':'); recs[id] = k;
    b.parentElement.querySelectorAll('[data-rec]').forEach(x => { const on = x === b; x.classList.toggle('am', on); x.classList.toggle('cl', !on); x.setAttribute('aria-checked', on); });
  });
  $('#acVoltaFim').onclick = () => telaAcadFim();
  $('#acEnvia').onclick = () => { enviaRelatorio(recs); SOM.toca && SOM.toca('ok'); telaAcadFim(); };
}
function telaAcadDemitido() {
  const A = AC(), L = propostasAcad();
  tela(`<section class="painel largo"><span class="k">Pré-temporada ${G.ano}</span><h2>A ${esc(A.eqNome)} trocou de diretor</h2>
    <p class="lead">A confiança da diretoria acabou. Com a sua reputação (${Math.round(A.rep)}), estas equipes querem você na academia delas. Os pilotos atuais ficam na ${esc(A.eqNome)}.</p>
    <div class="mk-grid">${L.map(n => `<button class="mk-opcao" type="button" data-nova="${esc(n)}"><span><b>${esc(n)}</b><small class="nota">orçamento ${fmtUS(ORC_ACAD[n] || 6000)}/ano</small></span></button>`).join('')}</div></section>`);
  document.querySelectorAll('[data-nova]').forEach(b => b.onclick = () => { mudaDeEquipe(b.dataset.nova); abaAc = 'pilotos'; telaAcademia(); });
}
function telaLegadoAcad() {
  const A = AC();
  const vitF1 = A.formados.reduce((a, f) => a + ((G.P[f.id] && G.P[f.id].vit) || 0), 0);
  telaLegado({ modo: 'Diretor da academia', titulo: `${A.dono}: ${G.ano - A.inicio} temporadas formando pilotos`, sub: `Academias: ${A.equipes.map(esc).join(', ')}`,
    numeros: [[A.formados.length, 'Pilotos na F1'], [A.titulos.length, 'Títulos'], [vitF1, 'Vitórias dos formados'], [Math.round(A.rep), 'Reputação']],
    listas: [['Formados na academia', A.formados.map(f => `${f.nome}: estreia em ${f.ano}, pela ${f.eq}`)], ['Títulos', A.titulos.slice().reverse()]] });
}

/* ---------- ligação com o menu e o topo ---------- */
{
  const topoOrig = topo;
  topo = function () {
    if (G && G.modo === 'academia' && G.acad) {
      const e = eqMae();
      $('#topoInfo').innerHTML = `<span class="chip eq" style="--c:${e.cor}">Academia ${esc(G.acad.eqNome)}</span><span class="chip">${G.ano}</span><span class="chip">${fmtUS(G.acad.caixa)}</span>`;
      corDaEquipe();
      return;
    }
    topoOrig();
  };
}
