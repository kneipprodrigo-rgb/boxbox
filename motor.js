/* ===================== MOTOR: mundo, carreira, campeonato, mercado e contratos ===================== */
const R = Math.random;
const rint = (a, b) => a + Math.floor(R() * (b - a + 1));
const rnd = (a, b) => a + R() * (b - a);
const pick = l => l[Math.floor(R() * l.length)];
const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const meio = x => Math.round(x * 2) / 2;
const fmtDin = v => v >= 1000 ? `US$ ${(v / 1000).toFixed(v % 1000 ? 2 : 0).replace('.', ',')} milhão${v >= 2000 ? 'ões' : ''}`.replace('milhãoões', 'milhões') : `US$ ${Math.round(v)} mil`;
let G = null, _id = 1;
const nid = p => p + (_id++).toString(36);

function estrelasNum(x) { return clamp(meio(x), 0.5, 5); }
function estrelas(n) {
  n = estrelasNum(n); let s = '';
  for (let i = 1; i <= 5; i++) s += n >= i ? '<i class="e ch"></i>' : n >= i - 0.5 ? '<i class="e me"></i>' : '<i class="e va"></i>';
  return `<span class="estrelas" role="img" aria-label="${String(n).replace('.', ',')} de 5 estrelas">${s}</span>`;
}
const valorPiloto = p => p.ritmo * 0.62 + p.cons * 0.14 + p.pneus * 0.1 + p.chuva * 0.14;
const estPiloto = p => (valorPiloto(p) - 50) / 9.6;
// largada: estimativa do jogo a partir de consistência, agressividade e ritmo (pilotos reais); fictícios ganham uma variação própria
const largBase = p => clamp(Math.round(p.cons * 0.45 + p.agres * 0.25 + p.ritmo * 0.3), 35, 97);
const largDe = p => p.larg ?? largBase(p);
// potencial em estrelas: para os mais jovens é uma estimativa, que fica precisa com a idade
const estPot = p => (p.pot - 50) / 9.6 + (p.idade <= 22 ? ((hashStr(String(p.id)) % 3) - 1) * 0.5 : 0);
const estEquipe = e => (e.perf - 56) / 7.6;

/* ---------- geração ---------- */
function sorteiaPais() { const t = Object.values(PAIS_PESO).reduce((a, b) => a + b, 0); let x = R() * t; for (const [k, v] of Object.entries(PAIS_PESO)) { x -= v; if (x <= 0) return k; } return 'BRA'; }
const _nomes = new Set();
function gerarPiloto(cat, idade) {
  const c = CATS[cat];
  let nac, fem, nome, sob, k = 0;
  do { nac = sorteiaPais(); const [fs, ls, ff] = NOMES[nac]; fem = R() < 0.08; nome = fem ? pick(ff) : pick(fs); sob = pick(ls); }
  while (_nomes.has(nome + ' ' + sob) && ++k < 30);
  _nomes.add(nome + ' ' + sob);
  const ritmo = rint(c.ritmo[0], c.ritmo[1]);
  idade = idade || rint(c.idade[0], c.idade[1]);
  const p = { id: nid('p'), nome, sob, nac, idade, cat, eq: null, ritmo, cons: rint(55, 92), chuva: rint(45, 95), pneus: rint(50, 92), agres: rint(30, 90),
    pot: clamp(ritmo + (idade < 22 ? rint(4, 20) : idade < 27 ? rint(0, 8) : 0), 0, 99), temp: pick(PERSONALIDADES), contrato: 0, titulos: 0, vit: 0 };
  p.agres = clamp(p.agres + ({ explosivo: 15, cauteloso: -18, calmo: -6 }[p.temp] || 0), 25, 95);
  p.larg = clamp(largBase(p) + rint(-8, 8), 35, 97);
  return p;
}
function pilotoReal(cat, [nome, sob, nac, nasc, num, cd, ritmo, cons, chuva, pneus, agres], ano) {
  _nomes.add(nome + ' ' + sob);
  const idade = ano - nasc;
  const p = { id: nid('p'), nome, sob, nac, idade, cat, eq: null, ritmo, cons, chuva, pneus, agres, num, cod: cd, real: 1,
    pot: clamp(ritmo + (idade < 22 ? 5 : idade < 26 ? 2 : 0), 0, 99), contrato: 0, titulos: 0, vit: 0 };
  p.temp = estiloReal(p);
  p.larg = largBase(p);
  return p;
}
function cod(p, usados) {
  const base = p.sob.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();
  let c = base.slice(0, 3);
  for (let i = 3; usados.has(c) && i < base.length; i++) c = base.slice(0, 2) + base[i];
  while (usados.has(c)) c = base.slice(0, 2) + String.fromCharCode(65 + rint(0, 25));
  usados.add(c); return c;
}
function codigos(cat) {
  const us = new Set(), ns = new Set(), lista = pilotosCat(cat);
  for (const p of lista) if (p.real) { us.add(p.cod); ns.add(p.num); }
  for (const p of lista) {
    if (p.real) continue;
    p.cod = cod(p, us);
    if (!p.num || ns.has(p.num)) { do p.num = rint(2, 99); while (ns.has(p.num)); }
    ns.add(p.num);
  }
}
const CHEFES = ['Martin Kessler', 'Giulia Moretti', 'Paul Ashdown', 'Hiroshi Tanaka', 'Renata Siqueira', 'Laurent Dubois', 'Erik Lindqvist', 'Carla Ventura', 'Dmitri Volkov', 'Ana Beltrão', 'Owen Pritchard', 'Sergio Valdés', 'Marta Kowalski'];
function mundoNovo(ano) {
  const P = {}, E = {};
  for (const cat of ORDEM_CATS) {
    const c = CATS[cat];
    EQUIPES0[cat].forEach(([nome, cor, cor2, perf], i) => {
      const e = { id: nid('e'), nome, cor, cor2, cat, perf: perf || rint(c.perf[0], c.perf[1]), pil: [], chefe: pick(CHEFES) };
      E[e.id] = e;
      const reais = (PILOTOS0[cat] || [])[i] || [];
      for (let k = 0; k < c.porEq; k++) {
        const p = reais[k] ? pilotoReal(cat, reais[k], ano) : gerarPiloto(cat);
        p.eq = e.id; p.contrato = ano + rint(0, 2); P[p.id] = p; e.pil.push(p.id);
      }
    });
  }
  return { P, E };
}
// preferências do jogador guardadas no save
const opcoes = () => (G.opc ??= { duracao: 'normal', lento: true });
const pilotosCat = cat => Object.values(G.P).filter(p => p.cat === cat && p.eq);
const equipesCat = cat => Object.values(G.E).filter(e => e.cat === cat);
const equipe = id => G.E[id];
const piloto = id => G.P[id];
const companheiros = () => equipe(G.eqId).pil.filter(id => id !== G.pilotoId);
const nomeP = p => `${p.nome} ${p.sob}`;

