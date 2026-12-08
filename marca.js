/* ===================== MODO MARCA: sua equipe da F3 à F1 =====================
   Você é o dono de uma marca de corrida. Começa comprando a vaga de uma equipe da F3, sobe para a F2
   comprando outra vaga e chega à F1 entrando como nova equipe ou comprando uma que já existe.
   Cada equipe tem um chefe contratado por você (chefes.js): ele indica os pilotos e pede investimentos;
   você aprova, cuida do dinheiro, do patrocínio e dos sócios.
   A temporada não é corrida a corrida: são 4 blocos, cada um com perguntas, e o jogo simula as etapas do bloco
   com as três categorias juntas (o mesmo motor de corrida rápida do modo engenheiro).
   Dinheiro em milhares de dólares (como o resto do jogo). Valores de referência:
   - F3: temporada de um piloto custa cerca de £ 1,15 milhão; F2: € 2 a 3 milhões (pagos pelos pilotos e patrocinadores).
   - F1: teto de gastos de US$ 215 milhões em 2026; a Cadillac pagou US$ 450 milhões de taxa antidiluição para entrar;
     em 2026 as equipes valem de US$ 2,7 a 8,2 bilhões (Sportico). O jogo comprime esses valores para a carreira caber em alguns anos. */
const CHAVE_MARCA = 'boxbox_marca_v1';
const BLOCOS_F1 = [5, 11, 17, 23];                 // o bloco termina depois desta etapa do calendário da F1
const NOME_CAT = { base: 'Fórmula 3', acesso: 'Fórmula 2', mundial: 'Fórmula 1' };

function fmtUS(v) {
  const s = v < 0 ? '−' : '', a = Math.abs(Math.round(v)), r = (x, d) => Math.round(x * 10 ** d) / 10 ** d, n = (x, d) => x.toLocaleString('pt-BR', { maximumFractionDigits: d });
  if (!a) return 'US$ 0';
  if (a >= 1e6) { const x = r(a / 1e6, 2); return `${s}US$ ${n(x, 2)} ${x >= 2 ? 'bilhões' : 'bilhão'}`; }
  if (a >= 1000) { const x = r(a / 1000, 1); return `${s}US$ ${n(x, 1)} ${x >= 2 ? 'milhões' : 'milhão'}`; }
  return `${s}US$ ${a} mil`;
}

/* ---------- dados ---------- */
// patrocinadores fictícios (nome, cor, cor 2, país)
const PATROS = [['Trovão Energia', '#ffd21f', '#1a1a1a', 'BRA'], ['Ipê Cosméticos', '#e84393', '#2d0a1e', 'BRA'], ['Maré Bebidas', '#00a8e8', '#06283d', 'BRA'],
  ['Rumo Logística', '#ff6b00', '#1b1b1b', 'BRA'], ['Pixel Bank', '#7b2ff7', '#f1e9ff', 'GBR'], ['Nordlicht Tech', '#00c2a8', '#0a2a28', 'GER'],
  ['Sakura Motors', '#ff4d6d', '#ffffff', 'JPN'], ['Café Serra', '#6f4e37', '#f3e3c3', 'BRA'], ['Aurora Telecom', '#2ecc71', '#0b3d20', 'ESP'],
  ['Faísca Apps', '#ff3b30', '#fff4f2', 'BRA'], ['Nébula Seguros', '#1e90ff', '#0a1f3d', 'ITA'], ['Garoa Tech', '#9aa5b1', '#1c232b', 'BRA'],
  ['Maple Air', '#d62828', '#ffffff', 'CAN'], ['Brasa Grill', '#c0392b', '#2b0f0b', 'ARG'], ['Lince Pagamentos', '#00b894', '#00281f', 'MEX'],
  ['Bölge Enerji', '#e67e22', '#2a1405', 'TUR'], ['Kanguru Mining', '#f6b93b', '#2b1d00', 'AUS'], ['Orla Turismo', '#48dbfb', '#06343d', 'BRA']];
const MONTADORAS = ['Tupã Motors', 'Kestrel Automotive', 'Hanami Cars', 'Vértice Autos'];
// pilotos reais de outras categorias (só dados esportivos; as notas são estimativas do jogo)
const OUTRAS_SERIES = [
  ['Pascal', 'Wehrlein', 'GER', 1994, 'Fórmula E', 'campeão da temporada 2025/26', 86, 86, 82, 84, 58],
  ['Oliver', 'Rowland', 'GBR', 1992, 'Fórmula E', 'campeão da temporada 2024/25', 84, 83, 80, 83, 62],
  ['Jake', 'Dennis', 'GBR', 1995, 'Fórmula E', 'campeão da temporada 2022/23', 84, 82, 79, 82, 64],
  ['Mitch', 'Evans', 'NZL', 1994, 'Fórmula E', 'vice em 2025/26', 84, 84, 80, 83, 60],
  ['Felipe', 'Drugovich', 'BRA', 2000, 'Fórmula E', 'campeão da F2 em 2022, hoje na Fórmula E', 83, 85, 80, 84, 55],
  ['Taylor', 'Barnard', 'GBR', 2004, 'Fórmula E', 'jovem vencedor de corrida', 81, 78, 76, 78, 66],
  ['Enzo', 'Fittipaldi', 'BRA', 2001, 'Fórmula E', 'vice da Indy NXT em 2026', 79, 78, 76, 78, 64],
  ['Álex', 'Palou', 'ESP', 1997, 'IndyCar', 'pentacampeão da IndyCar (2026)', 88, 90, 84, 88, 58],
  ['Kyle', 'Kirkwood', 'USA', 1998, 'IndyCar', 'vice-campeão da IndyCar em 2026', 84, 82, 78, 82, 64],
  ['Pato', "O'Ward", 'MEX', 1999, 'IndyCar', '4º na IndyCar em 2026', 84, 80, 78, 81, 70],
  ['Christian', 'Lundgaard', 'DEN', 2001, 'IndyCar', '3º na IndyCar em 2026', 83, 82, 78, 82, 60],
  ['David', 'Malukas', 'USA', 2001, 'IndyCar', 'vice nas 500 Milhas de 2026', 82, 80, 76, 80, 62],
  ['Felix', 'Rosenqvist', 'SWE', 1991, 'IndyCar', 'vencedor das 500 Milhas de Indianápolis 2026', 82, 82, 80, 81, 58],
  ['Scott', 'McLaughlin', 'NZL', 1993, 'IndyCar', 'vencedor da última etapa de 2026', 83, 82, 78, 82, 60],
  ['Nyck', 'de Vries', 'NED', 1995, 'WEC', 'vencedor das 24 Horas de Le Mans 2026', 81, 82, 80, 82, 56],
  ['Kamui', 'Kobayashi', 'JPN', 1986, 'WEC', 'vencedor das 24 Horas de Le Mans 2026', 80, 83, 82, 82, 60],
  ['Sébastien', 'Buemi', 'SUI', 1988, 'WEC', 'quatro vezes vencedor de Le Mans', 80, 84, 82, 83, 52],
];
// estrutura: cada nível melhora a equipe e custa mais
const EST = {
  eng: { nome: 'Engenharia', txt: 'acerto do carro e leitura dos dados', perf: 0.55, custo: { base: 350, acesso: 600, mundial: 9000 } },
  box: { nome: 'Equipe de box', txt: 'paradas e confiabilidade', perf: 0.35, custo: { base: 250, acesso: 450, mundial: 6000 } },
  sim: { nome: 'Simulador', txt: 'preparação dos pilotos antes de cada etapa', perf: 0.4, custo: { base: 300, acesso: 500, mundial: 8000 } },
  fab: { nome: 'Fábrica e túnel de vento', txt: 'desenvolvimento do carro de um ano para o outro', perf: 0, custo: { mundial: 25000 } },
};
const CUSTO_CARRO = { base: 700, acesso: 1500 };
// teto de reputação por categoria: resultado na F3 ajuda até 45, na F2 até 75; acima disso só a F1 faz a marca crescer
const TETO_REP = { base: 45, acesso: 75, mundial: 100 };
function somaRep(cat, d) {
  const m = MK(), teto = TETO_REP[cat];
  if (d <= 0 || m.rep + d <= teto) { m.rep = clamp(Math.round((m.rep + d) * 10) / 10); return; }
  const abaixo = Math.max(0, teto - m.rep);
  m.rep = clamp(Math.round((m.rep + abaixo + (d - abaixo) * 0.15) * 10) / 10);
}
const PREMIO = { base: [600, 400, 250], acesso: [1200, 800, 500] };
const premioF1 = (pos, n) => Math.round(180000 - (pos - 1) * (90000 / Math.max(1, n - 1)));
const CUSTO_NOVA_F1 = { taxa: 450000, montagem: 150000 };
const precoEquipeF1 = e => Math.round((1200000 + (e.perf - 62) * 85000) / 1000) * 1000;
const precoVaga = e => e.cat === 'base' ? Math.round((2000 + (e.perf - 60) * 250) / 50) * 50 : Math.round((6000 + (e.perf - 63) * 450) / 100) * 100;

/* ---------- estado ---------- */
const MK = () => G.marca;
const eqMarca = cat => MK().eqs[cat] ? equipe(MK().eqs[cat]) : null;
const catsMarca = () => ORDEM_CATS.filter(c => MK().eqs[c]);
const masterAtual = () => MK().patro.find(s => s.tipo === 'master');
function nomeMarca() { const m = MK(), s = masterAtual(); return s && s.naming ? `${s.nome} ${m.nome}` : m.nome; }
function coresMarca() { const m = MK(), s = masterAtual(); return s && s.naming && s.pintura ? [s.cor, s.cor2] : [m.cor, m.cor2]; }
function aplicaIdentidade() {
  const [c1, c2] = coresMarca(), nome = nomeMarca();
  for (const c of catsMarca()) { const e = eqMarca(c), ch = MK().chefes && MK().chefes[c]; e.nome = nome; e.cor = c1; e.cor2 = c2; e.chefe = ch ? nomeCh(ch) : MK().dono; }
}
function perfMarca(cat) {
  const m = MK(), est = m.est[cat], c = CATS[cat];
  if (cat === 'mundial') return clamp(m.perfF1 + est.eng * 0.3 + est.sim * 0.25 + est.box * 0.15 + (m.teste ? 0.3 : 0) + bonusChefe(cat), c.perf[0] - 2, c.perf[1] + 2);
  return Math.min(c.perf[1] + 1.8, Math.min(c.perf[1] + 1, c.perf[0] + 1.5 + est.eng * EST.eng.perf + est.box * EST.box.perf + est.sim * EST.sim.perf + (m.teste ? 0.4 : 0)) + bonusChefe(cat));
}
function exposicao(m = MK()) { return (m.eqs.base ? 1 : 0) + (m.eqs.acesso ? 2.4 : 0) + (m.eqs.mundial ? 45 : 0); }
function valorMarca(m = MK()) {
  let v = 0;
  if (m.eqs.base) v += 4000;
  if (m.eqs.acesso) v += 9000;
  if (m.eqs.mundial) v += precoEquipeF1(equipe(m.eqs.mundial));
  v += m.patro.reduce((a, s) => a + s.valor, 0) * 3 + m.rep * 150 + m.titulos.length * 1000;
  if (m.projetoF1 && m.projetoF1.aprovado && !m.eqs.mundial) v *= 3;    // a expectativa da F1 multiplica o valor
  return Math.round(v / 100) * 100;
}
function abreMarca(d) { G = d.G; _id = d._id; _nomes.clear(); for (const p of Object.values(G.P)) _nomes.add(p.nome + ' ' + p.sob); }
function salvaMarca() { try { localStorage.setItem(CHAVE_MARCA, JSON.stringify({ G, _id })); } catch (e) { } }
function carregaMarca() {
  try { const s = localStorage.getItem(CHAVE_MARCA); if (!s) return null; const d = JSON.parse(s); return d && d.G && d.G.modo === 'marca' ? d : null; } catch (e) { return null; }
}

