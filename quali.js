/* ===================== CLASSIFICAÇÃO AO VIVO ===================== */
// Formato de 2026. F1: Q1 18 min (saem 6), Q2 15 min (saem 6), Q3 13 min; sprint: SQ1 12, SQ2 10, SQ3 8.
// F2 e F3: sessão única de 30 min; em Mônaco, dois grupos de 16 min (números pares e ímpares) com grid alternado.
function formatoQuali(cat, circId, sprint) {
  if (cat === 'mundial') return sprint
    ? [{ nome: 'SQ1', min: 12, corta: 6 }, { nome: 'SQ2', min: 10, corta: 6 }, { nome: 'SQ3', min: 8 }]
    : [{ nome: 'Q1', min: 18, corta: 6 }, { nome: 'Q2', min: 15, corta: 6 }, { nome: 'Q3', min: 13 }];
  if (circId === 'mon') return [{ nome: 'Grupo A', min: 16, grupo: 0 }, { nome: 'Grupo B', min: 16, grupo: 1 }];
  return [{ nome: 'Classificação', min: 30 }];
}
function textoFormato(cat, circId, sprint) {
  const f = formatoQuali(cat, circId, sprint);
  if (cat === 'mundial') return `${f.map(s => `${s.nome} (${s.min} min${s.corta ? `, ${s.corta} eliminados` : ''})`).join(', ').replace(/, ([^,]*)$/, ' e $1')}.${sprint ? ' Pneu médio novo no SQ1 e no SQ2, macio no SQ3.' : ''}`;
  if (f.length === 2) return 'Em Mônaco são dois grupos de 16 minutos: A com os números pares e B com os ímpares. O grupo do mais rápido larga nas posições ímpares (pole incluída) e o outro nas pares.';
  return 'Sessão única de 30 minutos com todos os carros na pista.';
}
// pneu de classificação: F1 macio (na sprint, médio no SQ1 e SQ2); F2 o mais macio; F3 o composto único da etapa
function pneuQuali(Q) {
  if (Q.cat === 'base') return Q.circ.compF3;
  if (Q.cat === 'mundial' && Q.sprint && Q.si < 2) return 'D';
  return compostos(Q.cat, Q.circ).slice(-1)[0];
}
// jogo que o seu piloto usaria ao sair: no SQ1 e no SQ2 o médio tem de ser novo; o macio extra só vale no Q3
function jogoParaSair(Q) {
  if (!Q.jogos) return { uso: 0, livre: 1 };
  const pn = pneuQuali(Q), soNovo = Q.cat === 'mundial' && Q.sprint && Q.si < 2, q3 = Q.cat === 'mundial' && !Q.sprint && Q.si === 2;
  return jogosDe(Q.jogos, pn).filter(j => (!j.q3 || q3) && (!soNovo || j.uso === 0)).sort((a, b) => (b.q3 ? 1 : 0) - (a.q3 ? 1 : 0) || a.uso - b.uso)[0] || null;
}
const EST_Q = { box: 'No box', saida: 'Volta de saída', lancada: 'Volta rápida', volta: 'Voltando ao box', fora: 'Carro parado' };
const TAG_Q = { box: 'box', saida: 'saída', lancada: 'rápida', volta: 'entrando', fora: 'fora' };

