/* ===================== PNEUS DO FIM DE SEMANA (regras de 2026) ===================== */
// F1: 13 jogos secos por piloto (2 duros, 3 médios, 8 macios); no fim de semana com sprint, 12 (2, 4, 6).
//     Quem chega ao Q3 ganha 1 macio extra, que só vale no Q3. Dois jogos são devolvidos nos treinos livres
//     (um na sprint). A Pirelli define a divisão: a equipe escolhe quais jogos gastar e quando.
// F2: 5 jogos: 3 do composto mais duro (prime) e 2 do mais macio (option); 1 prime volta depois do treino.
// F3: 4 jogos do único composto da etapa.
function alocacao(cat, circ, sprint) {
  if (cat === 'mundial') return sprint ? { H: 2, D: 4, M: 6 } : { H: 2, D: 3, M: 8 };
  if (cat === 'acesso') { const [pr, op] = compostos(cat, circ); return { [pr]: 3, [op]: 2 }; }
  return { [circ.compF3]: 4 };
}
const devolucoes = (cat, sprint) => cat === 'mundial' ? (sprint ? 1 : 2) : cat === 'acesso' ? 1 : 0;
// sugestão de quais jogos gastar nos treinos (só a F1 deixa escolher)
function devolucaoRecomendada(cat, circ, sprint) {
  if (cat === 'mundial') return sprint ? { D: 1 } : { D: 1, M: 1 };
  if (cat === 'acesso') return { [compostos(cat, circ)[0]]: 1 };
  return {};
}
function textoRecomendado(cat, circ, sprint) {
  if (cat === 'mundial') return sprint
    ? 'Devolver 1 médio. Ficam 3 médios (dois novos são obrigatórios no SQ1 e no SQ2), 6 macios para o SQ3 e a classificação do GP e os 2 duros para a corrida.'
    : 'Devolver 1 médio e 1 macio. Ficam 7 macios para o Q1, o Q2 e o Q3 e 2 médios e 2 duros novos para a corrida.';
  if (cat === 'acesso') return 'A regra manda devolver 1 jogo do prime. Ficam 2 prime e 2 option para a classificação, a sprint e a corrida principal.';
  return 'Os 4 jogos ficam para a classificação, a sprint e a corrida principal.';
}
let _jogo = 0;
function criaJogos(cat, circ, sprint, devolve) {
  const al = alocacao(cat, circ, sprint), js = [];
  for (const [pn, n] of Object.entries(al)) for (let i = 0; i < n; i++) js.push({ id: 'j' + (++_jogo) + '_' + pn + i, pn, uso: 0 });
  for (const [pn, n] of Object.entries(devolve || {})) for (let i = 0; i < n; i++) { const j = js.find(x => x.pn === pn && !x.fora); if (j) j.fora = 'treino'; }
  return js;
}
const jogosDe = (js, pn) => (js || []).filter(j => j.pn === pn && !j.fora);
const novos = (js, pn) => jogosDe(js, pn).filter(j => j.uso === 0).length;
// melhor jogo de um composto: novo primeiro, depois o menos gasto (fora o que está no carro)
function melhorJogo(js, pn, exceto, soNovo) {
  const l = jogosDe(js, pn).filter(j => j.id !== exceto && (!soNovo || j.uso === 0)).sort((a, b) => a.uso - b.uso);
  return l[0] || null;
}
const pctUso = (cat, circ, j) => Math.round(clamp(j.uso / vidaPneu(cat, circ, j.pn) * 100, 0, 160));
function resumoJogos(cat, circ, js) {
  return compostos(cat, circ).slice().reverse().map(pn => {
    const l = jogosDe(js, pn), n = l.filter(j => j.uso === 0).length;
    return { pn, total: l.length, novos: n, usados: l.length - n };
  }).filter(x => x.total);
}
// jogos do fim de semana atual (cria com a recomendação se ainda não existirem)
function jogosFds(f, circ) {
  if (!f.jogos) f.jogos = criaJogos(G.cat, circ, temSprint(G.cat, circ.id), devolucaoRecomendada(G.cat, circ, temSprint(G.cat, circ.id)));
  return f.jogos;
}
// classificação resolvida numa volta só (ou simulada): gasta os jogos que essa classificação usaria
function gastaJogosQuali(f, circ, modo, pos) {
  const js = jogosFds(f, circ), cat = G.cat;
  const usa = (pn, soNovo) => { const j = melhorJogo(js, pn, null, soNovo) || melhorJogo(js, pn); if (j) j.uso += 1.5; };
  if (cat === 'mundial' && modo === 'sprint') { usa('D', true); if (pos <= 16) usa('D', true); if (pos <= 10) usa('M'); return; }
  if (cat === 'mundial') { const n = pos <= 10 ? 3 : pos <= 16 ? 2 : 1; for (let i = 0; i < n; i++) usa('M'); return; }
  usa(compostos(cat, circ).slice(-1)[0]);
}
// pneu de largada sugerido para a sprint ou a corrida principal
function largadaRecomendada(cat, circ, js, sprint) {
  const L = sprint ? voltasSprint(cat, circ) : voltasDe(cat, circ), comps = compostos(cat, circ);
  const opc = comps.filter(pn => jogosDe(js, pn).length);
  if (!opc.length) return null;
  let pn;
  if (sprint || cat === 'base') pn = comps.slice().reverse().find(x => opc.includes(x) && vidaPneu(cat, circ, x) >= L + 1) || opc[0];
  else if (cat === 'mundial') pn = opc.includes('D') && novos(js, 'D') ? 'D' : opc.includes('H') && novos(js, 'H') ? 'H' : opc.includes('D') ? 'D' : opc[0];
  else pn = opc[opc.length - 1]; // F2: larga de option e troca para o prime
  return melhorJogo(js, pn);
}