/* ---------- carreira ---------- */
function novaCarreira(cfg) {
  _id = 1; _nomes.clear();
  const ano = cfg.ano || ANO_INICIAL;
  G = { v: 2, ano, cat: cfg.cat, eqId: null, pilotoId: null, P: null, E: null,
    eng: { nome: cfg.nome || 'Engenheiro', st: { acerto: 1.5, estrategia: 1.5, radio: 1.5 }, xp: 0, pontosSkill: 0, rep: { base: 18, acesso: 34, mundial: 52 }[cfg.cat], ganhos: 0, vit: 0, pod: 0, corridas: 0, titulos: [], equipes: [] },
    contrato: null, respeito: 55, afin: {}, temp: null, noticias: [], hist: [], flags: {}, bonusAcerto: 0, inicio: ano };
  Object.assign(G, mundoNovo(ano));
  for (const c of ORDEM_CATS) codigos(c);
  return G;
}
function afin(id) { return G.afin[id] ?? 50; }
function mexeAfin(id, d, motivo) {
  if (!d) return 0;
  const a0 = afin(id), k = d > 0 ? (0.75 + 0.1 * G.eng.st.radio) * (a0 > 85 ? 0.35 : a0 > 70 ? 0.6 : 1) : 1.1 - 0.05 * G.eng.st.radio;
  const v = Math.round(d * k);
  G.afin[id] = clamp(afin(id) + v, 0, 100);
  if (motivo) avisos.push(`${v > 0 ? '+' : ''}${v} afinidade com ${piloto(id).sob}${motivo ? ' · ' + motivo : ''}`);
  return v;
}
function mexeResp(d, motivo) { if (!d) return; G.respeito = clamp(G.respeito + d); if (motivo) avisos.push(`${d > 0 ? '+' : ''}${d} respeito do chefe · ${motivo}`); }
function mexeRep(d, motivo) { d = Math.round(d * 10) / 10; if (!d) return; G.eng.rep = clamp(Math.round((G.eng.rep + d) * 10) / 10); if (motivo) avisos.push(`${d > 0 ? '+' : ''}${String(d).replace('.', ',')} reputação · ${motivo}`); }
let avisos = [];
/* ---------- estatísticas da sua carreira (com o piloto que você engenheirou) ---------- */
const ESTAT0 = () => ({ gp: 0, vit: 0, pod: 0, top10: 0, pole: 0, vr: 0, dnf: 0, spr: 0, sprVit: 0, sprPod: 0, sprPole: 0, melhor: 0, primeira: null });
function estat(cat) {
  if (!G.eng.est) { G.eng.est = {}; const l = ESTAT0(); l.gp = G.eng.corridas || 0; l.vit = G.eng.vit || 0; l.pod = G.eng.pod || 0; G.eng.est[G.cat] = l; } // saves antigos
  return (G.eng.est[cat] ??= ESTAT0());
}
function totalEstat() {
  estat(G.cat);
  const t = ESTAT0(); t.melhor = 0;
  for (const s of Object.values(G.eng.est)) for (const k of Object.keys(t)) if (typeof s[k] === 'number' && k !== 'melhor') t[k] += s[k];
  return t;
}
const contaTitulos = () => { const t = G.eng.titulos || []; return { pil: t.filter(x => /pilotos/.test(x)).length, eq: t.filter(x => /equipes/.test(x)).length }; };
const temporadaMinha = () => (G.temp.minha ??= { vit: 0, pod: 0, pole: 0, vr: 0 });
const MARCOS = [1, 5, 10, 25, 50, 75, 100];
// pole do seu piloto (do grid da corrida principal ou da sprint da F1)
function registraPole(ids, sprintF1) {
  if (ids[0] !== G.pilotoId) return;
  const st = estat(G.cat);
  if (sprintF1) { st.sprPole++; return; }
  st.pole++; temporadaMinha().pole++;
  const tot = totalEstat().pole;
  if (MARCOS.includes(tot)) avisos.push(`Marco: ${tot === 1 ? 'primeira pole' : tot + 'ª pole'} da sua carreira!`);
}
// resultado do seu piloto numa corrida (sprint ou principal)
function registraEstat(S, c, pos) {
  const st = estat(G.cat), circ = S.circ;
  if (S.sprint) { st.spr++; if (pos === 1) st.sprVit++; if (pos && pos <= 3) st.sprPod++; return; }
  const tm = temporadaMinha();
  st.gp++; if (c.dnf) st.dnf++;
  if (pos && pos <= 10) st.top10++;
  if (pos && (!st.melhor || pos < st.melhor)) st.melhor = pos;
  if (S.melhorVolta.id === c.id) { st.vr++; tm.vr++; }
  if (pos && pos <= 3) { st.pod++; tm.pod++; const tp = totalEstat().pod; if (pos > 1 && MARCOS.includes(tp)) avisos.push(`Marco: ${tp === 1 ? 'primeiro pódio' : tp + 'º pódio'} da sua carreira!`); }
  if (pos === 1) { st.vit++; tm.vit++; if (!st.primeira) st.primeira = `${circ.gp} ${G.ano}`; const tv = totalEstat().vit; if (MARCOS.includes(tv)) avisos.push(`Marco: ${tv === 1 ? 'primeira vitória' : tv + 'ª vitória'} da sua carreira${tv === 1 ? ` (${CATS[G.cat].curto})` : ''}!`); }
}