function novaQuali(cfg) {
  const cat = cfg.cat, circ = cfg.circ, T = circ.volta * FATOR_VOLTA[cat], w8 = PESO_VOLTA[cat];
  const carros = pilotosCat(cat).map(p => {
    const e = equipe(p.eq), meu = p.id === cfg.meu, setup = meu ? cfg.setup : rnd(0.6, 0.92);
    return { id: p.id, p, e, meu, b: (62 - e.perf) * w8.c + (74 - p.ritmo) * w8.p + (1 - setup) * 0.6, estado: 'box', dist: 0, boxAte: 0,
      runs: 0, maxRuns: 2, plano: 1, rest: 0, voltasRun: 0, modo: 'normal', best: [], volta: null, sai: [], ativo: true, batido: false,
      grupo: p.num % 2 === 0 ? 0 : 1, pbS: [1e9, 1e9, 1e9] };
  });
  const minB = Math.min(...carros.map(c => c.b));
  carros.forEach(c => c.b -= minB);
  const sess = formatoQuali(cat, circ.id, cfg.sprint), totalMin = sess.reduce((a, s) => a + s.min, 0);
  const Q = { cat, circ, T, ref: T / 1.04, sess, si: 0, t: 0, tTot: 0, tTotMax: totalMin * 60, evoMax: circ.tipo === 'rua' ? 0.9 : 0.5,
    pen2: cat === 'mundial' ? 0.28 : 0.1, sprint: !!cfg.sprint, jogos: cfg.jogos || null, carros, msgs: [], bestS: [1e9, 1e9, 1e9], bestV: 1e9, amarela: null, vermelha: 0,
    fimSessao: false, pausaEntre: false, acabou: false, eliminados: [], resultados: [], autoMeu: !!cfg.auto };
  iniciaSessao(Q);
  return Q;
}
const sessaoQ = Q => Q.sess[Q.si];
const durSessao = Q => sessaoQ(Q).min * 60;
const ativosQ = Q => Q.carros.filter(c => c.ativo && (sessaoQ(Q).grupo === undefined || c.grupo === sessaoQ(Q).grupo));
const ordemQ = Q => ativosQ(Q).sort((a, b) => a.best[Q.si] - b.best[Q.si]);
const posQ = (Q, c) => ordemQ(Q).indexOf(c) + 1;
const tempoV = v => v.s[0] + v.s[1] + v.s[2];
function msgQ(Q, txt, tipo = '', meu = false, voz = null) { Q.msgs.push({ t: Q.t, txt, tipo, meu, voz: voz === '@' ? { quem: 'muro', txt } : voz }); }
function relogio(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
const dec3 = x => x.toFixed(3).replace('.', ',');

// plano de saídas: primeira tentativa cedo e a última perto do fim, quando a pista está mais rápida
function planejaSaidas(Q, c) {
  const L = durSessao(Q), ult = L - Q.T * 1.35 - rnd(6, 22), resta = c.maxRuns - c.runs, s = sessaoQ(Q);
  if (resta <= 0 || Q.t > ult) { c.sai = []; return; }
  const r = [];
  if (resta >= 2 && Q.t < 0.35 * L) r.push(Math.max(Q.t, (s.min >= 15 ? rnd(0.04, 0.3) : rnd(0.1, 0.28)) * L));
  r.push(Math.max(Q.t, Math.min(ult, rnd(0.64, 0.8) * L)));
  c.sai = r;
  if (!c.meu) c.plano = Q.cat !== 'mundial' && R() < 0.6 ? 2 : 1;
}
function iniciaSessao(Q) {
  const s = sessaoQ(Q);
  Q.t = 0; Q.fimSessao = false; Q.pausaEntre = false; Q.amarela = null; Q.vermelha = 0; Q.bestS = [1e9, 1e9, 1e9]; Q.bestV = 1e9; Q.avisos = {};
  for (const c of Q.carros) {
    c.estado = c.batido ? 'fora' : 'box'; c.dist = 0; c.boxAte = 0; c.runs = 0; c.volta = null; c.rest = 0; c.best[Q.si] = 1e9; c.pbS = [1e9, 1e9, 1e9]; c.sai = []; c.auto = 0;
    if (c.ativo && !c.batido && (!c.meu || Q.autoMeu) && ativosQ(Q).includes(c)) { c.auto = 1; planejaSaidas(Q, c); }
  }
  const eu = Q.carros.find(c => c.meu);
  if (Q.jogos && eu && eu.ativo && Q.cat === 'mundial' && !Q.sprint && Q.si === 2 && !Q.jogos.some(j => j.q3)) { Q.jogos.push({ id: 'q3extra', pn: 'M', uso: 0, q3: true }); msgQ(Q, 'No Q3, a Pirelli entrega um jogo extra de macios (só vale nesta sessão).', 'info', true); }
  msgQ(Q, `${s.nome}: sinal verde no fim do pit lane. ${s.min} minutos${s.corta ? `; os ${s.corta} últimos estão fora` : ''}.`, 'sc');
  const c0 = Q.carros.find(c => c.meu);
  if (c0 && c0.ativo && s.grupo !== undefined && c0.grupo !== s.grupo) msgQ(Q, `${c0.p.sob} está no ${s.grupo ? 'Grupo A' : 'Grupo B'}: agora é só observar os rivais.`, '', true);
}
// monta a volta rápida (com os três setores) no momento em que ela começa
function montaVolta(Q, c) {
  const evo = -Q.evoMax * Math.min(1, Q.tTot / Q.tTotMax), pn = pneuQuali(Q), p = c.p;
  let t = Q.ref + c.b + evo + (pn === 'D' ? 0.55 : pn === 'H' ? 1.1 : 0) + rnd(-1, 1) * (1 - p.cons / 100) * 0.5 + rnd(-0.08, 0.08);
  if (c.voltasRun > 0) t += Q.pen2 * c.voltasRun; // pneu já usado na volta anterior
  if (c.meu && c.usoRun) t += c.usoRun * 0.12;      // saiu com um jogo já usado
  let erro = null;
  if (c.modo === 'limite') { t -= 0.14; if (R() < (1 - p.cons / 100) * 0.38 + 0.03) erro = R() < 0.45 ? 'limite' : 'erro'; }
  else if (R() < (1 - p.cons / 100) * 0.06) erro = 'erro';
  // tráfego: carros lentos (saída ou volta ao box) até 1/5 de volta à frente serão alcançados
  let trafego = 0;
  for (const o of Q.carros) if (o !== c && (o.estado === 'saida' || o.estado === 'volta') && ((o.dist % 1) - (c.dist % 1) + 1) % 1 < 0.2 && R() < 0.3) trafego += rnd(0.08, 0.4);
  const w0 = 0.33 + rnd(-0.01, 0.01), w1 = 0.34 + rnd(-0.01, 0.01), base = t + trafego;
  const s = [w0 * base, w1 * base, (1 - w0 - w1) * base], se = rint(0, 2);
  if (erro === 'erro') s[se] += rnd(0.4, 1.2);
  return { s, feitos: [0, 0, 0], cor: [], erro, se, trafego, amarela: 0, modo: c.modo };
}
function saiPista(Q, c) {
  const juntos = ativosQ(Q).filter(o => o !== c && o.estado === 'saida' && o.dist < 0.15).length;
  if (c.meu) { const j = jogoParaSair(Q); if (!j) return false; c.jogoQ = j; c.usoRun = j.uso; j.uso += 0.5; }
  c.estado = 'saida'; c.dist = 0; c.runs++; c.rest = c.plano; c.voltasRun = 0;
  if (c.meu) msgQ(Q, juntos >= 4 ? `Saindo no meio de um bolo de ${juntos + 1} carros: vai ter tráfego na volta de saída.` : `${c.p.sob} liberado. Volta de saída para aquecer o pneu.`, juntos >= 4 ? 'ruim' : '', true);
}
const FALA = {
  pole: ['Isso! Volta muito boa, tudo encaixou.', 'Foi tudo no limite. Que volta!'],
  bom: ['Boa volta, o carro respondeu bem.', 'Essa foi melhor. Ainda dá para tirar mais.'],
  erro: ['Travei a roda na freada, perdi tempo ali.', 'Errei a tangência, foi mal.'],
  limite: ['Acho que passei da linha na saída da curva...', 'Coloquei as quatro rodas para fora, vão anular.'],
  trafego: ['Tinha um carro lento bem no meio da curva!', 'Peguei tráfego, a volta foi embora.']
};
function terminaLancada(Q, c) {
  const v = c.volta, tempo = tempoV(v) + v.amarela, nome = c.p.cod, antes = c.best[Q.si];
  c.volta = null; c.rest--; c.voltasRun++;
  if (c.meu && c.jogoQ) c.jogoQ.uso += 1;
  if (v.erro === 'limite') msgQ(Q, `${nome}: volta de ${tempoFmt(tempo)} anulada por limite de pista.`, c.meu ? 'ruim' : '', c.meu);
  else {
    if (tempo < antes) c.best[Q.si] = tempo;
    if (tempo < Q.bestV) { Q.bestV = tempo; msgQ(Q, `${nome} vai ao topo: ${tempoFmt(tempo)}.`, c.meu ? 'bom' : '', c.meu); }
    else if (c.meu) { const pos = posQ(Q, c); msgQ(Q, `${tempoFmt(tempo)}${tempo < antes ? ` · P${pos}` : ` · não melhorou (segue P${pos})`}.`, tempo < antes ? 'bom' : '', true); }
  }
  if (c.meu) {
    const tipo = v.erro === 'limite' ? 'limite' : v.erro === 'erro' ? 'erro' : v.trafego > 0.2 ? 'trafego' : tempo <= Q.bestV ? 'pole' : tempo < antes ? 'bom' : null;
    const muro = v.erro === 'limite' ? 'Volta anulada, limite de pista.' : tempo < antes ? (c.best[Q.si] <= Q.bestV ? 'P1! Estamos no topo.' : `P${posQ(Q, c)}, a ${segTxt(c.best[Q.si] - Q.bestV)} do P1.`) : 'Não melhorou.';
    msgQ(Q, '', '', true, { quem: 'muro', txt: muro });
    if (tipo) { const l = pick(FALA[tipo]); msgQ(Q, `${c.p.sob}: "${l}"`, tipo === 'pole' || tipo === 'bom' ? 'bom' : 'ruim', true, { quem: 'piloto', txt: l }); }
  }
  if (c.rest > 0 && !Q.fimSessao) { c.volta = montaVolta(Q, c); c.estado = 'lancada'; c.dist = 1; if (c.meu) msgQ(Q, `${c.p.sob} abre mais uma volta rápida com o mesmo jogo de pneus.`, '', true); }
  else { c.estado = 'volta'; c.dist = 1; }
}
function avaliaSetor(Q, c, k) {
  const v = c.volta;
  if (Q.amarela && Q.amarela.setor === k && !v.erro) { const p = rnd(0.25, 0.7); v.s[k] += p; if (c.meu) msgQ(Q, `Bandeira amarela no setor ${k + 1}: tirou o pé e perdeu ${p.toFixed(1).replace('.', ',')}s.`, 'ruim', true); }
  const t = v.s[k];
  v.cor[k] = t < Q.bestS[k] ? 'roxo' : t < c.pbS[k] ? 'verde' : 'amarelo';
  if (v.erro !== 'limite') { Q.bestS[k] = Math.min(Q.bestS[k], t); c.pbS[k] = Math.min(c.pbS[k], t); }
  v.feitos[k] = 1;
}
function bandeiraVermelha(Q, c, setor) {
  c.estado = 'fora'; c.volta = null; c.batido = true; Q.vermelha = 110; Q.amarela = null;
  msgQ(Q, `BANDEIRA VERMELHA! ${c.p.cod} bateu no setor ${setor + 1}. Relógio parado.`, 'ruim', c.meu, { quem: 'muro', txt: 'Bandeira vermelha. Sessão interrompida, todos voltam para o box.' });
  if (c.meu) msgQ(Q, `${c.p.sob} está bem, mas o carro não volta mais nesta classificação.`, 'ruim', true);
  const L = durSessao(Q);
  for (const o of ativosQ(Q)) {
    if (o.estado === 'saida' || o.estado === 'lancada' || o.estado === 'volta') {
      if (o.estado !== 'volta' && o.voltasRun === 0) o.runs--; // jogo de pneus não chegou a render uma volta
      o.estado = 'box'; o.volta = null; o.dist = 0; o.boxAte = Q.t + rnd(5, 25);
    }
    if (o.auto && o.estado === 'box' && !o.sai.length && o.runs < o.maxRuns && Q.t < L - Q.T * 1.4) o.sai = [Q.t + rnd(5, 70)];
  }
}
function passoQ(Q, dt) {
  if (Q.acabou || Q.pausaEntre) return;
  const s = sessaoQ(Q), L = durSessao(Q), T = Q.T;
  if (Q.vermelha > 0) { Q.vermelha -= dt; if (Q.vermelha <= 0) msgQ(Q, 'Pista liberada: sessão retomada. Vai ser uma correria no fim do pit lane.', 'sc'); return; }
  Q.t += dt; Q.tTot += dt;
  if (!Q.fimSessao && Q.t >= L) {
    Q.fimSessao = true; msgQ(Q, 'Bandeira quadriculada! Só vale quem já abriu a volta.', 'sc');
    for (const c of ativosQ(Q)) if (c.estado === 'saida') { c.estado = 'volta'; c.dist += 1; if (c.meu) msgQ(Q, 'A bandeira caiu antes de abrirmos a volta.', 'ruim', true); }
  }
  if (Q.amarela && Q.t > Q.amarela.ate) Q.amarela = null;
  for (const c of ativosQ(Q)) {
    if (c.auto && c.estado === 'box' && !Q.fimSessao && c.sai.length && Q.t >= c.sai[0] && Q.t >= c.boxAte) {
      c.sai.shift();
      // quem já está seguro longe da zona de corte às vezes poupa o último jogo de pneus
      const pos = posQ(Q, c), seguro = !c.meu && s.corta && c.best[Q.si] < 1e9 && pos <= ativosQ(Q).length - s.corta - 4 && c.e.perf > 80 && R() < 0.5;
      if (!(seguro && !c.sai.length)) { if (!c.meu) c.modo = c.sai.length ? 'normal' : R() < 0.6 ? 'limite' : 'normal'; if (saiPista(Q, c) === false && c.meu) c.sai = []; }
    }
    if (c.estado === 'box' || c.estado === 'fora') continue;
    const durV = c.estado === 'saida' ? T * 1.35 : c.estado === 'volta' ? T * 1.3 : tempoV(c.volta);
    const f0 = c.dist - 1; c.dist += dt / durV;
    if (c.estado === 'lancada') {
      const v = c.volta, f = c.dist - 1;
      for (let k = 0; k < 2; k++) if (!v.feitos[k] && f >= (k + 1) / 3) avaliaSetor(Q, c, k);
      const pe = (v.se + 0.5) / 3;
      if (v.erro === 'erro' && f0 < pe && f >= pe) {
        if (c.meu) msgQ(Q, `${c.p.sob} errou no setor ${v.se + 1}!`, 'ruim', true);
        if (R() < 0.025) return bandeiraVermelha(Q, c, v.se);
        if (R() < 0.15) { Q.amarela = { setor: v.se, ate: Q.t + 35 }; msgQ(Q, `Bandeira amarela no setor ${v.se + 1}: ${c.p.cod} rodou.`, 'sc'); }
      }
      if (f >= 1) { avaliaSetor(Q, c, 2); terminaLancada(Q, c); }
    } else if (c.estado === 'saida' && c.dist >= 1) {
      if (c.rest <= 0) { c.estado = 'volta'; c.dist = 1; }
      else { c.estado = 'lancada'; c.dist = 1; c.volta = montaVolta(Q, c); if (c.meu && c.volta.trafego > 0.2) msgQ(Q, `${c.p.sob}: "Tem carro lento na minha frente!"`, 'ruim', true, { quem: 'piloto', txt: 'Tem carro lento na minha frente!' }); }
    } else if (c.estado === 'volta' && c.dist >= 2) {
      c.estado = 'box'; c.dist = 0; c.boxAte = Q.t + rnd(30, 55);
    }
  }
  avisosEngenheiro(Q);
  if (Q.fimSessao && !ativosQ(Q).some(c => c.estado === 'lancada')) fechaSessao(Q);
}
// lembretes do engenheiro para o seu piloto
function avisosEngenheiro(Q) {
  const c = Q.carros.find(x => x.meu), s = sessaoQ(Q), L = durSessao(Q), A = Q.avisos;
  if (!c || c.auto || !ativosQ(Q).includes(c) || c.estado === 'fora' || Q.fimSessao) return;
  const resta = L - Q.t, ultSaida = resta - Q.T * 1.35;
  if (c.best[Q.si] >= 1e9 && c.estado === 'box' && resta < 300 && !A.semTempo) { A.semTempo = 1; msgQ(Q, `Faltam ${Math.ceil(resta / 60)} minutos e ${c.p.sob} ainda não tem tempo!`, 'ruim', true, '@'); }
  if (c.estado === 'box' && c.runs < c.maxRuns && ultSaida > 0 && ultSaida < 40 && !A.ultima) { A.ultima = 1; msgQ(Q, 'Última chance de sair: depois disso a volta de saída não fecha antes da bandeira.', 'ruim', true, '@'); }
  if (s.corta && c.best[Q.si] < 1e9) {
    const pos = posQ(Q, c), lim = ativosQ(Q).length - s.corta;
    if (pos > lim && !A.zona) { A.zona = 1; msgQ(Q, `Caímos para P${pos}: zona de eliminação.`, 'ruim', true, '@'); }
    if (pos <= lim) A.zona = 0;
  }
}
function fechaSessao(Q) {
  const s = sessaoQ(Q), ord = ordemQ(Q);
  for (const c of ativosQ(Q)) { if (c.estado !== 'fora') c.estado = 'box'; c.volta = null; c.sai = []; c.auto = 0; }
  Q.resultados[Q.si] = ord.map(c => ({ id: c.id, t: c.best[Q.si] }));
  if (s.corta) {
    const fora = ord.slice(-s.corta);
    fora.forEach(c => { c.ativo = false; });
    Q.eliminados.unshift(fora.map(c => c.id));
    msgQ(Q, `Fim do ${s.nome}. Eliminados: ${fora.map(c => c.p.cod).join(', ')}.`, 'sc');
  } else msgQ(Q, `Fim ${s.nome === 'Classificação' ? 'da classificação' : 'do ' + s.nome}.`, 'sc');
  Q.pausaEntre = true;
  if (Q.si === Q.sess.length - 1) { Q.acabou = true; Q.grid = gridQuali(Q); if (Q.jogos) for (let i = Q.jogos.length - 1; i >= 0; i--) if (Q.jogos[i].q3) Q.jogos.splice(i, 1); }
}
function proxSessao(Q) { Q.si++; iniciaSessao(Q); }
// grid final: top 10 do Q3, depois eliminados do Q2 e do Q1; Mônaco: grupos alternados
function gridQuali(Q) {
  if (Q.sess[0].grupo !== undefined) {
    const a = Q.resultados[0], b = Q.resultados[1], [g1, g2] = (a[0] ? a[0].t : 1e9) <= (b[0] ? b[0].t : 1e9) ? [a, b] : [b, a], ids = [];
    for (let i = 0; i < Math.max(g1.length, g2.length); i++) { if (g1[i]) ids.push(g1[i]); if (g2[i]) ids.push(g2[i]); }
    return ids;
  }
  const fin = Q.resultados[Q.resultados.length - 1].slice();
  for (const el of Q.eliminados) for (const id of el) fin.push(Q.resultados.map(r => r && r.find(x => x.id === id)).filter(Boolean).pop());
  return fin;
}
function simulaQualiInteira(Q) {
  let g = 0;
  while (!Q.acabou && g++ < 400000) { passoQ(Q, 0.5); if (Q.pausaEntre && !Q.acabou) proxSessao(Q); }
}
function saidaQuali(Q) {
  const p0 = Q.grid[0].t;
  return { ids: Q.grid.map(x => x.id), tempos: Object.fromEntries(Q.grid.map(x => [x.id, x.t < 1e9 ? x.t - p0 : 9.999])) };
}

/* ---------- tela ---------- */
function telaQuali(cfg, aoFim) {
  if (window.__VEL === 0) { const Q = novaQuali({ ...cfg, auto: 1 }); simulaQualiInteira(Q); return aoFim(saidaQuali(Q), Q); }
  const Q = novaQuali(cfg), circ = Q.circ, pi = pista(circ), c0 = Q.carros.find(c => c.meu);
  const CL = Math.max(9, Math.min(13, pi.larg * 0.9)), CW = CL * 0.52, BOXD = pi.box * (pi.larg / 2 + 5);
  const pnL = p => p === 'D' ? 'M' : p === 'M' ? 'S' : p;
  document.body.classList.add('corrida-on');
  $('#tela').innerHTML = `<section class="corrida quali" aria-label="Classificação ao vivo">
    <div class="c-topo">
      <div class="c-tit"><span class="k">${esc(circ.gp)} · ${cfg.sprint ? 'Classificação da sprint' : 'Classificação'}</span><b id="qSess"></b></div>
      <div class="c-chips"><span class="chip" id="qEvo"></span><span class="chip sc oculto" id="qBand"></span></div>
      <div class="c-vel" role="group" aria-label="Velocidade">${[1, 2, 4, 8].map(v => `<button type="button" class="bt mini" data-v="${v}" aria-pressed="${v === 1}">${v}x</button>`).join('')}
        <label class="q-lenta"><input type="checkbox" id="qLenta" checked> 1x na volta rápida</label>
        <button type="button" class="bt mini cl r-tog" id="qRadio" aria-pressed="${RADIO.on}">Rádio por voz</button><button type="button" class="bt mini cl" id="qPula">Pular sessão</button>${document.fullscreenEnabled ? '<button type="button" class="bt mini cl" id="cFull">Tela cheia</button>' : ''}</div>
    </div>
    <div class="c-corpo">
      <div class="c-pista">
        <div class="c-ctrl">
          <span class="c-pos" id="qPos">–</span>
          <span class="q-est" id="qEst"></span>
          <div class="seg" role="group" aria-label="Voltas rápidas por saída"><button type="button" class="bt mini" data-plano="1">1 volta</button><button type="button" class="bt mini" data-plano="2">2 voltas</button></div>
          <div class="seg" role="group" aria-label="Como atacar a volta"><button type="button" class="bt mini" data-qm="normal">Volta limpa</button><button type="button" class="bt mini" data-qm="limite">No limite</button></div>
          ${micMiniHTML()}<div class="c-boxw"><button type="button" class="bt mini am" id="qSai">Mandar para a pista</button></div>
        </div>
        <div class="c-tela"><canvas id="cCv" role="img" aria-label="Pista com os carros em volta"></canvas><div class="c-band oculto" id="qFaixa"></div></div>
        <div class="c-hud q-hud" id="qHud" aria-live="off"></div>
      </div>
      <aside class="c-lado">
        <div class="c-torre"><div class="q-cab"><span>Pos</span><span></span><span>Piloto</span><span></span><span>Tempo</span><span>Dif.</span></div><ol id="qTorre"></ol></div>
        <div class="c-radio"><h3>Rádio e pista</h3>${barraRadioHTML('qRb', 'ou digite: pode sair…')}<ol id="cFeed" class="qf" aria-live="polite"></ol></div>
      </aside>
    </div>
    <div class="c-dec oculto" id="qEntre"></div>
  </section>`;
  window.scrollTo(0, 0);
  let vel = 1, velAntes = null, vivo = true, pausaRadio = false, pausaGuia = guiaBloqueia('qualiVivo', () => { pausaGuia = false; ultimo = performance.now(); }), ultimo = performance.now(), acum = 1, nMsg = 0, dlg = false;
  const cv = $('#cCv'), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = 640 * dpr; cv.height = 400 * dpr; ctx.scale(dpr, dpr);
  const marcaVel = () => document.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.v === vel));
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vel = +b.dataset.v; velAntes = null; marcaVel(); });
  document.querySelectorAll('[data-plano]').forEach(b => b.onclick = () => {
    c0.plano = +b.dataset.plano;
    if (c0.estado === 'saida') c0.rest = c0.plano;
    if (c0.estado === 'lancada') c0.rest = Math.max(1, c0.plano - c0.voltasRun);
    painel();
  });
  document.querySelectorAll('[data-qm]').forEach(b => b.onclick = () => { c0.modo = b.dataset.qm; painel(); });
  const podeSair = () => c0.ativo && ativosQ(Q).includes(c0) && c0.estado === 'box' && !Q.fimSessao && Q.vermelha <= 0 && Q.t >= c0.boxAte && c0.runs < c0.maxRuns && !Q.pausaEntre && !!jogoParaSair(Q);
  $('#qSai').onclick = () => {
    if (c0.estado === 'box') { if (podeSair()) saiPista(Q, c0); }
    else if (c0.estado === 'lancada') { c0.estado = 'volta'; c0.volta = null; c0.rest = 0; msgQ(Q, 'Você: Aborta a volta, vem para o box.', 'eu', true); }
    else if (c0.estado === 'saida') { c0.estado = 'volta'; c0.dist += 1; c0.runs--; c0.rest = 0; msgQ(Q, 'Você: Cancela a saída e volta para o box. Guardamos esse jogo de pneus.', 'eu', true); }
    painel(); feed();
  };
  if ($('#cFull')) {
    $('#cFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { $('#cFull').remove(); }); };
    document.onfullscreenchange = () => { const b = $('#cFull'); if (b) b.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; };
  }
  $('#qPula').onclick = () => {
    if (Q.pausaEntre || Q.acabou) return;
    if (ativosQ(Q).includes(c0) && !c0.batido) { c0.auto = 1; planejaSaidas(Q, c0); }
    let g = 0;
    while (!Q.pausaEntre && g++ < 200000) passoQ(Q, 0.5);
    c0.auto = 0; c0.sai = [];
  };
  /* ---------- rádio por voz ---------- */
  // o que o piloto e o muro dizem entra no rádio com o nome de quem falou (e é lido em voz alta pelo feed)
  const fala = (t, quem = 'piloto') => msgQ(Q, quem === 'piloto' ? `${c0.p.sob}: “${t}”` : `Muro: ${t}`, quem === 'piloto' ? 'pil' : 'info', quem === 'piloto', { quem, txt: t });
  function ligaRadio() { ligaBarraRadio($('#qRb'), { texto: radioTexto, aviso: t => { msgQ(Q, t, 'ruim'); feed(); }, pausa: on => { pausaRadio = on; } }); }
  function radioTexto(txt) {
    msgQ(Q, `Você: “${txt}”`, 'eu', true);
    const acts = intencaoQuali(txt), s = sessaoQ(Q), ativo = ativosQ(Q).includes(c0), resp = [];
    let saiu = false;
    if (Q.pausaEntre || Q.acabou) { fala('A sessão acabou. Vamos para a próxima.', 'muro'); painel(); feed(); return; }
    if (!acts.length) { fala(respostaR('naoEntendi', c0.p)); msgQ(Q, `Não entendi. Exemplos: ${DICA_QUALI}.`, 'ruim'); painel(); feed(); return; }
    for (const it of acts) {
      if (it.tipo === 'plano') { document.querySelector(`[data-plano="${it.n}"]`).click(); resp.push(it.n === 2 ? 'duas voltas rápidas' : 'uma volta rápida'); }
      else if (it.tipo === 'modo') { c0.modo = it.modo; resp.push(it.modo === 'limite' ? 'no limite' : 'volta limpa'); }
      else if (it.tipo === 'sai') {
        if (podeSair()) { saiPista(Q, c0); saiu = true; }
        else fala(c0.estado !== 'box' ? 'Ele já está na pista.' : !c0.ativo ? 'Fomos eliminados, não dá mais para sair.' : !ativo ? 'Não é o nosso grupo agora.' : c0.runs >= c0.maxRuns ? 'Não temos mais pneus novos nesta sessão.' : Q.vermelha > 0 ? 'Pista fechada, bandeira vermelha. Aguarde.' : Q.fimSessao ? 'A bandeira já caiu.' : 'Ainda estamos trocando os pneus, só um instante.', 'muro');
      } else if (it.tipo === 'aborta') {
        if (c0.estado === 'lancada' || c0.estado === 'saida') { $('#qSai').click(); fala(respostaR('aborta', c0.p)); }
        else fala(c0.estado === 'box' ? 'Ele já está no box.' : 'Ele já está voltando para o box.', 'muro');
      } else if (it.tipo === 'info') {
        const ord = ordemQ(Q), pos = ativo ? ord.indexOf(c0) + 1 : 0, b = c0.best[Q.si], p1 = ord[0] && ord[0].best[Q.si] < 1e9 ? ord[0].best[Q.si] : null, lim = s.corta ? ord.length - s.corta : 0, corte = lim ? ord[lim - 1] : null;
        const r = Math.max(0, Math.ceil(durSessao(Q) - Q.t)), mi = Math.floor(r / 60), sg = r % 60;
        const t = it.sobre === 'relogio' ? `Faltam ${mi ? `${mi} minuto${mi > 1 ? 's' : ''}${sg ? ` e ${sg} segundos` : ''}` : `${sg} segundos`}.` : !ativo ? 'Não estamos nesta sessão.' : b >= 1e9 ? 'Ainda não temos tempo.' : `P${pos}${p1 && pos > 1 ? `, a ${segTxt(b - p1)} do P1` : ''}.${corte && corte.best[Q.si] < 1e9 && corte !== c0 ? pos <= lim ? ` Margem de ${segTxt(corte.best[Q.si] - b)} para a linha de corte.` : ` Faltam ${segTxt(b - corte.best[Q.si])} para sair da zona de eliminação.` : ''}`;
        fala(t, 'muro');
      } else if (it.tipo === 'elogio') fala(respostaR('elogio', c0.p));
    }
    const plano = resp.join(', ');
    if (saiu) fala(respostaR('sai', c0.p) + (plano ? ' ' + plano.charAt(0).toUpperCase() + plano.slice(1) + '.' : ''));
    else if (plano) fala(`Copiado: ${plano}.`);
    painel(); feed();
  }
  $('#qRadio').onclick = () => {
    RADIO.on = !RADIO.on; salvaRadio();
    $('#qRadio').setAttribute('aria-pressed', RADIO.on); $('#qRb').classList.toggle('oculto', !RADIO.on); document.querySelectorAll('[data-rmicx]').forEach(b => b.classList.toggle('oculto', !RADIO.on));
    if (RADIO.on) { carregaRadio(); radioClique(); msgQ(Q, `Rádio por voz ligado. Clique em Falar (ou tecla R) e fale, ou digite. Exemplos: ${DICA_QUALI}.`, 'info'); fala('Rádio ok, estou pronto.'); }
    else { calaRadio(); if (RV.ouvindo) abreMic(); }
    feed();
  };
  ligaRadio();
  function painel() {
    const s = sessaoQ(Q), ativo = ativosQ(Q).includes(c0), pos = ativo ? posQ(Q, c0) : 0, L = durSessao(Q);
    $('#qSess').textContent = `${s.nome} · ${Q.vermelha > 0 ? 'interrompida' : Q.fimSessao ? 'bandeira' : relogio(L - Q.t)}`;
    const evo = Q.evoMax * Math.min(1, Q.tTot / Q.tTotMax);
    $('#qEvo').textContent = evo > 0.05 ? `Pista evoluiu −${evo.toFixed(2).replace('.', ',')}s` : 'Pista ainda suja';
    const band = $('#qBand'), faixa = $('#qFaixa'), txt = Q.vermelha > 0 ? 'BANDEIRA VERMELHA' : Q.amarela ? `AMARELA · SETOR ${Q.amarela.setor + 1}` : '';
    band.classList.toggle('oculto', !txt); band.textContent = txt;
    faixa.classList.toggle('oculto', !(Q.vermelha > 0 || Q.fimSessao)); faixa.classList.toggle('vm', Q.vermelha > 0);
    faixa.textContent = Q.vermelha > 0 ? 'BANDEIRA VERMELHA' : 'BANDEIRA QUADRICULADA';
    $('#qPos').textContent = !c0.ativo ? 'ELIM.' : !ativo ? 'grupo ' + (c0.grupo ? 'B' : 'A') : c0.best[Q.si] < 1e9 ? 'P' + pos : 'sem tempo';
    $('#qPos').classList.toggle('pq', !c0.ativo || !ativo || c0.best[Q.si] >= 1e9);
    const pn = pneuQuali(Q), lj = Q.jogos ? jogosDe(Q.jogos, pn).filter(j => !j.q3 || (Q.cat === 'mundial' && !Q.sprint && Q.si === 2)) : [], nv = lj.filter(j => j.uso === 0).length;
    $('#qEst').innerHTML = `<b>${EST_Q[c0.estado]}</b><span class="pn ${pn}" title="${esc(PNEUS[pn].nome)}">${pnL(pn)}</span><small>${Q.jogos ? `${nv} ${PNEUS[pn].nome.toLowerCase()}${nv === 1 ? '' : 's'} novo${nv === 1 ? '' : 's'}${lj.length - nv ? ` + ${lj.length - nv} usado${lj.length - nv > 1 ? 's' : ''}` : ''}` : ''}</small>`;
    document.querySelectorAll('[data-plano]').forEach(b => { const on = c0.plano === +b.dataset.plano; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    document.querySelectorAll('[data-qm]').forEach(b => { const on = c0.modo === b.dataset.qm; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const bs = $('#qSai');
    if (c0.estado === 'box') {
      bs.disabled = !podeSair();
      bs.textContent = !bs.disabled ? 'Mandar para a pista' : !c0.ativo ? 'Eliminado' : !ativo ? 'Fora deste grupo' : Q.fimSessao || Q.pausaEntre ? 'Sessão encerrada' : Q.vermelha > 0 ? 'Aguardando a pista' : !jogoParaSair(Q) ? (Q.cat === 'mundial' && Q.sprint && Q.si < 2 ? 'Sem médio novo' : 'Sem jogos de ' + PNEUS[pneuQuali(Q)].nome.toLowerCase()) : c0.runs >= c0.maxRuns ? 'Limite de saídas' : `Trocando pneus · ${Math.ceil(c0.boxAte - Q.t)}s`;
    } else if (c0.estado === 'lancada') { bs.disabled = false; bs.textContent = 'Abortar a volta'; }
    else if (c0.estado === 'saida') { bs.disabled = false; bs.textContent = 'Cancelar e voltar'; }
    else { bs.disabled = true; bs.textContent = c0.estado === 'fora' ? 'Carro parado' : 'Voltando ao box'; }
    // HUD: setores, cronômetro e delta
    const ord = ordemQ(Q), at = ord.length, lim = s.corta ? at - s.corta : 0, corte = lim ? ord[lim - 1] : null, lid = ord[0];
    const v = c0.volta, temP1 = lid && lid.best[Q.si] < 1e9;
    const caixa = k => !v || !v.feitos[k] ? `<span class="st">S${k + 1}<b>–</b></span>` : `<span class="st ${v.cor[k]}" title="${v.cor[k] === 'roxo' ? 'melhor setor da sessão' : v.cor[k] === 'verde' ? 'melhor setor dele' : 'mais lento que o melhor dele'}">S${k + 1}<b>${dec3(v.s[k])}</b></span>`;
    let extra = '';
    if (v) {
      const tot = tempoV(v), f = clamp(c0.dist - 1, 0, 1), feitos = v.feitos.reduce((a, b) => a + b, 0);
      extra = `<span class="dl">${tempoFmt(f * tot)}</span>`;
      const alvo = corte && (c0.best[Q.si] >= 1e9 || pos >= lim - 1) && corte.best[Q.si] < 1e9 && corte !== c0 ? corte : temP1 && lid !== c0 ? lid : null;
      if (feitos && alvo) {
        const parc = v.s.slice(0, feitos).reduce((a, b) => a + b, 0), d = parc - alvo.best[Q.si] * parc / tot;
        extra += `<span class="dl ${d <= 0 ? 'bom' : 'ruim'}">${d <= 0 ? '−' : '+'}${dec3(Math.abs(d))} ${alvo === corte ? 'para a linha de corte' : 'para o P1'}</span>`;
      }
    }
    $('#qHud').innerHTML = `<b>${esc(nomeP(c0.p))}</b><small>${esc(c0.e.nome)} · melhor: ${c0.best[Q.si] < 1e9 ? tempoFmt(c0.best[Q.si]) : '—'} · ${c0.modo === 'limite' ? 'no limite' : 'volta limpa'}</small>
      <span class="sts">${[0, 1, 2].map(caixa).join('')}${extra}</span>
      <span>${corte && corte.best[Q.si] < 1e9 ? `Linha de corte (P${lim}): ${esc(corte.p.cod)} ${tempoFmt(corte.best[Q.si])}` : temP1 ? `P1: ${esc(lid.p.cod)} ${tempoFmt(lid.best[Q.si])}` : 'Ninguém marcou tempo ainda'} · ${ativosQ(Q).filter(c => c.estado !== 'box' && c.estado !== 'fora').length} na pista</span>`;
  }
  function torre() {
    const s = sessaoQ(Q), ord = ordemQ(Q), lim = s.corta ? ord.length - s.corta : 99, b0 = ord[0] && ord[0].best[Q.si] < 1e9 ? ord[0].best[Q.si] : null;
    const linha = (c, i) => {
      const t = c.best[Q.si], v = c.volta;
      return `${i === lim ? '<li class="corte">zona de eliminação</li>' : ''}<li class="${c.meu ? 'meu' : c.p.eq === G.eqId ? 'comp' : ''}${i >= lim ? ' zona' : ''}"><b>${i + 1}</b><i style="background:${c.e.cor}"></i><span>${esc(c.p.cod)}</span><u class="q-st ${c.estado}">${TAG_Q[c.estado]}</u><em>${t < 1e9 ? tempoFmt(t) : 'sem tempo'}</em><em>${t < 1e9 && b0 && i ? '+' + dec3(t - b0) : v && v.cor.length ? `<span class="mini-s">${v.cor.map(x => `<i class="${x}"></i>`).join('')}</span>` : ''}</em></li>`;
    };
    const elim = s.grupo === undefined ? Q.eliminados.flat().map(piloto) : [];
    $('#qTorre').innerHTML = ord.map(linha).join('') + elim.map(p => `<li class="elim ${p.id === c0.id ? 'meu' : ''}"><b>–</b><i style="background:${equipe(p.eq).cor}"></i><span>${esc(p.cod)}</span><u class="q-st">fora</u><em>eliminado</em><em></em></li>`).join('');
  }
  function feed() {
    if (Q.msgs.length === nMsg) return;
    const ol = $('#cFeed'), L = durSessao(Q);
    for (const m of Q.msgs.slice(nMsg)) {
      if (m.txt) ol.insertAdjacentHTML('afterbegin', `<li class="${m.tipo} ${m.meu ? 'meu' : ''}"><b>${relogio(L - m.t)}</b><span>${esc(m.txt)}</span></li>`);
      if (m.voz && RADIO.on) falaRadio(m.voz.txt, m.voz.quem, c0.p, m.voz.quem === 'muro' && /vermelha/i.test(m.voz.txt));
    }
    nMsg = Q.msgs.length;
    while (ol.children.length > 50) ol.lastChild.remove();
  }
  function desenha() {
    ctx.clearRect(0, 0, 640, 400);
    const cam = () => { ctx.beginPath(); pi.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); };
    ctx.lineJoin = 'round';
    cam(); ctx.strokeStyle = '#4a5869'; ctx.lineWidth = pi.larg + 5; ctx.stroke();
    cam(); ctx.strokeStyle = '#262f3b'; ctx.lineWidth = pi.larg; ctx.stroke();
    if (Q.amarela) {
      ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const q = pontoPista(pi, (Q.amarela.setor + k / 40) / 3); k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
      ctx.strokeStyle = 'rgba(255,210,31,.5)'; ctx.lineWidth = pi.larg * 0.6; ctx.stroke();
    }
    ctx.font = '700 11px "Barlow Condensed", "Arial Narrow", sans-serif';
    for (const k of [1, 2]) {
      const q = pontoPista(pi, k / 3), a = pi.larg * 0.9;
      ctx.strokeStyle = 'rgba(232,238,245,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q.x - q.ty * a, q.y + q.tx * a); ctx.lineTo(q.x + q.ty * a, q.y - q.tx * a); ctx.stroke();
      ctx.fillStyle = 'rgba(232,238,245,.75)'; ctx.fillText('S' + (k + 1), q.x + q.ty * (a + 4) - 6, q.y - q.tx * (a + 4) + 4);
    }
    ctx.beginPath(); for (let f = -0.05; f <= 0.04; f += 0.004) { const q = pontoPista(pi, f), x = q.x - q.ty * BOXD, y = q.y + q.tx * BOXD; f === -0.05 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = 'rgba(143,163,184,.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    const s0 = pontoPista(pi, 0);
    for (let k = -3; k < 3; k++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (k + j) % 2 ? '#fff' : '#111'; ctx.fillRect(s0.x - s0.ty * k * 2.2 + s0.tx * (j - 1) * 2.2, s0.y + s0.tx * k * 2.2 + s0.ty * (j - 1) * 2.2, 2.2, 2.2); }
    const naPista = ativosQ(Q).filter(c => c.estado !== 'box' && c.estado !== 'fora').sort((a, b) => a.meu - b.meu);
    for (const c of naPista) {
      const q = pontoPista(pi, c.dist % 1), rapido = c.estado === 'lancada';
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.ty, q.tx)); ctx.globalAlpha = rapido || c.meu ? 1 : 0.5;
      if (c.meu) { ctx.fillStyle = 'rgba(255,176,0,.35)'; ctx.beginPath(); ctx.arc(0, 0, CL * 0.9, 0, 7); ctx.fill(); }
      ctx.fillStyle = c.e.cor; ctx.strokeStyle = c.meu ? '#ffb000' : 'rgba(0,0,0,.6)'; ctx.lineWidth = c.meu ? 2 : 1.2;
      rr(ctx, -CL / 2, -CW / 2, CL, CW, 2.2); ctx.fill(); ctx.stroke(); ctx.fillStyle = c.e.cor2; ctx.fillRect(-1, -CW / 2, 2, CW); ctx.restore();
      if (c.meu || rapido) { ctx.fillStyle = c.meu ? '#ffb000' : 'rgba(232,238,245,.85)'; ctx.fillText(c.p.cod, q.x + 8, q.y - 7); }
    }
  }
  function entreSessoes() {
    const d = $('#qEntre'), s = sessaoQ(Q), res = Q.resultados[Q.si] || [], pos = res.findIndex(x => x.id === c0.id) + 1, fim = Q.acabou;
    const elim = s.corta ? Q.eliminados[0] : [], caiu = elim.includes(c0.id), meuT = pos ? res[pos - 1].t : 1e9;
    let tit;
    if (fim) { const g = Q.grid.findIndex(x => x.id === c0.id) + 1; tit = `${c0.p.sob} ${Q.cat === 'mundial' ? 'larga' : 'termina'} em ${g}º`; }
    else if (!pos) tit = !c0.ativo ? `${s.nome} encerrado (${c0.p.sob} já estava fora)` : `${s.nome} encerrado`;
    else if (caiu) tit = `${c0.p.sob} fica no ${s.nome}: ${pos}º`;
    else tit = `${c0.p.sob} passa em ${pos}º${meuT < 1e9 ? ` (${tempoFmt(meuT)})` : ''}`;
    const top = res.slice(0, 3).filter(x => x.t < 1e9).map((x, i) => `${i + 1}º ${esc(nomeP(piloto(x.id)))} ${tempoFmt(x.t)}`).join(' · ');
    d.innerHTML = `<div class="dec-card" role="dialog" aria-modal="true" aria-labelledby="qEntreT"><span class="k">${s.nome === 'Classificação' ? 'Fim da classificação' : 'Fim do ' + esc(s.nome)}</span><h3 id="qEntreT">${esc(tit)}</h3>
      ${top ? `<p class="nota">${top}</p>` : ''}${elim.length ? `<p class="nota">Eliminados: ${elim.map(id => esc(piloto(id).sob)).join(', ')}.</p>` : ''}
      ${fim ? `<p>Pole: <b>${esc(nomeP(piloto(Q.grid[0].id)))}</b>, ${esc(equipe(piloto(Q.grid[0].id).eq).nome)}, com ${tempoFmt(Q.grid[0].t)}.</p>` : ''}
      <div class="acoes"><button type="button" class="bt am" id="qProx">${fim ? 'Ver o grid' : `Começar o ${esc(Q.sess[Q.si + 1].nome)}`}</button></div></div>`;
    d.classList.remove('oculto');
    $('#qProx').focus();
    $('#qProx').onclick = () => {
      d.classList.add('oculto'); dlg = false;
      if (fim) { vivo = false; return aoFim(saidaQuali(Q), Q); }
      proxSessao(Q); painel(); torre(); feed();
    };
  }
  function quadro(agora) {
    if (!vivo || !cv.isConnected) return;
    const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora;
    if (!Q.pausaEntre && !pausaRadio && !pausaGuia) {
      if ($('#qLenta').checked) {
        if (c0.estado === 'lancada' && vel > 1 && velAntes === null) { velAntes = vel; vel = 1; marcaVel(); }
        if (c0.estado !== 'lancada' && velAntes !== null) { vel = velAntes; velAntes = null; marcaVel(); }
      }
      let sim = dt * 12 * vel;
      while (sim > 0 && !Q.pausaEntre) { const d = Math.min(0.25, sim); passoQ(Q, d); sim -= d; }
    }
    if (Q.pausaEntre && !dlg) { dlg = true; painel(); torre(); feed(); entreSessoes(); }
    desenha();
    acum += dt;
    if (acum > 0.2) { acum = 0; painel(); torre(); feed(); }
    requestAnimationFrame(quadro);
  }
  painel(); torre(); feed();
  requestAnimationFrame(quadro);
}