/* ---------- pilotos: aporte (quanto o piloto traz ou custa por temporada) ---------- */
const sorteFixa = (p, k = '') => (hashStr(String(p.id) + k + G.ano) % 1000) / 1000;
// o chefe da equipe negocia: pilotos pagantes trazem mais e as estrelas cobram menos
function aporteDe(p, cat) {
  const a = aporteBase(p, cat), ng = ((MK().chefes && MK().chefes[cat] && MK().chefes[cat].negoc) || 3) - 3;
  return Math.round(a * (1 + Math.sign(a) * ng * 0.05) / 10) * 10;
}
function aporteBase(p, cat) {
  const v = valorPiloto(p), r = sorteFixa(p);
  if (cat === 'base') return clamp(Math.round((2000 - (v - 60) * 40 + (r - 0.5) * 400) / 10) * 10, 600, 2200);      // F3: cerca de £ 1,15 milhão por temporada
  if (cat === 'acesso') return clamp(Math.round((3300 - (v - 66) * 55 + (r - 0.5) * 600) / 10) * 10, 1200, 3600);   // F2: € 2 a 3 milhões
  if (p.serie) return -Math.round(Math.max(2000, (v - 68) * 1300) / 100) * 100;            // vem de outra categoria: salário de estrela
  if (r > 0.82 && v < 82) return Math.round((4000 + r * 9000) / 100) * 100;                  // estreante com patrocínio pessoal
  return -Math.round(Math.max(800, (v - 68) * 1100) / 100) * 100;
}
const txtAporte = a => a >= 0 ? `traz ${fmtUS(a)}` : `salário ${fmtUS(-a)}`;
function criaOutraSerie(d) {
  const [nome, sob, nac, nasc, serie, nota, ritmo, cons, chuva, pneus, agres] = d;
  let p = Object.values(G.P).find(x => x.nome === nome && x.sob === sob);
  if (p) return p;
  p = pilotoReal('mundial', [nome, sob, nac, nasc, rint(2, 99), sob.slice(0, 3).toUpperCase(), ritmo, cons, chuva, pneus, agres], G.ano);
  p.serie = serie; p.serieNota = nota; p.eq = null; p.pot = Math.max(p.pot, ritmo);
  G.P[p.id] = p;
  return p;
}
// candidatos de mercado para uma categoria (gerados no começo da pré-temporada e guardados)
function mercadoMarca(cat) {
  const m = MK(), ano = G.ano;
  m.merc ??= {};
  if (m.merc[cat] && m.merc[cat].ano === ano) return completaMercado(cat);
  const ids = [];
  const livre = Object.values(G.P).filter(p => !p.eq && !p.funcao && (p.livre === cat || (p.reserva && cat === 'mundial')));
  ids.push(...livre.slice(0, 6).map(p => p.id));
  const meus = c => (eqMarca(c)?.pil || []).map(piloto);
  if (cat === 'base') {
    for (let i = 0; i < 9; i++) { const p = gerarPiloto('base', rint(16, 19)); p.eq = null; p.cand = ano; G.P[p.id] = p; ids.push(p.id); }
    if (m.promessa) { const p = gerarPiloto('base', 16); p.ritmo = clamp(p.ritmo + 6, 0, 99); p.pot = clamp(p.pot + 10, 0, 99); p.eq = null; p.cand = ano; p.academia = 1; G.P[p.id] = p; ids.unshift(p.id); m.promessa = 0; }
  }
  if (cat === 'acesso') {
    const f3 = (m.ultTab?.base?.pilotos || []).map(x => piloto(x.id)).filter(p => p && p.eq && p.cat === 'base' && !G.E[p.eq].marca).slice(0, 4);
    ids.push(...f3.map(p => p.id));
    for (let i = 0; i < 3; i++) { const p = gerarPiloto('acesso', rint(19, 22)); p.eq = null; p.cand = ano; G.P[p.id] = p; ids.push(p.id); }
  }
  if (cat === 'mundial') {
    const f2 = (m.ultTab?.acesso?.pilotos || []).map(x => piloto(x.id)).filter(p => p && p.eq && p.cat === 'acesso' && !G.E[p.eq].marca).slice(0, 3);
    ids.push(...f2.map(p => p.id));
    for (const d of OUTRAS_SERIES) { const p = criaOutraSerie(d); if (!p.eq) ids.push(p.id); }
    for (let i = 0; i < 2; i++) { const p = gerarPiloto('acesso', rint(20, 23)); p.ritmo = clamp(p.ritmo + 4, 0, 99); p.eq = null; p.cand = ano; G.P[p.id] = p; ids.push(p.id); }
  }
  // seus próprios pilotos da categoria de baixo podem subir
  const abaixo = ORDEM_CATS[ORDEM_CATS.indexOf(cat) - 1];
  if (abaixo) ids.unshift(...meus(abaixo).map(p => p.id));
  m.merc[cat] = { ano, ids: [...new Set(ids)] };
  return completaMercado(cat);
}
// se a lista acabar (você contratou quase todos), aparecem mais pilotos
function completaMercado(cat) {
  const m = MK(), ano = G.ano, disp = () => m.merc[cat].ids.map(piloto).filter(p => p && !p.eq);
  if (disp().length < 4) for (let i = 0; i < 5; i++) {
    const p = gerarPiloto(cat === 'mundial' ? 'acesso' : cat, cat === 'base' ? rint(16, 19) : rint(19, 23));
    if (cat === 'mundial') p.ritmo = clamp(p.ritmo + 4, 0, 99);
    p.eq = null; p.cand = ano; G.P[p.id] = p; m.merc[cat].ids.push(p.id);
  }
  const abaixo = eqMarca(ORDEM_CATS[ORDEM_CATS.indexOf(cat) - 1])?.id;
  return m.merc[cat].ids.map(piloto).filter(p => p && (!p.eq || !G.E[p.eq].marca || p.eq === abaixo));
}
function contrata(cat, pid) {
  const m = MK(), e = eqMarca(cat), p = piloto(pid);
  if (!e || !p || e.pil.length >= CATS[cat].porEq) return;
  const de = p.eq ? equipe(p.eq) : null;
  if (de) {
    de.pil = de.pil.filter(x => x !== p.id);
    if (!de.marca) {                                     // a equipe que perdeu o piloto contrata outro na hora
      const n = gerarPiloto(de.cat); n.eq = de.id; n.contrato = G.ano + 1; G.P[n.id] = n; de.pil.push(n.id); codigos(de.cat);
      m.caixa -= cat === 'mundial' ? 1500 : 150;         // multa de liberação
      m.log.push(`${nomeP(p)} deixa a ${de.nome} para correr pela sua marca${cat !== p.cat ? ` na ${NOME_CAT[cat]}` : ''}.`);
    }
  }
  p.aporte = aporteDe(p, cat); p.cat = cat; p.eq = e.id; p.livre = null; p.reserva = 0; p.cand = 0; p.contrato = G.ano + 1; p.assinou = G.ano;
  p.formado ??= G.ano;                                    // passou pela sua marca
  e.pil.push(p.id); codigos(cat);
}
function libera(cat, pid) {
  const e = eqMarca(cat), p = piloto(pid);
  e.pil = e.pil.filter(x => x !== pid); p.eq = null; p.livre = cat; p.aporte = 0;
}

/* ---------- patrocinadores ---------- */
function geraOfertasPatro() {
  const m = MK(), exp = exposicao(m), usados = new Set(m.patro.map(s => s.nome)), L = [];
  const livres = PATROS.filter(x => !usados.has(x[0])).sort(() => R() - 0.5);
  const base = exp * 700 * (0.6 + m.rep / 90);
  const melhorCat = catsMarca().slice(-1)[0], nEq = equipesCat(melhorCat).length;
  // a meta acompanha o tamanho da equipe: quem terminou lá atrás recebe uma meta de subir algumas posições
  const ult = (m.hist[0] && m.hist[0].cats[melhorCat]) || nEq, alvo = clamp(ult - 2, 2, Math.ceil(nEq / 2)), fraca = melhorCat === 'mundial' && ult > 6;
  const exig = (master) => {
    const ops = [{ tipo: 'pos', cat: melhorCat, n: alvo, txt: `Equipe entre as ${alvo} primeiras da ${NOME_CAT[melhorCat]}` },
      ...(fraca ? [{ tipo: 'pts', cat: melhorCat, txt: 'Marcar pontos no campeonato de equipes da F1' }]
        : [{ tipo: 'vit', txt: 'Pelo menos uma vitória no ano' }, { tipo: 'pod', n: 3, txt: 'Pelo menos 3 pódios no ano' }])];
    if (master) ops.push({ tipo: 'nenhuma', txt: 'Sem meta de resultado' });
    return pick(ops);
  };
  if (!masterAtual()) for (const x of livres.slice(0, 3)) {
    const v = Math.round(base * rnd(0.85, 1.15) / 10) * 10;
    L.push({ id: nid('s'), nome: x[0], cor: x[1], cor2: x[2], pais: x[3], tipo: 'master', valor: v, naming: R() < 0.7, pintura: R() < 0.5, anos: rint(1, 3), exig: exig(true) });
  }
  const nSec = m.patro.filter(s => s.tipo === 'sec').length;
  for (const x of livres.slice(3, 3 + Math.max(0, 4 - nSec))) {
    const v = Math.round(base * rnd(0.12, 0.3) / 10) * 10;
    const ex = R() < 0.35 ? { tipo: 'nac', pais: x[3], txt: `Um piloto do país do patrocinador (${x[3]}) em algum carro` } : exig(false);
    L.push({ id: nid('s'), nome: x[0], cor: x[1], cor2: x[2], pais: x[3], tipo: 'sec', valor: v, anos: rint(1, 2), exig: ex });
  }
  return L;
}
function metaPatroOk(s, res) {
  const ex = s.exig || { tipo: 'nenhuma' };
  if (ex.tipo === 'nenhuma') return true;
  if (ex.tipo === 'pos') return (res.posEq[ex.cat] || 99) <= ex.n;
  if (ex.tipo === 'pts') return (res.ptsEq[ex.cat] || 0) > 0;
  if (ex.tipo === 'vit') return res.vit >= 1;
  if (ex.tipo === 'pod') return res.pod >= ex.n;
  if (ex.tipo === 'nac') return catsMarca().some(c => eqMarca(c).pil.some(id => piloto(id).nac === ex.pais));
  return true;
}

/* ---------- criação ---------- */
function novaMarca(cfg) {
  _id = 1; _nomes.clear();
  const ano = ANO_INICIAL;
  G = { v: 2, modo: 'marca', ano, cat: 'base', P: null, E: null, eng: { nome: cfg.dono, st: { acerto: 1.5, estrategia: 1.5, radio: 1.5 }, rep: 0, titulos: [], equipes: [] },
    afin: {}, flags: {}, hist: [], noticias: [], respeito: 50, inicio: ano };
  Object.assign(G, mundoNovo(ano));
  for (const c of ORDEM_CATS) codigos(c);
  const zero = () => ({ eng: 0, box: 0, sim: 0, fab: 0 });
  G.marca = { v: 1, nome: cfg.nome, dono: cfg.dono, cor: cfg.cor, cor2: cfg.cor2, caixa: 7000, rep: 15, part: 100, eqs: { base: null, acesso: null, mundial: null },
    est: { base: zero(), acesso: zero(), mundial: zero() }, acad: 0, patro: [], ofertas: null, reserva: null, teste: null, hist: [], titulos: [], fase: 'pre', bloco: 0,
    efeitos: [], log: [], perfF1: 62, orcF1: 160000, anosF2: 0, inicio: ano, socios: [],
    chefes: { base: null, acesso: null, mundial: null }, dir: { base: 'equilibrio', acesso: 'equilibrio', mundial: 'resultado' }, caixaEnt: [] };
  G.marca.v = 2;
  iniciaChefesMundo();
  if (cfg.patro) G.marca.patro.push({ id: nid('s'), nome: cfg.patro, cor: cfg.cor, cor2: cfg.cor2, pais: 'BRA', tipo: 'master', valor: 450, naming: true, pintura: false, anos: 2, exig: { tipo: 'nenhuma', txt: 'Patrocinador fundador: sem meta' }, fundador: 1 });
  return G;
}
// comprar a vaga (inscrição) de uma equipe: ela passa a ser da sua marca e os pilotos antigos ficam livres
function compraVaga(e, preco) {
  const m = MK();
  m.caixa -= preco;
  m.log.push(`Sua marca comprou a vaga da ${e.nome} na ${NOME_CAT[e.cat]} por ${fmtUS(preco)}.`);
  for (const id of e.pil) { const p = piloto(id); p.eq = null; p.livre = e.cat; p.eqAnt = e.id; }
  e.pil = []; e.marca = true; e.antes = e.nome; e.chefeAntes = e.chefe;
  if (e.chefeId && getCh(e.chefeId)) { e.chefeAntesId = e.chefeId; getCh(e.chefeId).eq = null; delete e.chefeId; }
  m.eqs[e.cat] = e.id;
  poePerf(e.cat);
  aplicaIdentidade();
}

