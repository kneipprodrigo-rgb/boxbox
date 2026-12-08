/* ===================== JOGO: menu principal, sons, transições, conquistas, cartas, corrida rápida e desafios ===================== */
/* ---------- opções do jogo ---------- */
const OPJ = (() => { const o = { som: true, vol: 0.55, trans: true, grafismos: true }; try { Object.assign(o, JSON.parse(localStorage.getItem('boxbox_jogo') || '{}')); } catch (e) { } return o; })();
function salvaOpj() { try { localStorage.setItem('boxbox_jogo', JSON.stringify(OPJ)); } catch (e) { } }
const semMovimento = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- sons de interface: sintetizados na hora (nenhum arquivo de áudio) ---------- */
const SOM = (() => {
  let ac = null, mestre = null, ultFoco = 0;
  const liga = () => {
    if (ac) return ac;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); mestre = ac.createGain(); mestre.connect(ac.destination); } catch (e) { ac = null; }
    return ac;
  };
  function tom(f, d, tipo = 'sine', g = 0.2, em = 0, f2 = null) {
    const t = ac.currentTime + em, o = ac.createOscillator(), v = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v); v.connect(mestre); o.start(t); o.stop(t + d + 0.02);
  }
  function sopro(d, g, f0, f1, em = 0) {
    const t = ac.currentTime + em, n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = b; fl.type = 'bandpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + d);
    v.gain.value = g; s.connect(fl); fl.connect(v); v.connect(mestre); s.start(t);
  }
  const sons = {
    foco: () => tom(2200, 0.025, 'square', 0.018),
    clique: () => { tom(540, 0.05, 'triangle', 0.13); tom(1080, 0.04, 'sine', 0.05, 0.008); },
    ok: () => { tom(660, 0.07, 'triangle', 0.13); tom(990, 0.11, 'triangle', 0.12, 0.06); },
    volta: () => tom(520, 0.09, 'triangle', 0.1, 0, 330),
    cortina: () => sopro(0.5, 0.11, 500, 3800),
    conquista: () => { [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.26, 'triangle', 0.11, i * 0.075)); tom(1568, 0.5, 'sine', 0.05, 0.3); },
    estrela: () => tom(1320, 0.18, 'triangle', 0.1),
    podio: () => { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tom(f, i === 6 ? 0.7 : 0.16, 'sawtooth', 0.035, i * 0.13)); [523, 659, 784].forEach(f => tom(f, 0.9, 'triangle', 0.06, 0.8)); },
    luz: () => tom(620, 0.16, 'square', 0.05),
    largada: () => { tom(1240, 0.35, 'square', 0.06); sopro(0.9, 0.12, 300, 2400, 0.05); },
    alerta: () => { tom(880, 0.08, 'square', 0.05); tom(880, 0.08, 'square', 0.05, 0.14); },
  };
  return {
    toca(n) {
      if (!OPJ.som || !liga()) return;
      if (n === 'foco') { const t = performance.now(); if (t - ultFoco < 40) return; ultFoco = t; }
      if (ac.state === 'suspended') ac.resume();
      mestre.gain.value = OPJ.vol;
      try { sons[n] && sons[n](); } catch (e) { }
    },
  };
})();
// clique em qualquer botão do jogo faz um som curto (o confirmar amarelo soa diferente)
document.addEventListener('click', e => {
  const b = e.target.closest('button,.larg-op,.escolha,.des');
  if (!b || b.disabled || b.closest('.topo-cmd')) return;
  SOM.toca(b.classList.contains('am') ? 'ok' : b.dataset.som || 'clique');
}, true);

