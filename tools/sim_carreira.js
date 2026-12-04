// Simula carreiras de engenheiro sem abrir o navegador: a sua categoria corre em modo rápido, como as outras.
// Uso: node tools/sim_carreira.js [rodadas] [reputação inicial]
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..');
const corrida = fs.readFileSync(path.join(raiz, 'corrida.js'), 'utf8');
const hash = corrida.match(/function hashStr[^\n]*\n/)[0];
const code = fs.readFileSync(path.join(raiz, 'dados.js'), 'utf8') + '\n' + hash + fs.readFileSync(path.join(raiz, 'motor.js'), 'utf8') +
  '\n;globalThis.__api = { novaCarreira, novaTemporada, rodadaRapida, avancaOutras, idxF1, fimTemporada, aceitaOferta, proximoAno, equipesCat, equipe, piloto, valorPiloto, get G() { return G; } };';
const ctx = { console, Math, JSON, Object, Array, Set, Map, String, Number, Date, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
vm.createContext(ctx); vm.runInContext(code, ctx);
const A = ctx.__api;
const N = +process.argv[2] || 200, rep0 = +process.argv[3] || 45;
let comF1 = 0, subiu = 0, convite = 0, caiuF3 = 0, vagasF1 = 0, anos = 0;
for (let k = 0; k < N; k++) {
  A.novaCarreira({ cat: 'acesso', nome: 'Teste' });
  const G = A.G, top = A.equipesCat('acesso').sort((a, b) => b.perf - a.perf)[0];
  G.eqId = top.id; G.pilotoId = top.pil.map(A.piloto).sort((a, b) => A.valorPiloto(b) - A.valorPiloto(a))[0].id;
  G.contrato = { eq: top.id, ate: G.ano, sal: 150, bonus: 5 }; G.afin[G.pilotoId] = 72; G.eng.rep = rep0;
  A.novaTemporada();
  while (G.temp.rodada < G.temp.cal.length) { const cid = G.temp.cal[G.temp.rodada]; A.rodadaRapida(G.temp); A.avancaOutras(A.idxF1(cid)); }
  const antesF1 = A.equipesCat('mundial').map(e => e.pil.slice());
  const out = A.fimTemporada();
  const depoisF1 = A.equipesCat('mundial').map(e => e.pil);
  vagasF1 += depoisF1.reduce((s, l, i) => s + l.filter(x => !antesF1[i].includes(x)).length, 0); anos++;
  if (out.ofertas.some(o => o.cat === 'mundial' && o.origem !== 'sem')) comF1++;
  if (out.subiuMeu && A.equipe(out.subiuMeu.para).cat === 'mundial') subiu++;
  if (out.convite) convite++;
  if (out.ofertas.length && out.ofertas.filter(o => o.origem !== 'sem').every(o => o.cat === 'base')) caiuF3++;
}
const pc = x => (100 * x / N).toFixed(0) + '%';
console.log(`carreiras na melhor equipe da F2 (reputação ${rep0}): ${N}`);
console.log(`proposta de equipe da F1: ${pc(comF1)} | piloto subiu para a F1: ${pc(subiu)} | convite do piloto: ${pc(convite)} | só oferta de F3: ${pc(caiuF3)} | pilotos novos na F1 por ano: ${(vagasF1 / anos).toFixed(1)}`);