/* ---------- temporada em blocos ---------- */
// fluxo do ano: pilotos pagantes, loja e patrocínio entram; operação, salários e estrutura saem (em 4 parcelas, uma por bloco).
// Os prêmios entram no fim do ano; a projeção usa o prêmio do ano anterior na F1 (ou o mínimo, para quem estreia).
function custosAno() {
  const m = MK();
  let rec = 0, cus = 0;
  for (const c of catsMarca()) {
    const e = eqMarca(c);
    for (const id of e.pil) { const p = piloto(id), a = p.aporte || 0; if (a >= 0) rec += a; else cus -= a; }
    if (c === 'mundial') cus += m.orcF1; else cus += CUSTO_CARRO[c] * CATS[c].porEq;
    for (const k of ['eng', 'box', 'sim', 'fab']) cus += Math.round(m.est[c][k] * (EST[k].custo[c] || 0) * 0.15);
  }
  for (const c of catsMarca()) { const ch = m.chefes && m.chefes[c]; if (ch) cus += ch.sal; }
  const f1 = !!m.eqs.mundial;
  if (m.reserva) cus += f1 ? 1200 : 200;
  if (m.teste) cus += f1 ? 900 : 150;
  if (m.acad) cus += m.acad * (f1 ? 1500 : 120);
  if (m.loja) rec += Math.round(exposicao(m) * 60);
  const patro = m.patro.reduce((a, s) => a + s.valor, 0);
  const premioEst = f1 ? premioF1(m.ultPosF1 || equipesCat('mundial').length, equipesCat('mundial').length) : 0;
  const parcela = m.divida ? m.divida.parcela : 0;
  return { rec, cus, patro, premioEst, parcela, saldo: rec + patro - cus, proj: rec + patro + premioEst - cus - parcela };
}
function podeComecar() {
  const m = MK(), falta = [];
  for (const c of catsMarca()) if (m.chefes && !m.chefes[c]) falta.push(`contratar o chefe da equipe de ${NOME_CAT[c]}`);
  for (const c of catsMarca()) { const e = eqMarca(c); if (e.pil.length < CATS[c].porEq) falta.push(`${CATS[c].porEq - e.pil.length} piloto(s) na ${NOME_CAT[c]}`); }
  const ren = pendentes(null).filter(n => n.tipo === 'renova' || n.tipo === 'renchefe');
  if (ren.length) falta.push(`responder ${ren.length === 1 ? 'o pedido de renovação' : `os ${ren.length} pedidos de renovação`} na aba Notificações`);
  if (m.eqs.mundial && !m.reserva) falta.push('um piloto reserva (obrigatório na F1)');
  if (m.caixa < 0) falta.push(`sair do vermelho: o caixa está em ${fmtUS(m.caixa)}`);
  else { const c = custosAno(); if (m.caixa + c.proj < 0) falta.push(`dinheiro: a projeção do ano fecha em ${fmtUS(m.caixa + c.proj)}`); }
  return falta;
}
function comecaTemporada() {
  const m = MK(), c = custosAno();
  m.fluxo = { rec: c.rec, cus: c.cus, patro: c.patro };
  m.temps = {}; for (const k of ORDEM_CATS) m.temps[k] = novaTempOutra(k);
  for (const e of Object.values(G.E)) e.perf0 = e.perf;
  for (const p of Object.values(G.P)) p.evoTemp = 0;
  for (const k of catsMarca()) poePerf(k);
  if (m.eqs.mundial) m.espF1 = equipesCat('mundial').sort((a, b) => b.perf - a.perf).findIndex(e => e.id === m.eqs.mundial) + 1;
  // posição esperada de cada equipe (pelo carro no começo do ano): é com ela que o chefe é avaliado
  m.espPos = {}; for (const k of catsMarca()) m.espPos[k] = equipesCat(k).sort((a, b) => b.perf - a.perf).findIndex(e => e.id === m.eqs[k]) + 1;
  // pedidos que ficaram sem resposta são arquivados
  for (const n of m.caixaEnt || []) if (n.st === 'pend') n.st = 'arq';
  for (const p of Object.values(G.P)) if (p.cand && !p.eq && p.cand < G.ano && p.funcao !== 'reserva' && p.funcao !== 'teste') delete G.P[p.id];
  m.fase = 'temp'; m.bloco = 0; m.efeitos = []; m.usados = []; m.blocos = [];
  m.perg = sorteiaPerguntas(); m.log = [];
  salvaMarca();
}
function aplicaEfeitos(sinal) {
  const m = MK();
  for (const f of m.efeitos) {
    if (f.perf && f.cat && eqMarca(f.cat)) eqMarca(f.cat).perf += sinal * f.perf;
    if (f.ritmo && piloto(f.pid)) piloto(f.pid).ritmo += sinal * f.ritmo;
  }
}
function simulaBloco() {
  const m = MK(), k = m.bloco, ate = BLOCOS_F1[k];
  const antes = {}; for (const c of catsMarca()) antes[c] = { ...m.temps[c].ptsE };
  const n0 = {}; for (const c of ORDEM_CATS) n0[c] = m.temps[c].res.length;
  aplicaEfeitos(1);
  for (const c of ORDEM_CATS) { const t = m.temps[c]; while (t.rodada < t.cal.length && idxF1(t.cal[t.rodada]) <= ate) rodadaRapida(t); }
  aplicaEfeitos(-1);
  m.efeitos = m.efeitos.map(f => ({ ...f, blocos: f.blocos - 1 })).filter(f => f.blocos > 0);
  const fl = m.fluxo || { rec: 0, cus: 0, patro: 0 }, parc = Math.round((fl.rec + fl.patro - fl.cus) / BLOCOS_F1.length);
  m.caixa += parc;
  const res = { bloco: k, cats: {}, caixa: parc };
  for (const c of catsMarca()) {
    const t = m.temps[c], e = eqMarca(c), novos = t.res.slice(n0[c]);
    const corridas = novos.filter(r => r.tipo !== 'sprint');
    const meus = e.pil;
    const pos = id => r => { const i = r.ordem.indexOf(id); return i >= 0 ? i + 1 : null; };
    for (const r of corridas) { const w = piloto(r.ordem[0]); if (w && meus.includes(w.id) && w.indicado && typeof ganha === 'function') ganha('indicacao'); }
    const pil = meus.map(id => {
      const ps = corridas.map(pos(id)).filter(x => x), tp = tabelaPilotos(t), i = tp.findIndex(x => x.p.id === id);
      return { id, melhor: ps.length ? Math.min(...ps) : null, vit: ps.filter(x => x === 1).length, pod: ps.filter(x => x <= 3).length, pts: t.pts[id] || 0, posCamp: i + 1 };
    });
    const te = tabelaEquipes(t);
    res.cats[c] = { etapas: [...new Set(corridas.map(r => r.circ))].map(cid => CIRC[cid].cidade), ptsBloco: (t.ptsE[e.id] || 0) - (antes[c][e.id] || 0), posEq: te.findIndex(x => x.e.id === e.id) + 1, nEq: te.length, lider: te[0] ? te[0].e.nome : '', pil, fim: t.rodada >= t.cal.length };
    if (!corridas.length && t.rodada >= t.cal.length) res.cats[c].acabou = 1;
  }
  m.blocos.push(res);
  m.bloco++;
  if (m.bloco < BLOCOS_F1.length) m.perg = sorteiaPerguntas();
  salvaMarca();
  return res;
}