/* ---------- ícones (traço simples, 24x24) ---------- */
const ICO = {
  play: '<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor" stroke="none"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  bandeira: '<path d="M6 21V4M6 4h12l-2.5 4L18 12H6"/>',
  estrela: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
  trofeu: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11M12 13v4M8 21h8M9.5 17h5"/>',
  taca: '<path d="M7 4h10l-1 6a4 4 0 0 1-8 0zM12 14v5M8 21h8"/>',
  ajuste: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  gota: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  seta: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  raio: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  cron: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  capacete: '<path d="M3 15a9 9 0 0 1 18-2v5H8zM12 9h9"/>',
  dupla: '<path d="M8 20V7M16 20v-9M4 20h16"/>',
  chave: '<path d="M15 4a4.5 4.5 0 0 0-4.3 5.8L4 16.5 7.5 20l6.7-6.7A4.5 4.5 0 0 0 20 9l-3 1-2-2 1-3z"/>',
  coracao: '<path d="M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  som: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  mudo: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  voltar: '<path d="M15 5l-7 7 7 7"/>',
  pneu: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>',
  sc: '<path d="M4 15l2-5h12l2 5zM4 15v3h3v-1h10v1h3v-3M8 10l1-3h6l1 3"/>',
};
const ico = (n, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n] || ''}</svg>`;

/* ---------- moldura: barra do topo com som e menu, cortina entre telas, notificações ---------- */
document.body.insertAdjacentHTML('beforeend', '<div id="cortina" aria-hidden="true"><i></i></div><div id="toasts" role="status" aria-live="polite"></div>');
{
  const h = document.querySelector('header.barra-topo'), info = $('#topoInfo');
  const dir = document.createElement('div'); dir.className = 'topo-dir';
  info.replaceWith(dir); dir.appendChild(info);
  dir.insertAdjacentHTML('beforeend', '<div class="topo-cmd" id="topoCmd"><button type="button" id="btSom"></button><button type="button" id="btMenu" aria-label="Menu principal" title="Menu principal">' + ico('menu') + '</button></div>');
  const somBt = () => { const b = $('#btSom'); b.innerHTML = ico(OPJ.som ? 'som' : 'mudo'); b.setAttribute('aria-label', OPJ.som ? 'Desligar sons' : 'Ligar sons'); b.title = b.getAttribute('aria-label'); b.setAttribute('aria-pressed', OPJ.som); };
  somBt();
  $('#btSom').onclick = () => { OPJ.som = !OPJ.som; salvaOpj(); somBt(); SOM.toca('clique'); };
  $('#btMenu').onclick = () => irAoMenu();
  h.querySelector('.logo').style.cursor = 'pointer';
  h.querySelector('.logo').onclick = () => irAoMenu();
}
function irAoMenu() {
  if (document.body.classList.contains('corrida-on') && !confirm('Sair da corrida agora? O resultado não vai contar.')) return;
  if (G && G.efemero) saiEfemero();
  else if (G && G.modo === 'marca') salvaMarca();
  else if (G && G.modo === 'academia') salvaAcad();
  else if (G && G.eqId) salva();
  SOM.toca('volta'); menuPrincipal();
}
/* ---------- fim do jogo: as temporadas vão até 2050, e cada modo fecha com uma tela de legado ---------- */
const ANO_FINAL = 2050;
function telaLegado({ modo, titulo, sub, numeros = [], listas = [] }) {
  tela(`<section class="painel largo legado"><span class="k">${esc(modo)} · fim de jogo em ${ANO_FINAL}</span><h2>${esc(titulo)}</h2>${sub ? `<p class="lead">${sub}</p>` : ''}
    <div class="trofeus">${numeros.map(([n, r]) => `<div class="tro${n ? ' ouro' : ''}"><b>${n}</b><span>${esc(r)}</span></div>`).join('')}</div>
    ${listas.filter(([, L]) => L && L.length).map(([t, L]) => `<h3>${esc(t)}</h3><ul class="news">${L.slice(0, 30).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
    <p class="nota">A temporada ${ANO_FINAL} foi a última. Este registro fica salvo para consulta; para jogar de novo, comece outra carreira pelo menu.</p>
    <div class="acoes"><button class="bt am" type="button" data-menu>Menu principal</button></div></section>`);
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
  SOM.toca && SOM.toca('podio');
}
function telaLegadoCarreira() {
  const tt = contaTitulos(), tot = totalEstat();
  telaLegado({ modo: 'Engenheiro de corrida', titulo: `${G.eng.nome}: ${G.ano - G.inicio} temporadas no muro`, sub: `Equipes: ${(G.eng.equipes || []).map(id => G.E[id] ? esc(G.E[id].nome) : '').filter(Boolean).join(', ')}`,
    numeros: [[tt.pil, 'Títulos de pilotos'], [tt.eq, 'Títulos de equipes'], [tot.vit, 'Vitórias'], [tot.pod, 'Pódios']],
    listas: [['Títulos', (G.eng.titulos || []).slice().reverse()]] });
}
function cortina() {
  if (!OPJ.trans || semMovimento()) return;
  const c = $('#cortina'); c.classList.remove('vai'); void c.offsetWidth; c.classList.add('vai'); SOM.toca('cortina');
}
let _sigTela = '';
{
  const telaOrig = tela;
  tela = function (html) {
    const sig = ((html.match(/<section class="([^"]+)"/) || [])[1] || '') + '|' + ((html.match(/<h2[^>]*>([^<]{0,40})/) || [])[1] || '');
    const nova = sig !== _sigTela; _sigTela = sig;
    document.body.classList.remove('menu-on');
    telaOrig(html);
    if (nova) { cortina(); const m = $('#tela'); m.classList.remove('entra'); void m.offsetWidth; m.classList.add('entra'); }
  };
  const topoOrig = topo;
  topo = function () {
    if (G && G.efemero) { $('#topoInfo').innerHTML = `<span class="chip">${esc(G.efemero === 'desafio' ? 'Desafio' : 'Corrida rápida')}</span><span class="chip" style="--c:${CATS[G.cat].cor}">${CATS[G.cat].curto}</span>${G.eqId ? `<span class="chip eq" style="--c:${equipe(G.eqId).cor}">${esc(equipe(G.eqId).nome)}</span>` : ''}`; corDaEquipe(); return; }
    topoOrig(); corDaEquipe();
  };
}
// a cor da sua equipe tinge os detalhes da interface (fio do topo, cantos dos painéis, abas)
function corDaEquipe() {
  let c = '#ffb000';
  if (G && G.modo === 'marca' && G.marca) { try { c = coresMarca()[0]; } catch (e) { } }
  else if (G && G.eqId && G.E && G.E[G.eqId]) c = G.E[G.eqId].cor;
  if (/^#(0|1|2)[0-9a-f]{5}$/i.test(c) || /^#[0-3][0-3][0-3]/i.test(c)) c = '#ffb000';   // cores muito escuras somem no fundo
  document.documentElement.style.setProperty('--eq', c);
}
function toast(html, med = null) {
  const box = $('#toasts'); if (!box) return;
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = (med || '<span></span>') + `<div>${html}</div>`;
  box.appendChild(t);
  setTimeout(() => { t.classList.add('sai'); setTimeout(() => t.remove(), 400); }, 4600);
}

/* ---------- conquistas ---------- */
const CONQ = [
  ['primeira', 'bandeira', 1, 'Luzes apagadas', 'Termine sua primeira corrida ao vivo.'],
  ['pontos', 'seta', 1, 'Na zona de pontos', 'Leve seu piloto aos pontos numa corrida ao vivo.'],
  ['podio', 'taca', 2, 'Champanhe', 'Conquiste um pódio.'],
  ['vitoria', 'trofeu', 3, 'Bandeira quadriculada', 'Vença uma corrida.'],
  ['pole', 'cron', 2, 'Pole position', 'Coloque seu piloto na pole.'],
  ['hattrick', 'raio', 3, 'Hat-trick', 'Pole, vitória e volta mais rápida no mesmo fim de semana.'],
  ['chuva', 'gota', 3, 'Mestre da chuva', 'Vença uma corrida em que choveu.'],
  ['remontada', 'seta', 3, 'Do fundo ao pódio', 'Chegue ao pódio largando de 15º ou pior.'],
  ['escalada', 'seta', 2, 'Escalada', 'Ganhe 10 posições numa corrida.'],
  ['dobradinha', 'dupla', 3, 'Dobradinha', 'Seu piloto vence com o companheiro em segundo.'],
  ['sobe-f2', 'capacete', 2, 'Antessala', 'Chegue à Fórmula 2 numa carreira que começou na F3.'],
  ['sobe-f1', 'capacete', 3, 'Grid da Fórmula 1', 'Chegue à F1 numa carreira que começou na F3 ou na F2.'],
  ['titulo', 'trofeu', 3, 'Campeão', 'Ganhe um título de pilotos como engenheiro.'],
  ['dez', 'estrela', 3, 'Dez no bolso', 'Some 10 vitórias na carreira de engenheiro.'],
  ['afinidade', 'coracao', 2, 'Unha e carne', 'Chegue a 90 de afinidade com seu piloto.'],
  ['marca', 'escudo', 1, 'Dono do time', 'Crie sua marca de corrida.'],
  ['marca-f2', 'escudo', 2, 'Subindo de nível', 'Leve sua marca à Fórmula 2.'],
  ['marca-f1', 'escudo', 3, 'Bem-vindo ao grid', 'Leve sua marca à Fórmula 1.'],
  ['chefe', 'escudo', 1, 'Diretoria montada', 'Contrate seu primeiro chefe de equipe no Modo Marca.'],
  ['indicacao', 'estrela', 2, 'Olho clínico', 'Um piloto indicado pelo seu chefe vence uma corrida pela marca.'],
  ['acad', 'capacete', 1, 'Caça-talentos', 'Assuma a academia de uma equipe da F1.'],
  ['acad-titulo', 'taca', 2, 'Fábrica de campeões', 'Um piloto da academia é campeão de uma categoria de base.'],
  ['acad-f1', 'capacete', 3, 'Do kart à F1', 'Leve um piloto da academia à Fórmula 1.'],
  ['acad-campeao', 'trofeu', 3, 'Formado aqui', 'Um piloto formado na academia é campeão mundial de F1.'],
  ['rapida', 'bandeira', 1, 'Só mais uma', 'Termine uma corrida rápida.'],
  ['rapida-vit', 'trofeu', 2, 'Vitória de fim de tarde', 'Vença uma corrida rápida de pelo menos 15 voltas.'],
  ['desafio', 'estrela', 1, 'Primeira estrela', 'Ganhe uma estrela num desafio.'],
  ['desafio3', 'estrela', 2, 'Perfeccionista', 'Feche um desafio com três estrelas.'],
  ['desafios', 'estrela', 3, 'Engenheiro-chefe', 'Feche todos os desafios com três estrelas.'],
  ['dia', 'cal', 2, 'Bom dia, box', 'Ganhe estrela no desafio do dia.'],
];
const CONQ_ST = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem('boxbox_conquistas') || '{}'); } catch (e) { } return o; })();
const TIER = { 1: ['#b06a32', '#e0a370', 'Bronze'], 2: ['#8f97a3', '#e6eaef', 'Prata'], 3: ['#b88a12', '#ffd75e', 'Ouro'] };
function medalha(icone, tier) {
  const [a, b] = TIER[tier] || TIER[1], id = 'g' + Math.random().toString(36).slice(2, 7);
  return `<svg class="med" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
    <path d="M32 3l24.5 14v30L32 61 7.5 47V17z" fill="url(#${id})"/><path d="M32 8.5l19.7 11.3v24.4L32 55.5 12.3 44.2V19.8z" fill="#17130a" opacity=".86"/>
    <g transform="translate(18 18) scale(1.17)" fill="none" stroke="${b}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[icone] || ''}</g></svg>`;
}
function ganha(id) {
  if (CONQ_ST[id]) return false;
  const c = CONQ.find(x => x[0] === id); if (!c) return false;
  CONQ_ST[id] = Date.now();
  try { localStorage.setItem('boxbox_conquistas', JSON.stringify(CONQ_ST)); } catch (e) { }
  setTimeout(() => { SOM.toca('conquista'); toast(`<span>Conquista · ${TIER[c[2]][2]}</span><b>${esc(c[3])}</b><small>${esc(c[4])}</small>`, medalha(c[1], c[2])); }, 900);
  evento('conquista-' + id);
  return true;
}
const nConq = () => CONQ.filter(c => CONQ_ST[c[0]]).length;
// confere o que uma corrida ao vivo destrancou (carreira, corrida rápida ou desafio)
function confereCorrida(S, pos) {
  const c = S.carros.find(x => x.meu); if (!c) return;
  const grid = S.grid || c.posGrid || 99;
  if (!S.simulada) ganha('primeira');
  if (pos && pos <= 10 && !S.simulada) ganha('pontos');
  if (pos && pos <= 3) ganha('podio');
  if (pos === 1) ganha('vitoria');
  if (pos === 1 && grid === 1 && S.melhorVolta.id === c.id && !S.sprint) ganha('hattrick');
  if (pos === 1 && S.clima && (S.rel && S.rel.voltas || []).length && usouChuva(c)) ganha('chuva');
  if (pos && pos <= 3 && grid >= 15) ganha('remontada');
  if (pos && grid - pos >= 10) ganha('escalada');
  if (pos === 1 && S.comp) { const r = classificacao(S).ordem; if (r[1] && r[1].id === S.comp) ganha('dobradinha'); }
}
{
  const resOrig = telaResultado;
  telaResultado = function (S) {
    const c = S.carros.find(x => x.meu), { ordem } = classificacao(S), pos = c.dnf ? 0 : ordem.indexOf(c) + 1;
    resOrig(S);
    heroResultado(S, pos, ordem);
    confereCorrida(S, pos);
    if (G.eng.vit >= 10) ganha('dez');
    if (afin(G.pilotoId) >= 90) ganha('afinidade');
  };
  const poleOrig = registraPole;
  registraPole = function (ids, sprint) { const r = poleOrig(ids, sprint); if (ids[0] === G.pilotoId) ganha('pole'); return r; };
  const centralOrig = telaCentral;
  telaCentral = function (aviso) {
    const ini = G.flags && G.flags.catInicio;
    if (ini === 'base' && (G.cat === 'acesso' || G.cat === 'mundial')) ganha('sobe-f2');
    if ((ini === 'base' || ini === 'acesso') && G.cat === 'mundial') ganha('sobe-f1');
    if ((G.eng.titulos || []).some(t => /pilotos/.test(t))) ganha('titulo');
    centralOrig(aviso);
    cartaNaCentral();
  };
  const novaOrig = novaCarreira;
  novaCarreira = function (cfg) { const g = novaOrig(cfg); g.flags.catInicio = cfg.cat; return g; };
  const nmOrig = novaMarca;
  novaMarca = function (cfg) { const r = nmOrig(cfg); ganha('marca'); return r; };
  const cvOrig = compraVaga;
  compraVaga = function (e, preco) { const r = cvOrig(e, preco); if (e && e.cat === 'acesso') ganha('marca-f2'); return r; };
  const f1Orig = entraNaF1;
  entraNaF1 = function (...a) { const r = f1Orig(...a); if (r) ganha('marca-f1'); return r; };
}

/* ---------- carta do piloto: nota geral no estilo dos games de esporte ---------- */
const ovrDe = p => Math.round(p.ritmo * 0.5 + p.cons * 0.15 + p.pneus * 0.12 + p.chuva * 0.1 + largDe(p) * 0.13);
function cartaPiloto(p, e, grande = false) {
  const o = ovrDe(p), at = [['RIT', p.ritmo], ['CON', p.cons], ['PNE', p.pneus], ['CHU', p.chuva], ['LAR', largDe(p)], ['POT', Math.max(p.ritmo, p.pot || p.ritmo)]];
  return `<div class="carta-p${o >= 85 ? ' ouro' : ''}${grande ? ' grande' : ''}" style="--c:${e.cor};--c2:${e.cor2 || '#fff'}" role="img" aria-label="${esc(nomeP(p))}, nota geral ${o}">
    <span class="ovr">${o}</span><span class="pos">${esc(p.nac || '')}</span><span class="numero" aria-hidden="true">${p.num ?? ''}</span>
    <div class="nome"><small>${esc(p.nome || '')}</small><b style="font-size:${Math.max(12, Math.min(grande ? 26 : 22, (grande ? 190 : 158) / Math.max(1, (p.sob || '').length) * 1.25))}px">${esc(p.sob || '')}</b></div>
    <dl>${at.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`;
}
function cartaNaCentral() {
  const card = document.querySelector('.cartao.piloto'); if (!card || !G.pilotoId) return;
  const pil = card.querySelector('.pil'); if (!pil) return;
  const wrap = document.createElement('div'); wrap.className = 'pil-carta';
  wrap.innerHTML = cartaPiloto(piloto(G.pilotoId), equipe(G.eqId));
  const lado = document.createElement('div'); wrap.appendChild(lado);
  pil.replaceWith(wrap); lado.appendChild(pil);
  pil.querySelector('.num')?.remove();
  const atrib = card.querySelector('.atrib'); if (atrib) { atrib.querySelectorAll('dt,dd').forEach((x, i) => { if (i < 10) x.remove(); }); }
}