/* ---------- temporada ---------- */
function novaTemporada() {
  const cat = G.cat, cal = CALENDARIO[cat].slice();
  G.temp = { cat, ano: G.ano, rodada: 0, cal, res: [], pts: {}, ptsE: {} };
  G.fds = null;
  for (const p of pilotosCat(cat)) G.temp.pts[p.id] = 0;
  for (const e of equipesCat(cat)) G.temp.ptsE[e.id] = 0;
  for (const e of Object.values(G.E)) e.perf0 = e.perf;
  for (const p of Object.values(G.P)) p.evoTemp = 0;
  G.temp.novidades = [];
  G.outras = {};
  for (const c of ORDEM_CATS) if (c !== cat) G.outras[c] = novaTempOutra(c);
  if (!G.eng.equipes.includes(G.eqId)) G.eng.equipes.push(G.eqId);
}
function tabelaPilotos(t = G.temp) {
  return Object.entries(t.pts).map(([id, pts]) => ({ p: piloto(id), pts, vit: t.res.filter(r => r.tipo !== 'sprint' && r.ordem[0] === id).length }))
    .filter(x => x.p).sort((a, b) => b.pts - a.pts || b.vit - a.vit);
}
function tabelaEquipes(t = G.temp) {
  return Object.entries(t.ptsE).map(([id, pts]) => ({ e: equipe(id), pts })).filter(x => x.e).sort((a, b) => b.pts - a.pts);
}
function addPts(t, id, n) { if (!n || !id) return; t.pts[id] = (t.pts[id] || 0) + n; const e = piloto(id).eq; if (e) t.ptsE[e] = (t.ptsE[e] || 0) + n; }
// pontos de uma corrida (tabela da categoria + 1 pela volta mais rápida na F2/F3, se terminar no top 10)
function somaPontos(t, cat, tipo, ordem, vr) {
  const tab = PONTOS_CAT[cat][tipo];
  ordem.forEach((id, i) => { if (i < tab.length) addPts(t, id, tab[i]); });
  const iv = ordem.indexOf(vr);
  if (PONTOS_CAT[cat].vr && iv >= 0 && iv < 10) addPts(t, vr, PONTOS_CAT[cat].vr);
}
function registraResultado(circId, ordem, dnf, extra, tipo = 'principal') {
  const t = G.temp;
  somaPontos(t, t.cat, tipo, ordem, extra && extra.vr);
  if (tipo !== 'sprint' && ordem[0]) piloto(ordem[0]).vit++;
  t.res.push({ circ: circId, ordem, dnf, tipo, rodada: t.rodada, ...extra });
  if (tipo !== 'sprint') {
    t.rodada++;
    t.novidades ??= [];
    for (const p of evolucaoNaTemporada(t, ordem)) t.novidades.push({ rodada: t.rodada, tipo: 'piloto', id: p.id, txt: `${nomeP(p)} evolui com as boas corridas: ritmo ${p.ritmo - 1} → ${p.ritmo}.` });
    if (t.cat === 'mundial' && t.rodada % 4 === 0 && t.rodada < t.cal.length) {
      const r = atualizacoesF1(t), meu = r.find(x => x.id === G.eqId), fmt = g => (g >= 0 ? '+' : '') + g.toFixed(1).replace('.', ',');
      t.novidades.push({ rodada: t.rodada, tipo: 'carros', r, txt: `Pacotes de atualização na F1: ${r.slice(0, 3).map(x => `${equipe(x.id).nome} ${fmt(x.g)}`).join(' · ')}${meu ? `. Sua equipe: ${fmt(meu.g)}${meu.falhou ? ' (a peça não funcionou)' : ''}` : ''}.` });
    }
    // as outras categorias correm no mesmo fim de semana (e as etapas da F1 entre as suas)
    garanteOutras();
    for (const n of resumoOutras(avancaOutras(idxF1(circId)))) t.novidades.push({ rodada: t.rodada, tipo: 'outras', ...n });
  }
}
const inverteGrid = (ids, n) => ids.slice(0, n).reverse().concat(ids.slice(n));
function qualiRapida(cat) {
  const k = PESO_RAPIDO[cat];
  return pilotosCat(cat).map(p => ({ id: p.id, s: equipe(p.eq).perf * k.c + p.ritmo * k.p + rnd(-3, 3) })).sort((a, b) => b.s - a.s).map(x => x.id);
}
// posição esperada de cada piloto (carro + piloto)
function forcaGrid(cat) {
  const w = PESO_RAPIDO[cat];
  return pilotosCat(cat).map(p => ({ id: p.id, f: equipe(p.eq).perf * w.c + valorPiloto(p) * w.p })).sort((a, b) => b.f - a.f);
}
function esperado(id) { return forcaGrid(G.cat).findIndex(x => x.id === id) + 1; }

/* corrida rápida (categorias que você não acompanha e simulação de fim de ano) */
function corridaRapida(cat, circ, grid, sprint) {
  const lista = pilotosCat(cat).map(p => {
    const e = equipe(p.eq), w = R() < circ.chuva * 0.6 ? 1 : 0, gi = grid ? grid.indexOf(p.id) : -1;
    const dnf = R() < (sprint ? 0.035 : 0.06) + (w ? 0.04 : 0);
    const bonusGrid = gi >= 0 ? (grid.length - gi) * (sprint ? 0.42 : 0.22) * (1 - circ.ultra * 0.5) : 0;
    const k = PESO_RAPIDO[cat];
    return { id: p.id, dnf, s: e.perf * k.c + p.ritmo * (k.p - 0.1) + (w ? p.chuva * 0.1 : p.cons * 0.1) + rnd(-6.5, 6.5) * (cat === 'mundial' ? 1 : 1.25) + bonusGrid };
  });
  const ordem = lista.filter(x => !x.dnf).sort((a, b) => b.s - a.s).map(x => x.id);
  return { ordem, dnf: lista.filter(x => x.dnf).map(x => x.id) };
}
/* ---------- as três categorias no mesmo ano ----------
   F2 e F3 correm nos fins de semana da F1, então o calendário da F1 é a linha do tempo: quando você termina
   uma etapa, as outras categorias correm tudo o que acontece até aquele fim de semana. */