/* ---------- perguntas da temporada ---------- */
const dinCat = (cat, base) => Math.round(base * ({ base: 1, acesso: 1.8, mundial: 30 }[cat] || 1));
const algumPiloto = cat => { const e = eqMarca(cat); return e && e.pil.length ? piloto(pick(e.pil)) : null; };
const catAlvo = () => catsMarca().slice(-1)[0];
const PERGUNTAS = [
  { id: 'sim', txt: c => `${nomeP(c.p)} quer passar a semana livre no simulador antes das próximas etapas da ${NOME_CAT[c.cat]}.`,
    ops: [{ t: c => `Liberar (${fmtUS(dinCat(c.cat, 60))})`, f: c => { MK().caixa -= dinCat(c.cat, 60); MK().efeitos.push({ pid: c.p.id, ritmo: 2, blocos: 1 }); return `${c.p.sob} chega afiado: +2 de ritmo neste bloco.`; } },
      { t: () => 'Não, foco na parte física', f: c => { if (R() < 0.3) { MK().efeitos.push({ pid: c.p.id, ritmo: -1, blocos: 1 }); return `${c.p.sob} ficou chateado e rende um pouco menos neste bloco.`; } return 'Ele entendeu. Nada muda.'; } }] },
  { id: 'pintura', cond: () => !!masterAtual(), txt: () => `A ${masterAtual().nome} quer uma pintura especial para a próxima etapa, com ação para os fãs.`,
    ops: [{ t: c => `Fazer a pintura (${fmtUS(dinCat(c.cat, 80))})`, f: c => { MK().caixa -= dinCat(c.cat, 80); masterAtual().agrado = (masterAtual().agrado || 0) + 1; MK().rep = clamp(MK().rep + 1); return 'O patrocinador adorou: renovar fica mais fácil. +1 de reputação.'; } },
      { t: () => 'Agora não dá', f: () => { masterAtual().agrado = (masterAtual().agrado || 0) - 1; return 'O patrocinador ficou contrariado.'; } }] },
  { id: 'chuva', txt: c => `A previsão é de muita chuva nas próximas etapas da ${NOME_CAT[c.cat]}. Treinar acerto de chuva?`,
    ops: [{ t: c => `Treinar (${fmtUS(dinCat(c.cat, 50))})`, f: c => { MK().caixa -= dinCat(c.cat, 50); MK().efeitos.push({ cat: c.cat, perf: 1.2, blocos: 1 }); return 'Equipe preparada para a água: carro melhor neste bloco.'; } },
      { t: () => 'Arriscar sem treino', f: c => { if (R() < 0.5) { MK().efeitos.push({ cat: c.cat, perf: -1, blocos: 1 }); return 'Choveu e o acerto ficou errado.'; } return 'A chuva não veio tão forte. Sorte.'; } }] },
  { id: 'mecanico', txt: c => `Seu chefe de mecânicos na ${NOME_CAT[c.cat]} recebeu proposta de uma equipe rival.`,
    ops: [{ t: c => `Cobrir a proposta (${fmtUS(dinCat(c.cat, 70))})`, f: c => { MK().caixa -= dinCat(c.cat, 70); return 'Ele fica. A equipe agradece o reconhecimento.'; } },
      { t: () => 'Deixar sair', f: c => { MK().efeitos.push({ cat: c.cat, perf: -0.8, blocos: 2 }); return 'Os pit stops pioram até o substituto se adaptar (2 blocos).'; } }] },
  { id: 'jovens', cond: () => !!(eqMarca('acesso') || eqMarca('base')), cat: () => eqMarca('acesso') ? 'acesso' : 'base',
    txt: c => `Uma equipe de F1 convidou ${nomeP(c.p)} para um teste de jovens pilotos.`,
    ops: [{ t: () => 'Liberar', f: c => { MK().rep = clamp(MK().rep + 2); c.p.ritmo = clamp(c.p.ritmo + 1, 0, 99); c.p.vitrine = 1; return `${c.p.sob} impressiona e ganha experiência (+1 de ritmo). +2 de reputação para a marca. Ele entrou no radar da F1.`; } },
      { t: () => 'Não liberar', f: () => 'Ele fica focado na temporada.' }] },
  { id: 'batida', cond: () => true, txt: c => `${nomeP(c.p)} bateu forte no treino e está dolorido.`,
    ops: [{ t: () => 'Correr assim mesmo', f: c => { MK().efeitos.push({ pid: c.p.id, ritmo: -2, blocos: 1 }); return `${c.p.sob} corre no sacrifício: −2 de ritmo neste bloco.`; } },
      { t: () => MK().reserva ? 'Chamar o reserva' : 'Chamar o reserva (você não tem reserva)', off: () => !MK().reserva,
        f: c => { const r = piloto(MK().reserva); MK().efeitos.push({ pid: c.p.id, ritmo: Math.round((r.ritmo - c.p.ritmo) * 0.6), blocos: 1 }); MK().rep = clamp(MK().rep + 1); return `${nomeP(r)} assume o carro neste bloco. Ter reserva pronto passa profissionalismo.`; } }] },
  { id: 'motor', cond: () => !!(eqMarca('base') || eqMarca('acesso')), cat: () => eqMarca('acesso') ? 'acesso' : 'base',
    txt: c => `O motor do carro de ${nomeP(c.p)} está perto do limite de uso.`,
    ops: [{ t: c => `Trocar antes (${fmtUS(dinCat(c.cat, 90))})`, f: c => { MK().caixa -= dinCat(c.cat, 90); return 'Motor novo, sem sustos.'; } },
      { t: () => 'Arriscar', f: c => { if (R() < 0.35) { MK().efeitos.push({ pid: c.p.id, ritmo: -4, blocos: 1 }); return 'Quebrou numa corrida: pontos perdidos.'; } return 'Aguentou até o fim do bloco.'; } }] },
  { id: 'influencer', txt: c => 'Um criador de conteúdo famoso quer gravar a rotina do seu box no próximo fim de semana. Ele paga pela exclusividade.',
    ops: [{ t: c => `Aceitar (+${fmtUS(dinCat(c.cat, 70))})`, f: c => { MK().caixa += dinCat(c.cat, 70); MK().rep = clamp(MK().rep + 1); if (R() < 0.4) { MK().efeitos.push({ cat: c.cat, perf: -0.4, blocos: 1 }); return 'Ótima audiência, mas a câmera atrapalhou um pouco o trabalho.'; } return 'Ótima audiência e nenhum atrapalho.'; } },
      { t: () => 'Recusar', f: () => 'Box fechado, foco total.' }] },
  { id: 'briga', cond: c => eqMarca(c.cat) && eqMarca(c.cat).pil.length >= 2, txt: c => `Seus pilotos da ${NOME_CAT[c.cat]} se tocaram na pista e um deles foi à imprensa reclamar.`,
    ops: [{ t: () => 'Ordem de equipe daqui em diante', f: c => { MK().efeitos.push({ cat: c.cat, perf: 0.5, blocos: 2 }); return 'Clima frio, mas os carros param de se atrapalhar.'; } },
      { t: () => 'Deixar correr', f: c => { if (R() < 0.5) { MK().rep = clamp(MK().rep + 1); return 'A rivalidade virou atração e a marca ganhou fãs.'; } MK().efeitos.push({ cat: c.cat, perf: -0.8, blocos: 1 }); return 'Outro toque: pontos jogados fora.'; } }] },
  { id: 'pneus', cond: () => !!eqMarca('mundial'), cat: () => 'mundial', txt: () => 'O fornecedor de pneus quer usar seu carro de F1 num teste pago de compostos do ano que vem.',
    ops: [{ t: () => `Aceitar (+${fmtUS(2500)})`, f: () => { MK().caixa += 2500; MK().efeitos.push({ cat: 'mundial', perf: -0.4, blocos: 1 }); return 'Dinheiro no caixa, mas a equipe perdeu um dia de trabalho.'; } },
      { t: () => 'Recusar', f: () => 'Todo o tempo de pista fica para o seu desenvolvimento.' }] },
  { id: 'pacote', cond: () => !!eqMarca('mundial'), cat: () => 'mundial', txt: () => 'A fábrica tem um pacote de atualização pronto, mas antecipar a produção custa caro.',
    ops: [{ t: () => `Levar agora (${fmtUS(6000)})`, f: () => { MK().caixa -= 6000; MK().efeitos.push({ cat: 'mundial', perf: 1.2, blocos: 9 }); return 'Carro mais rápido até o fim do ano.'; } },
      { t: () => 'Esperar o cronograma', f: () => 'O pacote chega no ano que vem, como planejado.' }] },
  { id: 'imprensa', txt: () => 'Um site publicou que sua marca está quebrada e vai vender a vaga.',
    ops: [{ t: () => 'Desmentir e mostrar os números', f: () => { if (MK().caixa > 0) { MK().rep = clamp(MK().rep + 2); return 'Os números convenceram: +2 de reputação.'; } MK().rep = clamp(MK().rep - 2); return 'Os números não ajudaram: −2 de reputação.'; } },
      { t: () => 'Ignorar', f: () => { MK().rep = clamp(MK().rep - 1); return 'O boato circulou por alguns dias.'; } }] },
  { id: 'kartista', txt: () => 'Um kartista de 15 anos foi muito bem no seu teste de base.',
    ops: [{ t: () => `Assinar com a academia (${fmtUS(150)})`, f: () => { MK().caixa -= 150; MK().promessa = 1; return 'Ele aparece entre os pilotos disponíveis para a sua F3 no ano que vem.'; } },
      { t: () => 'Agradecer e seguir', f: () => 'Ele vai procurar outra equipe.' }] },
  { id: 'loja', cond: () => !MK().loja, txt: () => 'Os fãs pedem produtos oficiais da marca: bonés, camisas e miniaturas.',
    ops: [{ t: c => `Abrir loja online (${fmtUS(dinCat(c.cat, 120))})`, f: c => { MK().caixa -= dinCat(c.cat, 120); MK().loja = 1; return 'A loja rende dinheiro todo ano, e mais quanto maior for a sua marca.'; } },
      { t: () => 'Ainda não', f: () => 'Fica para depois.' }] },
  { id: 'ousadia', txt: c => `Na ${NOME_CAT[c.cat]}, os engenheiros sugerem estratégias mais ousadas nas próximas corridas.`,
    ops: [{ t: () => 'Ousadas', f: c => { const g = Math.round(rnd(-1.5, 2) * 10) / 10; MK().efeitos.push({ cat: c.cat, perf: g, blocos: 1 }); return g >= 0 ? 'A ousadia funcionou.' : 'A ousadia custou caro.'; } },
      { t: () => 'Conservadoras', f: c => { MK().efeitos.push({ cat: c.cat, perf: 0.4, blocos: 1 }); return 'Pontos garantidos, sem sustos.'; } }] },
  { id: 'chefe_proposta', cond: c => { const ch = MK().chefes && MK().chefes[c.cat]; return !!ch && ch.humor >= 40 && ch.tec + ch.lider >= 7; },
    txt: c => { const ch = MK().chefes[c.cat], r = pick(equipesCat(c.cat).filter(e => !e.marca)); (MK().rival ??= {})[c.cat] = r.id; return `A ${r.nome} quer contratar ${nomeCh(ch)}, ${gen(ch.fem, 'seu', 'sua')} chefe na ${NOME_CAT[c.cat]}.`; },
    ops: [{ t: c => `Aumentar o salário ${gen(MK().chefes[c.cat].fem, 'dele', 'dela')} (+${fmtUS(Math.round(MK().chefes[c.cat].sal * 0.3))}/ano)`, f: c => { const ch = MK().chefes[c.cat]; MK().caixa -= Math.round(ch.sal * 0.15); ch.sal = Math.round(ch.sal * 1.3 / 10) * 10; ch.humor = clamp(ch.humor + 15); ch.ate = Math.max(ch.ate, G.ano + 1); return `${ch.nome} fica e renova até ${ch.ate}. Equipe tranquila.`; } },
      { t: () => 'Deixar ir', f: c => {
        const ch = MK().chefes[c.cat], r = G.E[(MK().rival || {})[c.cat]]; saiChefe(c.cat);
        if (r && !r.marca) { const velho = r.chefeId && getCh(r.chefeId); if (velho) velho.eq = null; ch.eq = r.id; r.chefe = nomeCh(ch); r.chefeId = ch.id; }
        MK().log.push(`${nomeCh(ch)} trocou a sua equipe de ${NOME_CAT[c.cat]} pela ${r ? r.nome : 'rival'}.`); return `${ch.nome} vai embora. Um interino assume até você contratar outro chefe.`; } }] },
  { id: 'gp_casa', txt: () => { const x = pick(PATROS); return `A ${x[0]} quer patrocinar só o GP de casa dela, com adesivo no carro.`; },
    ops: [{ t: c => `Aceitar (+${fmtUS(dinCat(c.cat, 60))})`, f: c => { MK().caixa += dinCat(c.cat, 60); return 'Dinheiro extra no caixa.'; } },
      { t: () => 'Recusar', f: () => 'O espaço fica para os patrocinadores fixos.' }] },
];
// antes de cada bloco: até duas decisões para você (negócio ou gasto que o chefe pede) e uma ou duas que o chefe toma sozinho
function sorteiaPerguntas() {
  const m = MK(), out = [], autos = [], maxAuto = catsMarca().length > 1 ? 2 : 1;
  const pool = PERGUNTAS.filter(q => !m.usados?.includes(q.id)).sort(() => R() - 0.5);
  for (const q of pool) {
    const cat = q.cat ? q.cat() : (catsMarca().length > 1 && R() < 0.5 ? pick(catsMarca()) : catAlvo());
    const c = { cat, p: algumPiloto(cat) };
    if (!c.p || (q.cond && !q.cond(c))) continue;
    if (m.chefes && QUEM_DECIDE[q.id] === 'chefe') { if (autos.length >= maxAuto) continue; autos.push(decideChefe(q, c)); }
    else { if (out.length >= 2) continue; out.push(anotaPergunta({ id: q.id, cat, pid: c.p.id, txt: q.txt(c) })); }
    (m.usados ??= []).push(q.id);
    if (out.length >= 2 && autos.length >= maxAuto) break;
  }
  m.decChefe = autos;
  return out;
}
function respondePergunta(i) {
  const m = MK(), pg = m.perg.shift(), q = PERGUNTAS.find(x => x.id === pg.id), c = { cat: pg.cat, p: piloto(pg.pid) };
  const op = q.ops[i];
  if (pg.quem === 'aprova' && pg.rec !== undefined && i !== pg.rec) mexeHumor(pg.cat, -2);
  const msg = op.f(c);
  m.log.push(msg); salvaMarca();
  return msg;
}