/* ---------- resultado: posição grande, pódio e confete ---------- */
function heroResultado(S, pos, ordem) {
  const sec = document.querySelector('#tela section'); if (!sec) return;
  const c = S.carros.find(x => x.meu), grid = S.grid || c.posGrid, d = pos ? grid - pos : 0;
  const cls = pos === 1 ? 'ouro' : pos === 2 ? 'prata' : pos === 3 ? 'bronze' : '';
  const top = ordem.slice(0, 3), deg = [1, 0, 2].map(i => top[i]).filter(Boolean);
  const h = `<div class="res-hero ${cls}"><div class="res-pos">${pos ? `${pos}<sup>º</sup>` : 'DNF'}</div><div>
      <p>${pos ? `<span class="res-delta ${d > 0 ? 'sobe' : d < 0 ? 'desce' : ''}">${d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + -d : '='} ${Math.abs(d) === 1 ? 'posição' : 'posições'}</span>` : ''}<span class="res-delta">largou em ${grid}º</span>${S.melhorVolta.id === c.id ? '<span class="res-delta" style="color:#c39bff">volta mais rápida</span>' : ''}</p>
      <div class="podio">${deg.map(x => { const k = ordem.indexOf(x) + 1; return `<div class="p${k} ${x.meu ? 'meu' : ''}" style="--c:${x.e.cor}"><b>${esc(x.p.cod)}</b><small>${esc(x.e.nome)}</small><span class="degrau">${k}</span></div>`; }).join('')}</div></div></div>`;
  const h2 = sec.querySelector('h2'); (h2 || sec.firstElementChild).insertAdjacentHTML(h2 ? 'beforebegin' : 'afterend', h);
  if (pos && pos <= 3) { SOM.toca('podio'); confete(pos === 1 ? 220 : 120); }
}
function confete(n = 160) {
  if (semMovimento()) return;
  let cv = $('#confete'); if (cv) cv.remove();
  cv = document.createElement('canvas'); cv.id = 'confete'; document.body.appendChild(cv);
  const W = cv.width = innerWidth, H = cv.height = innerHeight, ctx = cv.getContext('2d');
  const cores = ['#ffb000', '#efede7', '#e5322a', getComputedStyle(document.documentElement).getPropertyValue('--eq').trim() || '#3d9df5', '#29c46f'];
  const ps = Array.from({ length: n }, () => ({ x: W * (0.2 + Math.random() * 0.6), y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 15 - 5, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.4, w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, c: cores[Math.floor(Math.random() * cores.length)] }));
  let t0 = performance.now();
  (function f(t) {
    const dt = Math.min(0.035, (t - t0) / 1000); t0 = t;
    ctx.clearRect(0, 0, W, H); let vivos = 0;
    for (const p of ps) {
      p.vy += 26 * dt; p.vx *= 0.99; p.x += p.vx * dt * 30; p.y += p.vy * dt * 30; p.r += p.vr;
      if (p.y < H + 20) vivos++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); ctx.restore();
    }
    if (vivos && cv.isConnected) requestAnimationFrame(f); else cv.remove();
  })(t0);
}

