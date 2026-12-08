/* ===================== CORRIDA: simulador (com ou sem tela) ===================== */
const PNEUS = {
  S: { nome: 'Supermacio', pl: 'supermacios', cor: '#b05cff', base: -1.15, desg: 0.17, vida: 5 },
  M: { nome: 'Macio', pl: 'macios', cor: '#ff3b3b', base: -0.75, desg: 0.13, vida: 7 },
  D: { nome: 'Médio', pl: 'médios', cor: '#ffd21f', base: 0, desg: 0.075, vida: 12 },
  H: { nome: 'Duro', pl: 'duros', cor: '#f2f2f2', base: 0.5, desg: 0.045, vida: 19 },
  I: { nome: 'Intermediário', pl: 'intermediários', cor: '#2ecc71', base: 0, desg: 0.06, vida: 14 },
  W: { nome: 'Chuva', pl: 'pneus de chuva', cor: '#2f8bff', base: 0, desg: 0.05, vida: 16 },
};
// pneus de pista molhada: a F1 tem intermediário (verde) e de chuva (azul); F2 e F3 têm um pneu de chuva só
const molhado = pn => pn === 'I' || pn === 'W';
const chuvasDe = cat => cat === 'mundial' ? ['I', 'W'] : ['W'];
const pneuChuva = S => S.cat === 'mundial' ? (S.w > 0.7 ? 'W' : 'I') : 'W';
const usouChuva = c => [...c.usados].some(molhado);
// letra do pneu na tela, como na TV: S macio, M médio, H duro, SS supermacio (F2)
const letraPneu = p => ({ S: 'SS', M: 'S', D: 'M' })[p] || p;
const MODOS = { poupar: { nome: 'Poupar', dt: 0.42, desg: 0.6, risco: 0.6 }, normal: { nome: 'Normal', dt: 0, desg: 1, risco: 1 }, ataque: { nome: 'Atacar', dt: -0.38, desg: 1.45, risco: 1.7 } };

function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- traçado real de cada circuito (pistas.js), em coordenadas da tela 640x400 ---------- */
const _pistas = {};
function pista(c) {
  if (_pistas[c.id]) return _pistas[c.id];
  const d = PISTAS[c.id], pts = [];
  for (let i = 0; i < d.p.length; i += 2) pts.push({ x: d.p[i], y: d.p[i + 1] });
  const N = pts.length, cum = [0];
  for (let i = 1; i <= N; i++) { const a = pts[i - 1], b = pts[i % N]; cum.push(cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y)); }
  return (_pistas[c.id] = { pts, cum, total: cum[N], larg: d.l, box: d.b });
}
function pontoPista(pi, f) {
  f = ((f % 1) + 1) % 1;
  const L = f * pi.total, N = pi.pts.length;
  let lo = 0, hi = N;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pi.cum[mid] <= L) lo = mid; else hi = mid; }
  const a = pi.pts[lo], b = pi.pts[(lo + 1) % N], u = (L - pi.cum[lo]) / (pi.cum[lo + 1] - pi.cum[lo] || 1);
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  return { x: a.x + dx * u, y: a.y + dy * u, tx: dx / d, ty: dy / d };
}