/* ---------- fim de temporada ---------- */
function fimTemporadaMarca() {
  const m = MK(), ano = G.ano, out = { ano, tabelas: {}, novidades: [] };
  for (const c of ORDEM_CATS) { const t = m.temps[c]; while (t.rodada < t.cal.length) rodadaRapida(t); }
  for (const c of ORDEM_CATS) { const t = m.temps[c]; out.tabelas[c] = { pilotos: tabelaPilotos(t), equipes: tabelaEquipes(t) }; }
  for (const c of ORDEM_CATS) { const camp = out.tabelas[c].pilotos[0]; if (camp) camp.p.titulos++; }
  m.ultTab = {}; for (const c of ORDEM_CATS) m.ultTab[c] = { pilotos: out.tabelas[c].pilotos.slice(0, 10).map(x => ({ id: x.p.id, pts: x.pts })) };
  const res = { posEq: {}, ptsEq: {}, vit: 0, pod: 0, premio: 0, titulos: [], patro: [] };
  for (const c of catsMarca()) {
    const e = eqMarca(c), te = out.tabelas[c].equipes, tp = out.tabelas[c].pilotos, pos = te.findIndex(x => x.e.id === e.id) + 1, n = te.length;
    res.posEq[c] = pos; res.ptsEq[c] = (te[pos - 1] || {}).pts || 0;
    let vit = 0, pod = 0;
    for (const r of m.temps[c].res) if (r.tipo !== 'sprint') { const i = r.ordem.findIndex(id => e.pil.includes(id)); if (i === 0) vit++; if (i >= 0 && i <= 2) pod++; }
    res.vit += vit; res.pod += pod;
    const premio = c === 'mundial' ? premioF1(pos, n) : (PREMIO[c][pos - 1] || 0);
    res.premio += premio;
    if (c === 'mundial') m.ultPosF1 = pos;
    // reputação: posição no campeonato de equipes, vitórias, pódios e títulos (a F1 pesa mais)
    const k = { base: 1, acesso: 1.3, mundial: 2 }[c];
    // na F1 conta mais bater a expectativa (a posição do carro no começo do ano) do que a posição em si; estar na F1 já dá visibilidade
    const tabela = c === 'mundial' ? (n / 2 + 0.5 - pos) * 0.3 + ((m.espF1 || n) - pos) * 0.8 + 0.5 : (n / 2 + 0.5 - pos);
    let d = tabela * k + vit * 0.6 * k + pod * 0.2 * k;
    if (pos === 1) { m.titulos.push(`${NOME_CAT[c]} ${ano} (equipes)`); res.titulos.push(`Campeã de equipes da ${NOME_CAT[c]}`); d += { base: 5, acesso: 7, mundial: 12 }[c]; }
    if (tp[0] && e.pil.includes(tp[0].p.id)) { m.titulos.push(`${NOME_CAT[c]} ${ano} (pilotos, ${nomeP(tp[0].p)})`); res.titulos.push(`${nomeP(tp[0].p)} campeão de pilotos da ${NOME_CAT[c]}`); d += { base: 3, acesso: 5, mundial: 10 }[c]; }
    somaRep(c, d);
  }
  m.rep = clamp(Math.round((m.rep - 1) * 10) / 10);           // a reputação precisa ser renovada todo ano
  // chefes: a satisfação sobe ou desce com o resultado da equipe em relação à expectativa
  res.chefes = [];
  for (const c of catsMarca()) {
    const ch = m.chefes && m.chefes[c]; if (!ch) continue;
    const esp = (m.espPos && m.espPos[c]) || res.posEq[c], d = esp - res.posEq[c];
    mexeHumor(c, clamp(d * 3, -12, 15) + (res.posEq[c] === 1 ? 8 : 0) + 3);
    if (!m.chefes[c]) { res.chefes.push(m.saida); m.saida = null; continue; }
    if (ch.idade) ch.idade++; ch.recusas = 0;
    if (ch.idade >= 66 && R() < 0.25) { saiChefe(c, true); res.chefes.push(`${nomeCh(ch)} (${CATS[c].curto}) anunciou a aposentadoria. Contrate outro chefe na pré-temporada.`); continue; }
    let evo = '';
    if (d >= 2 && R() < 0.5) { const k = pick(ATRIB_CHEFE.filter(([k]) => ch[k] < 5)); if (k) { ch[k[0]]++; evo = ` Evoluiu em ${k[1].toLowerCase()}.`; } }
    else if (d <= -3) evo = ` ${gen(ch.fem, 'Ele', 'Ela')} sabe que precisa melhorar.`;
    res.chefes.push(`${nomeCh(ch)} (${CATS[c].curto}): equipe em ${res.posEq[c]}º, a expectativa era ${esp}º. ${humorTxt(ch.humor, ch.fem)}.${evo}`);
  }
  m.recusados = {}; m.pedidos = {};
  m.caixaEnt = (m.caixaEnt || []).filter(n => n.st === 'pend');
  // dívida: uma parcela por ano
  if (m.divida) {
    m.caixa -= m.divida.parcela; m.divida.saldo -= m.divida.parcela; m.divida.anos--;
    res.patro.push(`Parcela do empréstimo: ${fmtUS(m.divida.parcela)}${m.divida.anos > 0 ? ` (faltam ${m.divida.anos})` : ' (quitado)'}.`);
    if (m.divida.anos <= 0) m.divida = null;
  }
  if (m.eqs.acesso) m.anosF2++;
  m.caixa += res.premio;
  // patrocinadores: segunda parcela, bônus de meta e renovação
  for (const s of m.patro) {
    const ok = metaPatroOk(s, res);
    if (ok && s.exig && s.exig.tipo !== 'nenhuma') { const b = Math.round(s.valor * 0.25); m.caixa += b; res.patro.push(`${s.nome}: meta cumprida (${s.exig.txt}), bônus de ${fmtUS(b)}.`); }
    else if (!ok) { s.falhas = (s.falhas || 0) + 1; res.patro.push(`${s.nome}: meta não cumprida (${s.exig.txt}).`); }
    s.anos--;
  }
  const saem = m.patro.filter(s => s.anos <= 0 || (s.falhas >= 2) || (s.agrado || 0) <= -2);
  for (const s of saem) res.patro.push(`${s.nome} ${s.anos <= 0 ? 'encerrou o contrato' : 'rompeu o contrato'}.`);
  m.patro = m.patro.filter(s => !saem.includes(s));
  // mercado do mundo (as outras equipes) e evolução dos pilotos
  out.mercado = mercado(out);
  res.mundoChefes = G.chefesMundo ? mundoChefesAno(out) : [];
  for (const p of Object.values(G.P)) if (!p.eq && !p.reserva && (p.funcao === 'reserva' || p.funcao === 'teste' || p.serie)) p.idade++;
  // seus pilotos que saíram (campeão da F2 precisa deixar a categoria) e quem você formou e chegou à F1
  for (const s of out.marcaSaidas || []) res.patro.push(`${nomeP(piloto(s.id))}, campeão da F2, precisa deixar a categoria: a vaga dele está aberta.`);
  res.formados = [];
  for (const p of Object.values(G.P)) if (p.formado && p.eq && p.cat === 'mundial' && !G.E[p.eq].marca && !p.bonusFormacao) {
    p.bonusFormacao = 1; m.caixa += 1500; m.rep = clamp(m.rep + 3); res.formados.push(`${nomeP(p)}, formado na sua marca, chegou à F1 pela ${equipe(p.eq).nome}: bônus de formação de ${fmtUS(1500)} e +3 de reputação.`);
  }
  // F1 da marca: desenvolvimento do carro para o ano que vem
  if (m.eqs.mundial) {
    const e = eqMarca('mundial');
    let dev = (m.orcF1 - 110000) / 25000 + m.est.mundial.fab * 0.8 + (m.teste ? 0.3 : 0) + rnd(-1, 1);
    if (dev > 0) dev *= clamp((CATS.mundial.perf[1] - m.perfF1) / 30, 0.2, 1);   // perto do topo, cada décimo custa mais
    m.perfF1 = clamp(Math.round((m.perfF1 + dev) * 10) / 10, CATS.mundial.perf[0] - 2, CATS.mundial.perf[1] + 2);
    res.devF1 = Math.round(dev * 10) / 10;
  }
  for (const c of catsMarca()) poePerf(c);
  // contratos dos seus pilotos
  for (const c of catsMarca()) for (const id of eqMarca(c).pil) { const p = piloto(id); if (p.contrato <= ano) p.fimContrato = 1; }
  // oportunidades
  res.vagaF2 = vagasF2();
  res.valor = valorMarca();
  m.hist.unshift({ ano, cats: Object.fromEntries(catsMarca().map(c => [c, res.posEq[c]])), vit: res.vit, pod: res.pod, caixa: m.caixa, rep: Math.round(m.rep), titulos: res.titulos });
  m.fim = res; m.fase = 'fim';
  G.ano++;
  m.ofertas = null; m.merc = {};
  salvaMarca();
  return res;
}

/* ---------- vaga na F2, Projeto F1 e dinheiro de fora ---------- */
const REP_F2 = 25;
// as duas equipes mais fracas da F2 aceitam vender a inscrição para uma marca com reputação
const vagasF2 = () => !MK().eqs.acesso && MK().rep >= REP_F2 ? equipesCat('acesso').filter(e => !e.marca).sort((a, b) => a.perf - b.perf).slice(0, 2).map(e => ({ id: e.id, preco: precoVaga(e) })) : [];
const REP_F1 = 55;
function requisitosF1() {
  const m = MK(), L = [];
  if (!m.eqs.acesso) L.push('ter equipe na F2');
  else if (m.anosF2 < 2) L.push(`completar duas temporadas na F2 (${m.anosF2} de 2)`);
  if (m.rep < REP_F1) L.push(`reputação ${REP_F1} (hoje ${Math.round(m.rep)})`);
  return L;
}
// quanto mais reputação, mais os parceiros pagam e menos participação pedem
function apresentaProjetoF1() {
  const m = MK(), r = m.rep, x = Math.max(0, r - REP_F1);
  m.caixa -= 1500;
  m.projetoF1 = { aprovado: 1, ano: G.ano,
    // juntos, montadora (60%) e fundo (40%) cobrem de 50% a 68% do negócio
    montadora: { nome: pick(MONTADORAS), pct: Math.min(0.68, 0.5 + x / 150) * 0.6, part: Math.max(10, 20 - Math.floor(x / 5)) },
    fundo: { pct: Math.min(0.68, 0.5 + x / 150) * 0.4, part: Math.max(8, 15 - Math.floor(x / 6)) },
    adiant: Math.round(45 * 700 * (0.6 + r / 90) * 2 / 1000) * 1000 };
  m.log.push(`Projeto F1 apresentado. A FIA aprovou a candidatura, a ${m.projetoF1.montadora.nome} e um fundo de investimento fizeram propostas.`);
  salvaMarca();
}
// ordem do dinheiro: parceiros, adiantamento do patrocinador, empréstimo do banco (até 30%) e, por último, o seu caixa.
// Comprar uma equipe pronta custa mais e os parceiros pedem 25% a mais de participação.
const EMP_F1 = { pct: 0.3, anos: 8, juros: 0.08 };
function financiamento(custo, compra) {
  const m = MK(), pj = m.projetoF1, k = compra ? 1.25 : 1;
  const partM = Math.round(pj.montadora.part * k), partF = Math.round(pj.fundo.part * k);
  const mont = Math.round(custo * pj.montadora.pct), fundo = Math.round(custo * pj.fundo.pct), adiant = Math.min(pj.adiant, custo - mont - fundo);
  const resto = Math.max(0, custo - mont - fundo - adiant);
  const emp = Math.min(Math.round(custo * EMP_F1.pct), resto), caixa = Math.min(Math.max(0, m.caixa), resto - emp);
  return { mont, fundo, adiant, emp, caixa, partM, partF, falta: resto - emp - caixa, partDepois: m.part - partM - partF, parcela: Math.round(emp * (1 + EMP_F1.juros) / EMP_F1.anos) };
}
// patrocínios que já estavam na equipe comprada continuam por 3 anos
const herdados = e => Math.round((20000 + (e.perf - 62) * 1500) / 100) * 100;
function tomaEmprestimo(valor, anos, juros) {
  const m = MK(), total = Math.round(valor * (1 + juros));
  if (m.divida) { m.divida.saldo += total; m.divida.anos = Math.max(m.divida.anos, anos); m.divida.parcela = Math.round(m.divida.saldo / m.divida.anos); }
  else m.divida = { saldo: total, anos, parcela: Math.round(total / anos) };
  m.caixa += valor;
}
function entraNaF1(tipo, eqId) {
  const m = MK(), pj = m.projetoF1;
  const custo = tipo === 'nova' ? CUSTO_NOVA_F1.taxa + CUSTO_NOVA_F1.montagem : precoEquipeF1(equipe(eqId));
  const f = financiamento(custo, tipo !== 'nova');
  if (f.falta > 0 || f.partDepois < 51) return false;
  let e;
  if (tipo === 'nova') {
    e = { id: nid('e'), nome: nomeMarca(), cor: m.cor, cor2: m.cor2, cat: 'mundial', perf: CATS.mundial.perf[0], pil: [], chefe: m.dono, marca: true };
    G.E[e.id] = e; m.perfF1 = e.perf;
  } else {
    e = equipe(eqId); m.perfF1 = e.perf; e.antes = e.nome; e.marca = true; e.chefeAntes = e.chefe;
    if (e.chefeId && getCh(e.chefeId)) { e.chefeAntesId = e.chefeId; getCh(e.chefeId).eq = null; delete e.chefeId; }
    for (const id of e.pil) { const p = piloto(id); p.aporte = aporteDe(p, 'mundial'); }
  }
  m.caixa -= f.caixa;
  if (f.emp) tomaEmprestimo(f.emp, EMP_F1.anos, EMP_F1.juros);
  m.caixa -= f.emp;                                       // o empréstimo vai direto para a compra
  m.part = f.partDepois;
  m.socios.push(`${pj.montadora.nome} (${f.partM}%)`, `Fundo de investimento (${f.partF}%)`);
  if (tipo !== 'nova') m.patro.push({ id: nid('s'), nome: `Patrocinadores herdados da ${e.antes}`, cor: e.cor, cor2: e.cor2, pais: 'GBR', tipo: 'sec', valor: herdados(e), anos: 3, exig: { tipo: 'nenhuma', txt: 'Contratos que já existiam na equipe' }, herdado: 1 });
  m.patro.push({ id: nid('s'), nome: 'Parceiro do projeto F1', cor: m.cor, cor2: m.cor2, pais: 'BRA', tipo: 'sec', valor: 0, anos: 2, exig: { tipo: 'nenhuma', txt: 'Adiantou 2 anos de patrocínio para a entrada na F1' }, adiantado: 1 });
  m.eqs.mundial = e.id; m.ultPosF1 = null; m.ofertas = null; m.orcF1 = 140000;
  // com a F1, os patrocinadores atuais renegociam os contratos (exposição muito maior)
  for (const s of m.patro) if (!s.adiantado) { s.valor = Math.round(s.valor * 6 / 100) * 100; s.anos = Math.max(s.anos, 1); }
  if (m.patro.some(s => !s.adiantado)) m.log.push('Os patrocinadores atuais renegociaram os contratos para a F1: os valores foram multiplicados por 6.');
  if (m.chefes) m.chefes.mundial = null;
  poePerf('mundial');
  aplicaIdentidade();
  m.log.push(tipo === 'nova' ? `Sua marca entra na F1 como nova equipe: ${fmtUS(CUSTO_NOVA_F1.taxa)} de taxa antidiluição e ${fmtUS(CUSTO_NOVA_F1.montagem)} para montar fábrica e pessoal.` : `Sua marca comprou a ${e.antes} por ${fmtUS(custo)}. A equipe passa a se chamar ${nomeMarca()}.`);
  m.projetoF1 = null;
  salvaMarca();
  return true;
}
function vendeParticipacao(pct) {
  const m = MK();
  if (m.part - pct < 51) return false;
  const v = Math.round(valorMarca() * pct / 100);
  m.part -= pct; m.caixa += v; m.socios.push(`Investidor (${pct}%)`);
  m.log.push(`Você vendeu ${pct}% da marca por ${fmtUS(v)}.`);
  salvaMarca();
  return v;
}
const precoRecompra = pct => Math.round(valorMarca() * pct / 100 * 1.15);
function recompra(pct) {
  const m = MK(), v = precoRecompra(pct);
  if (m.caixa < v || m.part + pct > 100) return false;
  m.caixa -= v; m.part += pct;
  m.log.push(`Você recomprou ${pct}% da marca por ${fmtUS(v)}.`);
  salvaMarca();
  return true;
}
// empréstimo de emergência: até 20% do valor da marca, em 3 anos, com juros de 15%
const limiteEmergencia = () => Math.max(0, Math.round((valorMarca() * 0.2 - (MK().divida ? MK().divida.saldo : 0)) / 100) * 100);