/* ---------- pista desenhada com zebras, bordas e reta de largada (usada no menu e na corrida) ---------- */
function curvasDe(pi) {
  if (pi._curvas) return pi._curvas;
  const n = pi.pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = pi.pts[(i - 2 + n) % n], b = pi.pts[i], c = pi.pts[(i + 2) % n];
    const a1 = Math.atan2(b.y - a.y, b.x - a.x), a2 = Math.atan2(c.y - b.y, c.x - b.x);
    let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    out.push(d);
  }
  return (pi._curvas = out);
}
function desenhaPistaTV(ctx, pi, o = {}) {
  const pts = pi.pts, n = pts.length, larg = pi.larg, molhada = o.w || 0;
  const cam = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); };
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // área de escape e sombra
  cam(); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = larg + 16; ctx.stroke();
  cam(); ctx.strokeStyle = '#26272a'; ctx.lineWidth = larg + 9; ctx.stroke();
  // linhas brancas das bordas
  cam(); ctx.strokeStyle = 'rgba(239,237,231,.75)'; ctx.lineWidth = larg + 3; ctx.stroke();
  // asfalto (escurece e azula com água)
  cam(); ctx.strokeStyle = molhada > 0.05 ? `rgb(${Math.round(46 - molhada * 14)},${Math.round(48 - molhada * 8)},${Math.round(54 + molhada * 6)})` : '#2e2f33'; ctx.lineWidth = larg; ctx.stroke();
  // zebras nas curvas fortes, dos dois lados
  const cv = curvasDe(pi);
  for (const lado of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      if (Math.abs(cv[i]) < 0.16) continue;
      const p = pts[i], q = pts[(i + 1) % n], dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, off = (larg / 2 + 1.2) * lado;
      ctx.strokeStyle = i % 2 ? '#e5322a' : '#efede7'; ctx.lineWidth = 2.2; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(p.x + nx * off, p.y + ny * off); ctx.lineTo(q.x + nx * off, q.y + ny * off); ctx.stroke();
    }
  }
  ctx.lineCap = 'round';
  // reta de largada quadriculada
  const s0 = pontoPista(pi, 0), nq = Math.max(3, Math.round(larg / 4.4));
  for (let k = -nq; k < nq; k++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (k + j) % 2 ? '#fff' : '#111'; ctx.fillRect(s0.x - s0.ty * k * 2.2 + s0.tx * (j - 1) * 2.2, s0.y + s0.tx * k * 2.2 + s0.ty * (j - 1) * 2.2, 2.2, 2.2); }
}
// carro visto de cima: bico, asas, rodas e a cor da equipe
function desenhaCarroTV(ctx, x, y, ang, cor, cor2, CL, destaque) {
  const CW = CL * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  if (destaque) { ctx.fillStyle = destaque; ctx.globalAlpha = 0.32; ctx.beginPath(); ctx.arc(0, 0, CL * 0.95, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.fillStyle = '#0c0c0d';
  ctx.fillRect(-CL * 0.38, -CW * 0.62, CL * 0.2, CW * 0.26); ctx.fillRect(-CL * 0.38, CW * 0.36, CL * 0.2, CW * 0.26);
  ctx.fillRect(CL * 0.18, -CW * 0.58, CL * 0.18, CW * 0.22); ctx.fillRect(CL * 0.18, CW * 0.36, CL * 0.18, CW * 0.22);
  ctx.fillStyle = cor; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(CL * 0.5, 0); ctx.lineTo(CL * 0.12, -CW * 0.2); ctx.lineTo(-CL * 0.2, -CW * 0.36); ctx.lineTo(-CL * 0.46, -CW * 0.28); ctx.lineTo(-CL * 0.46, CW * 0.28); ctx.lineTo(-CL * 0.2, CW * 0.36); ctx.lineTo(CL * 0.12, CW * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = cor2 || '#fff'; ctx.fillRect(CL * 0.42, -CW * 0.5, CL * 0.08, CW); ctx.fillRect(-CL * 0.52, -CW * 0.44, CL * 0.09, CW * 0.88);
  ctx.restore();
}

/* ---------- fundo do menu: corrida noturna com rastro de luz ---------- */
function fundoMenu(cv) {
  const ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const giro = ['lvg', 'sgp', 'bra', 'mon', 'jpn', 'bel', 'ita', 'gbr'].map(id => CIRC[id]).filter(Boolean);
  const eqs = EQUIPES0.mundial, pil = PILOTOS0.mundial;
  const carros = Array.from({ length: 16 }, (_, i) => ({ cor: eqs[(i >> 1) % eqs.length][1], cor2: eqs[(i >> 1) % eqs.length][2], cod: ((pil[(i >> 1) % pil.length] || [])[i & 1] || [])[5] || '', d: -i * 0.011, v: 1 - i * 0.0035 + Math.random() * 0.01, f: Math.random() * 6 }));
  const rastro = document.createElement('canvas'), rc = rastro.getContext('2d'), pistaCv = document.createElement('canvas'), pc = pistaCv.getContext('2d');
  let W = 0, H = 0, idx = 0, t0 = performance.now(), tPrev = t0, esc = 1, ox = 0, oy = 0;
  const parado = semMovimento();
  function medidas() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
    for (const c of [cv, rastro, pistaCv]) { c.width = W * dpr; c.height = H * dpr; }
    prepara();
  }
  function prepara() {
    const c = giro[idx % giro.length], pi = pista(c);
    const larguraUtil = W > 820 ? W * 0.62 : W, x0 = W > 820 ? W * 0.36 : 0;
    esc = Math.min(larguraUtil / 640, H / 400) * 0.92; ox = x0 + (larguraUtil - 640 * esc) / 2; oy = (H - 400 * esc) / 2 + (W > 820 ? 0 : -H * 0.12);
    pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, pistaCv.width, pistaCv.height);
    pc.setTransform(dpr * esc, 0, 0, dpr * esc, dpr * ox, dpr * oy); desenhaPistaTV(pc, pi);
    rc.setTransform(1, 0, 0, 1, 0, 0); rc.clearRect(0, 0, rastro.width, rastro.height);
    carros.forEach((k, i) => k.d = -i * 0.011);
    const nm = $('#mnNome'); if (nm) nm.textContent = `${c.gp} · ${c.pista}`;
  }
  function quadro(t) {
    if (!cv.isConnected) { removeEventListener('resize', medidas); return; }
    const dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
    if (t - t0 > 14000) { t0 = t; idx++; prepara(); }
    const c = giro[idx % giro.length], pi = pista(c);
    for (const k of carros) k.d += dt * 0.085 * (k.v + 0.012 * Math.sin(t / 900 + k.f));
    // rastro: apaga devagar e desenha a cabeça de cada carro
    rc.setTransform(1, 0, 0, 1, 0, 0); rc.globalCompositeOperation = 'destination-out'; rc.fillStyle = 'rgba(0,0,0,.09)'; rc.fillRect(0, 0, rastro.width, rastro.height);
    rc.globalCompositeOperation = 'lighter'; rc.setTransform(dpr * esc, 0, 0, dpr * esc, dpr * ox, dpr * oy);
    for (const k of carros) { const q = pontoPista(pi, k.d); rc.fillStyle = k.cor; rc.globalAlpha = 0.5; rc.beginPath(); rc.arc(q.x, q.y, 2.2, 0, 7); rc.fill(); }
    rc.globalAlpha = 1; rc.globalCompositeOperation = 'source-over';
    const fade = Math.min(1, (t - t0) / 900);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = fade; ctx.drawImage(pistaCv, 0, 0); ctx.drawImage(rastro, 0, 0);
    ctx.setTransform(dpr * esc, 0, 0, dpr * esc, dpr * ox, dpr * oy);
    const CL = Math.max(9, Math.min(13, pi.larg * 0.9));
    for (const k of carros.slice().reverse()) { const q = pontoPista(pi, k.d); desenhaCarroTV(ctx, q.x, q.y, Math.atan2(q.ty, q.tx), k.cor, k.cor2, CL); }
    const lid = carros.reduce((a, b) => (b.d > a.d ? b : a)), q = pontoPista(pi, lid.d);
    ctx.font = '800 11px Archivo, sans-serif'; const tx = `P1 ${lid.cod}`, w = ctx.measureText(tx).width + 10;
    ctx.fillStyle = '#ffb000'; rr(ctx, q.x - w / 2, q.y - 24, w, 15, 2); ctx.fill(); ctx.fillStyle = '#17130a'; ctx.fillText(tx, q.x - w / 2 + 5, q.y - 12.8);
    ctx.globalAlpha = 1;
    if (!parado) requestAnimationFrame(quadro);
  }
  medidas(); addEventListener('resize', medidas);
  requestAnimationFrame(quadro);
}

/* ---------- menu principal ---------- */
const LOGO_GRANDE = '<svg viewBox="0 0 300 92" role="img" aria-label="BOX BOX"><rect x="54" y="72" width="14" height="20" rx="3" fill="#c98a00"/><rect x="2" y="4" width="118" height="72" rx="12" fill="#ffb000"/><g transform="translate(20 20) scale(2) skewX(-10)" fill="none" stroke="#111214" stroke-width="3.4" stroke-linejoin="round"><path d="M1.8 1.8V16.2H7.2a3.6 3.6 0 0 0 0-7.2H1.8M1.8 9H6.8a3.6 3.6 0 0 0 0-7.2H1.8"/><g transform="translate(15 0)"><rect x="1.8" y="1.8" width="8.4" height="14.4" rx="4.2"/></g><path transform="translate(30 0)" d="M1.6 1.8L10.8 16.2M10.8 1.8L1.6 16.2"/></g><g transform="translate(140 20) scale(2) skewX(-10)" fill="none" stroke="#efede7" stroke-width="3.4" stroke-linejoin="round"><path d="M1.8 1.8V16.2H7.2a3.6 3.6 0 0 0 0-7.2H1.8M1.8 9H6.8a3.6 3.6 0 0 0 0-7.2H1.8"/><g transform="translate(15 0)"><rect x="1.8" y="1.8" width="8.4" height="14.4" rx="4.2"/></g><path transform="translate(30 0)" d="M1.6 1.8L10.8 16.2M10.8 1.8L1.6 16.2"/></g><g fill="none" stroke="#ffb000" stroke-width="4.5" stroke-linecap="round"><path d="M254 30a14 14 0 0 1 0 22"/><path d="M266 22a26 26 0 0 1 0 38"/><path d="M278 14a38 38 0 0 1 0 54"/></g></svg>';
function menuPrincipal() {
  if (G && G.modo === 'marca') G = null;
  if (G && G.efemero) saiEfemero();
  const s = carrega(), m = carregaMarca(), ac = carregaAcad(), est = estrelasDesafios(), dia = desafioDoDia(), diaSt = DES_ST.dia && DES_ST.dia.data === dia.data ? DES_ST.dia.est : 0;
  const itens = [
    s && ['continuar', 'play', s.G.encerrada ? 'Legado da carreira' : 'Continuar carreira', `${esc(s.G.eng.nome)} · ${s.G.encerrada ? `${s.G.inicio}–${s.G.ano - 1}` : s.G.ano} · ${CATS[s.G.cat].nome} · ${esc((s.G.E[s.G.eqId] || {}).nome || '')}`, ''],
    ['nova', 'mais', 'Nova carreira', 'Engenheiro de corrida, da Fórmula 3 à Fórmula 1', ''],
    ['marca', 'escudo', 'Modo Marca', m ? `${esc(m.G.marca.nome)} · ${m.G.ano}` : 'Dono de equipe, da F3 à F1: patrocínio, sócios e os chefes que você contrata', m ? 'salva' : ''],
    ['academia', 'capacete', 'Diretor da academia', ac ? `Academia ${esc(ac.G.acad.eqNome)} · ${ac.G.acad.encerrada ? 'legado' : ac.G.ano}` : 'Do kart à F1: descubra e forme pilotos para uma equipe', ac ? 'salva' : 'novo'],
    'sep',
    ['rapida', 'bandeira', 'Corrida rápida', 'Escolha pista, equipe e clima e largue', ''],
    ['desafios', 'estrela', 'Desafios', `${DESAFIOS.length} situações de corrida`, `★ ${est} / ${DESAFIOS.length * 3}`],
    ['dia', 'cal', 'Desafio do dia', `${esc(dia.titulo)} · muda à meia-noite`, diaSt ? '★'.repeat(diaSt) : 'novo'],
    'sep',
    ['conquistas', 'trofeu', 'Conquistas', 'Medalhas da carreira, da marca e dos desafios', `${nConq()} / ${CONQ.length}`],
    ['trofeus', 'taca', 'Sala de troféus', s ? 'Títulos, vitórias e recordes da carreira' : 'Disponível com uma carreira salva', ''],
    ['opcoes', 'ajuste', 'Opções', 'Sons, transições, guia e rádio por voz', ''],
  ].filter(Boolean);
  telaOrigDireta(`<section class="menu" aria-label="Menu principal">
    <div class="menu-fundo" aria-hidden="true"><canvas id="mnCv"></canvas></div>
    <div class="menu-esq">
      <div class="menu-logo">${LOGO_GRANDE}</div>
      <p class="menu-sub">Profissões do automobilismo, do kart à F1, de 2026 a ${ANO_FINAL}. O piloto acelera; quem decide é você.</p>
      <ul class="menu-lista" role="menu">${itens.map(it => it === 'sep' ? '<li class="sep" role="separator"></li>' : `<li role="none"><button type="button" role="menuitem" data-ir="${it[0]}" ${it[0] === 'trofeus' && !s ? 'disabled' : ''}><i>${ico(it[1])}</i><span><b>${it[2]}</b><small>${it[3]}</small></span>${it[4] ? `<em>${it[4]}</em>` : '<em></em>'}</button></li>`).join('')}</ul>
      <p class="menu-dica" aria-hidden="true"><span><kbd>↑</kbd> <kbd>↓</kbd> escolher</span><span><kbd>Enter</kbd> entrar</span><span><kbd>Esc</kbd> volta ao menu</span></p>
    </div>
    <div class="menu-dir">
      <div class="menu-ao"><span class="aovivo"><i></i>Ao vivo</span><span id="mnNome"></span></div>
      ${s ? cartaoMenuCarreira(s) : ''}
    </div>
    <p class="menu-rod">Jogo independente, sem ligação com a FIA, a Formula One ou as equipes. Nomes reais usados só para identificação.</p>
  </section>`);
  document.body.classList.add('menu-on');
  fundoMenu($('#mnCv'));
  const bts = [...document.querySelectorAll('.menu-lista button:not(:disabled)')];
  bts.forEach(b => { b.onmouseenter = () => { bts.forEach(x => x.classList.remove('foco')); SOM.toca('foco'); }; b.onfocus = () => SOM.toca('foco'); b.onclick = () => abreItem(b.dataset.ir, s); });
  setTimeout(() => bts[0] && bts[0].focus({ preventScroll: true }), 60);
}
function cartaoMenuCarreira(s) {
  const g = s.G, p = g.P[g.pilotoId], e = g.E[g.eqId]; if (!p || !e) return '';
  const t = g.temp, rod = t ? `Rodada ${Math.min(t.rodada + 1, t.cal.length)} de ${t.cal.length}` : '';
  return `<article class="menu-card"><span class="k">Sua carreira</span><div style="display:flex;gap:14px;align-items:center;margin-top:8px">${cartaPiloto(p, e)}<div><h3>${esc(p.nome)} ${esc(p.sob)}</h3>
    <dl><dt>Equipe</dt><dd>${esc(e.nome)}</dd><dt>Categoria</dt><dd>${CATS[g.cat].nome} ${g.ano}</dd>${rod ? `<dt>Temporada</dt><dd>${rod}</dd>` : ''}<dt>Vitórias</dt><dd>${g.eng.vit || 0}</dd><dt>Títulos</dt><dd>${(g.eng.titulos || []).length}</dd></dl></div></div></article>`;
}
// o menu desenha direto (sem a cortina, que fica para a saída dele)
function telaOrigDireta(html) { _sigTela = 'menu'; if (RV.ouvindo) abreMic(); RV.alvo = null; document.body.classList.remove('corrida-on'); $('#tela').innerHTML = html; window.scrollTo({ top: 0 }); G = G && G.eqId && !G.efemero && G.modo !== 'marca' && G.modo !== 'academia' ? G : null; topo(); }
function abreItem(id, s) {
  if (id === 'continuar' && s) { G = s.G; _id = s._id; _nomes.clear(); for (const p of Object.values(G.P)) _nomes.add(p.nome + ' ' + p.sob); return G.encerrada ? telaLegadoCarreira() : telaCentral(); }
  if (id === 'academia') { const a = carregaAcad(); if (a) { abreAcad(a); return telaAcademia(); } return telaAcademiaNova(); }
  if (id === 'nova') return telaNovaCarreira();
  if (id === 'marca') return telaMarcaNova();
  if (id === 'rapida') return telaRapida();
  if (id === 'desafios') return telaDesafios();
  if (id === 'dia') return briefingDesafio(desafioDoDia());
  if (id === 'conquistas') return telaConquistas();
  if (id === 'trofeus' && s) { G = s.G; _id = s._id; tela(`<section class="painel largo"><span class="k">${esc(G.eng.nome)} · ${G.inicio} a ${G.encerrada ? G.ano - 1 : G.ano}</span>${salaTrofeus()}<div class="acoes"><button class="bt cl" type="button" data-menu>Menu principal</button></div></section>`); document.querySelector('[data-menu]').onclick = () => irAoMenu(); return; }
  if (id === 'opcoes') return telaOpcoes();
}
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (document.body.classList.contains('menu-on')) {
    const bts = [...document.querySelectorAll('.menu-lista button:not(:disabled)')]; if (!bts.length) return;
    let i = bts.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + bts.length) % bts.length; bts[i].focus(); }
    return;
  }
  if (e.key === 'Escape' && !document.body.classList.contains('corrida-on') && !document.querySelector('.c-dec:not(.oculto)')) irAoMenu();
});
// nova carreira: a credencial da tela antiga, sem a vitrine (que agora é o fundo do menu)
const telaInicioAntiga = telaInicio;
function telaNovaCarreira() {
  telaInicioAntiga();
  document.body.classList.remove('menu-on');
  ['.abre-esq', '.zebra', '.vit-pistas', '.rodape', '.mk-cta'].forEach(sel => document.querySelectorAll(sel).forEach(x => x.remove()));
  const abre = document.querySelector('.abre'); if (!abre) return;
  abre.style.gridTemplateColumns = 'minmax(0,1fr)'; abre.style.maxWidth = '760px'; abre.style.margin = '0 auto';
  abre.insertAdjacentHTML('afterbegin', `<div class="sub-cab"><h2>Nova carreira</h2><button class="bt cl mini volta-menu" type="button" id="btVoltaMenu">${ico('voltar')} Menu</button></div>`);
  $('#btVoltaMenu').onclick = () => irAoMenu();
  const cont = $('#btCont'); if (cont) { cont.nextElementSibling?.remove(); cont.remove(); }
}
telaInicio = menuPrincipal;