const idxF1 = cid => CALENDARIO.mundial.indexOf(cid);
function novaTempOutra(cat) {
  const t = { cat, ano: G.ano, rodada: 0, cal: CALENDARIO[cat].slice(), res: [], pts: {}, ptsE: {} };
  for (const p of pilotosCat(cat)) t.pts[p.id] = 0;
  for (const e of equipesCat(cat)) t.ptsE[e.id] = 0;
  return t;
}
// uma etapa simulada de uma categoria que você não acompanha
function rodadaRapida(t) {
  const cat = t.cat, cid = t.cal[t.rodada], circ = CIRC[cid], q = qualiRapida(cat);
  if (temSprint(cat, cid)) {
    const gs = cat === 'mundial' ? qualiRapida(cat) : inverteGrid(q, INVERTE[cat]);
    const sp = corridaRapida(cat, circ, gs, true), vr = sp.ordem[rint(0, Math.min(9, sp.ordem.length - 1))];
    somaPontos(t, cat, 'sprint', sp.ordem, vr);
    t.res.push({ circ: cid, ordem: sp.ordem, dnf: sp.dnf, tipo: 'sprint', rodada: t.rodada });
  }
  addPts(t, q[0], PONTOS_CAT[cat].pole);
  const { ordem, dnf } = corridaRapida(cat, circ, q), vr = ordem[rint(0, Math.min(9, ordem.length - 1))];
  somaPontos(t, cat, 'principal', ordem, vr);
  if (ordem[0]) piloto(ordem[0]).vit++;
  t.res.push({ circ: cid, ordem, dnf, tipo: 'principal', rodada: t.rodada, pole: q[0] });
  t.rodada++;
  evolucaoNaTemporada(t, ordem);
  if (cat === 'mundial' && t.rodada % 4 === 0 && t.rodada < t.cal.length) atualizacoesF1(t);
  return { cat, circ: cid, vence: ordem[0] };
}
// corre as etapas das outras categorias até o fim de semana de índice `ate` no calendário da F1
function avancaOutras(ate) {
  const feitas = [];
  for (const t of Object.values(G.outras || {})) while (t.rodada < t.cal.length && idxF1(t.cal[t.rodada]) <= ate) feitas.push(rodadaRapida(t));
  return feitas;
}
// saves antigos: cria as outras temporadas e põe em dia com a sua
function garanteOutras() {
  if (G.outras && Object.values(G.outras).every(t => t.ano === G.ano)) return;
  G.outras = {};
  for (const c of ORDEM_CATS) if (c !== G.temp.cat) G.outras[c] = novaTempOutra(c);
  const feitas = G.temp.res.filter(r => r.tipo !== 'sprint');
  if (feitas.length) avancaOutras(idxF1(feitas[feitas.length - 1].circ));
}
const temporadaDe = cat => cat === G.temp.cat ? G.temp : (garanteOutras(), G.outras[cat]);
// uma linha por categoria: quem venceu desde a sua última etapa e quem lidera
function resumoOutras(feitas) {
  const L = [];
  for (const cat of ORDEM_CATS.slice().reverse()) {
    const rs = feitas.filter(r => r.cat === cat && r.vence);
    if (!rs.length) continue;
    const t = G.outras[cat], lider = tabelaPilotos(t)[0], sob = id => piloto(id).sob, e = id => equipe(piloto(id).eq)?.nome || '';
    const lista = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0];
    const txt = rs.length === 1 ? `${CATS[cat].curto} · ${CIRC[rs[0].circ].cidade}: vitória de ${sob(rs[0].vence)} (${e(rs[0].vence)})`
      : `${CATS[cat].curto} · ${rs.length} etapas (${lista(rs.map(r => CIRC[r.circ].cidade))}): vitórias de ${lista(rs.map(r => sob(r.vence)))}`;
    L.push({ cat, txt: `${txt}. Líder: ${lider ? `${sob(lider.p.id)}, ${lider.pts} pts` : '–'}.` });
  }
  return L;
}