/* =====================  TELAS DO MODO MARCA  ===================== */
(function estilos() {
  const st = document.createElement('style');
  st.textContent = `
.mk-cta{margin:24px auto 0;max-width:1100px;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px;align-items:center;background:linear-gradient(120deg,#1a1430,#18191c 60%);border:1px solid #3b2f6b;border-radius:18px;padding:22px}
.mk-cta h2{margin-top:0}.mk-cta .acoes{justify-content:flex-end}
.mk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
.mk-card{background:var(--painel);border:1px solid var(--linha);border-radius:16px;padding:16px;border-top:5px solid var(--c,var(--linha))}
.mk-num{font:800 30px/1 var(--cond)}.mk-num small{display:block;font:500 13px var(--corpo);color:var(--sub)}
.mk-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:12px 0}
.mk-kpis>div{background:var(--painel2);border:1px solid var(--linha);border-radius:12px;padding:12px}.mk-kpis small{display:block}.mk-kpis .mk-nome{font-size:22px;line-height:1.1}
.mk-seat{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--linha)}
.mk-seat:last-child{border-bottom:0}.mk-seat small{display:block;color:var(--sub);font-size:13px}
.mk-lista{display:grid;gap:8px;max-height:420px;overflow:auto;padding-right:4px}
.mk-cand{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;background:var(--painel2);border:1px solid var(--linha);border-radius:12px;padding:10px 12px}
.mk-cand small{display:block;color:var(--sub);font-size:13px}.mk-cand .tag{font:600 12px var(--cond);letter-spacing:.06em;color:#ffd21f}
.mk-ev{max-width:720px;margin:0 auto;background:var(--painel);border:1px solid var(--linha);border-left:6px solid var(--amb);border-radius:16px;padding:22px}
.mk-ev p.q{font-size:21px;line-height:1.35}
.mk-cores{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.mk-cores input[type=color]{width:52px;height:40px;border:0;background:none;padding:0;cursor:pointer}
.mk-carro{width:100%;max-width:340px;height:auto;display:block}
.mk-form{display:grid;gap:12px}.mk-form label{display:grid;gap:6px;font-weight:600}.mk-opcao small{display:block}.mk-form input[type=text],.mk-form input:not([type]){background:var(--fundo);border:2px solid var(--linha);border-radius:10px;padding:12px;min-height:46px}
.mk-opcao{display:flex;justify-content:space-between;gap:10px;align-items:center;background:var(--painel2);border:2px solid var(--linha);border-radius:12px;padding:12px;cursor:pointer;text-align:left}
.mk-opcao[aria-checked=true]{border-color:var(--amb)}
.mk-tab{width:100%;border-collapse:collapse;font-size:14px}.mk-tab td{padding:4px 6px;border-bottom:1px solid var(--linha)}.mk-tab tr.meu td{color:var(--amb);font-weight:700}
.mk-ok{color:#7df0a8}.mk-ruim{color:#ff8a80}
@media (max-width:760px){.mk-cta{grid-template-columns:1fr}.mk-cta .acoes{justify-content:flex-start}}`;
  document.head.appendChild(st);
})();

// carro visto de cima, nas cores da marca
function carroSVG(c1, c2, nome) {
  return `<svg class="mk-carro" viewBox="0 0 340 120" role="img" aria-label="Carro da ${esc(nome)}"><rect x="12" y="30" width="34" height="60" rx="6" fill="#111"/><rect x="290" y="34" width="38" height="52" rx="6" fill="#111"/>
  <rect x="60" y="8" width="44" height="22" rx="5" fill="#111"/><rect x="60" y="90" width="44" height="22" rx="5" fill="#111"/><rect x="230" y="6" width="48" height="24" rx="5" fill="#111"/><rect x="230" y="90" width="48" height="24" rx="5" fill="#111"/>
  <path d="M30 50 L120 44 L200 38 L300 52 L318 60 L300 68 L200 82 L120 76 L30 70 Z" fill="${c1}" stroke="#000" stroke-width="2"/>
  <path d="M120 52 L210 50 L250 56 L250 64 L210 70 L120 68 Z" fill="${c2}"/><ellipse cx="185" cy="60" rx="20" ry="9" fill="#111214"/>
  <rect x="300" y="40" width="10" height="40" rx="2" fill="${c2}"/><rect x="8" y="34" width="12" height="52" rx="2" fill="${c2}"/></svg>`;
}
function cabMarca(sub) {
  const m = MK(), [c1, c2] = coresMarca();
  return `<div class="mk-kpis"><div><span class="k">Marca</span><b class="mk-num mk-nome" style="color:${c1}">${esc(nomeMarca())}</b><small class="nota">${esc(m.dono)} · ${m.part}% da marca</small></div>
    <div><span class="k">Caixa</span><b class="mk-num ${m.caixa < 0 ? 'mk-ruim' : ''}">${fmtUS(m.caixa)}</b></div>
    <div><span class="k">Valor da marca</span><b class="mk-num">${fmtUS(valorMarca())}</b></div>
    <div><span class="k">Reputação</span><b class="mk-num">${Math.round(m.rep)}</b>${barra(m.rep, '#b07cff', 'Reputação')}</div></div>${sub ? `<p class="nota">${sub}</p>` : ''}`;
}
const linhaPiloto = (p, extra = '') => `<span><b>${esc(nomeP(p))}</b> ${estrelas(estPiloto(p))}<small>${p.nac} · ${p.idade} anos · ritmo ${p.ritmo}${p.serie ? ` · ${esc(p.serie)}: ${esc(p.serieNota)}` : ''}${extra}</small></span>`;

/* ---------- início do modo ---------- */
function telaMarcaNova() {
  const s = carregaMarca();
  // um mundo provisório só para listar as vagas da F3 à venda
  novaMarca({ nome: 'Marca', dono: '', cor: '#ff6b00', cor2: '#141517' });
  G.provisorio = 1;
  tela(`<section class="painel largo"><span class="k">Modo Marca</span><h2>Crie sua marca de corrida</h2>
    <p class="lead">Como fez o Lando Norris com a LN4 Fusion: você compra a vaga de uma equipe da Fórmula 3 e sobe até a Fórmula 1. Você é o dono, não o chefe: contrata um chefe para cada equipe, aprova as indicações de pilotos dele e cuida do dinheiro, dos patrocinadores e dos sócios.</p>
    ${s ? `<p class="aviso">Você já tem uma marca salva (${esc(s.G.marca.nome)}, ${s.G.ano}). Criar outra apaga a atual. <button class="bt mini" id="mkCont" type="button">Continuar a ${esc(s.G.marca.nome)}</button></p>` : ''}
    <form class="mk-form" id="mkForm">
      <div class="dupla"><label>Seu nome<input id="mkDono" maxlength="24" placeholder="Ex.: Romulo Freitas" autocomplete="off"></label>
      <label>Nome da marca<input id="mkNome" maxlength="22" placeholder="Ex.: Motorsport" autocomplete="off"></label></div>
      <label>Patrocinador fundador (opcional)<input id="mkPatro" maxlength="18" placeholder="Ex.: Vaca → a equipe vira Vaca Motorsport" autocomplete="off"></label>
      <div class="mk-cores"><span>Cores do carro</span><input type="color" id="mkCor" value="#ff6b00" aria-label="Cor principal"><input type="color" id="mkCor2" value="#141517" aria-label="Cor secundária">
        ${[['#ff6b00', '#141517'], ['#1e90ff', '#ffffff'], ['#2ecc71', '#0b3d20'], ['#e84393', '#1b0b14'], ['#ffd21f', '#14110a'], ['#c0392b', '#f5f5f5']].map(([a, b]) => `<button type="button" class="bt mini cl" data-c1="${a}" data-c2="${b}" aria-label="Combinação de cores"><i style="display:inline-block;width:14px;height:14px;background:${a};border-radius:3px"></i><i style="display:inline-block;width:14px;height:14px;background:${b};border-radius:3px"></i></button>`).join('')}</div>
      <div id="mkPrev"></div>
      <span class="k">Qual vaga comprar na Fórmula 3</span><div id="mkVagas" class="mk-grid"></div>
      <p class="nota">Você começa com ${fmtUS(7000)} de investidores-anjo. A vaga comprada vem sem pilotos e sem chefe: primeiro você contrata o chefe, e ele indica os três pilotos.</p>
      <button class="bt am grande" type="submit">Fundar a marca<small id="mkSub"></small></button>
    </form></section><p class="rodape"><button class="link" id="mkVolta" type="button">Voltar ao início</button></p>`);
  const opcoes = equipesCat('base').sort((a, b) => a.perf - b.perf).slice(0, 3);
  let escolha = opcoes[0].nome;
  const prev = () => {
    const nome = ($('#mkNome').value.trim() || 'Motorsport'), pt = $('#mkPatro').value.trim(), c1 = $('#mkCor').value, c2 = $('#mkCor2').value;
    $('#mkPrev').innerHTML = `<div class="mk-card" style="--c:${c1}"><span class="k">Como vai aparecer no grid</span><h3 style="color:${c1}">${esc(pt ? pt + ' ' + nome : nome)}</h3>${carroSVG(c1, c2, nome)}</div>`;
    const op = opcoes.find(e => e.nome === escolha);
    $('#mkSub').textContent = `Vaga da ${op.nome} · ${fmtUS(precoVaga(op))}`;
  };
  $('#mkVagas').innerHTML = opcoes.map((e, i) => `<button type="button" class="mk-opcao" role="radio" aria-checked="${i === 0}" data-eq="${esc(e.nome)}"><span><b>${esc(e.nome)}</b><small class="nota">estrutura ${estrelas(estEquipe(e))}</small></span><b>${fmtUS(precoVaga(e))}</b></button>`).join('');
  document.querySelectorAll('#mkVagas .mk-opcao').forEach(b => b.onclick = () => { escolha = b.dataset.eq; document.querySelectorAll('#mkVagas .mk-opcao').forEach(x => x.setAttribute('aria-checked', x === b)); prev(); });
  document.querySelectorAll('[data-c1]').forEach(b => b.onclick = () => { $('#mkCor').value = b.dataset.c1; $('#mkCor2').value = b.dataset.c2; prev(); });
  ['#mkNome', '#mkPatro', '#mkCor', '#mkCor2'].forEach(s => $(s).oninput = prev);
  prev();
  if (s) $('#mkCont').onclick = () => { abreMarca(s); telaMarca(); };
  $('#mkVolta').onclick = () => telaInicio();
  $('#mkForm').onsubmit = ev => {
    ev.preventDefault();
    if (carregaMarca() && !confirm('Criar outra marca apaga a marca salva. Continuar?')) return;
    const cfg = { dono: $('#mkDono').value.trim() || 'Dono', nome: $('#mkNome').value.trim() || 'Motorsport', patro: $('#mkPatro').value.trim(), cor: $('#mkCor').value, cor2: $('#mkCor2').value };
    novaMarca(cfg);
    const e = equipesCat('base').find(x => x.nome === escolha) || equipesCat('base').sort((a, b) => a.perf - b.perf)[0];
    compraVaga(e, precoVaga(e));
    if (typeof evento === 'function') evento('marca-nova');
    salvaMarca(); telaMarca();
  };
}
// roteia para a tela certa da fase em que a marca está
function telaMarca(aviso) {
  migraMarca();
  const m = MK();
  if (m.encerrada) return telaLegadoMarca();
  if (m.fase === 'temp') return telaMarcaTemp(aviso);
  if (m.fase === 'fim') return telaMarcaFim();
  return telaMarcaPre(aviso);
}