/* ---------- opções ---------- */
function telaOpcoes() {
  const lin = (id, tit, txt, on) => `<div class="op-lin"><div><b>${tit}</b><small>${txt}</small></div><button type="button" class="chave" role="switch" aria-checked="${!!on}" id="${id}" aria-label="${tit}"></button></div>`;
  tela(`<section class="painel largo"><div class="sub-cab"><h2>Opções</h2><button class="bt cl mini volta-menu" type="button" data-menu>${ico('voltar')} Menu</button></div>
    <div class="opcoes">
      ${lin('opSom', 'Efeitos sonoros', 'Cliques, cortina entre telas, largada, pódio e conquistas. Tudo sintetizado no navegador.', OPJ.som)}
      <div class="op-lin"><div><b>Volume dos efeitos</b><small>Não mexe no rádio por voz.</small></div><input type="range" class="vol" id="opVol" min="0" max="1" step="0.05" value="${OPJ.vol}" aria-label="Volume dos efeitos"></div>
      ${lin('opTrans', 'Transições', 'A faixa que cruza a tela quando você muda de tela.', OPJ.trans)}
      ${lin('opGraf', 'Grafismos na corrida', 'Avisos no estilo da transmissão: ultrapassagens, volta mais rápida, safety car.', OPJ.grafismos)}
      ${lin('opGuia', 'Guia da primeira corrida', 'Explica cada sistema na primeira vez que ele aparece na carreira.', GUIA.on)}
      ${lin('opRadio', 'Rádio por voz', 'Fale com o piloto pelo microfone ou digite. As respostas saem em voz sintética.', RADIO.on)}
    </div>
    <p class="nota">As conquistas e as estrelas dos desafios ficam salvas neste navegador, junto com a carreira e a marca.</p></section>`);
  const liga = (id, f) => { const b = $('#' + id); b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); f(v); }; };
  liga('opSom', v => { OPJ.som = v; salvaOpj(); $('#btSom').click(); $('#btSom').click(); });
  liga('opTrans', v => { OPJ.trans = v; salvaOpj(); });
  liga('opGraf', v => { OPJ.grafismos = v; salvaOpj(); });
  liga('opGuia', v => { GUIA.on = v; if (v) GUIA.vistos = []; salvaGuia(); });
  liga('opRadio', v => { RADIO.on = v; salvaRadio(); });
  $('#opVol').oninput = e => { OPJ.vol = +e.target.value; salvaOpj(); };
  $('#opVol').onchange = () => SOM.toca('ok');
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
}

/* ---------- conquistas: galeria ---------- */
function telaConquistas() {
  const n = nConq(), fmt = ts => new Date(ts).toLocaleDateString('pt-BR');
  tela(`<section class="painel largo"><div class="sub-cab"><h2>Conquistas</h2><button class="bt cl mini volta-menu" type="button" data-menu>${ico('voltar')} Menu</button></div>
    <div class="prog-conq">${barra(n / CONQ.length * 100, '#ffb000', 'Conquistas')}<b>${n} de ${CONQ.length}</b></div>
    <div class="conq-grid">${CONQ.map(([id, ic, t, tit, txt]) => `<div class="conq ${CONQ_ST[id] ? '' : 'bloq'}">${medalha(ic, t)}<div><b>${esc(tit)}</b><small>${esc(txt)}</small>${CONQ_ST[id] ? `<time>Conquistada em ${fmt(CONQ_ST[id])}</time>` : `<small>${TIER[t][2]}</small>`}</div></div>`).join('')}</div></section>`);
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
}

/* ---------- sessões avulsas (corrida rápida e desafios): um mundo temporário que não toca na carreira salva ---------- */
const EF = { ativo: false, volta: null };
{
  const salvaOrig = salva;
  salva = function () { if (G && (G.efemero || G.modo === 'marca' || G.modo === 'academia')) return; salvaOrig(); };
}
function entraEfemero(cat, tipo) {
  if (!EF.ativo) EF.volta = { G, _id, guia: GUIA.on, nomes: [..._nomes] };
  EF.ativo = true; GUIA.on = false;
  novaCarreira({ nome: 'Você', cat });
  G.efemero = tipo; G.contrato = { eq: null, ate: G.ano, sal: 0, bonus: 0 };
  return G;
}
function saiEfemero() {
  if (!EF.ativo) return;
  const v = EF.volta; G = v.G; _id = v._id; GUIA.on = v.guia; _nomes.clear(); v.nomes.forEach(x => _nomes.add(x));
  EF.ativo = false; EF.volta = null;
}
function escolheEquipe(eqId, pilId) {
  const e = equipe(eqId); G.eqId = e.id; G.pilotoId = pilId || e.pil[0]; G.contrato.eq = e.id;
  for (const id of e.pil) G.afin[id] = 62;
  G.respeito = 60;
}
// clima pedido: seco, pode chover (sorteio da pista, mais provável) ou chuva desde a largada
function climaPedido(tipo, L, circ, rng = R) {
  if (tipo === 'seco') return { chove: false };
  if (tipo === 'chuva') { const dur = L + 5; return { chove: true, ini: 0, dur, pico: 0.55 + rng() * 0.3, tipo: 'ate-o-fim', cel: [{ ini: 0, dur, pico: 0.65 }], seca: 0.06, onda: 1 }; }
  if (tipo === 'vem') { const ini = Math.max(2, Math.round(L * (0.25 + rng() * 0.35))), dur = Math.max(4, Math.round(L * 0.35)); return { chove: true, ini, dur, pico: 0.5 + rng() * 0.4, tipo: 'longa', cel: [{ ini, dur, pico: 0.7 }], seca: 0.075, onda: 1 }; }
  return geraClima(L, Math.min(0.85, circ.chuva + 0.35));
}