/* ---------- fim de temporada: evolução, mercado de pilotos e propostas ---------- */
function fimTemporada() {
  const ano = G.ano, out = { ano, cat: G.cat, noticias: [], tabelas: {} };
  out.tabelas[G.cat] = { pilotos: tabelaPilotos(), equipes: tabelaEquipes() };
  garanteOutras(); avancaOutras(1e9);   // termina o ano das outras categorias
  for (const c of ORDEM_CATS) if (c !== G.cat) { const t = G.outras[c]; out.tabelas[c] = { pilotos: tabelaPilotos(t), equipes: tabelaEquipes(t) }; }
  for (const c of ORDEM_CATS) { const camp = out.tabelas[c].pilotos[0]; if (camp) camp.p.titulos++; }
  // guarda a equipe com que cada campeão venceu (o mercado pode mudá-lo de equipe logo depois)
  out.campeoes = Object.fromEntries(ORDEM_CATS.map(c => { const x = out.tabelas[c].pilotos[0]; return [c, x ? { id: x.p.id, eq: x.p.eq } : null]; }));
  // sua temporada
  const minha = out.tabelas[G.cat].pilotos, posMeu = minha.findIndex(x => x.p.id === G.pilotoId) + 1;
  const posEq = out.tabelas[G.cat].equipes.findIndex(x => x.e.id === G.eqId) + 1;
  out.posPiloto = posMeu; out.posEquipe = posEq;
  // títulos nas categorias de base pesam mais: são eles que abrem a porta da categoria de cima
  const baseCat = G.cat !== 'mundial';
  if (posMeu === 1) { G.eng.titulos.push(`${CATS[G.cat].nome} ${ano} (pilotos)`); mexeRep(baseCat ? 12 : 8); }
  if (posEq === 1) { G.eng.titulos.push(`${CATS[G.cat].nome} ${ano} (equipes)`); mexeRep(baseCat ? 6 : 4); }
  const tm = temporadaMinha(), ptsMeu = (minha.find(x => x.p.id === G.pilotoId) || {}).pts || 0;
  G.hist.unshift({ ano, cat: G.cat, eq: equipe(G.eqId).nome, cor: equipe(G.eqId).cor, piloto: nomeP(piloto(G.pilotoId)), pos: posMeu, posEq, vit: G.temp.res.filter(r => r.tipo !== 'sprint' && r.ordem[0] === G.pilotoId).length, pod: tm.pod, pole: tm.pole, vr: tm.vr, pts: ptsMeu, titP: posMeu === 1, titE: posEq === 1 });
  G.eng.pontosSkill += 1 + (posMeu <= 3 ? 1 : 0);
  G.eng.rep = clamp(G.eng.rep - 3);                 // a reputação precisa ser renovada todo ano
  out.mercado = mercado(out);
  out.ofertas = ofertas(out);
  return out;
}
function mercado(out) {
  const ano = G.ano, nov = [], P = G.P;
  const vagas = { mundial: [], acesso: [], base: [] };
  const tab = c => out.tabelas[c].pilotos;
  // quem brigou lá na frente da F3 e da F2 não larga a carreira: vai disputar a subida
  const emAlta = new Set([...tab('base').slice(0, 8), ...tab('acesso').slice(0, 5)].map(x => x.p.id));
  // envelhece e evolui (idade, potencial e desempenho na temporada); depois vêm aposentadorias e contratos
  for (const p of Object.values(P)) if (p.eq || p.reserva) p.idade++;
  out.evolucao = evoluiPilotos(out);
  for (const p of Object.values(P)) {
    if (!p.eq || G.E[p.eq]?.marca || p.acad) continue;     // modo Marca e Academia: quem cuida dos seus pilotos é você
    const aposenta = !emAlta.has(p.id) && ((p.cat === 'mundial' && p.idade >= 34 && R() < (p.idade - 32) * 0.16) || (p.cat === 'acesso' && p.idade >= 26 && R() < 0.5) || (p.cat === 'base' && p.idade >= 21 && R() < 0.55));
    if (aposenta) {
      const e = equipe(p.eq); e.pil = e.pil.filter(x => x !== p.id); vagas[p.cat].push(e.id); p.eq = null; p.fora = ano;
      if (p.cat === 'mundial') nov.push(`${nomeP(p)} anuncia a aposentadoria aos ${p.idade} anos.`);
      continue;
    }
    if (p.contrato <= ano && emAlta.has(p.id)) p.contrato = ano + 1;   // segura quem está em alta enquanto o mercado anda
    else if (p.contrato <= ano) {                   // contrato acabou: a equipe renova ou libera
      const e = equipe(p.eq), rank = forcaGrid(p.cat).findIndex(x => x.id === p.id), n = pilotosCat(p.cat).length;
      const fica = R() < (rank < n * 0.5 ? 0.7 : 0.4);
      if (fica) p.contrato = ano + rint(1, 2);
      else { e.pil = e.pil.filter(x => x !== p.id); vagas[p.cat].push(e.id); p.livre = p.cat; p.eqAnt = e.id; p.eq = null; }
    }
  }
  // regra da F2: o campeão não pode correr de novo na categoria; sobe para a F1 ou sai
  const campF2 = tab('acesso')[0]?.p;
  if (campF2 && campF2.cat === 'acesso' && (campF2.eq || campF2.livre === 'acesso')) {
    if (campF2.eq) { const e = equipe(campF2.eq); e.pil = e.pil.filter(x => x !== campF2.id); if (e.marca) (out.marcaSaidas ??= []).push({ id: campF2.id, de: e.id, motivo: 'campeao' }); else vagas.acesso.push(e.id); campF2.eqAnt = e.id; campF2.eq = null; }
    campF2.livre = 'mundial'; campF2.campF2 = ano;
    nov.push(`${nomeP(campF2)}, campeão da F2, não pode defender o título: pela regra, sobe para a F1 ou deixa a categoria.`);
  }
  // transferências já anunciadas na vida real (só na primeira virada de ano)
  if (ano === ANO_INICIAL) for (const t of TRANSF_2027) {
    const p = Object.values(P).find(x => x.real && x.sob === t.sob && (x.eq || x.livre)), e = equipesCat('mundial').find(x => x.nome === t.para);
    if (!p || !e || p.cat === 'mundial' || e.marca || G.E[p.eq]?.marca) continue;
    const sai = e.pil.map(piloto).find(x => x.sob === t.sai);
    if (sai) { e.pil = e.pil.filter(x => x !== sai.id); sai.eq = null; sai.fora = ano; nov.push(`${nomeP(sai)} deixa a ${e.nome}.`); }
    else if (e.pil.length >= CATS.mundial.porEq) continue;
    if (p.eq) { const ea = equipe(p.eq); ea.pil = ea.pil.filter(x => x !== p.id); vagas[p.cat].push(ea.id); p.eqAnt = ea.id; }
    nov.push(`${nomeP(p)} sobe da ${CATS[p.cat].nome} para a ${e.nome} (${t.nota}).`);
    if (p.id === G.pilotoId) out.subiuMeu = { id: p.id, de: p.eqAnt, para: e.id };
    p.cat = 'mundial'; p.eq = e.id; p.contrato = ano + 3; p.livre = null; p.campF2 = 0; p.assinou = ano; e.pil.push(p.id);
  }
  // preenche as vagas de uma categoria com os livres dela e os melhores da categoria de baixo
  const livres = cat => Object.values(P).filter(p => !p.eq && p.livre === cat);
  const preenche = (cat, de) => {
    const eqs = [...new Set(vagas[cat])].map(equipe).filter(e => !e.marca).sort((a, b) => b.perf - a.perf);
    for (const e of eqs) {
      while (e.pil.length < CATS[cat].porEq) {
        // livres: campeão da F2 tem prioridade; quem já correu na F1 leva vantagem de experiência sobre o novato
        let cand = livres(cat).map(p => ({ p, v: valorPiloto(p) + (p.campF2 === ano ? 12 : cat === 'mundial' && p.cat === 'mundial' ? 4 : 0) + (p.reserva ? 3 : 0) + rnd(-4, 4) }));
        if (de) cand = cand.concat(tab(de).filter(x => x.p.eq && x.p.cat === de && !G.E[x.p.eq]?.marca).map((x, i) => ({ p: x.p, v: valorPiloto(x.p) + Math.max(0, 9 - i * 2) - (i > 7 ? 6 : 0) + (x.p.pot - x.p.ritmo) * 0.4 + rnd(-4, 4), sobe: 1, pos: tab(de).indexOf(x) + 1 })));
        if (!de) cand = cand.concat(Array.from({ length: 3 }, () => { const p = gerarPiloto('base', rint(16, 18)); p.eq = null; p.novato = 1; P[p.id] = p; return { p, v: valorPiloto(p) + rnd(-4, 4), novo: 1 }; }));
        cand.sort((a, b) => b.v - a.v);
        const ch = cand[0]; if (!ch) break;
        const p = ch.p;
        if (ch.sobe) {
          const ea = equipe(p.eq); ea.pil = ea.pil.filter(x => x !== p.id); vagas[de].push(ea.id);
          nov.push(`${nomeP(p)} (${ch.pos}º na ${CATS[de].curto}) sobe para a ${CATS[cat].nome} pela ${e.nome}${e.nome === ea.nome ? ', a mesma equipe' : ''}.`);
          if (p.id === G.pilotoId) out.subiuMeu = { id: p.id, de: ea.id, para: e.id };
        }
        else if (p.campF2 === ano || p.reserva) {
          nov.push(`${nomeP(p)} ganha a vaga na ${e.nome}${p.reserva ? ' depois de um ano como reserva' : ''}.`);
          if (p.id === G.pilotoId && p.campF2 === ano) out.subiuMeu = { id: p.id, de: p.eqAnt, para: e.id };
        }
        else if (!ch.novo && p.eqAnt && p.eqAnt !== e.id && cat === 'mundial') nov.push(`${nomeP(p)} troca a ${equipe(p.eqAnt).nome} pela ${e.nome}.`);
        p.cat = cat; p.eq = e.id; p.livre = null; p.novato = 0; p.reserva = 0; p.campF2 = 0; p.contrato = ano + rint(1, 3); p.assinou = ano; e.pil.push(p.id);
      }
    }
  };
  // 1) F1: vagas para os melhores da F2 (o campeão da F2 tem prioridade)
  preenche('mundial', 'acesso');
  for (const p of livres('mundial')) {
    if (p.campF2 === ano) { p.reserva = ano; nov.push(`${nomeP(p)}, campeão da F2, fica sem vaga na F1 e vira piloto reserva.`); continue; }
    if (!p.reserva && p.cat === 'mundial' && p.idade <= 32) { p.reserva = ano; continue; }   // sem vaga: vira reserva e espera
    if (p.reserva && ano - p.reserva < 2) continue;            // reserva ainda espera uma chance
    p.livre = null; p.reserva = 0; p.fora = ano;
  }
  // 2) F3 → F2: os melhores da F3 recebem proposta, de preferência da mesma equipe na F2
  const chance = [1, 0.85, 0.75, 0.6, 0.5, 0.4, 0.3, 0.2];
  let nSobe = 0;
  tab('base').forEach((x, i) => {
    const p = x.p;
    if (!p.eq || p.cat !== 'base' || G.E[p.eq]?.marca || nSobe >= 7 || R() >= (chance[i] ?? 0) + (p.idade >= 20 ? 0.1 : 0)) return;
    const ea = equipe(p.eq), mesma = equipesCat('acesso').find(e => e.nome === ea.nome), v = valorPiloto(p) + 6;  // a F2 aposta em quem vem de cima
    const vaga = e => {
      if (e.pil.length < CATS.acesso.porEq) return { e };
      const fraco = e.pil.map(piloto).filter(q => q.assinou !== ano).sort((a, b) => valorPiloto(a) - valorPiloto(b))[0];
      return fraco && valorPiloto(fraco) < v ? { e, sai: fraco } : null;
    };
    let alvo = null;
    for (const e of [mesma, ...equipesCat('acesso').filter(e => e !== mesma).sort(() => R() - 0.5)]) if (e && !e.marca && (alvo = vaga(e))) break;
    if (!alvo) return;
    const { e, sai } = alvo;
    if (sai) { e.pil = e.pil.filter(id => id !== sai.id); sai.eq = null; sai.livre = 'acesso'; sai.eqAnt = e.id; nov.push(`${nomeP(sai)} perde a vaga na ${e.nome} da F2.`); }
    ea.pil = ea.pil.filter(id => id !== p.id); vagas.base.push(ea.id);
    nov.push(`${nomeP(p)}, ${i === 0 ? 'campeão' : (i + 1) + 'º'} da F3, sobe para a F2 pela ${e.nome}${e.nome === ea.nome ? ', a mesma equipe' : ''}.`);
    if (p.id === G.pilotoId) out.subiuMeu = { id: p.id, de: ea.id, para: e.id };
    p.cat = 'acesso'; p.eq = e.id; p.livre = null; p.contrato = ano + rint(1, 2); p.assinou = ano; e.pil.push(p.id); nSobe++;
  });
  // 3) F2: vagas que sobraram; 4) F3: novatos
  preenche('acesso', 'base');
  for (const p of livres('acesso')) { p.livre = null; p.fora = ano; }      // ninguém quis: sai do grid
  preenche('base', null);
  for (const p of livres('base')) { p.livre = null; p.fora = ano; }
  for (const p of Object.values(P)) if (p.novato && !p.eq) delete P[p.id];   // novatos que não foram escolhidos
  // dança das cadeiras na F1: piloto em alta vai para equipe melhor
  const tm = out.tabelas.mundial.pilotos;
  for (const x of tm.slice(0, 8)) {
    const p = x.p; if (!p.eq || p.cat !== 'mundial' || G.E[p.eq]?.marca || R() > 0.22) continue;
    const ea = equipe(p.eq), melhor = equipesCat('mundial').filter(e => !e.marca && e.perf > ea.perf + 4).sort(() => R() - 0.5)[0];
    if (!melhor) continue;
    const sai = melhor.pil.map(piloto).sort((a, b) => valorPiloto(a) - valorPiloto(b))[0];
    if (!sai || valorPiloto(sai) > valorPiloto(p)) continue;
    ea.pil = ea.pil.filter(i => i !== p.id).concat(sai.id); melhor.pil = melhor.pil.filter(i => i !== sai.id).concat(p.id);
    sai.eq = ea.id; p.eq = melhor.id; p.contrato = ano + 2; p.eqAnt = ea.id;
    nov.push(`Bomba no mercado: ${nomeP(p)} deixa a ${ea.nome} e assina com a ${melhor.nome}; ${nomeP(sai)} faz o caminho inverso.`);
  }
  // carros: na F1 os pacotes chegaram durante o ano (a F1 corre junto, mesmo quando você está na F2 ou na F3);
  // na virada do ano o desenvolvimento continua e o grid tende a se aproximar. F2 e F3 têm carro igual para todos.
  out.carros = [];
  for (const e of Object.values(G.E)) {
    const c = CATS[e.cat], mid = (c.perf[0] + c.perf[1]) / 2;
    const amp = e.cat === 'mundial' ? 2.5 : 1.2;
    e.perf = clamp(Math.round((e.perf + rnd(-amp, amp) + (mid - e.perf) * 0.06) * 10) / 10, c.perf[0] - 2, c.perf[1] + 2);
  }
  // o nível médio de cada categoria volta ao de referência: quem evoluiu mais que os outros fica na frente, sem inflar todo mundo
  for (const cat of ORDEM_CATS) {
    const eqs = equipesCat(cat), ref = EQUIPES0[cat].reduce((a, x) => a + x[3], 0) / EQUIPES0[cat].length, media = eqs.reduce((a, e) => a + e.perf, 0) / (eqs.length || 1);
    for (const e of eqs) e.perf = clamp(Math.round((e.perf - (media - ref)) * 10) / 10, CATS[cat].perf[0] - 2, CATS[cat].perf[1] + 2);
  }
  for (const e of Object.values(G.E)) out.carros.push({ id: e.id, cat: e.cat, de: e.perf0 ?? e.perf, para: e.perf });
  for (const c of ORDEM_CATS) codigos(c);
  return nov;
}
/* ---------- evolução de pilotos e carros ---------- */
// fim de temporada: idade dá o ritmo natural, o desempenho acelera ou freia, e o teto é o potencial
function evoluiPilotos(out) {
  const lista = [], fg = {};
  for (const c of ORDEM_CATS) fg[c] = forcaGrid(c).map(x => x.id);
  for (const p of Object.values(G.P)) {
    if (!p.eq || !out.tabelas[p.cat]) continue;
    const tab = out.tabelas[p.cat].pilotos, n = tab.length || 1, pos = tab.findIndex(x => x.p.id === p.id), exp = fg[p.cat].indexOf(p.id);
    const d = pos >= 0 && exp >= 0 ? clamp((exp - pos) / Math.max(4, n * 0.4), -1, 1) : 0;
    const meus = pos >= 0 ? tab[pos].pts : 0, cps = tab.filter(x => x.p.eq === p.eq && x.p.id !== p.id);
    const tm = cps.length ? (cps.every(x => meus > x.pts) ? 1 : cps.every(x => meus < x.pts) ? -1 : 0) : 0;
    const desemp = d * 0.65 + tm * 0.35, i = p.idade;
    let g = i <= 21 ? rnd(1.5, 4) : i <= 24 ? rnd(0.5, 3) : i <= 29 ? rnd(-0.5, 1.5) : i <= 32 ? rnd(-1.5, 0.5) : rnd(-3, -0.5);
    g += desemp * (i <= 25 ? 2.2 : 1.2);
    if (p.id === G.pilotoId) g += (afin(p.id) >= 70 ? 0.6 : 0) + G.eng.st.radio * 0.15;   // engenheiro que ele confia ajuda
    if (G.E[p.eq]?.marca && i <= 25) g += (G.marca?.acad || 0) * 0.3;                     // modo Marca: academia própria
    if (p.acad && G.acad) g += bonusTreinoAcad(p);                                         // Diretor da academia: treinadores e foco
    if (i <= 29) p.pot = clamp(p.pot + (desemp > 0.4 ? rint(0, i <= 25 ? 3 : 1) : desemp < -0.4 && i <= 25 ? -rint(0, 2) : 0), p.ritmo, 99);
    const antes = p.ritmo, larg0 = largDe(p);
    p.ritmo = g >= 0 ? Math.min(Math.max(p.pot, p.ritmo), p.ritmo + Math.round(g)) : clamp(p.ritmo + Math.round(g), 40, 99);
    if (i <= 30) { p.cons = clamp(p.cons + (R() < 0.45 + desemp * 0.3 ? 1 : 0) + (i <= 24 && R() < 0.35 ? 1 : 0), 30, 96); p.pneus = clamp(p.pneus + (R() < 0.45 ? 1 : 0), 30, 96); }
    else if (i >= 34 && R() < 0.3) p.cons = clamp(p.cons - 1, 30, 96);
    if (i <= 26 && R() < 0.35) p.chuva = clamp(p.chuva + 1, 30, 97);
    if (i >= 29 && R() < 0.3) p.agres = clamp(p.agres - 1, 25, 95);
    p.larg = clamp(larg0 + (i <= 26 && R() < 0.4 ? 1 : 0) - (i >= 35 && R() < 0.3 ? 1 : 0), 35, 97);
    p.pot = Math.max(p.pot, p.ritmo);
    p.evo = { ano: out.ano, de: antes, para: p.ritmo, desemp: Math.round(desemp * 100) / 100 };
    (p.histRitmo ??= []).push([out.ano, p.ritmo]); if (p.histRitmo.length > 8) p.histRitmo.shift();
    lista.push({ id: p.id, cat: p.cat, de: antes, para: p.ritmo, desemp });
  }
  return lista;
}
// pacote de atualização de um carro de F1: quem está mais atrás no campeonato tem mais túnel de vento
function pacote(e, rank, n) {
  const atr = 1 + (n > 1 ? rank / (n - 1) : 0.5) * 0.35;
  let g = rnd(-0.4, 1.6) * atr * (e.id === G.eqId ? 1 + G.eng.st.acerto * 0.04 : 1), falhou = false;
  if (R() < 0.12) { g = -rnd(0.3, 1.0); falhou = true; }
  return { g: Math.round(g * 10) / 10, falhou };
}
// a cada 4 etapas da F1, todas as equipes levam um pacote novo
function atualizacoesF1(t) {
  const eqs = equipesCat('mundial'), ord = tabelaEquipes(t).map(x => x.e.id), n = eqs.length, c = CATS.mundial, res = [];
  for (const e of eqs) {
    const r = ord.indexOf(e.id), pk = pacote(e, r < 0 ? n / 2 : r, n);
    e.perf = clamp(Math.round((e.perf + pk.g) * 10) / 10, c.perf[0] - 2, c.perf[1] + 2);
    res.push({ id: e.id, g: pk.g, falhou: pk.falhou });
  }
  return res.sort((a, b) => b.g - a.g);
}
// durante o ano, jovens que andam acima do esperado ganham ritmo (até 2 pontos por temporada)
function evolucaoNaTemporada(t, ordem) {
  const fg = forcaGrid(t.cat).map(x => x.id), out = [];
  ordem.forEach((id, i) => {
    const p = piloto(id); if (!p || p.idade > 23 || p.ritmo >= p.pot || (p.evoTemp || 0) >= 2) return;
    if (fg.indexOf(id) - i >= 3 && R() < 0.18) { p.ritmo++; p.evoTemp = (p.evoTemp || 0) + 1; out.push(p); }
  });
  return out;
}
function requisito(e) {
  const pos = equipesCat(e.cat).sort((a, b) => b.perf - a.perf).findIndex(x => x.id === e.id), n = equipesCat(e.cat).length;
  return { base: 0, acesso: 28, mundial: 52 }[e.cat] + (1 - pos / (n - 1)) * { base: 18, acesso: 22, mundial: 38 }[e.cat];
}
function salarioPara(e, rep, extra = 1) {
  const [lo, hi] = CATS[e.cat].salario, pos = equipesCat(e.cat).sort((a, b) => b.perf - a.perf).findIndex(x => x.id === e.id), n = equipesCat(e.cat).length;
  const q = clamp(((rep / 100) * 0.55 + (1 - pos / (n - 1)) * 0.45), 0, 1);
  return Math.round((lo + (hi - lo) * q) * rnd(0.92, 1.08) * extra / 5) * 5;
}
function ofertas(out) {
  const ano = G.ano, rep = G.eng.rep, L = [], usados = new Set();
  const contratoAcaba = G.contrato.ate <= ano;
  const pilotoPara = (e, pedido) => pedido || pick(e.pil);
  const add = (e, origem, interesse, pid, extra) => {
    if (usados.has(e.id) || !e.pil.length) return;
    usados.add(e.id);
    const sal = salarioPara(e, rep, extra);
    L.push({ id: nid('o'), eq: e.id, cat: e.cat, origem, interesse, piloto: pilotoPara(e, pid), sal, bonus: Math.round(sal * 0.04), anos: rint(1, 3) });
  };
  // 1) renovação (depende do respeito do chefe)
  if (contratoAcaba) {
    if (G.respeito >= 40) add(equipe(G.eqId), 'renovacao', G.respeito >= 70 ? 'alto' : G.respeito >= 55 ? 'medio' : 'baixo', G.pilotoId && piloto(G.pilotoId).eq === G.eqId ? G.pilotoId : null, 1 + (G.respeito - 50) / 250);
    else out.semRenovacao = 1;
  }
  // 2) seu piloto subiu de categoria: se a amizade é forte, ele pede à nova equipe para levar você
  //    (campeões juntos ou vice: o piloto faz questão de levar quem ganhou com ele)
  if (out.subiuMeu) {
    const s = out.subiuMeu, e = equipe(s.para), a = afin(s.id), juntos = out.posPiloto === 1 ? 0.35 : out.posPiloto === 2 ? 0.2 : 0;
    const ch = clamp(clamp((a - 50) / 25, 0, 1) * (e.cat === 'mundial' ? 0.8 : 1) + (a >= 60 ? juntos : 0), 0, 1);
    if (e && R() < ch) { add(e, 'subida', 'alto', s.id, 1.08); out.convite = s.id; }
    else out.semConvite = s.id;
  }
  // 3) pilotos que gostam de você e estão (ou foram) para outra equipe
  const fas = Object.entries(G.afin).filter(([id, a]) => a >= 70 && piloto(id) && piloto(id).eq && piloto(id).eq !== G.eqId).map(([id]) => piloto(id)).sort((a, b) => afin(b.id) - afin(a.id));
  for (const p of fas.slice(0, 2)) {
    const e = equipe(p.eq);
    if (rep >= requisito(e) - 30 && R() < 0.4 + (afin(p.id) - 70) / 50 + (G.flags.promessa === p.id ? 0.4 : 0)) add(e, 'piloto', 'alto', p.id, 1.05);
  }
  // 4) desempenho: equipes da sua categoria e da de cima
  const nv = CATS[G.cat].nivel, alvo = Object.values(G.E).filter(e => CATS[e.cat].nivel <= nv && CATS[e.cat].nivel >= nv - 1 && e.id !== G.eqId);
  for (const e of alvo.map(e => ({ e, o: CATS[e.cat].nivel + R() * 0.9 })).sort((a, b) => a.o - b.o).map(x => x.e)) {
    const d = rep - requisito(e) + (G.flags.sondado === e.id ? 10 : 0);
    if (d < -6) continue;
    if (R() < 0.35 + d / 40) add(e, 'desempenho', d > 12 ? 'alto' : d > 2 ? 'medio' : 'baixo');
    if (L.filter(o => o.origem === 'desempenho').length >= 3) break;
  }
  // temporada forte (piloto em 1º ou 2º, ou título de equipes) garante ao menos uma proposta da categoria de cima
  const forte = nv > 1 && (out.posPiloto <= 2 || out.posEquipe === 1);
  if (forte && !L.some(o => CATS[o.cat].nivel < nv)) {
    const acima = Object.values(G.E).filter(e => CATS[e.cat].nivel === nv - 1 && !usados.has(e.id)).sort((a, b) => requisito(a) - requisito(b));
    const e = acima.find(x => requisito(x) <= rep + 22) || acima[0];
    if (e) add(e, 'desempenho', 'medio');
  }
  // ninguém quer? aparece uma vaga na sua categoria (só cai uma categoria se não houver nenhuma)
  if (contratoAcaba && !L.length) {
    const mesma = equipesCat(G.cat).filter(e => e.id !== G.eqId).sort((a, b) => a.perf - b.perf)[0];
    const abaixo = ORDEM_CATS[ORDEM_CATS.indexOf(G.cat) - 1];
    add(mesma || equipesCat(abaixo || 'base').sort((a, b) => a.perf - b.perf)[0], 'desempenho', 'baixo');
  }
  // uma grande equipe "sem interesse", para mostrar o que falta
  const sonho = Object.values(G.E).filter(e => CATS[e.cat].nivel <= nv && !usados.has(e.id) && e.id !== G.eqId).sort((a, b) => requisito(b) - requisito(a))[0];
  if (sonho && requisito(sonho) > rep) L.push({ id: nid('o'), eq: sonho.id, cat: sonho.cat, origem: 'sem', interesse: 'nenhum', req: Math.round(requisito(sonho)) });
  return L;
}
function aceitaOferta(o) {
  G.eqId = o.eq; G.cat = o.cat; G.pilotoId = o.piloto;
  G.contrato = { eq: o.eq, ate: G.ano + o.anos, sal: o.sal, bonus: o.bonus };
  if (o.origem !== 'renovacao') G.respeito = 50 + (o.origem === 'piloto' || o.origem === 'subida' ? 5 : 0);
  G.flags.promessa = null; G.flags.sondado = null;
}
function proximoAno() {
  G.ano++;
  // seu piloto saiu da equipe no mercado? você passa a trabalhar com quem ficou no carro
  const e = equipe(G.eqId);
  if (e && !e.pil.includes(G.pilotoId) && e.pil.length) {
    const antes = piloto(G.pilotoId);
    G.pilotoId = e.pil.slice().sort((x, y) => afin(y) - afin(x))[0];
    novaTemporada();
    return `${antes ? antes.sob + ' deixou a ' + e.nome + '. ' : ''}Agora você trabalha com ${nomeP(piloto(G.pilotoId))}.`;
  }
  novaTemporada();
  return '';
}

/* ---------- salvar ---------- */
const CHAVE = 'boxbox_carreira_v2';
function salva() { try { localStorage.setItem(CHAVE, JSON.stringify({ G, _id })); } catch (e) { } }
function carrega() { try { const s = localStorage.getItem(CHAVE); if (!s) return null; const d = JSON.parse(s); if (!(d && d.G && d.G.v === 2)) return null; _nomes.clear(); for (const p of Object.values(d.G.P)) _nomes.add(p.nome + ' ' + p.sob); return d; } catch (e) { return null; } }
function apaga() { try { localStorage.removeItem(CHAVE); } catch (e) { } }