/* ---------- pré-temporada ---------- */
let abaPre = 'caixa';
function telaMarcaPre(aviso) {
  const m = MK();
  m.ofertas ??= geraOfertasPatro();
  chefesTrabalham();
  const c = custosAno(), falta = podeComecar(), nPend = pendentes().length + catsMarca().filter(k => !m.chefes[k]).length;
  if (m.saida) { aviso = [aviso, m.saida].filter(Boolean).join(' '); m.saida = null; }
  tela(`${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}${m.log.length ? `<div class="novid" role="status">${m.log.slice(-5).map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}
    <section class="painel largo"><span class="k">Pré-temporada ${G.ano}</span><h2>${esc(nomeMarca())}</h2>${cabMarca()}
    <div class="tabs" role="tablist">${[['caixa', `Notificações${nPend ? ` (${nPend})` : ''}`], ['equipes', 'Equipes e chefes'], ['patro', 'Patrocínio'], ['neg', 'Negócios e F1']].map(([k, n]) => `<button role="tab" type="button" aria-selected="${abaPre === k}" data-aba="${k}">${n}</button>`).join('')}</div>
    <div id="mkAba"></div>
    <div class="mk-card" style="margin-top:14px"><span class="k">Orçamento do ano</span>
      <p>Entra: <b class="mk-ok">${fmtUS(c.rec + c.patro)}</b> (patrocínio ${fmtUS(c.patro)}, pilotos pagantes${m.loja ? ' e loja' : ''} ${fmtUS(c.rec)}) · Sai: <b class="mk-ruim">${fmtUS(c.cus)}</b> (operação dos carros, salários de pilotos e chefes, e estrutura)${c.parcela ? ` · Parcela do banco: <b class="mk-ruim">${fmtUS(c.parcela)}</b>` : ''}${c.premioEst ? ` · Prêmio previsto da F1: <b class="mk-ok">${fmtUS(c.premioEst)}</b>` : ''}</p>
      <p>Projeção do ano: <b class="${c.proj >= 0 ? 'mk-ok' : 'mk-ruim'}">${fmtUS(c.proj)}</b> <span class="nota">(o dinheiro entra e sai em 4 parcelas, uma por bloco; prêmios e bônus de patrocínio vêm no fim do ano)</span></p>
      ${falta.length ? `<p class="mk-ruim">Para começar falta: ${falta.map(esc).join('; ')}.</p>` : ''}
      <div class="acoes"><button class="bt am grande" id="mkComeca" type="button" ${falta.length ? 'disabled' : ''}>Começar a temporada ${G.ano}<small>4 blocos de etapas, com decisões entre eles</small></button></div></div>
    </section><p class="rodape"><button class="link" id="mkSair" type="button">Sair para o início</button></p>`);
  document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { abaPre = b.dataset.aba; telaMarcaPre(); });
  $('#mkSair').onclick = () => { salvaMarca(); telaInicio(); };
  $('#mkComeca').onclick = () => { comecaTemporada(); telaMarca(); };
  desenhaAbaPre();
}
function desenhaAbaPre() {
  const m = MK(), a = $('#mkAba');
  if (!['caixa', 'equipes', 'patro', 'neg'].includes(abaPre)) abaPre = 'caixa';
  if (abaPre === 'caixa') desenhaCaixa(a, msg => telaMarcaPre(msg));
  if (abaPre === 'equipes') desenhaEquipes(a, msg => telaMarcaPre(msg));
  if (abaPre === 'patro') {
    const ms = masterAtual(), secs = m.patro.filter(s => s.tipo === 'sec');
    const card = (s, ativo) => `<article class="oferta" style="--c:${s.cor}"><header><b>${esc(s.nome)}</b><span class="chip">${s.tipo === 'master' ? 'Master' : 'Secundário'}</span></header>
      <dl><dt>Valor</dt><dd>${fmtUS(s.valor)}/ano${s.naming ? ' · <b>dá nome à equipe</b>' : ''}</dd><dt>Duração</dt><dd>${s.anos} ano(s)</dd><dt>Meta</dt><dd>${esc(s.exig?.txt || 'nenhuma')}</dd>${s.naming && s.pintura ? `<dt>Pintura</dt><dd>exige o carro nas cores dele <i style="display:inline-block;width:12px;height:12px;background:${s.cor}"></i></dd>` : ''}</dl>
      ${ativo ? '<p class="nota">Contrato ativo.</p>' : `<button class="bt mini am" data-patro="${s.id}" type="button">Assinar</button>`}</article>`;
    a.innerHTML = `<p class="nota">O master pode dar nome à equipe (ex.: <b>${esc((m.ofertas.find(s => s.tipo === 'master') || { nome: 'Vaca' }).nome)} ${esc(m.nome)}</b>) e mudar as cores do carro. Meta cumprida rende bônus de 25%; duas metas perdidas encerram o contrato.</p>
      <h3>Seus contratos</h3><div class="ofertas">${m.patro.length ? m.patro.map(s => card(s, true)).join('') : '<p class="nota">Nenhum patrocinador ainda.</p>'}</div>
      <h3>Propostas</h3><div class="ofertas">${m.ofertas.filter(s => (s.tipo === 'master' && !ms) || (s.tipo === 'sec' && secs.length < 4)).map(s => card(s, false)).join('') || '<p class="nota">Sem propostas no momento. Resultados e reputação trazem patrocinadores maiores.</p>'}</div>`;
    a.querySelectorAll('[data-patro]').forEach(b => b.onclick = () => {
      const s = m.ofertas.find(x => x.id === b.dataset.patro); m.ofertas = m.ofertas.filter(x => x !== s); m.patro.push(s);
      aplicaIdentidade(); salvaMarca(); telaMarcaPre(`Patrocínio fechado com a ${s.nome}: ${fmtUS(s.valor)} por ano.${s.naming ? ` A equipe agora se chama ${nomeMarca()}.` : ''}`);
    });
  }
  if (abaPre === 'neg') desenhaNegocios(a, () => telaMarcaPre());
}
function desenhaNegocios(a, volta) {
  const m = MK(), req = requisitosF1(), pj = m.projetoF1;
  const vendas = [5, 10, 15].filter(p => m.part - p >= 51), recompras = [5, 10].filter(p => m.part + p <= 100 && m.socios.length);
  const lim = limiteEmergencia();
  let html = `<div class="mk-grid" style="margin-top:12px"><div class="mk-card"><span class="k">Sócios</span><p>Você tem <b>${m.part}%</b> da marca${m.socios.length ? `; sócios: ${m.socios.map(esc).join(', ')}` : ''}. Precisa manter pelo menos 51% para continuar no comando.</p>
    ${vendas.length ? `<div class="chips">${vendas.map(p => `<button class="bt mini cl" data-vende="${p}" type="button">Vender ${p}% · ${fmtUS(valorMarca() * p / 100)}</button>`).join('')}</div>` : '<p class="nota">Você não pode vender mais sem perder o controle.</p>'}
    ${recompras.length ? `<div class="chips" style="margin-top:8px">${recompras.map(p => `<button class="bt mini cl" data-recompra="${p}" type="button" ${m.caixa < precoRecompra(p) ? 'disabled' : ''}>Recomprar ${p}% · ${fmtUS(precoRecompra(p))}</button>`).join('')}</div>` : ''}</div>
    <div class="mk-card"><span class="k">Banco</span>${m.divida ? `<p>Dívida de ${fmtUS(m.divida.saldo)}: ${m.divida.anos} parcela(s) de ${fmtUS(m.divida.parcela)}, pagas no fim de cada ano.</p>` : '<p>Sem dívidas.</p>'}
      ${lim > 0 ? `<p class="nota">Empréstimo de emergência: a dívida total pode chegar a 20% do valor da marca; paga em 3 anos com 15% de juros.</p><button class="bt mini cl" id="mkEmp" type="button">Pegar ${fmtUS(lim)}</button>` : '<p class="nota">O banco não empresta mais: a dívida já chegou a 20% do valor da marca.</p>'}</div>`;
  if (!m.eqs.acesso) {
    const vs = vagasF2();
    html += `<div class="mk-card" style="--c:${CATS.acesso.cor}"><span class="k">Subir para a Fórmula 2</span><p>Marcas de F3 entram na F2 comprando a inscrição de uma equipe (quase todas as equipes da F2 também correm na F3). Você mantém a equipe da F3.</p>
      ${vs.length ? vs.map(v => { const e = equipe(v.id); return `<div class="mk-seat"><span><b>${esc(e.nome)}</b><small>a inscrição vem sem pilotos</small></span><button class="bt mini am" data-f2="${v.id}" type="button" ${m.caixa < v.preco ? 'disabled' : ''}>Comprar · ${fmtUS(v.preco)}</button></div>`; }).join('') : `<p class="mk-ruim">As equipes só vendem a inscrição para uma marca com reputação ${REP_F2} (hoje ${Math.round(m.rep)}).</p>`}</div>`;
  }
  if (!m.eqs.mundial) {
    html += `<div class="mk-card" style="--c:${CATS.mundial.cor}"><span class="k">Projeto Fórmula 1</span>
      <p>Dois caminhos: <b>nova equipe</b> (${fmtUS(CUSTO_NOVA_F1.taxa)} de taxa antidiluição, o valor que a Cadillac pagou, mais ${fmtUS(CUSTO_NOVA_F1.montagem)} para montar fábrica e pessoal; começa no fim do grid) ou <b>comprar uma equipe</b> que já existe (mais caro, mas vem com carro, fábrica e pilotos).</p>
      ${req.length ? `<p class="mk-ruim">Para apresentar o projeto falta: ${req.map(esc).join('; ')}.</p>` : pj ? '<p class="mk-ok">Projeto aprovado. Veja as propostas de financiamento abaixo.</p>' : `<button class="bt am" id="mkProj" type="button" ${m.caixa < 1500 ? 'disabled' : ''}>Apresentar o projeto à FIA · ${fmtUS(1500)}</button>`}</div>`;
  }
  html += '</div>';
  if (pj && !m.eqs.mundial) {
    const linha = (rot, custo, botao, e) => {
      const f = financiamento(custo, !!e);
      return `<div class="mk-card"><span class="k">${rot} · ${fmtUS(custo)}</span>${e ? `<p class="nota">Carro de ${estrelas(estEquipe(e))}, fábrica pronta, os dois pilotos e ${fmtUS(herdados(e))}/ano de patrocínios que já estavam na equipe.</p>` : '<p class="nota">Carro do fim do grid; a fábrica começa do zero.</p>'}<ul class="nota"><li>${esc(pj.montadora.nome)} (montadora) paga ${fmtUS(f.mont)} por ${f.partM}% da marca</li><li>Fundo de investimento paga ${fmtUS(f.fundo)} por ${f.partF}%</li><li>Parceiro adianta 2 anos de patrocínio: ${fmtUS(f.adiant)}</li><li>Empréstimo do banco: ${fmtUS(f.emp)} (parcela de ${fmtUS(f.parcela)} por ano, durante ${EMP_F1.anos} anos)</li><li>Do seu caixa: ${fmtUS(f.caixa)}</li></ul>
        ${f.falta > 0 ? `<p class="mk-ruim">Faltam ${fmtUS(f.falta)}. Junte caixa, venda participação ou suba a reputação (os parceiros pagam mais).</p>` : f.partDepois < 51 ? `<p class="mk-ruim">Você ficaria com ${f.partDepois}% e perderia o controle. Recompre participação antes.</p>` : `<p class="mk-ok">Dá para fechar. Você fica com ${f.partDepois}% da marca.</p>${botao}`}</div>`;
    };
    const eqsF1 = equipesCat('mundial').filter(e => !e.marca).sort((x, y) => precoEquipeF1(x) - precoEquipeF1(y));
    html += `<h3>Financiamento da F1</h3><div class="mk-grid">${linha(`Nova equipe (${equipesCat('mundial').length + 1}ª do grid)`, CUSTO_NOVA_F1.taxa + CUSTO_NOVA_F1.montagem, `<button class="bt am" data-f1="nova" type="button">Entrar como nova equipe</button>`)}
      ${eqsF1.slice(0, 3).map(e => linha(`Comprar a ${esc(e.nome)}`, precoEquipeF1(e), `<button class="bt am" data-f1="${e.id}" type="button">Comprar a ${esc(e.nome)}</button>`, e)).join('')}</div>
      <p class="nota">Valores comprimidos pelo jogo: em 2026, as equipes de F1 valem de US$ 2,7 bilhões (Cadillac) a US$ 8,2 bilhões (Ferrari), segundo a Sportico.</p>`;
  }
  if (m.hist.length) html += `<h3>Histórico da marca</h3><table class="mk-tab"><tr><td><b>Ano</b></td><td><b>Equipes</b></td><td><b>Vitórias</b></td><td><b>Títulos</b></td></tr>${m.hist.map(h => `<tr><td>${h.ano}</td><td>${Object.entries(h.cats).map(([c, pos]) => `${CATS[c].curto} ${pos}º`).join(' · ')}</td><td>${h.vit}</td><td>${h.titulos.map(esc).join('; ') || '–'}</td></tr>`).join('')}</table>`;
  a.innerHTML = html;
  a.querySelectorAll('[data-vende]').forEach(b => b.onclick = () => { const v = vendeParticipacao(+b.dataset.vende); if (v) volta(); });
  a.querySelectorAll('[data-f2]').forEach(b => b.onclick = () => { const v = vagasF2().find(x => x.id === b.dataset.f2); if (!v || m.caixa < v.preco) return; compraVaga(equipe(v.id), v.preco); salvaMarca(); abaPre = 'caixa'; telaMarca(`A ${nomeMarca()} está na Fórmula 2! Contrate o chefe da equipe: ele indica os dois pilotos.`); });
  a.querySelectorAll('[data-recompra]').forEach(b => b.onclick = () => { if (recompra(+b.dataset.recompra)) volta(); });
  if ($('#mkEmp')) $('#mkEmp').onclick = () => { tomaEmprestimo(lim, 3, 0.15); m.log.push(`Empréstimo de emergência de ${fmtUS(lim)}.`); salvaMarca(); volta(); };
  if ($('#mkProj')) $('#mkProj').onclick = () => { apresentaProjetoF1(); volta(); };
  a.querySelectorAll('[data-f1]').forEach(b => b.onclick = () => { if (entraNaF1(b.dataset.f1 === 'nova' ? 'nova' : 'compra', b.dataset.f1)) { abaPre = 'caixa'; telaMarca('Sua marca está na Fórmula 1! Contrate o chefe da equipe: ele indica os pilotos e o reserva. O orçamento da F1 é com você, na aba Equipes e chefes.'); } });
}

/* ---------- temporada ---------- */
function telaMarcaTemp(aviso) {
  const m = MK();
  if (m.bloco >= BLOCOS_F1.length) { fimTemporadaMarca(); return telaMarcaFim(); }
  if (m.saida) { aviso = [aviso, m.saida].filter(Boolean).join(' '); m.saida = null; }
  const pg = m.perg && m.perg[0];
  if (pg) {
    const q = PERGUNTAS.find(x => x.id === pg.id), c = { cat: pg.cat, p: piloto(pg.pid) };
    if (pg.quem === undefined && m.chefes) anotaPergunta(pg);
    const ch = m.chefes && m.chefes[pg.cat], deChefe = pg.quem === 'aprova' && ch;
    const cab = deChefe ? `<div class="ch-pede" style="--c:${CATS[pg.cat].cor}"><div class="ch-av" aria-hidden="true">${esc(iniciais(ch))}</div><div><b>Pedido de ${esc(nomeCh(ch))}</b><small>chefe na ${CATS[pg.cat].curto} · precisa da sua aprovação porque custa dinheiro</small></div></div>` : '';
    const fala = ch && pg.fala ? `<p class="ch-fala"><b>${esc(nomeCh(ch))}</b> <span>chefe na ${CATS[pg.cat].curto}</span> "${esc(pg.fala)}"</p>` : '';
    tela(`${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}<section class="mk-ev"><span class="k">Temporada ${G.ano} · bloco ${m.bloco + 1} de 4 · ${NOME_CAT[pg.cat]}</span>
      ${cab}<p class="q">${esc(pg.txt)}</p>${fala}<div class="acoes col">${q.ops.map((o, i) => `<button class="bt ${i ? 'cl' : 'am'} grande" data-op="${i}" type="button" ${o.off && o.off() ? 'disabled' : ''}>${esc(o.t(c))}${ch && pg.rec === i ? `<small class="rec">recomendação ${gen(ch.fem, 'do', 'da')} chefe</small>` : ''}</button>`).join('')}</div></section>`);
    document.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { const msg = respondePergunta(+b.dataset.op); telaMarcaTemp(msg); });
    return;
  }
  const prox = m.bloco;
  tela(`${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}<section class="painel largo"><span class="k">Temporada ${G.ano}</span><h2>Bloco ${prox + 1} de 4</h2>${cabMarca()}
    <p>Decisões tomadas. ${catsMarca().map(c => { const t = m.temps[c], fal = t.cal.filter((cid, i) => i >= t.rodada && idxF1(cid) <= BLOCOS_F1[prox]); return fal.length ? `${NOME_CAT[c]}: ${fal.map(cid => CIRC[cid].cidade).join(', ')}` : `${NOME_CAT[c]}: sem etapas neste bloco`; }).map(esc).join(' · ')}.</p>
    ${(m.decChefe || []).length ? `<h3>O que os chefes decidiram</h3><div class="mk-dec">${m.decChefe.map(d => `<p style="--c:${CATS[d.cat].cor}"><b>${esc(d.quem)}</b> <span class="nota">(${CATS[d.cat].curto})</span>: ${esc(d.txt)} <b>${esc(d.escolha)}.</b> ${esc(d.res)}</p>`).join('')}</div>` : ''}
    ${m.chefes ? painelSemChefe() : ''}
    <div class="acoes"><button class="bt am grande" id="mkSim" type="button">Correr o bloco ${prox + 1}</button></div></section>`);
  ligaContrata($('#tela'), () => telaMarcaTemp());
  $('#mkSim').onclick = () => telaMarcaBloco(simulaBloco());
}
function telaMarcaBloco(r) {
  const m = MK(), ultimo = m.bloco >= BLOCOS_F1.length;
  tela(`<section class="painel largo"><span class="k">Temporada ${G.ano} · fim do bloco ${r.bloco + 1}</span><h2>Como foi o bloco</h2>${cabMarca()}
    <div class="mk-grid">${Object.entries(r.cats).map(([c, x]) => `<div class="mk-card" style="--c:${CATS[c].cor}"><span class="k">${NOME_CAT[c]}</span>
      ${x.etapas.length ? `<p class="nota">${x.etapas.map(esc).join(', ')}</p>` : `<p class="nota">${x.acabou ? 'Temporada encerrada.' : 'Sem etapas neste bloco.'}</p>`}
      <p>Equipe em <b>${x.posEq}º</b> de ${x.nEq}${x.ptsBloco ? ` · +${x.ptsBloco} pontos no bloco` : ''}${x.posEq !== 1 ? ` · líder: ${esc(x.lider)}` : ''}</p>
      ${x.pil.map(y => { const p = piloto(y.id); return `<div class="mk-seat"><span><b>${esc(nomeP(p))}</b><small>${y.posCamp}º no campeonato · ${y.pts} pts</small></span><span>${y.vit ? `<b class="mk-ok">${y.vit} vitória${y.vit > 1 ? 's' : ''}</b> ` : ''}${y.pod ? `${y.pod} pódio${y.pod > 1 ? 's' : ''} ` : ''}${y.melhor ? `melhor: ${y.melhor}º` : ''}</span></div>`; }).join('')}${m.chefes ? comentaBloco(c, x) : ''}</div>`).join('')}</div>
    <p>Caixa no bloco: <b class="${r.caixa >= 0 ? 'mk-ok' : 'mk-ruim'}">${r.caixa >= 0 ? '+' : ''}${fmtUS(r.caixa)}</b></p>
    <div class="acoes"><button class="bt am grande" id="mkSeg" type="button">${ultimo ? 'Ver o fim da temporada' : `Ir para o bloco ${r.bloco + 2}`}</button></div></section>`);
  $('#mkSeg').onclick = () => { if (ultimo) { fimTemporadaMarca(); telaMarcaFim(); } else telaMarcaTemp(); };
}

/* ---------- fim de ano ---------- */
function telaMarcaFim() {
  const m = MK(), r = m.fim, anoT = G.ano - 1;
  const tabEq = c => { const t = m.temps[c], te = tabelaEquipes(t), lin = (x, i) => `<tr class="${x.e.marca ? 'meu' : ''}"><td>${i + 1}º</td><td>${esc(x.e.nome)}</td><td>${x.pts} pts</td></tr>`, i = te.findIndex(x => x.e.marca);
    return te.slice(0, 6).map(lin).join('') + (i >= 6 ? `<tr><td colspan="3">…</td></tr>${lin(te[i], i)}` : ''); };
  tela(`<section class="painel largo"><span class="k">Fim da temporada ${anoT}</span><h2>${r.titulos.length ? 'Ano de títulos!' : 'Balanço do ano'}</h2>${cabMarca()}
    ${r.titulos.length ? `<div class="novid subida" role="status">${r.titulos.map(t => `<p><b>${esc(t)}</b></p>`).join('')}</div>` : ''}
    <div class="mk-grid">${catsMarca().filter(c => m.temps[c]).map(c => `<div class="mk-card" style="--c:${CATS[c].cor}"><span class="k">${NOME_CAT[c]} · sua equipe em ${r.posEq[c] || '–'}º</span><table class="mk-tab">${tabEq(c)}</table></div>`).join('')}</div>
    <div class="mk-card" style="margin-top:12px"><span class="k">Dinheiro</span><p>Prêmios: <b>${r.premio ? fmtUS(r.premio) : 'nenhum (na F3 e na F2 só as três primeiras equipes recebem)'}</b> · ${r.vit} vitória(s) e ${r.pod} pódio(s) no ano.${r.devF1 !== undefined ? ` Desenvolvimento do carro de F1 para o ano que vem: ${r.devF1 >= 0 ? '+' : ''}${String(r.devF1).replace('.', ',')}.` : ''}</p>
      ${r.patro.length ? `<ul class="nota">${r.patro.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${r.formados.length ? `<ul class="nota">${r.formados.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>
    ${(r.chefes || []).length ? `<div class="mk-card" style="margin-top:12px"><span class="k">Avaliação dos chefes</span><ul class="nota">${r.chefes.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    ${(r.mundoChefes || []).length ? `<div class="mk-card" style="margin-top:12px"><span class="k">Dança das cadeiras</span><ul class="nota">${r.mundoChefes.slice(0, 6).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    ${r.vagaF2.length ? `<div class="mk-card" style="--c:${CATS.acesso.cor};margin-top:12px"><span class="k">Vaga à venda na Fórmula 2</span><div class="mk-grid">${r.vagaF2.map(v => { const e = equipe(v.id); return `<div class="mk-seat"><span><b>${esc(e.nome)}</b><small>a inscrição vem sem pilotos</small></span><button class="bt mini am" data-f2="${v.id}" type="button" ${m.caixa < v.preco ? 'disabled' : ''}>Comprar · ${fmtUS(v.preco)}</button></div>`; }).join('')}</div>${m.caixa < Math.min(...r.vagaF2.map(v => v.preco)) ? '<p class="nota">Caixa insuficiente: venda participação na aba Negócios da pré-temporada.</p>' : ''}</div>` : ''}
    <div class="acoes"><button class="bt am grande" id="mkPre" type="button">${anoT >= ANO_FINAL ? 'Ver o legado' : `Ir para a pré-temporada ${G.ano}`}</button></div></section>`);
  document.querySelectorAll('[data-f2]').forEach(b => b.onclick = () => { const v = r.vagaF2.find(x => x.id === b.dataset.f2); compraVaga(equipe(v.id), v.preco); r.vagaF2 = []; salvaMarca(); telaMarcaFim(); });
  $('#mkPre').onclick = () => { if (anoT >= ANO_FINAL) { m.encerrada = 1; salvaMarca(); return telaLegadoMarca(); } m.fase = 'pre'; abaPre = 'caixa'; salvaMarca(); telaMarcaPre(); };
}
function telaLegadoMarca() {
  const m = MK(), vit = m.hist.reduce((a, h) => a + (h.vit || 0), 0);
  telaLegado({ modo: 'Modo Marca', titulo: `${nomeMarca()}: ${G.ano - m.inicio} temporadas`, sub: `${esc(m.dono)}, dono com ${m.part}% da marca · valor final ${fmtUS(valorMarca())}`,
    numeros: [[m.titulos.length, 'Títulos'], [vit, 'Vitórias'], [m.eqs.mundial ? 'Sim' : 'Não', 'Chegou à F1'], [Math.round(m.rep), 'Reputação']],
    listas: [['Títulos', m.titulos.slice().reverse()], ['Ano a ano', m.hist.map(h => `${h.ano}: ${Object.entries(h.cats).map(([c, pos]) => `${CATS[c].curto} ${pos}º`).join(' · ')}${h.vit ? ` · ${h.vit} vitórias` : ''}`)]] });
}

/* ---------- ligação com a tela inicial e o topo ---------- */
{
  const inicioOrig = telaInicio;
  telaInicio = function () {
    if (G && G.modo === 'marca') G = null;           // a tela inicial não mostra a marca no topo
    inicioOrig();
    const s = carregaMarca();
    const abre = document.querySelector('.abre');
    if (!abre) return;
    abre.insertAdjacentHTML('afterend', `<section class="mk-cta"><div><span class="k">Novo · Modo Marca</span><h2>Monte sua própria equipe, da F3 à F1</h2>
      <p>Compre a vaga de uma equipe da Fórmula 3, feche patrocínios (o patrocinador pode dar nome e cor ao carro), contrate pilotos, inclusive da Fórmula E, da IndyCar e do WEC, e chegue à Fórmula 1 entrando como nova equipe ou comprando uma. A temporada roda em blocos, com decisões entre eles.</p></div>
      <div class="acoes col">${s ? `<button class="bt am grande" id="mkContIni" type="button">Continuar a marca<small>${esc(s.G.marca.nome)} · ${s.G.ano}</small></button>` : ''}<button class="bt ${s ? 'cl' : 'am'} grande" id="mkNova" type="button">Criar minha marca</button></div></section>`);
    $('#mkNova').onclick = () => telaMarcaNova();
    if (s) $('#mkContIni').onclick = () => { abreMarca(s); telaMarca(); };
  };
  const topoOrig = topo;
  topo = function () {
    if (G && G.modo === 'marca' && G.marca) {
      if (G.provisorio) { $('#topoInfo').innerHTML = ''; return; }
      const [c1] = coresMarca();
      $('#topoInfo').innerHTML = `<span class="chip eq" style="--c:${c1}">${esc(nomeMarca())}</span><span class="chip">${G.ano}</span><span class="chip">${fmtUS(G.marca.caixa)}</span>`;
      return;
    }
    topoOrig();
  };
}