/* ---------- corrida rápida ---------- */
const RAP = (() => { const r = { cat: 'mundial', circ: null, eq: null, pil: null, clima: 'talvez', dur: 'curta', grid: 'quali', setup: 'bom' }; try { Object.assign(r, JSON.parse(localStorage.getItem('boxbox_rapida') || '{}')); } catch (e) { } return r; })();
function telaRapida() {
  if (!EF.ativo || G.efemero !== 'rapida' || G.cat !== RAP.cat) { if (EF.ativo) saiEfemero(); entraEfemero(RAP.cat, 'rapida'); }
  const cal = CALENDARIO[RAP.cat];
  if (!cal.includes(RAP.circ)) RAP.circ = cal[Math.floor(Math.random() * cal.length)];
  const eqs = equipesCat(RAP.cat).slice().sort((a, b) => b.perf - a.perf);
  let e = eqs.find(x => x.nome === RAP.eq) || eqs[Math.min(3, eqs.length - 1)];
  const pils = e.pil.map(piloto);
  let p = pils.find(x => x.sob === RAP.pil) || pils[0];
  const circ = CIRC[RAP.circ], L = voltasDe(RAP.cat, circ);
  const op = (grupo, val, tit, sub, extra = '') => `<button type="button" class="escolha" role="radio" aria-checked="${RAP[grupo] === val}" data-g="${grupo}" data-v="${val}" ${extra}><b>${tit}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  tela(`<section class="painel largo"><div class="sub-cab"><h2>Corrida rápida</h2><button class="bt cl mini volta-menu" type="button" data-menu>${ico('voltar')} Menu</button></div>
    <p class="nota">Um fim de semana avulso: nada aqui mexe na sua carreira ou na sua marca.</p>
    <h3 class="passo-tit"><i>1</i>Categoria</h3>
    <div class="escolhas" role="radiogroup" aria-label="Categoria">${['mundial', 'acesso', 'base'].map(c => op('cat', c, CATS[c].nome, `${equipesCat(c).length} equipes · ${CATS[c].porEq * equipesCat(c).length} carros`, `style="box-shadow:inset 0 3px 0 ${CATS[c].cor}"`)).join('')}</div>
    <h3 class="passo-tit"><i>2</i>Pista</h3>
    <div class="escolhas pistas" role="radiogroup" aria-label="Pista">${cal.map(id => { const c = CIRC[id]; return `<button type="button" class="escolha" role="radio" aria-checked="${RAP.circ === id}" data-g="circ" data-v="${id}">${miniPista(c, 140, 84, RAP.circ === id ? '#ffb000' : '#efede7')}<b>${esc(c.cidade)}</b><small>${voltasDe(RAP.cat, c)} voltas</small></button>`; }).join('')}</div>
    <h3 class="passo-tit"><i>3</i>Equipe e piloto</h3>
    <div class="escolhas equipes" role="radiogroup" aria-label="Equipe">${eqs.map((x, i) => `<button type="button" class="escolha" role="radio" aria-checked="${x.id === e.id}" data-g="eq" data-v="${esc(x.nome)}" style="--c:${x.cor}"><span class="faixa"></span><b>${esc(x.nome)}</b><small>${i + 1}ª força do grid · ${x.pil.map(id => esc(piloto(id).sob)).join(' e ')}</small></button>`).join('')}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:12px" role="radiogroup" aria-label="Piloto">${pils.map(x => `<button type="button" class="escolha" role="radio" aria-checked="${x.id === p.id}" data-g="pil" data-v="${esc(x.sob)}" style="padding:8px">${cartaPiloto(x, e)}</button>`).join('')}</div>
    <h3 class="passo-tit"><i>4</i>Condições</h3>
    <div class="escolhas" role="radiogroup" aria-label="Clima">${op('clima', 'seco', 'Seco', 'sem chuva')}${op('clima', 'talvez', 'Previsão real', `chance de chuva da pista, um pouco mais alta`)}${op('clima', 'vem', 'Chuva no meio', 'começa seca, chove durante a prova')}${op('clima', 'chuva', 'Molhada', 'chuva desde a largada')}</div>
    <div class="escolhas" role="radiogroup" aria-label="Grid" style="margin-top:8px">${op('grid', 'quali', 'Grid da classificação', 'simulada com o seu acerto')}${op('grid', 'vivo', 'Classificação ao vivo', 'você comanda a sessão antes')}${op('grid', 'fundo', 'Do fundo', 'larga em último')}${op('grid', 'pole', 'Da pole', 'larga em primeiro')}</div>
    <div class="escolhas" role="radiogroup" aria-label="Duração" style="margin-top:8px">${op('dur', 'curta', 'Curta', `~${Math.max(1, Math.round(DUR_CORRIDA[RAP.cat] * FATOR_DUR.curta / 60))} min em 1x`)}${op('dur', 'normal', 'Normal', `~${Math.max(1, Math.round(DUR_CORRIDA[RAP.cat] * FATOR_DUR.normal / 60))} min`)}${op('dur', 'longa', 'Longa', `~${Math.max(1, Math.round(DUR_CORRIDA[RAP.cat] * FATOR_DUR.longa / 60))} min`)}</div>
    <div class="resumo-sel"><p><b>${esc(circ.gp)}</b> · ${L} voltas · ${esc(p.nome)} ${esc(p.sob)} (${esc(e.nome)})</p><button class="bt am" id="rapLarga" type="button">${RAP.grid === 'vivo' ? 'Ir para a classificação' : 'Ir para o grid'}</button></div>
  </section>`);
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
  document.querySelectorAll('.escolha[data-g]').forEach(b => b.onclick = () => {
    const g = b.dataset.g; RAP[g] = b.dataset.v;
    if (g === 'cat') { RAP.eq = null; RAP.pil = null; RAP.circ = null; }
    if (g === 'eq') RAP.pil = null;
    try { localStorage.setItem('boxbox_rapida', JSON.stringify(RAP)); } catch (er) { }
    const y = scrollY; telaRapida(); scrollTo({ top: y });
  });
  $('#rapLarga').onclick = () => { escolheEquipe(e.id, p.id); preparaRapida(circ); };
}
function preparaRapida(circ) {
  const setup = clamp(0.74 + rnd(-0.05, 0.08), 0, 1);
  const vai = ids => gridRapida(circ, ids, setup);
  if (RAP.grid === 'vivo') return telaQuali({ cat: G.cat, circ, setup, meu: G.pilotoId, sprint: false, jogos: null }, r => vai(r.ids));
  let ids = gridDe(setup, 'segura').map(x => x.p.id);
  if (RAP.grid === 'fundo') ids = ids.filter(x => x !== G.pilotoId).concat(G.pilotoId);
  if (RAP.grid === 'pole') ids = [G.pilotoId].concat(ids.filter(x => x !== G.pilotoId));
  vai(ids);
}
function gridRapida(circ, ids, setup) {
  const p = piloto(G.pilotoId), pos = ids.indexOf(G.pilotoId) + 1, L = voltasDe(G.cat, circ), comps = compostos(G.cat, circ);
  tela(`<section class="painel largo"><span class="k">Corrida rápida · ${esc(circ.gp)}</span><h2>${esc(p.sob)} larga em ${pos}º</h2>
    <fieldset class="larg-pn"><legend>Pneu de largada</legend><div class="larg-ops">${comps.slice().reverse().map((pn, i) => `<label class="larg-op"><input type="radio" name="largPn" value="${pn}" ${i === 0 ? 'checked' : ''}><span class="pn ${pn}">${letraPneu(pn)}</span><span><b>${PNEUS[pn].nome} novo</b><small>aguenta ~${Math.round(vidaPneu(G.cat, circ, pn))} de ${L} voltas</small></span></label>`).join('')}</div></fieldset>
    <ol class="grid-q">${ids.map((id, i) => { const x = piloto(id); return `<li class="${id === G.pilotoId ? 'meu' : x.eq === G.eqId ? 'comp' : ''}"><b>${i + 1}</b><i style="background:${equipe(x.eq).cor}"></i><span>${esc(nomeP(x))}<small>${esc(equipe(x.eq).nome)}</small></span><em>${ovrDe(x)}</em></li>`; }).join('')}</ol>
    <div class="acoes"><button class="bt am grande" id="btLarga" type="button">Luzes apagadas: largar!</button><button class="bt cl" type="button" id="btVoltaR">Mudar as escolhas</button></div></section>`);
  $('#btVoltaR').onclick = () => telaRapida();
  $('#btLarga').onclick = () => {
    const pn = (document.querySelector('[name=largPn]:checked') || {}).value || comps[0];
    const S = novaCorrida({ cat: G.cat, circ, grid: ids, setup, largada: pn, meu: G.pilotoId, comp: companheiros()[0], clima: climaPedido(RAP.clima, L, circ), sprint: false, duracao: RAP.dur });
    if (RAP.clima === 'chuva') S.w = 0.55;
    S.grid = pos; S.exp = esperado(G.pilotoId);
    evento('corrida-rapida'); cortina();
    corridaAoVivo(S, S => fimRapida(S, circ));
  };
}
const tempoCorrida = s => s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0').replace('.', ',')}` : tempoFmt(s);
function fimRapida(S, circ) {
  const { ordem, dnf } = classificacao(S), c = S.carros.find(x => x.meu), pos = c.dnf ? 0 : ordem.indexOf(c) + 1;
  tela(`<section class="painel largo"><span class="k">Corrida rápida · ${esc(circ.gp)}</span><h2>${c.dnf ? `${esc(c.p.sob)} abandonou` : pos === 1 ? `Vitória de ${esc(c.p.sob)}!` : `${esc(c.p.sob)} terminou em ${pos}º`}</h2>
    ${relatorioCorrida(S, c, pos)}
    <ol class="res">${ordem.map((x, i) => `<li class="${x.meu ? 'meu' : x.id === S.comp ? 'comp' : ''}"><b>${i + 1}</b><i style="background:${x.e.cor}"></i><span>${esc(nomeP(x.p))}<small>${esc(x.e.nome)}</small></span><em>${i ? '+' + Math.max(0, x.tFim + (x.pen || 0) - ordem[0].tFim - (ordem[0].pen || 0)).toFixed(3).replace('.', ',') : tempoCorrida(x.tFim + (x.pen || 0))}</em></li>`).join('')}${dnf.map(x => `<li class="dnf ${x.meu ? 'meu' : ''}"><b>–</b><i style="background:${x.e.cor}"></i><span>${esc(nomeP(x.p))}<small>abandono</small></span><em></em></li>`).join('')}</ol>
    <div class="acoes"><button class="bt am" id="btDeNovo" type="button">Correr de novo</button><button class="bt cl" id="btMudar" type="button">Mudar as escolhas</button><button class="bt cl" type="button" data-menu>Menu principal</button></div></section>`);
  heroResultado(S, pos, ordem); confereCorrida(S, pos);
  ganha('rapida'); if (pos === 1 && S.L >= 15) ganha('rapida-vit');
  $('#btDeNovo').onclick = () => preparaRapida(circ);
  $('#btMudar').onclick = () => telaRapida();
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
}

/* ---------- desafios: situações prontas valendo de 1 a 3 estrelas ---------- */
// eq: força da equipe no grid (0 = a mais forte); faltam: voltas que você corre ao vivo (null = a prova toda);
// pos: sua posição quando o desafio começa; uso: quanto do pneu já foi (0 a 1); clima: seco, vem, chuva ou talvez
const DESAFIOS = [
  { id: 'chuva-bra', titulo: 'Chuva no fim', cat: 'mundial', circ: 'bra', eq: 4, faltam: 16, pos: 9, pneu: 'D', uso: 0.4, clima: 'vem', vemEm: 4,
    txt: 'Interlagos, 16 voltas para o fim. O radar mostra chuva chegando em poucas voltas. Acerte a hora do pneu intermediário.', obj: [['Terminar no top 10', r => r.pos && r.pos <= 10], ['Terminar no top 6', r => r.pos && r.pos <= 6], ['Pódio', r => r.pos && r.pos <= 3]] },
  { id: 'mon-segura', titulo: 'Segura em Mônaco', cat: 'mundial', circ: 'mon', eq: 1, faltam: 14, pos: 1, pneu: 'H', uso: 0.86, clima: 'seco',
    txt: 'Você lidera, mas o pneu duro está no fim e quem vem atrás tem pneu novo. Em Mônaco quase não dá para passar. Para ou arrisca?', obj: [['Terminar no top 5', r => r.pos && r.pos <= 5], ['Pódio', r => r.pos && r.pos <= 3], ['Vencer', r => r.pos === 1]] },
  { id: 'fundo-f2', titulo: 'Do último ao pódio', cat: 'acesso', circ: 'ita', eq: 2, faltam: null, pos: 22, clima: 'seco', dur: 'curta',
    txt: 'Corrida principal da F2 em Monza, largando em último depois de um problema na classificação. Bom carro, muita reta.', obj: [['Terminar nos pontos', r => r.pos && r.pos <= 8], ['Top 5', r => r.pos && r.pos <= 5], ['Pódio', r => r.pos && r.pos <= 3]] },
  { id: 'sc-sgp', titulo: 'Safety car na hora certa', cat: 'mundial', circ: 'sgp', eq: 5, faltam: 26, pos: 7, pneu: 'D', uso: 0.55, clima: 'seco', sc: 2,
    txt: 'Singapura, noite quente. O safety car vai entrar a qualquer momento: a parada sai pela metade do preço. Esteja pronto.', obj: [['Terminar no top 8', r => r.pos && r.pos <= 8], ['Ganhar 3 posições', r => r.pos && r.pos <= 4], ['Pódio', r => r.pos && r.pos <= 3]] },
  { id: 'estreia-f3', titulo: 'Estreia na F3', cat: 'base', circ: 'aut', eq: 7, faltam: null, pos: 14, clima: 'talvez', dur: 'curta',
    txt: 'Primeira corrida principal num carro modesto da Fórmula 3. Um composto só: o jogo é poupar pneu e escolher a hora de atacar.', obj: [['Terminar a corrida', r => r.pos > 0], ['Terminar no top 10', r => r.pos && r.pos <= 10], ['Top 5', r => r.pos && r.pos <= 5]] },
  { id: 'dobradinha-gbr', titulo: 'Dobradinha em casa', cat: 'mundial', circ: 'gbr', eq: 0, faltam: 15, pos: 2, comp: 1, pneu: 'M', uso: 0.35, clima: 'talvez',
    txt: 'Silverstone, carro mais rápido do grid. Seu companheiro lidera e você é o segundo. O chefe quer os dois carros na frente.', obj: [['Pódio', r => r.pos && r.pos <= 3], ['Vencer', r => r.pos === 1], ['Vencer com o companheiro em 2º', r => r.pos === 1 && r.compPos === 2]] },
  { id: 'spa-molhada', titulo: 'Spa debaixo d’água', cat: 'acesso', circ: 'bel', eq: 3, faltam: null, pos: 8, clima: 'chuva', dur: 'curta',
    txt: 'Chove em Spa desde a manhã. Largada com pneu de chuva e a pista vai secando, ou não. A hora do pneu liso decide a prova.', obj: [['Terminar no top 8', r => r.pos && r.pos <= 8], ['Top 4', r => r.pos && r.pos <= 4], ['Vencer', r => r.pos === 1]] },
  { id: 'uma-parada', titulo: 'Uma parada só', cat: 'mundial', circ: 'hun', eq: 6, faltam: 42, pos: 9, pneu: 'D', uso: 0.2, clima: 'seco',
    txt: 'Hungaroring, pista travada. Os rivais vão parar duas vezes. Faça uma parada só e ganhe posição na estratégia.', obj: [['Terminar no top 8', r => r.pos && r.pos <= 8], ['Top 6', r => r.pos && r.pos <= 6], ['Top 5 parando no máximo uma vez', r => r.pos && r.pos <= 5 && r.paradas <= 1]] },
  { id: 'defende-ned', titulo: 'Defenda a vitória', cat: 'mundial', circ: 'ned', eq: 2, faltam: 9, pos: 1, pneu: 'H', uso: 0.7, clima: 'seco',
    txt: 'Nove voltas para o fim em Zandvoort, você lidera com pneu gasto e o segundo colocado vem forte. Modo do motor e pneu na sua mão.', obj: [['Pódio', r => r.pos && r.pos <= 3], ['Vencer', r => r.pos === 1], ['Vencer com a volta mais rápida', r => r.pos === 1 && r.vr]] },
  { id: 'suzuka-pancada', titulo: 'Pancada em Suzuka', cat: 'mundial', circ: 'jpn', eq: 8, faltam: 20, pos: 14, pneu: 'D', uso: 0.3, clima: 'vem', vemEm: 3,
    txt: 'Carro do fundo do grid, mas o céu está fechando. Uma pancada de chuva é a chance de pontuar. Quem acertar o pneu ganha muito.', obj: [['Terminar nos pontos', r => r.pos && r.pos <= 10], ['Top 6', r => r.pos && r.pos <= 6], ['Pódio', r => r.pos && r.pos <= 3]] },
  { id: 'sprint-invertida', titulo: 'Pole invertida', cat: 'acesso', circ: 'bhr', eq: 9, faltam: null, pos: 1, clima: 'seco', sprint: true, dur: 'curta',
    txt: 'Sprint da F2 com o grid invertido: seu carro modesto larga na pole. Segure os rápidos sem destruir o pneu.', obj: [['Top 5', r => r.pos && r.pos <= 5], ['Pódio', r => r.pos && r.pos <= 3], ['Vencer', r => r.pos === 1]] },
  { id: 'vegas-frio', titulo: 'Noite fria em Las Vegas', cat: 'mundial', circ: 'lvg', eq: 3, faltam: 30, pos: 11, pneu: 'H', uso: 0.1, clima: 'seco',
    txt: 'Asfalto frio, pneu duro novo e 30 voltas pela frente, com rivais de pneu macio. A estratégia está do seu lado, se você tiver paciência.', obj: [['Terminar no top 10', r => r.pos && r.pos <= 10], ['Top 5', r => r.pos && r.pos <= 5], ['Pódio', r => r.pos && r.pos <= 3]] },
];
const DES_ST = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem('boxbox_desafios') || '{}'); } catch (e) { } return o; })();
const salvaDes = () => { try { localStorage.setItem('boxbox_desafios', JSON.stringify(DES_ST)); } catch (e) { } };
const estrelasDesafios = () => DESAFIOS.reduce((s, d) => s + (DES_ST[d.id] || 0), 0);
const estrelasHTML = (n, tot = 3) => `<span class="estrelas-d" aria-label="${n} de ${tot} estrelas">${Array.from({ length: tot }, (_, i) => `<i class="estrela-d${i < n ? ' ch' : ''}"></i>`).join('')}</span>`;
// desafio do dia: os mesmos parâmetros para todo mundo no mesmo dia (sorteados pela data)
function desafioDoDia() {
  const hoje = new Date(), data = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
  const r = mulberry(hashStr('boxbox-dia-' + data));
  const cats = ['mundial', 'mundial', 'acesso', 'base'], cat = cats[Math.floor(r() * cats.length)], cal = CALENDARIO[cat], circ = cal[Math.floor(r() * cal.length)];
  const nEq = EQUIPES0[cat].length, eq = Math.floor(r() * nEq), climas = ['seco', 'seco', 'vem', 'talvez', 'chuva'], clima = climas[Math.floor(r() * climas.length)];
  const nCar = nEq * CATS[cat].porEq, pos = 1 + Math.floor(r() * Math.min(nCar - 2, 16)), faltam = cat === 'mundial' ? 12 + Math.floor(r() * 16) : null;
  const alvo = k => Math.max(1, Math.min(pos, Math.round(pos * k) - (k < 0.5 ? 0 : 0)));
  const a1 = Math.max(1, pos - 1 - Math.floor(eq / 4)), a2 = Math.max(1, Math.round(a1 * 0.6)), a3 = Math.max(1, Math.min(a2 - 1, 3)) || 1;
  const nomesC = { seco: 'tempo seco', vem: 'chuva no meio da prova', talvez: 'previsão incerta', chuva: 'pista molhada' };
  const c = CIRC[circ];
  return { id: 'dia', dia: true, data, titulo: `${c.cidade}, ${nomesC[clima]}`, cat, circ, eq, faltam, pos, pneu: null, uso: faltam ? 0.2 + r() * 0.5 : 0, clima, vemEm: 2 + Math.floor(r() * 5), dur: 'curta',
    txt: `${CATS[cat].nome} em ${c.pista}. Você está em ${pos}º com a ${eq + 1}ª força do grid${faltam ? `, ${faltam} voltas para o fim` : ', corrida inteira'}. Mesma situação para todo mundo hoje.`,
    obj: [[`Terminar em ${a1}º ou melhor`, r2 => r2.pos && r2.pos <= a1], [`Terminar em ${a2}º ou melhor`, r2 => r2.pos && r2.pos <= a2], [a3 === 1 ? 'Vencer' : `Terminar em ${a3}º ou melhor`, r2 => r2.pos && r2.pos <= a3]], alvo };
}
function telaDesafios() {
  const dia = desafioDoDia(), diaSt = DES_ST.dia && DES_ST.dia.data === dia.data ? DES_ST.dia.est : 0;
  const card = (d, i) => { const c = CIRC[d.circ] || CIRC[CALENDARIO[d.cat][0]], st = d.dia ? diaSt : DES_ST[d.id] || 0;
    return `<button type="button" class="des${d.dia ? ' dia' : ''}" data-des="${d.id}"><div class="des-topo">${miniPista(c, 200, 110, st === 3 ? '#ffb000' : '#efede7')}<span class="chip tag-c" style="--c:${CATS[d.cat].cor}">${d.dia ? 'Hoje · ' : ''}${CATS[d.cat].curto}</span>${d.clima === 'chuva' || d.clima === 'vem' ? `<span class="chuva-ic">chuva</span>` : ''}</div>
      <h3>${esc(d.titulo)}</h3><p>${esc(d.txt)}</p>${estrelasHTML(st)}${d.dia ? '' : `<span class="num-d" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>`}</button>`; };
  tela(`<section class="painel largo"><div class="sub-cab"><h2>Desafios</h2><button class="bt cl mini volta-menu" type="button" data-menu>${ico('voltar')} Menu</button></div>
    <div class="prog-conq">${barra(estrelasDesafios() / (DESAFIOS.length * 3) * 100, '#ffb000', 'Estrelas')}<b>★ ${estrelasDesafios()} de ${DESAFIOS.length * 3}</b></div>
    <div class="des-grid">${card(dia, -1)}${DESAFIOS.map(card).join('')}</div></section>`);
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
  document.querySelectorAll('[data-des]').forEach(b => b.onclick = () => briefingDesafio(b.dataset.des === 'dia' ? dia : DESAFIOS.find(x => x.id === b.dataset.des)));
}
function montaDesafio(d) {
  if (EF.ativo) saiEfemero();
  entraEfemero(d.cat, 'desafio');
  const circ = CIRC[CALENDARIO[d.cat].includes(d.circ) ? d.circ : CALENDARIO[d.cat][0]];
  const eqs = equipesCat(d.cat).slice().sort((a, b) => b.perf - a.perf), e = eqs[Math.min(d.eq, eqs.length - 1)];
  const pil = e.pil.map(piloto).sort((a, b) => ovrDe(b) - ovrDe(a));
  escolheEquipe(e.id, pil[0].id);
  return { circ, e, p: pil[0] };
}
function briefingDesafio(d) {
  const { circ, e, p } = montaDesafio(d), st = d.dia ? (DES_ST.dia && DES_ST.dia.data === d.data ? DES_ST.dia.est : 0) : DES_ST[d.id] || 0;
  tela(`<section class="painel largo"><div class="sub-cab"><div><span class="k">${d.dia ? 'Desafio do dia' : 'Desafio'} · ${CATS[d.cat].nome} · ${esc(circ.gp)}</span><h2>${esc(d.titulo)}</h2></div><button class="bt cl mini volta-menu" type="button" id="btVoltaD">${ico('voltar')} Desafios</button></div>
    <div style="display:flex;gap:20px;flex-wrap:wrap;align-items:flex-start">${cartaPiloto(p, e, true)}<div style="flex:1;min-width:260px">
      <p class="lead" style="font-size:18px">${esc(d.txt)}</p>
      <div class="chips"><span class="chip">${esc(e.nome)}</span><span class="chip">${d.faltam ? `faltam ${d.faltam} voltas` : `${d.sprint ? 'sprint' : 'corrida'} inteira`}</span><span class="chip">${d.pos}º lugar</span>${d.pneu ? `<span class="chip"><span class="pn ${d.pneu}" style="width:18px;height:18px;font-size:9px">${letraPneu(d.pneu)}</span> ${Math.round((d.uso || 0) * 100)}% gasto</span>` : ''}${d.clima === 'chuva' ? '<span class="chip chuva">pista molhada</span>' : d.clima === 'vem' ? '<span class="chip chuva">chuva a caminho</span>' : ''}${d.sc ? '<span class="chip sc">safety car à vista</span>' : ''}</div>
      <h3 class="passo-tit"><i>★</i>Objetivos</h3>
      <ol class="obj">${d.obj.map(([t], i) => `<li class="${st > i ? 'feito' : ''}">${estrelasHTML(i + 1)}<span>${esc(t)}</span></li>`).join('')}</ol>
      <div class="acoes"><button class="bt am grande" id="btDes" type="button">Começar o desafio<small>${d.faltam ? 'a corrida já está rolando: você assume o rádio' : 'você larga do grid'}</small></button></div></div></div></section>`);
  $('#btVoltaD').onclick = () => { saiEfemero(); telaDesafios(); };
  $('#btDes').onclick = () => comecaDesafio(d, circ);
}
function comecaDesafio(d, circ) {
  const L0 = d.sprint ? voltasSprint(d.cat, circ) : voltasDe(d.cat, circ);
  const comps = compostos(d.cat, circ), seed = mulberry(hashStr('des-' + d.id + (d.data || '')));
  let clima = climaPedido(d.clima, L0, circ, seed);
  if (d.clima === 'vem' && d.faltam) { const ini = L0 - d.faltam + (d.vemEm || 4), dur = Math.max(5, Math.round(d.faltam * 0.6)); clima = { chove: true, ini, dur, pico: 0.62, tipo: 'longa', cel: [{ ini, dur, pico: 0.7 }], seca: 0.075, onda: 1 }; }
  // grid: os carros na ordem de força, com você na posição do desafio (o companheiro, se o desafio pedir)
  let ids = gridDe(0.8, 'segura').map(x => x.p.id).filter(x => x !== G.pilotoId);
  const cp = companheiros()[0];
  if (d.comp && cp) { ids = ids.filter(x => x !== cp); ids.splice(d.comp - 1, 0, cp); }
  ids.splice(Math.min(d.pos - 1, ids.length), 0, G.pilotoId);
  const pn = d.pneu && comps.includes(d.pneu) ? d.pneu : comps.slice(-1)[0];
  const S = novaCorrida({ cat: d.cat, circ, grid: ids, setup: 0.8, largada: pn, meu: G.pilotoId, comp: cp, clima, sprint: !!d.sprint, duracao: d.dur || 'normal' });
  if (d.clima === 'chuva') S.w = 0.6;
  if (d.faltam) avancaAte(S, d, L0 - d.faltam);
  S.grid = posicaoDe(S, S.carros.find(c => c.meu)); S.exp = S.grid; S.desafio = d;
  evento('desafio-' + (d.dia ? 'dia' : d.id)); cortina();
  corridaAoVivo(S, S => fimDesafio(S, d, circ));
}
// corre a prova em segundo plano até a volta pedida e arruma a situação do desafio
function avancaAte(S, d, volta) {
  S.scPlan = -1;
  let guard = 0;
  while (S.voltaLider < volta && guard++ < 200000 && !corridaAcabou(S)) { passo(S, 0.5); const ev = checaRadio(S); if (ev) decideAuto(S, ev); }
  const meu = S.carros.find(c => c.meu), ord = ordemAtual(S).filter(c => !c.dnf);
  const troca = (a, b) => { if (!a || !b || a === b) return; for (const k of ['dist', 'volta', 'tIni']) [a[k], b[k]] = [b[k], a[k]]; };
  if (d.comp) { const cp = S.carros.find(c => c.id === S.comp); if (cp && !cp.dnf) troca(cp, ordemAtual(S).filter(c => !c.dnf)[d.comp - 1]); }
  troca(meu, ordemAtual(S).filter(c => !c.dnf)[Math.min(d.pos, ord.length) - 1]);
  // pneu do desafio no seu carro
  if (d.pneu) { meu.pneu = d.pneu; meu.usados.add(d.pneu); meu.uso = Math.round(vidaPneu(S.cat, S.circ, d.pneu) * (d.uso || 0)); meu.idade = meu.uso; }
  if (d.sc) S.scPlan = S.voltaLider + d.sc;
  S.msgs = S.msgs.slice(-3); S.decisoes = 0;
  S.rel.voltas = []; S.rel.paradas = []; S.rel.decisoes = [];
  meu.pits = 0; meu.posGrid = posicaoDe(S, meu);
}
function fimDesafio(S, d, circ) {
  const { ordem } = classificacao(S), c = S.carros.find(x => x.meu), pos = c.dnf ? 0 : ordem.indexOf(c) + 1;
  const cp = S.carros.find(x => x.id === S.comp), r = { pos, grid: S.grid, paradas: c.pits || 0, vr: S.melhorVolta.id === c.id, compPos: cp && !cp.dnf ? ordem.indexOf(cp) + 1 : 0 };
  const feitos = d.obj.map(([, f]) => !!f(r)), est = feitos.filter(Boolean).length;
  const antes = d.dia ? (DES_ST.dia && DES_ST.dia.data === d.data ? DES_ST.dia.est : 0) : DES_ST[d.id] || 0;
  if (d.dia) DES_ST.dia = { data: d.data, est: Math.max(antes, est) }; else DES_ST[d.id] = Math.max(antes, est);
  salvaDes();
  tela(`<section class="painel largo"><span class="k">${d.dia ? 'Desafio do dia' : 'Desafio'} · ${esc(circ.gp)}</span><h2>${esc(d.titulo)}</h2>
    <div class="res-estrelas" style="display:flex;gap:10px;margin:6px 0 4px">${[0, 1, 2].map(i => `<i class="estrela-d${i < est ? ' ch' : ''}" style="width:54px;height:54px;transition:transform .3s ${i * 0.25}s" data-e="${i}"></i>`).join('')}</div>
    <p>${c.dnf ? `${esc(c.p.sob)} abandonou.` : `${esc(c.p.sob)} terminou em ${pos}º (começou o desafio em ${S.grid}º).`} ${est > antes ? 'Novo recorde neste desafio!' : antes ? `Seu recorde continua em ${antes} estrela${antes > 1 ? 's' : ''}.` : ''}</p>
    <ol class="obj">${d.obj.map(([t], i) => `<li class="${feitos[i] ? 'feito' : ''}">${estrelasHTML(i + 1)}<span>${esc(t)}${feitos[i] ? ' · feito' : ''}</span></li>`).join('')}</ol>
    ${relatorioCorrida(S, c, pos)}
    <div class="acoes"><button class="bt am" id="btDeNovo" type="button">Tentar de novo</button><button class="bt cl" id="btLista" type="button">Outros desafios</button><button class="bt cl" type="button" data-menu>Menu principal</button></div></section>`);
  heroResultado(S, pos, ordem); confereCorrida(S, pos);
  document.querySelectorAll('[data-e]').forEach((x, i) => { if (i < est) setTimeout(() => { x.style.transform = 'scale(1.25) rotate(-8deg)'; SOM.toca('estrela'); setTimeout(() => x.style.transform = '', 260); }, 500 + i * 320); });
  if (est >= 1) ganha('desafio');
  if (est === 3) ganha('desafio3');
  if (d.dia && est >= 1) ganha('dia');
  if (DESAFIOS.every(x => (DES_ST[x.id] || 0) === 3)) ganha('desafios');
  $('#btDeNovo').onclick = () => briefingDesafio(d);
  $('#btLista').onclick = () => { saiEfemero(); telaDesafios(); };
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
}