/* ---------- montagem da corrida ---------- */
function vidaPneu(cat, circ, pn) { return Math.max(3, VIDA_PNEU[cat][pn] / (molhado(pn) ? 1 : circ.desg)); }
// compostos secos da etapa: F1 três (duro, médio, macio); F2 dois dos quatro da gama (duro, médio, macio, supermacio),
// prime e option; F3 um só (duro, médio ou macio). Na F2, as escolhas confirmadas de 2026 valem para Melbourne
// (macio e supermacio) e Spa (médio e supermacio); nas outras pistas, o par segue o desgaste do asfalto.
const F2_2026 = { aus: ['M', 'S'], bel: ['D', 'S'] };
const compF2 = circ => F2_2026[circ.id] || (circ.desg >= 1.2 ? ['H', 'D'] : circ.desg >= 1.05 ? ['H', 'M'] : circ.desg >= 0.9 ? ['D', 'M'] : ['D', 'S']);
// pneu de largada dos rivais na F1: médio é o mais comum; pista que gasta pouco puxa para o macio, pista abrasiva para o duro
function largadaIA(circ) { const pM = clamp(0.22 + (1 - circ.desg) * 0.8, 0.06, 0.5), pH = clamp(0.12 + (circ.desg - 1) * 0.9, 0.04, 0.45), r = R(); return r < pM ? 'M' : r < pM + pH ? 'H' : 'D'; }
const compostos = (cat, circ) => cat === 'base' ? [circ.compF3] : cat === 'acesso' ? compF2(circ) : ['H', 'D', 'M'];
const voltasDe = (cat, circ) => circ.voltas[cat] || CATS[cat].voltas;
function tempoFmt(s) { if (!isFinite(s) || s <= 0 || s > 1e6) return '–'; const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r.toFixed(3).padStart(6, '0')}`; }
/* ---------- clima: a chuva que cai e a água que fica na pista ----------
   A chuva vem em células (uma pancada, uma chuva longa ou uma que vai até o fim, às vezes com uma segunda).
   A pista enche de água em cerca de uma volta, mas seca devagar quando a chuva para (5 a 10% por volta). */
function geraClima(L, pChuva) {
  if (R() >= pChuva) return { chove: false };
  const ini = rint(2, Math.max(3, L - 6)), r = R();
  const tipo = r < 0.4 ? 'pancada' : r < 0.8 ? 'longa' : 'ate-o-fim';
  const dur = tipo === 'pancada' ? rint(3, 6) : tipo === 'longa' ? rint(Math.max(5, Math.round(L * 0.3)), Math.max(7, Math.round(L * 0.6))) : L + 5;
  const pico = rnd(0.35, 0.95), cel = [{ ini, dur, pico }];
  if (R() < 0.3 && ini + dur + 6 < L) cel.push({ ini: ini + dur + rint(3, 8), dur: rint(2, 6), pico: rnd(0.3, 0.8) });
  return { chove: true, tipo, ini, pico, dur, cel, seca: rnd(0.05, 0.1), onda: rnd(0, 6.28) };
}
// saves antigos guardavam só início, pico e duração
const normalizaClima = cr => ({ ini: cr.ini, pico: cr.pico, dur: cr.dur, tipo: cr.tipo || (cr.dur <= 6 ? 'pancada' : 'longa'), cel: cr.cel || [{ ini: cr.ini, dur: cr.dur, pico: cr.pico }], seca: cr.seca || 0.075, onda: cr.onda ?? 1 });
// intensidade da chuva (0 a 1) na volta Lx, com variação leve dentro da célula
function chuvaEm(cl, Lx) {
  if (!cl) return 0;
  let v = 0;
  for (const c of cl.cel) v = Math.max(v, clamp(Math.min((Lx - c.ini) / 1.2, (c.ini + c.dur - Lx) / 1.5, 1), 0, 1) * c.pico);
  return v ? clamp(v * (1 + 0.12 * Math.sin(Lx * 0.9 + cl.onda)), 0, 1) : 0;
}
// água na pista: sobe rápido com a chuva e baixa devagar quando ela para
const aguaPasso = (w, ch, dL, seca) => ch > w ? w + (ch - w) * Math.min(1, dL * 1.5) : Math.max(ch, w - seca * dL);
// pneu mais rápido para a quantidade de água (cruzamentos dos tempos de volta): liso abaixo de ~26%, chuva acima de ~67% na F1
const pneuIdeal = (cat, w) => w < 0.26 ? 'liso' : cat === 'mundial' ? (w > 0.67 ? 'W' : 'I') : 'W';
const ruidoMet = (sem, x) => { const v = Math.sin(sem * 12.9898 + x * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
// previsão do muro para as próximas voltas: o alcance e a precisão crescem com as estrelas de Estratégia;
// o erro de cada volta é fixo (a previsão não pisca) e diminui conforme a volta chega
function previsaoMeteo(S) {
  const est = S.estrat ?? 2, H = clamp(Math.round(4 + est * 2), 5, 14), sig = clamp(0.42 - est * 0.07, 0.06, 0.4), cl = S.clima;
  const L0 = S.carros.reduce((m, c) => Math.max(m, c.dist), 0), v0 = Math.floor(L0), out = { H, est, v0, ch: [], w: [], ideal: [] };
  const seca = cl ? cl.seca * (1 + ruidoMet(S.semMet + 5, 1) * sig * 0.5) : 0.075;
  let w = S.w;
  for (let k = 1; k <= H; k++) {
    const alvo = v0 + k, fr = k / H, n1 = ruidoMet(S.semMet, alvo), n2 = ruidoMet(S.semMet + 17, alvo);
    // erro de intensidade proporcional à chuva real e erro de horário; alarme falso só como sinal fraco
    const real = chuvaEm(cl, alvo + n2 * fr * 2.5 * (1 - est / 6));
    const ch = real > 0 ? clamp(real * (1 + n1 * sig * fr * 1.5), 0, 1) : clamp(n1 * sig * fr * 0.6 - 0.12, 0, 1);
    w = aguaPasso(w, ch, 1, seca);
    out.ch.push(ch); out.w.push(w); out.ideal.push(pneuIdeal(S.cat, w));
  }
  const acha = f => { const i = out.ch.findIndex((_, k) => f(k)); return i < 0 ? null : i + 1; };
  const agora = S.chuva || 0;
  out.comeca = agora < 0.05 ? acha(k => out.ch[k] >= 0.1) : null;
  out.para = agora >= 0.05 ? acha(k => out.ch[k] < 0.05) : null;
  out.liso = S.w >= 0.26 ? acha(k => out.w[k] < 0.26) : null;
  out.molha = S.w < 0.26 ? acha(k => out.w[k] >= 0.26) : null;
  return out;
}
const CHUVA_TXT = v => v >= 0.65 ? 'forte' : v >= 0.35 ? 'moderada' : v >= 0.05 ? 'fraca' : 'sem chuva';
const PISTA_TXT = w => w >= 0.67 ? 'encharcada' : w >= 0.4 ? 'molhada' : w >= 0.26 ? 'úmida' : w >= 0.08 ? 'secando, com trilho seco' : 'seca';
// resumo falado da previsão (rádio e muro)
function textoPrevisao(S) {
  const pv = previsaoMeteo(S), ag = S.chuva || 0, p = [];
  if (ag >= 0.05) p.push(`Chuva ${CHUVA_TXT(ag)} agora, pista ${PISTA_TXT(S.w)}.`);
  else if (S.w >= 0.08) p.push(`Parou de chover, pista ${PISTA_TXT(S.w)}.`);
  if (pv.comeca) p.push(`O radar mostra chuva em cerca de ${pv.comeca} volta${pv.comeca > 1 ? 's' : ''}.`);
  if (pv.para) p.push(`A chuva deve parar em ${pv.para > 1 ? `umas ${pv.para} voltas` : 'uma volta'}.`);
  else if (ag >= 0.05) p.push(`Não para nas próximas ${pv.H} voltas.`);
  if (pv.liso) p.push(`Pista boa para pneu liso em ~${pv.liso} volta${pv.liso > 1 ? 's' : ''}.`);
  if (!p.length) p.push(`O radar não mostra chuva nas próximas ${pv.H} voltas.`);
  return p.join(' ');
}
function novaCorrida(cfg) {
  // cfg: { cat, circ, grid:[ids], setup (0-1, seu carro), largada (pneu do seu piloto), meu (id), comp (id do companheiro) }
  const cat = CATS[cfg.cat], circ = cfg.circ, sprint = !!cfg.sprint, L = sprint ? voltasSprint(cfg.cat, circ) : voltasDe(cfg.cat, circ), T = circ.volta * FATOR_VOLTA[cfg.cat];
  const cr = cfg.clima || geraClima(L, circ.chuva);
  const chove = cr.chove, ini = cr.ini;
  const clima = chove ? normalizaClima(cr) : null;
  const S = {
    sprint, obrig: cat.obrig && !sprint, cat: cfg.cat, circ, L, T, t: 0, carros: [], msgs: [], fimLider: false, w: 0, clima, sc: null, scFeito: 0,
    meu: cfg.meu, comp: cfg.comp, decisoes: 0, feitos: {}, ordemFim: [], scPlan: R() < circ.sc * 0.45 ? rint(2, L - 3) : -1,
    duracao: cfg.duracao || 'normal', voltaLider: 0, melhorVolta: { t: 1e9, id: null }, estrat: G.eng.st.estrategia, chuva: 0, semMet: rint(1, 9999), jogos: cfg.jogos || null, largou: false,
    rel: { voltas: [], paradas: [], decisoes: [], perdaPneu: 0, perdaCliff: 0, voltasCliff: 0, ataque: 0, poupar: 0, ultUso: 0, scGanho: 0 },
  };
  const comps = compostos(cfg.cat, circ);
  cfg.grid.forEach((id, i) => {
    const p = piloto(id), e = equipe(p.eq), meu = id === cfg.meu;
    const pn = cfg.cat === 'base' ? circ.compF3 : meu && comps.includes(cfg.largada) ? cfg.largada : sprint ? (comps.slice().reverse().find(x => vidaPneu(cfg.cat, circ, x) >= L * 0.95) || comps[0]) : comps.length === 2 ? comps[R() < 0.6 ? 1 : 0] : largadaIA(circ);
    S.carros.push({ id, p, e, meu, dist: -0.004 - i * 0.0042, pneu: pn, idade: 0, usados: new Set([pn]), parado: 0, noBox: 0, dnf: null, fim: false,
      volta: 0, melhor: 1e9, ultima: 0, tIni: 0, modo: 'normal', modoAte: 0, setup: meu ? cfg.setup : rnd(0.55, 0.92) * (0.85 + e.perf / 600), v: 0,
      pen: 0, pits: 0, boxPara: null, forma: meu ? rnd(-0.1, 0.1) : rnd(-0.35, 0.35), tFim: 0, tentativa: -9, defesa: 0, posGrid: i + 1, alvoPit: meu ? null : cfg.cat === 'base' || sprint ? 1e9 : vidaPneu(cfg.cat, circ, pn) * rnd(0.78, 1.0), uso: meu ? cfg.usoIni || 0 : 0, jogo: meu ? cfg.jogoId || null : null, ultima: 0, melhor: 1e9, seguido: null, atras: null });
  });
  S.carros.forEach(c => c.v = 1 / tempoVolta(S, c));
  return S;
}
function tempoVolta(S, c) {
  const p = c.p, e = c.e, pn = PNEUS[c.pneu], md = MODOS[c.modo];
  const vida = vidaPneu(S.cat, S.circ, c.pneu), w8 = PESO_VOLTA[S.cat];
  let t = S.T + (62 - e.perf) * w8.c + (74 - p.ritmo) * w8.p + md.dt + (1 - c.setup) * 0.75 - 0.012 * c.volta + c.forma;
  // intermediário: melhor na chuva leve e média; pneu de chuva da F1: mais lento no úmido, mais rápido com muita água
  if (c.pneu === 'I' || (c.pneu === 'W' && S.cat !== 'mundial')) t += 2.6 - 3.1 * S.w + 0.9 * S.w * (1 - p.chuva / 100);
  else if (c.pneu === 'W') t += 3.6 - 4.6 * S.w + 0.9 * S.w * (1 - p.chuva / 100);
  else t += pn.base + 9 * S.w * (1.2 - p.chuva / 200);
  t += PERDA_PNEU[S.cat][c.pneu] * Math.min(1, c.uso / vida) + (c.uso > vida ? (c.uso - vida) * (S.cat === 'base' ? 0.5 : 0.9) : 0);
  return t;
}
const vida = (S, c) => vidaPneu(S.cat, S.circ, c.pneu);
const desgaste = (S, c) => clamp(Math.round(c.uso / vida(S, c) * 100), 0, 160);
// jogos de pneus do seu carro (os rivais não são controlados jogo a jogo)
function temJogo(S, c, pn) { return molhado(pn) || !c.meu || !S.jogos || !!melhorJogo(S.jogos, pn, c.jogo); }
function guardaJogo(S, c) { if (!S.jogos || !c.jogo) return; const j = S.jogos.find(x => x.id === c.jogo); if (j) j.uso = Math.max(j.uso, c.uso); }
// largada: reação e tração de cada piloto (atributo de largada), o pneu e um pouco de sorte
function largada(S) {
  S.largou = true;
  const ord = S.carros.filter(c => !c.dnf).sort((a, b) => b.dist - a.dist), slot = i => -0.004 - i * 0.0042;
  const notas = ord.map((c, i) => {
    let s = (largDe(c.p) - 72) / 8 + (c.pneu === 'S' ? 0.6 : c.pneu === 'M' ? 0.45 : c.pneu === 'H' ? -0.5 : 0) + rnd(-1, 1) * (1.25 - c.p.cons / 110);
    let ruim = false;
    if (R() < 0.035) { s -= rnd(2, 3.5); ruim = true; }               // patinou ou demorou a reagir
    if (R() < 0.004 * c.p.agres / 60) { c.pen += 5; c.queimou = true; } // largada queimada
    return { c, i, s, ruim, k: i - clamp(s * 1.1, -5, 5) * (i === 0 ? 0.6 : 1) };
  });
  const nova = notas.slice().sort((a, b) => a.k - b.k);
  S.lancDur = S.T * 0.18; S.lancFim = S.t + S.lancDur;
  nova.forEach((x, j) => { x.c.lanc = slot(j) - slot(x.i); x.c.ganhoLarg = x.i - j; });
  const nome = c => c.p.sob;
  const meu = notas.find(x => x.c.meu);
  if (meu) { const g = meu.c.ganhoLarg; msg(S, g > 0 ? `Largada: ${nome(meu.c)} ganha ${g} posiç${g > 1 ? 'ões' : 'ão'} (${meu.i + 1}º → ${meu.i + 1 - g}º)!` : g < 0 ? `Largada: ${nome(meu.c)} ${meu.ruim ? 'patina e ' : ''}perde ${-g} posiç${g < -1 ? 'ões' : 'ão'} (${meu.i + 1}º → ${meu.i + 1 - g}º).` : `Largada: ${nome(meu.c)} segura o ${meu.i + 1}º lugar.`, g > 0 ? 'bom' : g < 0 ? 'ruim' : '', true); }
  notas.filter(x => !x.c.meu && Math.abs(x.c.ganhoLarg) >= 3).sort((a, b) => Math.abs(b.c.ganhoLarg) - Math.abs(a.c.ganhoLarg)).slice(0, 3)
    .forEach(x => msg(S, x.c.ganhoLarg > 0 ? `Largada: ${nome(x.c)} pula de ${x.i + 1}º para ${x.i + 1 - x.c.ganhoLarg}º.` : `Largada: ${nome(x.c)} ${x.ruim ? 'patina e ' : ''}cai de ${x.i + 1}º para ${x.i + 1 - x.c.ganhoLarg}º.`, ''));
  notas.filter(x => x.c.queimou).forEach(x => msg(S, `${nome(x.c)} queimou a largada: 5 segundos de punição.`, 'ruim', x.c.meu));
}
function msg(S, txt, tipo = '', meu = false) { S.msgs.push({ t: S.t, volta: Math.max(1, S.voltaLider), txt, tipo, meu }); }

/* ---------- um passo da simulação ---------- */
function passo(S, dt) {
  if (!S.largou) largada(S);
  S.t += dt;
  const arrancada = S.t < S.lancFim;
  // clima
  if (S.clima) {
    const L = S.carros.reduce((m, c) => Math.max(m, c.dist), 0), cl = S.clima, dL = Math.max(0, L - (S.clL ?? L));
    S.clL = L;
    const ch = chuvaEm(cl, L), nw = aguaPasso(S.w, ch, dL, cl.seca * (S.sc ? 0.6 : 1));   // com safety car o trilho seca mais devagar
    if ((S.chuva || 0) < 0.05 && ch >= 0.05) msg(S, S.w >= 0.26 ? 'Voltou a chover!' : 'Começou a chover!', 'chuva');
    if ((S.chuva || 0) >= 0.05 && ch < 0.05 && nw >= 0.15) msg(S, 'A chuva parou. A pista começa a secar, devagar.', 'chuva');
    if (S.w >= 0.26 && nw < 0.26 && ch < 0.05) msg(S, 'Pista quase seca: o pneu liso já é mais rápido.', 'chuva');
    S.chuva = ch; S.w = nw;
  }
  // safety car
  if (S.sc && S.voltaLider >= S.sc.ate) { S.sc = null; msg(S, 'Safety car recolhido: relargada!', 'sc'); }
  // ritmo atualizado (chuva, modo) a cada 2 segundos de corrida
  if (S.t - (S.recalc || 0) > 2) { S.recalc = S.t; for (const c of S.carros) if (!c.dnf && !c.fim) c.v = 1 / (tempoVolta(S, c) + (c.ruido || 0)); }
  const ativos = S.carros.filter(c => !c.dnf && !c.fim);
  for (const c of ativos) {
    if (c.parado > 0) { c.parado -= dt; if (c.parado <= 0) c.noBox = 0; continue; }
    let v = c.v;
    if (S.sc) v = Math.min(v, 1 / (S.T * 1.45));
    const antes = c.dist;
    c.dist += v * dt + (arrancada && c.lanc ? c.lanc * dt / S.lancDur : 0);
    if (Math.floor(c.dist) > Math.floor(antes) && c.dist > 0.5) cruzaLinha(S, c);
  }
  // ordem, brigas e ultrapassagens
  const vivos = S.carros.filter(c => !c.dnf).sort((a, b) => b.dist - a.dist);
  for (let k = 1; k < vivos.length && !arrancada; k++) {
    const a = vivos[k - 1], b = vivos[k];
    if (a.fim || b.fim || a.parado > 0 || b.parado > 0) continue;
    const gapMin = (S.sc ? 0.55 : 0.3) * b.v;
    if (a.dist - b.dist < gapMin) {
      const da = 1 / a.v - 1 / b.v;               // segundos por volta que b é mais rápido
      if (S.sc || da <= 0.02) { b.dist = a.dist - gapMin; continue; }
      if (S.t - b.tentativa > 1.2) {
        b.tentativa = S.t;
        let pr = clamp(0.04 + da * 0.45 * (0.35 + S.circ.ultra), 0, 0.92);
        if (b.modo === 'ataque') pr *= 1.35;
        if (a.defesa > S.t) pr *= 0.45;
        if (a.volta < b.volta) pr = 0.95;          // retardatário
        if (R() < pr) {
          b.dist = a.dist + 0.0008;
          if (a.defesa > S.t && R() < 0.12) toque(S, a, b);
          if (a.meu || b.meu) msg(S, b.meu ? `${b.p.sob} passa ${a.p.sob}!` : `${b.p.sob} passa ${a.p.sob}.`, b.meu ? 'bom' : 'ruim', true);
        } else b.dist = a.dist - gapMin;
      } else b.dist = a.dist - gapMin;
    }
  }
  // SC alinha o pelotão
  if (S.sc) for (let k = 1; k < vivos.length; k++) { const a = vivos[k - 1], b = vivos[k]; if (!b.fim && !a.fim && b.parado <= 0 && a.dist - b.dist > 0.012) b.dist += Math.min(a.dist - b.dist - 0.012, b.v * dt * 0.6); }
  S.voltaLider = Math.max(S.voltaLider, Math.floor(vivos[0] ? vivos[0].dist : 0) + 1);
}
function toque(S, a, b) {
  const vitima = R() < 0.5 ? a : b;
  if (R() < 0.35) { vitima.dnf = 'batida'; msg(S, `Toque entre ${a.p.sob} e ${b.p.sob}: ${vitima.p.sob} está fora!`, 'ruim', a.meu || b.meu); chamaSC(S, 0.6); }
  else { vitima.parado += rnd(2, 5); msg(S, `Toque entre ${a.p.sob} e ${b.p.sob}! ${vitima.p.sob} roda.`, 'ruim', a.meu || b.meu); }
}
function chamaSC(S, chance) {
  if (S.sc || S.scFeito >= 2 || R() > chance || S.voltaLider >= S.L - 2) return;
  S.sc = { ate: S.voltaLider + 2 }; S.scFeito++;
  msg(S, 'SAFETY CAR na pista!', 'sc');
}
function cruzaLinha(S, c) {
  // um carro empurrado para trás na briga pode cruzar a mesma linha de novo: cada volta conta uma vez só
  if (Math.floor(c.dist) <= (c.vMax || 0)) return;
  c.vMax = Math.floor(c.dist);
  c.volta = Math.floor(c.dist);
  const tv = S.t - c.tIni; c.tIni = S.t;
  if (c.volta > 1 && tv > 0 && !S.sc && c.parado <= 0) { c.ultima = tv; if (tv < c.melhor) c.melhor = tv; if (tv < S.melhorVolta.t && c.volta > 1) S.melhorVolta = { t: tv, id: c.id }; }
  c.idade++;
  if (c.meu) registraVolta(S, c);
  c.uso += MODOS[c.modo].desg * (1.15 - c.p.pneus / 400) * (S.sc ? 0.4 : 1) * (molhado(c.pneu) && S.w < 0.15 ? 2.2 : 1); // pneu de chuva superaquece no seco
  if (c.modoAte && c.volta >= c.modoAte) { c.modo = 'normal'; c.modoAte = 0; if (c.meu) msg(S, 'Modo de volta ao normal.', '', true); }
  // fim de corrida
  const lider = S.carros.filter(x => !x.dnf).sort((a, b) => b.dist - a.dist)[0];
  if (c.volta >= S.L || S.fimLider) {
    if (!S.fimLider) { S.fimLider = true; msg(S, `Bandeirada! ${c.p.nome} ${c.p.sob} vence.`, 'bom', c.meu); }
    c.fim = true; c.tFim = S.t; S.ordemFim.push(c.id); if (c.meu) guardaJogo(S, c); return;
  }
  if (S.scPlan === c.volta && c === lider) chamaSC(S, 1);
  // incidentes
  const md = MODOS[c.modo], w = S.w, kL = Math.min(1, 26 / S.L);
  if (R() < (1 - c.p.cons / 100) * 0.035 * kL * (1 + 2 * w) * md.risco) { c.parado += rnd(1.5, 4); if (c.meu || c.id === S.comp) msg(S, `${c.p.sob} erra e perde tempo.`, 'ruim', c.meu); }
  if (R() < 0.0022 * kL * (c.p.agres / 60) * (1 + 3 * w) * md.risco) { c.dnf = 'batida'; msg(S, `${c.p.sob} bate e abandona!`, 'ruim', c.meu); chamaSC(S, 0.55 + S.circ.sc * 0.3); return; }
  if (R() < 0.0011 * kL * (c.estoura || 1)) { c.dnf = 'quebra'; msg(S, `${c.p.sob} para com o carro quebrado.`, 'ruim', c.meu); chamaSC(S, 0.25); return; }
  // estratégia dos carros da IA
  if (!c.meu || S.espectador) decideIA(S, c);
  if (c.boxPara) {
    let pn = c.boxPara; const de = c.pneu; c.boxPara = null;
    if (c.meu && S.jogos && !molhado(pn)) { const j = melhorJogo(S.jogos, pn, c.jogo) || compostos(S.cat, S.circ).map(x => melhorJogo(S.jogos, x, c.jogo)).find(Boolean); if (j) { guardaJogo(S, c); pn = j.pn; c.jogo = j.id; c.usoNovo = j.uso; } }
    const perda = CATS[S.cat].pit * (S.sc ? 0.55 : 1) + rnd(-0.6, 1.4);
    c.parado += perda; c.noBox = 1; c.pneu = pn; c.idade = 0; c.uso = c.usoNovo || 0; c.usoNovo = 0; c.usados.add(pn); c.pits++;
    c.pitAte = S.t + perda + S.T * 0.6; // janela em que a tela sinaliza a parada
    if (!c.meu) msg(S, `${c.p.sob} para no box: ${PNEUS[de].nome.toLowerCase()} → ${PNEUS[pn].nome.toLowerCase()}${c.pits > 1 ? ` (${c.pits}ª parada)` : ''}.`, 'box');
    if (!c.meu || S.espectador) c.alvoPit = (S.cat === 'base' || S.sprint) && !molhado(pn) ? 1e9 : vidaPneu(S.cat, S.circ, pn) * rnd(0.8, 1.02);
    if (c.meu) { msg(S, `Box! Pneus ${PNEUS[pn].pl.replace(/^pneus /, '')}, parada de ${perda.toFixed(1).replace('.', ',')}s.`, '', true); S.rel.paradas.push({ volta: c.volta, de, para: pn, perda, sc: !!S.sc, posAntes: posicaoDe(S, c), usoSaida: S.rel.ultUso }); }
  }
  c.ruido = rnd(-1, 1) * (1 - c.p.cons / 100) * 0.8;
  c.v = 1 / (tempoVolta(S, c) + c.ruido);
}
function decideIA(S, c) {
  const resta = S.L - c.volta, w = S.w;
  if (!molhado(c.pneu) && w > 0.3 && R() < 0.65) { c.boxPara = pneuChuva(S); return; }
  if (S.cat === 'mundial' && c.pneu === 'I' && w > 0.72 && R() < 0.5) { c.boxPara = 'W'; return; }
  if (S.cat === 'mundial' && c.pneu === 'W' && w < 0.55 && w >= 0.18 && R() < 0.5) { c.boxPara = 'I'; return; }
  if (molhado(c.pneu) && w < 0.18 && R() < 0.6) { const cs = compostos(S.cat, S.circ); c.boxPara = cs.slice().reverse().find(p => vidaPneu(S.cat, S.circ, p) >= resta) || cs[0]; return; }
  if (molhado(c.pneu)) return;
  if (resta <= 1) return;
  const precisa = S.obrig && c.usados.size < 2 && !usouChuva(c);
  const sc = S.cat !== 'base' && S.sc && c.uso > vida(S, c) * 0.45 && resta > 3 && R() < 0.6;
  if (c.uso >= c.alvoPit || sc || (precisa && resta <= 3)) {
    const opc = compostos(S.cat, S.circ).filter(p => vidaPneu(S.cat, S.circ, p) >= resta * 0.95 && (!precisa || !c.usados.has(p) || c.usados.size > 1));
    const cs = compostos(S.cat, S.circ); // sem composto que aguente até o fim: o mais duro da etapa
    c.boxPara = opc.length ? opc[opc.length - 1] : (c.pneu === cs[0] && cs.length > 1 ? cs[1] : cs[0]);
    if (precisa && c.usados.has(c.boxPara)) c.boxPara = compostos(S.cat, S.circ).find(p => !c.usados.has(p)) || c.boxPara;
  }
}
function classificacao(S) {
  const fin = S.carros.filter(c => c.fim).map(c => ({ c, v: Math.floor(c.dist), t: c.tFim + c.pen }));
  const corr = S.carros.filter(c => !c.fim && !c.dnf).map(c => ({ c, v: Math.floor(c.dist), t: 1e9 - c.dist }));
  const ordem = fin.concat(corr).sort((a, b) => b.v - a.v || a.t - b.t).map(x => x.c);
  return { ordem, dnf: S.carros.filter(c => c.dnf) };
}
function penalidades(S) {
  if (!S.obrig) return;
  const choveu = S.carros.some(usouChuva);
  if (choveu) return;
  for (const c of S.carros) if (!c.dnf && c.usados.size < 2) { c.pen += 25; msg(S, `${c.p.sob} não trocou de composto: +25s de punição.`, 'ruim', c.meu); }
}
function ordemAtual(S) { return S.carros.filter(c => !c.dnf).sort((a, b) => (b.fim - a.fim) || (b.fim && a.fim ? a.tFim - b.tFim : b.dist - a.dist)).concat(S.carros.filter(c => c.dnf)); }
function gapTxt(S, c, lider) {
  if (c.dnf) return 'ABAND.';
  if (c === lider) return 'LÍDER';
  const dv = Math.floor(lider.dist) - Math.floor(c.dist);
  const g = (lider.dist - c.dist) * S.T;
  if (dv >= 1 && g > S.T * 0.98) return `+${Math.floor(g / S.T)} V`;
  return '+' + g.toFixed(1).replace('.', ',');
}

/* ---------- decisões de rádio (só o seu piloto) ---------- */
function checaRadio(S) {
  const c = S.carros.find(x => x.meu);
  if (!c || c.dnf || c.fim || S.fimLider) return null;
  const f = S.feitos, resta = S.L - c.volta, ord = ordemAtual(S), pos = ord.indexOf(c);
  const frente = ord[pos - 1], tras = ord[pos + 1];
  const precisa = S.obrig && c.usados.size < 2 && !usouChuva(c) && S.w < 0.2;
  const est = S.estrat;
  const tem = p => temJogo(S, c, p), cs = compostos(S.cat, S.circ).filter(tem);
  const recPneu = () => { const o = cs.filter(p => vidaPneu(S.cat, S.circ, p) >= resta * 0.92 && !(precisa && c.usados.has(p))); return o.length ? o[o.length - 1] : cs[0] || compostos(S.cat, S.circ)[0]; };
  // safety car
  if (S.sc && !f['sc' + S.scFeito] && resta > 2 && !c.boxPara) {
    f['sc' + S.scFeito] = 1;
    const rec = c.uso > vida(S, c) * 0.4 || precisa ? 0 : 1, pn = S.w > 0.3 ? pneuChuva(S) : recPneu();
    return { tipo: 'sc', titulo: 'Safety car!', quem: 'Muro', fala: 'Safety car na pista. A parada sai quase pela metade do preço. Chama ele?',
      ops: [{ t: `Box agora (${PNEUS[pn].nome})`, sub: 'parada barata, perde posições', f: () => { c.boxPara = pn; } }, { t: 'Fica na pista', sub: 'segura a posição', f: () => { } }], rec };
  }
  // chuva começando
  const pc = pneuChuva(S);
  if (S.w > 0.24 && !molhado(c.pneu) && !f.chuva && !c.boxPara) {
    f.chuva = 1;
    return { tipo: 'chuva', titulo: 'Chuva!', quem: c.p.sob, fala: '"Tá molhando muito aqui! O carro está escorregando nas curvas."',
      ops: [{ t: `Box: ${PNEUS[pc].pl}`, sub: 'certo se a chuva aumentar', f: () => { c.boxPara = pc; } }, { t: 'Aguenta mais uma volta', sub: 'aposta que passa', f: () => { f.chuvaVolta = c.volta + 1; } }],
      rec: (() => { const pv = previsaoMeteo(S); return pv.para && pv.para <= 2 && S.w < 0.45 ? 1 : 0; })() };
  }
  if (f.chuvaVolta && c.volta >= f.chuvaVolta && S.w > 0.3 && !molhado(c.pneu) && !c.boxPara && !f.chuva2) {
    f.chuva2 = 1;
    return { tipo: 'chuva', titulo: 'Ainda chove', quem: c.p.sob, fala: '"Não dá mais! Estou perdendo três segundos por volta!"',
      ops: [{ t: `Box: ${PNEUS[pc].pl}`, sub: '', f: () => { c.boxPara = pc; } }, { t: 'Mais uma volta', sub: 'arriscado', f: () => { } }], rec: 0 };
  }
  // F1: muita água para o intermediário, ou chuva diminuindo para o pneu de chuva
  if (S.cat === 'mundial' && c.pneu === 'I' && S.w > 0.72 && !f.chuvaForte && !c.boxPara && resta > 2) {
    f.chuvaForte = 1;
    return { tipo: 'chuva', titulo: 'Chuva forte', quem: c.p.sob, fala: '"Tem água demais! O carro está aquaplanando nas retas."',
      ops: [{ t: 'Box: pneus de chuva', sub: 'o azul, feito para muita água', f: () => { c.boxPara = 'W'; } }, { t: 'Fica de intermediário', sub: 'aposta que a chuva diminui', f: () => { } }], rec: previsaoMeteo(S).w.slice(0, 3).every(w => w > 0.67) ? 0 : 1 };
  }
  if (S.cat === 'mundial' && c.pneu === 'W' && S.w < 0.5 && S.w >= 0.2 && !f.chuvaMenos && !c.boxPara && resta > 2) {
    f.chuvaMenos = 1;
    return { tipo: 'chuva', titulo: 'Chuva diminuindo', quem: c.p.sob, fala: '"A água baixou, o pneu de chuva está esquentando demais."',
      ops: [{ t: 'Box: intermediários', sub: 'mais rápido no úmido', f: () => { c.boxPara = 'I'; } }, { t: 'Fica no pneu de chuva', sub: 'se voltar a apertar', f: () => { } }], rec: 0 };
  }
  // secando
  if (S.w < 0.2 && molhado(c.pneu) && S.clima && !f.seca && !c.boxPara && resta > 1 && (!f.secaDepois || c.volta >= f.secaDepois)) {
    f.seca = 1;
    const pn = recPneu(), pv = previsaoMeteo(S), volta = pv.molha && pv.molha <= 4;
    return { tipo: 'seca', titulo: 'Pista secando', quem: c.p.sob, fala: c.pneu === 'I' ? '"Os intermediários estão derretendo, já tem trilho seco."' : '"O pneu de chuva está derretendo, já tem trilho seco."',
      ops: [{ t: `Box: ${PNEUS[pn].pl}`, sub: volta ? `o radar mostra chuva de novo em ~${pv.molha} voltas` : 'volta para o pneu liso', f: () => { c.boxPara = pn; } }, { t: 'Fica na pista', sub: 'espera secar mais; o muro volta a perguntar em 2 voltas', f: () => { f.seca = 0; f.secaDepois = c.volta + 2; } }], rec: volta ? 1 : 0 };
  }
  // pneus no fim
  const lim = vida(S, c) - (est >= 3 ? 1 : 0);
  if (S.cat === 'base' && !molhado(c.pneu) && c.uso >= vida(S, c) * 0.8 && resta > 2 && !f.f3pneu && !c.boxPara) {
    f.f3pneu = 1;
    return { tipo: 'pneu', titulo: 'Pneu caindo', quem: c.p.sob, fala: `"Os pneus estão indo embora e ainda faltam ${resta} voltas." (desgaste ${desgaste(S, c)}%) Na F3 é um jogo de pneu só, sem parada obrigatória.`,
      ops: [{ t: 'Poupar até o fim', sub: 'perde ritmo, mas o pneu chega', f: () => { c.modo = 'poupar'; c.modoAte = S.L + 1; } },
        { t: `Box: ${PNEUS[S.circ.compF3].pl} novos`, sub: `parada de ~${CATS[S.cat].pit}s`, f: () => { c.boxPara = S.circ.compF3; } },
        { t: 'Segue no ritmo', sub: 'arrisca o pneu acabar', f: () => { } }], rec: resta > vida(S, c) * 0.5 ? 1 : 0 };
  }
  if (S.cat !== 'base' && !molhado(c.pneu) && c.uso >= lim && resta > 2 && !c.boxPara && (!f.pneuDepois || c.volta >= f.pneuDepois) && f.ultPneu !== c.volta) {
    f.ultPneu = c.volta;
    const pn = recPneu(), alt = cs.find(p => p !== pn);
    return { tipo: 'pneu', titulo: 'Janela de parada', quem: c.p.sob, fala: `"Os pneus estão no fim${desgaste(S, c) > 100 ? ', não tem mais aderência nenhuma' : ''}!" (desgaste ${desgaste(S, c)}%)`,
      ops: [{ t: `Box: ${PNEUS[pn].pl}`, sub: `aguenta ~${Math.round(vidaPneu(S.cat, S.circ, pn))} voltas`, f: () => { c.boxPara = pn; } },
        { t: `Box: ${PNEUS[alt].pl}`, sub: `aguenta ~${Math.round(vidaPneu(S.cat, S.circ, alt))} voltas`, f: () => { c.boxPara = alt; } },
        { t: 'Mais 2 voltas', sub: 'segura a posição, perde ritmo', f: () => { f.pneuDepois = c.volta + 2; } }], rec: 0 };
  }
  // composto obrigatório
  if (precisa && resta <= 4 && resta > 1 && !c.boxPara && !f.obrig) {
    f.obrig = 1;
    const pn = cs.find(p => !c.usados.has(p)) || compostos(S.cat, S.circ).find(p => !c.usados.has(p));
    return { tipo: 'pneu', titulo: 'Regra do composto', quem: 'Muro', fala: 'Ainda não usamos o segundo composto. Sem parar, são 25 segundos de punição.',
      ops: [{ t: `Box: ${PNEUS[pn].pl}`, sub: '', f: () => { c.boxPara = pn; } }, { t: 'Arrisca sem parar', sub: '+25s no fim', f: () => { } }], rec: 0 };
  }
  // ordens de equipe
  const cp = S.carros.find(x => x.id === S.comp);
  if (cp && !cp.dnf && !f.ordem && c.volta >= 3 && resta > 3 && !S.sc) {
    const juntos = Math.abs(cp.dist - c.dist) < 0.012;
    if (juntos && cp.dist < c.dist && 1 / cp.v < 1 / c.v - 0.35 && ord.indexOf(cp) === pos + 1) {
      f.ordem = 1;
      return { tipo: 'ordem', titulo: 'Ordem de equipe', quem: `${equipe(G.eqId).chefe} (chefe)`, fala: `O ${cp.p.sob} está mais rápido. Peça para o ${c.p.sob} abrir passagem.`,
        ops: [{ t: 'Passa a ordem', sub: '+respeito do chefe, piloto não vai gostar', f: () => { c.dist = cp.dist - 0.004; mexeResp(6, 'obedeceu a ordem'); mexeAfin(c.id, mec(c.p) === 'explosivo' ? -14 : mec(c.p) === 'calmo' ? -4 : -8, 'teve de ceder'); mexeAfin(cp.id, 6, 'você abriu passagem'); msg(S, `${c.p.sob} abre passagem para ${cp.p.sob}.`, '', true); } },
          { t: 'Deixa eles brigarem', sub: '+afinidade, chefe vai se irritar', f: () => { mexeResp(-8, 'ignorou a ordem'); mexeAfin(c.id, 6, 'você bancou ele'); } }], rec: G.respeito < 50 ? 0 : 1 };
    }
  }
  // ataque
  if (frente && !frente.dnf && !S.sc && c.volta >= 3 && (frente.dist - c.dist) * S.T < 0.8 && c.modo !== 'ataque' && resta > 2) {
    c.seguido ??= S.t;
    if (S.t - c.seguido > S.T * 1.3 && (f.ataque || 0) < 2) {
      c.seguido = null; f.ataque = (f.ataque || 0) + 1;
      return { tipo: 'ataque', titulo: `Atrás de ${frente.p.sob}`, quem: c.p.sob, fala: `"Tenho ritmo para passar o carro da frente. Posso atacar?" (${frente.p.sob} está ${((frente.dist - c.dist) * S.T).toFixed(1).replace('.', ',')}s à frente)`,
        ops: [{ t: 'Modo ataque por 3 voltas', sub: 'mais ritmo, mais desgaste e risco', f: () => { c.modo = 'ataque'; c.modoAte = c.volta + 3; mexeAfin(c.id, mec(c.p) === 'explosivo' ? 4 : 2); } },
          { t: 'Paciência, o pneu dele vai cair', sub: mec(c.p) === 'explosivo' ? 'ele vai reclamar' : 'mais seguro', f: () => { if (mec(c.p) === 'explosivo') mexeAfin(c.id, -4, 'queria atacar'); } }],
        rec: c.uso < vida(S, c) * 0.6 ? 0 : 1 };
    }
  } else c.seguido = null;
  // defesa
  if (tras && !tras.dnf && !S.sc && c.volta >= 3 && (c.dist - tras.dist) * S.T < 0.6 && 1 / tras.v < 1 / c.v - 0.15 && (f.defesa || 0) < 2 && resta > 1) {
    c.atras ??= S.t;
    if (S.t - c.atras > S.T * 0.7) {
      c.atras = null; f.defesa = (f.defesa || 0) + 1;
      return { tipo: 'defesa', titulo: `${tras.p.sob} chegou`, quem: c.p.sob, fala: `"O ${tras.p.sob} está colado e mais rápido. O que eu faço?"`,
        ops: [{ t: 'Defende por dentro', sub: 'segura mais, risco de toque', f: () => { c.defesa = S.t + 2 * S.T; } },
          { t: 'Não briga, pensa no campeonato', sub: 'perde a posição sem risco', f: () => { if (mec(c.p) === 'explosivo') mexeAfin(c.id, -5, 'odeia ceder'); } }], rec: resta < 5 ? 0 : 1 };
    }
  } else c.atras = null;
  // reclamação no rádio
  if (!f.reclama && c.volta === (f.voltaReclama ??= rint(4, Math.max(5, S.L - 4))) && R() < 0.55) {
    f.reclama = 1;
    const tp = mec(c.p);
    return { tipo: 'reclama', titulo: 'Rádio quente', quem: c.p.sob, fala: pick(['"Esse carro está impossível! Saindo de frente em todas as curvas!"', '"Por que a gente não parou antes? Estou perdendo tempo aqui!"', '"Alguém me explica essa estratégia?!"']),
      ops: [{ t: '"Calma, você está indo muito bem."', sub: tp === 'frio' ? 'ele prefere números' : 'acalma', f: () => { mexeAfin(c.id, tp === 'sensivel' ? 8 : tp === 'frio' ? -2 : 4, 'apoio no rádio'); if (tp === 'sensivel') c.setup = Math.min(1, c.setup + 0.05); } },
        { t: '"Foca e pilota. Os dados mostram que é o melhor plano."', sub: tp === 'sensivel' ? 'ele pode se fechar' : 'firme', f: () => { mexeAfin(c.id, tp === 'frio' ? 6 : tp === 'sensivel' ? -7 : tp === 'explosivo' ? -3 : 1, 'resposta firme'); if (tp === 'frio') c.setup = Math.min(1, c.setup + 0.05); } }],
      rec: tp === 'frio' ? 1 : 0 };
  }
  // reta final
  if (resta === 3 && !f.final && ((frente && (frente.dist - c.dist) * S.T < 1.3) || (tras && (c.dist - tras.dist) * S.T < 1.0))) {
    f.final = 1;
    return { tipo: 'final', titulo: 'Últimas voltas', quem: 'Muro', fala: 'Três voltas para o fim e briga apertada. Liberamos o motor no máximo?',
      ops: [{ t: 'Motor no máximo', sub: 'mais rápido; pode quebrar', f: () => { c.modo = 'ataque'; c.modoAte = S.L + 1; c.estoura = 30; } },
        { t: 'Traz o carro pra casa', sub: 'sem risco', f: () => { } }], rec: 1 };
  }
  return null;
}
// escolha automática (pular / simular): segue a recomendação
function decideAuto(S, ev) { const o = ev.ops[ev.rec] || ev.ops[0]; o.f(); S.decisoes++; anotaDecisao(S, ev, o); }
function anotaDecisao(S, ev, o) { if (S.rel) S.rel.decisoes.push({ volta: S.voltaLider, quem: ev.quem, titulo: ev.titulo || '', escolha: String(o.t).replace(/["“”]/g, ''), rec: ev.rec == null ? null : ev.ops.indexOf(o) === ev.rec }); }
// posição atual de um carro
function posicaoDe(S, c) { return S.carros.filter(x => !x.dnf).sort((a, b) => (b.fim - a.fim) || (b.fim && a.fim ? a.tFim - b.tFim : b.dist - a.dist)).indexOf(c) + 1; }
// relatório do seu carro: uma linha por volta, para a análise depois da corrida
function registraVolta(S, c) {
  const r = S.rel, v = vidaPneu(S.cat, S.circ, c.pneu), perdaPn = PERDA_PNEU[S.cat][c.pneu] * Math.min(1, c.uso / v), cliff = c.uso > v ? (c.uso - v) * (S.cat === 'base' ? 0.5 : 0.9) : 0;
  r.voltas.push({ v: c.volta, pos: posicaoDe(S, c), pn: c.pneu, dz: Math.round(c.uso / v * 100), modo: c.modo, sc: !!S.sc });
  r.perdaPneu += perdaPn; r.perdaCliff += cliff; if (cliff > 0) r.voltasCliff++;
  if (c.modo === 'ataque') r.ataque++; else if (c.modo === 'poupar') r.poupar++;
  r.ultUso = Math.round(c.uso / v * 100);
  const p = r.paradas[r.paradas.length - 1]; if (p && p.posDepois == null && c.parado <= 0 && c.volta > p.volta) p.posDepois = posicaoDe(S, c);
}
// projeção: onde o seu carro volta se parar agora
function projecaoBox(S, c) {
  const perda = CATS[S.cat].pit * (S.sc ? 0.55 : 1) + 0.4;
  const outros = S.carros.filter(x => !x.dnf && !x.fim && x !== c).map(x => ({ x, g: (c.dist - x.dist) * S.T - perda }));
  const frente = outros.filter(o => o.g < 0).sort((a, b) => b.g - a.g), tras = outros.filter(o => o.g >= 0).sort((a, b) => a.g - b.g);
  const v = vidaPneu(S.cat, S.circ, c.pneu), perdaAgora = PERDA_PNEU[S.cat][c.pneu] * Math.min(1, c.uso / v) + (c.uso > v ? (c.uso - v) * (S.cat === 'base' ? 0.5 : 0.9) : 0);
  return { pos: S.carros.filter(x => x.fim).length + frente.length + 1, perda, frente: frente[0] && { x: frente[0].x, gap: -frente[0].g }, tras: tras[0] && { x: tras[0].x, gap: tras[0].g }, perdaAgora };
}
function simulaInteira(S, auto = true) {
  let guard = 0;
  while (!corridaAcabou(S) && guard++ < 200000) {
    passo(S, 0.5);
    const ev = checaRadio(S); if (ev && auto) decideAuto(S, ev);
  }
  penalidades(S);
}
function corridaAcabou(S) { return S.carros.every(c => c.dnf || c.fim); }
