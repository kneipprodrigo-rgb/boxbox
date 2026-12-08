/* ===================== TELAS: início, central, fim de semana, resultado, paddock, fim de ano ===================== */
const $ = s => document.querySelector(s);
const VEL = () => (window.__VEL ?? 1);
const pnL = p => letraPneu(p);
function topo() {
  const t = $('#topoInfo');
  if (!G || !G.eqId) { t.innerHTML = ''; return; }
  const e = equipe(G.eqId);
  t.innerHTML = `<span class="chip" style="--c:${CATS[G.cat].cor}">${CATS[G.cat].curto}</span><span class="chip eq" style="--c:${e.cor}">${esc(e.nome)}</span><span class="chip">${G.ano}</span>`;
}
function tela(html) { if (RV.ouvindo) abreMic(); RV.alvo = null; document.body.classList.remove('corrida-on', 'espectador'); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); $('#tela').innerHTML = html; ligaGuia(); window.scrollTo({ top: 0 }); topo(); }
function barra(v, cor = '#ffb000', rot = '') { return `<div class="barra" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}" aria-label="${esc(rot)}"><i style="width:${clamp(v)}%;background:${cor}"></i></div>`; }
const corAfin = a => a >= 70 ? '#2ecc71' : a >= 45 ? '#ffb000' : '#ff5a4f';
const txtAfin = a => a >= 80 ? 'te adora' : a >= 65 ? 'confia em você' : a >= 45 ? 'neutro' : a >= 25 ? 'desconfiado' : 'em atrito';

/* ---------- início ---------- */
function telaInicio() {
  const s = carrega();
  const cats = [['base', 'btBase', 'Carreira completa', 'do zero, como todo mundo'], ['acesso', 'btAcesso', 'Prévia', 'direto na antessala da F1'], ['mundial', 'btMundial', 'Prévia', 'direto no grid da F1']];
  const ic = {
    pneu: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#1d1e21" stroke="#ffb000" stroke-width="3"/><circle cx="24" cy="24" r="12" fill="none" stroke="#ffd21f" stroke-width="3" stroke-dasharray="6 4"/><circle cx="24" cy="24" r="5" fill="#a19e97"/></svg>',
    radio: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 28v-4a14 14 0 0 1 28 0v4" fill="none" stroke="#ffb000" stroke-width="3.5" stroke-linecap="round"/><rect x="6" y="26" width="9" height="13" rx="3" fill="#efede7"/><rect x="33" y="26" width="9" height="13" rx="3" fill="#efede7"/><path d="M38 39c0 4-4 5-9 5" fill="none" stroke="#efede7" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="44" r="2.5" fill="#ffb000"/></svg>',
    contrato: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="5" width="26" height="36" rx="3" fill="#efede7"/><path d="M15 14h14M15 20h14M15 26h9" stroke="#a19e97" stroke-width="2.5" stroke-linecap="round"/><circle cx="34" cy="34" r="9" fill="#ffb000"/><path d="M30 34l3 3 5-6" fill="none" stroke="#14110a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  tela(`<section class="abre">
    <div class="abre-esq">
    <div class="abre-mon" aria-hidden="true">
      <div class="mon-topo"><span class="aovivo"><i></i>Ao vivo</span><span id="vtNome"></span><span id="vtVolta"></span></div>
      <div class="mon-tela"><canvas id="vtCv"></canvas><ol class="mon-torre" id="vtTorre"></ol></div><div class="mon-radio" id="vtRadio"><b>Rádio</b><span></span></div>
    </div>
    <div class="destaques">
    <article>${ic.pneu}<div><h3>Estratégia ao vivo</h3><p>Você chama o box e escolhe o pneu enquanto os carros rodam no traçado real, com chuva e safety car.</p></div></article>
    <article>${ic.radio}<div><h3>Rádio com o piloto</h3><p>Acalmar, cobrar, mandar atacar ou abrir passagem. Cada resposta mexe com a afinidade.</p></div></article>
    <article>${ic.contrato}<div><h3>Contratos e mercado</h3><p>Equipes disputam você pelo desempenho, e o piloto que confia em você pode te levar junto.</p></div></article>
    </div>
    </div>
    <div class="abre-dir">
    <div class="abre-txt">
      <span class="tag">Simulador de engenheiro de corrida · temporada 2026</span>
      <h1>O piloto acelera.<br><em>Quem decide é você.</em></h1>
      <p class="lead">Acerto do carro, estratégia de pneus, hora do box, chuva, safety car e o que falar no rádio. Comece na Fórmula 3 e chegue à Fórmula 1 com quem confia no seu trabalho.</p>
    </div>
    <form class="cred" id="fCred">
      <div class="cred-topo"><span class="furo"></span><b>Paddock pass</b><small>2026 · engenharia de corrida</small></div>
      <div class="cred-corpo">
        ${s ? `<button class="bt preto grande" id="btCont" type="button">Continuar carreira<small>${esc(s.G.eng.nome)} · ${s.G.ano} · ${CATS[s.G.cat].nome} · ${esc(s.G.E[s.G.eqId].nome)}</small><small>${resumoTrofeus(s.G)}</small></button><p class="ou">ou comece outra</p>` : ''}
        <label for="inNome">Nome na credencial</label>
        <input id="inNome" maxlength="24" value="" placeholder="Ex.: Romulo Freitas" autocomplete="off">
        <fieldset class="cats"><legend>Por onde começar</legend>
          <div class="cats-op" role="radiogroup" aria-label="Categoria inicial">${cats.map(([c, id, tit, sub], i) => `<button type="button" role="radio" class="cat-op" id="${id}" data-cat="${c}" aria-checked="${i === 0}" style="--c:${CATS[c].cor}"><b>${CATS[c].curto}</b><span>${tit}</span><small>${CATS[c].ref}</small></button>`).join('')}</div>
        </fieldset>
        <label class="guia-op"><input type="checkbox" id="inGuia" ${GUIA.concluido ? '' : 'checked'}> Mostrar o guia da primeira corrida</label>
        <button class="bt am grande" id="btComeca" type="submit">Entrar no paddock<small id="ccSub">Fórmula 3 · carreira completa</small></button>
      </div>
    </form>
    </div>
  </section>
  <div class="zebra" aria-hidden="true"></div>
  <section class="vit-pistas"><div class="vit-cab"><h2>As 24 pistas de 2026</h2><p class="nota">Traçados reais. A F2 corre em 16 delas e a F3 em 10.</p></div>
    <ol class="pistas-grid">${CIRCUITOS.map((c, i) => `<li>${miniPista(c, 150, 94, '#efede7')}<b><i>${i + 1}</i>${esc(c.cidade)}</b><small>${esc(c.pista)}</small><span class="cs">${['mundial', 'acesso', 'base'].filter(k => CALENDARIO[k].includes(c.id)).map(k => `<u style="--c:${CATS[k].cor}">${CATS[k].curto}</u>`).join('')}</span></li>`).join('')}</ol></section>
  <p class="nota rodape">Equipes, pistas, calendários e número de voltas reais de 2026; pilotos reais nas três categorias. As notas e o estilo de pilotagem dos pilotos reais são estimativas do jogo; chefes de equipe, jornalistas e falas de rádio são inventados. Traçados a partir de dados abertos (bacinger/f1-circuits). A carreira fica salva neste navegador.</p>`);
  let cat = 'base';
  const nome = () => ($('#inNome').value.trim() || 'Engenheiro');
  document.querySelectorAll('.cat-op').forEach(b => b.onclick = () => {
    cat = b.dataset.cat;
    document.querySelectorAll('.cat-op').forEach(x => x.setAttribute('aria-checked', x === b));
    $('#ccSub').textContent = `${CATS[cat].nome} · ${cat === 'base' ? 'carreira completa' : 'prévia'}`;
  });
  $('#fCred').onsubmit = e => { e.preventDefault(); GUIA.on = $('#inGuia').checked; GUIA.vistos = []; salvaGuia(); comeca(nome(), cat); };
  if (s) $('#btCont').onclick = () => { G = s.G; _id = s._id; telaCentral(); };
  vitrine();
}
/* ---------- vitrine da tela inicial: um trecho de corrida rodando nas pistas reais ---------- */
function vitrine() {
  const cv = $('#vtCv'); if (!cv) return;
  const W = 640, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1), ctx = cv.getContext('2d');
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
  const giro = ['bra', 'mon', 'bel', 'jpn', 'ita', 'gbr', 'sgp', 'lvg', 'aus', 'usa'].map(id => CIRC[id]);
  const eqs = EQUIPES0.mundial, pil = PILOTOS0.mundial;
  const carros = Array.from({ length: 14 }, (_, i) => ({ cor: eqs[i >> 1][1], cor2: eqs[i >> 1][2], cod: pil[i >> 1][i & 1][5], d: -i * 0.012, v: 1 - i * 0.004 + Math.random() * 0.01, f: Math.random() * 6 }));
  const falas = ['Box, box! Pneu duro.', 'Gap de 1,2 s para o carro da frente.', 'Radar: chuva em três voltas.', 'Modo ataque liberado.', 'Pneus em 78%. Mais duas voltas.', 'Safety car! Box agora?', 'Ótimo ritmo. Mantém.'];
  let idx = 0, t0 = performance.now(), tPrev = t0, fala = 0, ultTorre = 0, volta = 9;
  const parado = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const troca = () => {
    const c = giro[idx % giro.length];
    $('#vtNome').textContent = `${c.gp} · ${c.pista}`;
    carros.forEach((k, i) => k.d = -i * 0.012); volta = 6 + (idx * 5) % 12;
  };
  const radio = () => { const r = $('#vtRadio'); if (!r) return; r.querySelector('span').textContent = falas[fala++ % falas.length]; r.classList.remove('nova'); void r.offsetWidth; r.classList.add('nova'); };
  function quadro(t) {
    if (!cv.isConnected) return;
    const dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
    if (t - t0 > 9000) { t0 = t; idx++; troca(); }
    const c = giro[idx % giro.length], pi = pista(c);
    for (const k of carros) { k.d += dt * 0.11 * (k.v + 0.012 * Math.sin(t / 900 + k.f)); }
    if (carros[0].d > volta - 5) { /* nada */ }
    ctx.fillStyle = '#121315'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.035)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    const fade = Math.min(1, (t - t0) / 500);
    ctx.globalAlpha = fade;
    const cam = () => { ctx.beginPath(); pi.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); };
    ctx.lineJoin = 'round';
    cam(); ctx.strokeStyle = '#55565b'; ctx.lineWidth = pi.larg + 5; ctx.stroke();
    cam(); ctx.strokeStyle = '#232c38'; ctx.lineWidth = pi.larg; ctx.stroke();
    const s0 = pontoPista(pi, 0);
    for (let k = -3; k < 3; k++) { ctx.fillStyle = k % 2 ? '#fff' : '#111'; ctx.fillRect(s0.x - s0.ty * k * 2.2 - 1.1, s0.y + s0.tx * k * 2.2 - 1.1, 2.2, 2.2); }
    const CL = Math.max(9, Math.min(13, pi.larg * 0.9)), CW = CL * 0.52;
    for (const k of carros.slice().reverse()) {
      const q = pontoPista(pi, k.d);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.ty, q.tx));
      ctx.fillStyle = k.cor; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.2; rr(ctx, -CL / 2, -CW / 2, CL, CW, 2.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = k.cor2; ctx.fillRect(-1, -CW / 2, 2, CW); ctx.restore();
    }
    const lid = carros.reduce((a, b) => (b.d > a.d ? b : a)), q = pontoPista(pi, lid.d);
    ctx.font = '700 12px Archivo, "Arial Narrow", sans-serif';
    const tx = `P1 ${lid.cod}`, w = ctx.measureText(tx).width + 8;
    ctx.fillStyle = '#ffb000'; rr(ctx, q.x - w / 2, q.y - 24, w, 15, 4); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillText(tx, q.x - w / 2 + 4, q.y - 12.5);
    ctx.globalAlpha = 1;
    if (t - ultTorre > 600) {
      ultTorre = t;
      const ord = carros.slice().sort((a, b) => b.d - a.d), L = ord[0];
      $('#vtTorre').innerHTML = ord.slice(0, 6).map((k, i) => `<li><b>${i + 1}</b><i style="background:${k.cor}"></i>${k.cod}<em>${i ? '+' + ((L.d - k.d) * c.volta).toFixed(1).replace('.', ',') : 'LÍDER'}</em></li>`).join('');
      $('#vtVolta').textContent = `Volta ${Math.min(22, volta + Math.max(0, Math.floor(L.d)))}/22`;
    }
    if (!parado) requestAnimationFrame(quadro);
  }
  troca(); radio();
  const it = setInterval(() => { if (!cv.isConnected) return clearInterval(it); if (!parado) radio(); }, 3200);
  requestAnimationFrame(quadro);
}
function comeca(nome, cat) {
  if (carrega() && !confirm('Começar de novo apaga a carreira salva. Continuar?')) return;
  novaCarreira({ nome, cat });
  evento('carreira-' + cat);
  // propostas iniciais: equipes do meio para baixo
  const eqs = equipesCat(cat).sort((a, b) => a.perf - b.perf).slice(0, Math.ceil(equipesCat(cat).length * 0.6)).sort(() => R() - 0.5).slice(0, 3);
  G.contrato = { eq: null, ate: G.ano - 1 };
  const ofs = eqs.map(e => ({ id: nid('o'), eq: e.id, cat, origem: 'desempenho', interesse: 'medio', piloto: pick(e.pil), sal: salarioPara(e, G.eng.rep), anos: 2 }));
  ofs.forEach(o => o.bonus = Math.round(o.sal * 0.04));
  telaPropostas(ofs, true);
}

/* ---------- propostas (início e fim de ano) ---------- */
const ORIGEM_TXT = { renovacao: 'Renovação', desempenho: 'Pelo seu desempenho', piloto: 'O piloto pediu você', subida: 'Seu piloto subiu e chamou você', sem: 'Sem interesse' };
const INT_TXT = { alto: 'Interesse alto', medio: 'Interesse médio', baixo: 'Interesse baixo', nenhum: 'Sem interesse' };
function cartaoOferta(o, podeNegociar = true) {
  const e = equipe(o.eq);
  if (o.origem === 'sem') return `<article class="oferta sem" style="--c:${e.cor}"><header><b>${esc(e.nome)}</b><span class="chip">${CATS[e.cat].curto}</span></header>
    <p>Carro ${estrelas(estEquipe(e))}</p><p class="nota">Esta equipe ainda não te conhece. Reputação necessária: cerca de <b>${o.req}</b> (a sua: ${Math.round(G.eng.rep)}).</p></article>`;
  const p = piloto(o.piloto);
  return `<article class="oferta ${o.origem}" style="--c:${e.cor}" data-of="${o.id}"><header><b>${esc(e.nome)}</b><span class="chip" style="--c:${CATS[e.cat].cor}">${CATS[e.cat].curto}</span></header>
    <p class="orig ${o.origem}">${ORIGEM_TXT[o.origem]}${o.origem === 'piloto' || o.origem === 'subida' ? `: <b>${esc(nomeP(p))}</b>` : ''}</p>
    ${o.origem === 'subida' ? `<p class="nota">${esc(p.sob)} sobe para a ${CATS[e.cat].nome} pela ${esc(e.nome)} e pediu à equipe para levar você junto.</p>` : ''}
    <dl><dt>Carro</dt><dd>${estrelas(estEquipe(e))}</dd>
      <dt>Seu piloto</dt><dd>${esc(nomeP(p))} ${estrelas(estPiloto(p))}<small>${TEMPERAMENTOS[p.temp].nome ? TEMPERAMENTOS[p.temp].nome + ' · ' : ''}afinidade ${afin(p.id)}</small></dd>
      <dt>Salário</dt><dd><b>${fmtDin(o.sal)}</b> por ano<small>+ ${fmtDin(o.bonus)} por pódio</small></dd>
      <dt>Contrato</dt><dd>${o.anos} ano${o.anos > 1 ? 's' : ''} · ${INT_TXT[o.interesse]}</dd></dl>
    <div class="acoes"><button class="bt am" data-aceita="${o.id}" type="button">Assinar</button>${podeNegociar && !o.negociou ? `<button class="bt cl" data-pede="${o.id}" type="button">Pedir +20%</button>` : ''}</div></article>`;
}
function telaPropostas(ofs, inicio, fimAno) {
  const ativas = ofs.filter(o => !o.retirada);
  tela(`<section class="painel largo"><span class="k">${inicio ? 'Seu primeiro emprego' : 'Mercado de engenheiros · ' + G.ano}</span>
    <h2>${inicio ? 'Escolha onde começar' : 'Propostas para ' + (G.ano + 1)}</h2>
    <p>${inicio ? `Três equipes da ${CATS[G.cat].nome} querem um engenheiro de corrida. Você trabalha com um piloto: ele toma decisões na pista, mas quem fala no rádio é você.` :
      fimAno.semRenovacao ? '<b>O chefe não renovou seu contrato.</b> O respeito dele por você estava baixo demais.' : G.contrato.ate > G.ano ? `Você tem contrato com a ${esc(equipe(G.eqId).nome)} até ${G.contrato.ate}. Pode ficar ou aceitar uma proposta.` : 'Seu contrato acabou. Veja quem quer você.'}</p>
    <div class="ofertas">${ativas.map(o => cartaoOferta(o, !inicio)).join('')}</div>
    ${!inicio && G.contrato.ate > G.ano ? '<div class="acoes"><button class="bt vz" id="btFica" type="button">Ficar na minha equipe</button></div>' : ''}
    <p class="nota" id="negMsg"></p></section>`);
  document.querySelectorAll('[data-aceita]').forEach(b => b.onclick = () => {
    const o = ofs.find(x => x.id === b.dataset.aceita);
    aceitaOferta(o); G.fimAno = null;
    if (inicio) { G.afin[o.piloto] = 55; novaTemporada(); salva(); return telaCentral(`Bem-vindo à ${equipe(o.eq).nome}! ${equipe(o.eq).chefe}, o chefe, espera ver a equipe entre as ${metaChefe()} primeiras.`); }
    const n = proximoAno(); salva(); telaCentral(`Contrato assinado com a ${equipe(o.eq).nome}: ${fmtDin(o.sal)} por ano.` + (n ? ' ' + n : ''));
  });
  document.querySelectorAll('[data-pede]').forEach(b => b.onclick = () => {
    const o = ofs.find(x => x.id === b.dataset.pede);
    o.negociou = 1;
    const ok = R() < { alto: 0.8, medio: 0.5, baixo: 0.25 }[o.interesse];
    if (ok) { o.sal = Math.round(o.sal * 1.2 / 5) * 5; o.bonus = Math.round(o.sal * 0.04); telaPropostas(ofs, inicio, fimAno); $('#negMsg').textContent = `A ${equipe(o.eq).nome} topou: ${fmtDin(o.sal)} por ano.`; }
    else { o.retirada = 1; telaPropostas(ofs, inicio, fimAno); $('#negMsg').textContent = `A ${equipe(o.eq).nome} achou caro e retirou a proposta.`; }
  });
  if ($('#btFica')) $('#btFica').onclick = () => { G.fimAno = null; const n = proximoAno(); salva(); telaCentral('Você segue na equipe.' + (n ? ' ' + n : '')); };
  if (!inicio && !ativas.some(o => o.origem !== 'sem') && G.contrato.ate <= G.ano) {
    const e = equipesCat('base').sort((a, b) => a.perf - b.perf)[0];
    ofs.push({ id: nid('o'), eq: e.id, cat: 'base', origem: 'desempenho', interesse: 'medio', piloto: pick(e.pil), sal: salarioPara(e, G.eng.rep), bonus: 2, anos: 1 });
    telaPropostas(ofs, inicio, fimAno);
  }
}
function metaChefe() { const e = equipe(G.eqId), n = equipesCat(G.cat).length, r = equipesCat(G.cat).sort((a, b) => b.perf - a.perf).findIndex(x => x.id === e.id) + 1; return Math.min(n, Math.max(1, r + (r > 3 ? -1 : 0))); }

/* ---------- central da carreira ---------- */
let abaCentral = 'class', catClass = null;
function telaCentral(aviso) {
  const t = G.temp, cat = CATS[G.cat], e = equipe(G.eqId), p = piloto(G.pilotoId), cps = companheiros().map(piloto);
  if (t.rodada >= t.cal.length) return telaFimAno();
  const circ = CIRC[t.cal[t.rodada]], meta = metaChefe();
  const nov = (t.novidades || []).filter(n => !n.visto && (n.tipo === 'carros' || n.tipo === 'outras' || n.id === G.pilotoId || pilotosCat(G.cat).some(x => x.id === n.id)));
  nov.forEach(n => n.visto = 1);
  tela(`${guiaHTML('central')}${aviso ? `<p class="aviso" role="status">${esc(aviso)}</p>` : ''}${nov.length ? `<div class="novid" role="status">${nov.slice(-6).map(n => `<p><b>${n.tipo === 'carros' ? 'Desenvolvimento' : n.tipo === 'outras' ? 'Outras categorias' : 'Evolução'}</b> ${esc(n.txt)}</p>`).join('')}</div>` : ''}
  <section class="central">
    <article class="cartao prox">
      <span class="k">Rodada ${t.rodada + 1} de ${t.cal.length} · ${cat.nome}</span>
      <div class="prox-in">${miniPista(circ, 240, 150, e.cor)}<div><h2>${esc(circ.gp)}</h2><p>${esc(circ.pista)} · ${esc(circ.cidade)} · ${TIPO_TXT[circ.tipo]}</p>
        <div class="chips">${temSprint(G.cat, circ.id) ? `<span class="chip sprint">Sprint · ${voltasSprint(G.cat, circ)} voltas</span>` : ''}<span class="chip">${voltasDe(G.cat, circ)} voltas</span><span class="chip">${String(circ.km).replace('.', ',')} km</span><span class="chip">${circ.ultra > .6 ? 'fácil ultrapassar' : circ.ultra > .35 ? 'ultrapassagem média' : 'difícil ultrapassar'}</span><span class="chip">${circ.desg > 1.15 ? 'gasta muito pneu' : circ.desg < .9 ? 'gasta pouco pneu' : 'desgaste normal'}</span><span class="chip ${climaRodada(circ).pct > 40 ? 'chuva' : ''}">chuva: ${prevChuva(circ)}</span></div></div></div>
      <div class="acoes"><button class="bt am" id="btFds" type="button">${fdsAtual(circ) ? 'Continuar o fim de semana' : 'Ir para o fim de semana'}</button><button class="bt cl" id="btSim" type="button">${temSprint(G.cat, circ.id) ? 'Simular sprint e corrida' : 'Simular corrida'}</button></div>
    </article>
    <article class="cartao piloto" style="--c:${e.cor}">
      <span class="k">Seu piloto</span>
      <div class="pil"><span class="num">${p.num}</span><div><h3>${esc(nomeP(p))}</h3><small>${p.nac} · ${p.idade} anos${TEMPERAMENTOS[p.temp].nome ? ' · ' + TEMPERAMENTOS[p.temp].nome : ''}</small>${estrelas(estPiloto(p))}</div></div>
      ${TEMPERAMENTOS[p.temp].txt ? `<p class="nota">${TEMPERAMENTOS[p.temp].txt}.</p>` : ''}
      <dl class="atrib">${[['Ritmo', p.ritmo], ['Consistência', p.cons], ['Chuva', p.chuva], ['Pneus', p.pneus], ['Largada', largDe(p)]].map(([n, v]) => `<dt>${n}</dt><dd><span class="mb"><i style="width:${v}%"></i></span><b>${v}</b></dd>`).join('')}<dt>Potencial</dt><dd>${estrelas(estPot(p))}<small>${p.idade <= 22 ? 'estimativa' : p.ritmo >= p.pot ? 'no auge' : ''}</small></dd></dl>
      ${p.evo ? `<p class="nota">Evolução em ${p.evo.ano}: ${p.evo.para === p.evo.de ? `ritmo estável em ${p.evo.para}` : `ritmo ${p.evo.de} → ${p.evo.para}`}.</p>` : ''}
      <div class="lin"><span>Afinidade</span>${barra(afin(p.id), corAfin(afin(p.id)), 'Afinidade')}<b>${afin(p.id)}</b></div>
      ${cps.map(c => `<div class="lin peq"><span>Companheiro: ${esc(nomeP(c))}</span>${barra(afin(c.id), corAfin(afin(c.id)), 'Afinidade')}<b>${afin(c.id)}</b></div>`).join('')}
    </article>
    <article class="cartao voce">
      <span class="k">Você · ${esc(G.eng.nome)}</span>
      <dl class="skills"><dt>Acerto</dt><dd>${estrelas(G.eng.st.acerto)}</dd><dt>Estratégia</dt><dd>${estrelas(G.eng.st.estrategia)}</dd><dt>Rádio</dt><dd>${estrelas(G.eng.st.radio)}</dd></dl>
      <div class="lin"><span>Respeito do chefe</span>${barra(G.respeito, '#3aa0ff', 'Respeito')}<b>${Math.round(G.respeito)}</b></div>
      <div class="lin"><span>Reputação no paddock</span>${barra(G.eng.rep, '#b07cff', 'Reputação')}<b>${Math.round(G.eng.rep)}</b></div>
      <p class="nota">Meta do chefe (${esc(e.chefe)}): equipe entre as <b>${meta}</b> primeiras. Contrato até ${G.contrato.ate} · ${fmtDin(G.contrato.sal)}/ano · ganhos na carreira: ${fmtDin(G.eng.ganhos)}</p>
    </article>
  </section>
  <section class="abas"><div class="tabs" role="tablist">${[['class', 'Classificação'], ['cal', 'Calendário'], ['evo', 'Evolução'], ['rel', 'Relações'], ['car', 'Carreira'], ['grid', 'Grid']].map(([k, n]) => `<button role="tab" type="button" aria-selected="${abaCentral === k}" data-aba="${k}">${n}</button>`).join('')}</div><div id="aba"></div></section>
  <p class="rodape"><button class="link" id="btGuia" type="button">${GUIA.on ? 'Guia ligado' : 'Rever o guia da primeira corrida'}</button> · <button class="link" id="btSair" type="button">Sair para o início</button></p>`);
  $('#btFds').onclick = () => fluxoFds(circ);
  $('#btSim').onclick = () => simulaRapido(circ);
  $('#btSair').onclick = () => { salva(); telaInicio(); };
  $('#btGuia').onclick = () => { GUIA.on = true; GUIA.vistos = []; salvaGuia(); telaCentral(); };
  document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { abaCentral = b.dataset.aba; document.querySelectorAll('[data-aba]').forEach(x => x.setAttribute('aria-selected', x === b)); desenhaAba(); });
  desenhaAba();
}
// clima da rodada: sorteado uma vez e guardado, para a previsão bater com o que acontece na corrida (a sprint tem o seu)
function climaRodada(circ, sprint = false) {
  const t = G.temp; t.clima ??= {};
  const k = t.rodada + ':' + circ.id + (sprint ? ':s' : '');
  if (!t.clima[k]) {
    const L = sprint ? voltasSprint(G.cat, circ) : voltasDe(G.cat, circ), cl = geraClima(L, circ.chuva);
    const est = G.eng.st.estrategia, erro = est >= 3 ? 5 : est >= 2 ? 10 : 16;
    const pct = cl.chove ? clamp(Math.round(rnd(62, 88) + rnd(-erro, erro)), 35, 98) : clamp(Math.round(circ.chuva * 45 + rnd(0, 12) + rnd(-erro, erro) * 0.5), 0, 30);
    t.clima[k] = { ...cl, pct, erro, dIni: rint(-2, 2) };
  }
  return t.clima[k];
}
function prevChuva(circ, sprint = false) {
  const c = climaRodada(circ, sprint), est = G.eng.st.estrategia;
  const faixa = est >= 3 ? `${c.pct}%` : `${Math.max(0, c.pct - c.erro)} a ${Math.min(100, c.pct + c.erro)}%`;
  const L = sprint ? voltasSprint(G.cat, circ) : voltasDe(G.cat, circ), quando = c.chove && est >= 2 ? `, a partir da volta ~${clamp(c.ini + (c.dIni ?? 0), 1, L)}` : '';
  return faixa + quando;
}
// boletim da meteorologia antes da corrida: o detalhe cresce com as estrelas de Estratégia
function meteoHTML(circ, sprint = false) {
  const c = climaRodada(circ, sprint), est = G.eng.st.estrategia, L = sprint ? voltasSprint(G.cat, circ) : voltasDe(G.cat, circ);
  const nome = sprint ? 'Sprint' : G.cat === 'mundial' ? 'GP' : 'Corrida principal';
  if (c.pct < 35) return `<div class="meteo-pre seco"><b>Meteorologia · ${nome}</b><p>Tempo firme: chance de chuva de ${prevChuva(circ, sprint)}.</p></div>`;
  const cl = c.chove ? normalizaClima(c) : null, li = [];
  li.push(`Chance de chuva: <b>${prevChuva(circ, sprint)}</b>.`);
  if (cl && est >= 2) li.push(cl.tipo === 'pancada' ? 'Tipo: <b>pancada</b>, de 3 a 6 voltas.' : cl.tipo === 'longa' ? `Tipo: <b>chuva longa</b>, cerca de ${Math.round(cl.dur / 5) * 5 || cl.dur} voltas.` : 'Tipo: <b>pode durar até o fim</b>.');
  else if (cl) li.push('Duração: incerta (com mais estrela em Estratégia, o boletim diz se é pancada ou chuva longa).');
  if (cl && est >= 3) li.push(`Intensidade: <b>${CHUVA_TXT(cl.pico)}</b>.${cl.cel.length > 1 && est >= 4 ? ' Pode voltar a chover depois de uma pausa.' : ''}`);
  if (cl) { const v = Math.max(1, Math.round((cl.pico - 0.26) / cl.seca)); li.push(`Depois que parar, a pista leva <b>~${v} volta${v > 1 ? 's' : ''}</b> para o pneu liso voltar a ser o mais rápido.`); }
  return `<div class="meteo-pre"><b>Meteorologia · ${nome} (${L} voltas)</b>${li.map(x => `<p>${x}</p>`).join('')}<p class="nota">Na corrida, o painel de meteorologia mostra o radar volta a volta. Toque no chip do tempo para abrir.</p></div>`;
}
function desenhaAba() {
  const a = $('#aba'), t = G.temp;
  if (abaCentral === 'class') {
    const cc = ORDEM_CATS.includes(catClass) ? catClass : G.cat, tt = temporadaDe(cc), tp = tabelaPilotos(tt), te = tabelaEquipes(tt);
    const ult = tt.res.filter(r => r.tipo !== 'sprint').slice(-1)[0], amigo = p => p.id !== G.pilotoId && afin(p.id) >= 70;
    a.innerHTML = `<div class="seg cat-class" role="group" aria-label="Campeonato">${ORDEM_CATS.slice().reverse().map(c => `<button type="button" class="bt mini ${c === cc ? 'on' : 'cl'}" data-cc="${c}" aria-pressed="${c === cc}">${CATS[c].curto}${c === G.cat ? ' · a sua' : ''}</button>`).join('')}</div>
      ${cc !== G.cat ? `<p class="nota">${CATS[cc].nome}: ${tt.rodada} de ${tt.cal.length} etapas${ult ? ` · última: ${esc(CIRC[ult.circ].cidade)}, vitória de ${esc(piloto(ult.ordem[0]).sob)}` : ' · a temporada ainda não começou'}. Corre nos mesmos fins de semana da F1.${tp.some(x => amigo(x.p)) ? ' Em verde, pilotos que gostam de você.' : ''}</p>` : ''}
      <div class="duas"><div><h3>Pilotos</h3><ol class="tab">${tp.map((x, i) => `<li class="${x.p.id === G.pilotoId ? 'meu' : x.p.eq === G.eqId ? 'comp' : amigo(x.p) ? 'amigo' : ''}"><b>${i + 1}</b><i style="background:${equipe(x.p.eq) ? equipe(x.p.eq).cor : '#555'}"></i><span>${esc(nomeP(x.p))}</span><em>${x.pts}</em></li>`).join('')}</ol></div>
      <div><h3>Equipes</h3><ol class="tab">${te.map((x, i) => `<li class="${x.e.id === G.eqId ? 'meu' : ''}"><b>${i + 1}</b><i style="background:${x.e.cor}"></i><span>${esc(x.e.nome)}</span><em>${x.pts}</em></li>`).join('')}</ol></div></div>`;
    a.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => { catClass = b.dataset.cc; desenhaAba(); });
  } else if (abaCentral === 'cal') {
    a.innerHTML = `<ol class="cal">${t.cal.map((cid, i) => { const r = t.res.filter(x => x.tipo !== 'sprint')[i], c = CIRC[cid]; const meu = r && r.meu; return `<li class="${i === t.rodada ? 'agora' : ''}"><b>${i + 1}</b><span>${esc(c.gp)}<small>${esc(c.cidade)}</small></span>${r ? `<em>${r.ordem[0] ? esc(piloto(r.ordem[0]).sob) : '–'}</em><strong>${meu ? (meu.pos ? 'P' + meu.pos : 'ABAND.') : ''}</strong>` : '<em></em><strong></strong>'}</li>`; }).join('')}</ol>`;
  } else if (abaCentral === 'evo') {
    const fmt = g => (g >= 0 ? '+' : '') + g.toFixed(1).replace('.', ',');
    const eqs = equipesCat(G.cat).sort((x, y) => y.perf - x.perf);
    const pils = pilotosCat(G.cat).sort((x, y) => valorPiloto(y) - valorPiloto(x));
    const novs = (t.novidades || []).slice().reverse().slice(0, 8);
    a.innerHTML = `<div class="duas"><div><h3>Carros nesta temporada</h3>
      <p class="nota">${G.cat === 'mundial' ? 'A cada 4 etapas as equipes levam pacotes de atualização. Quem está mais atrás no campeonato tem mais tempo de túnel de vento, e às vezes a peça não funciona.' : 'Na ' + CATS[G.cat].nome + ' todos usam o mesmo carro: a diferença entre equipes vem da operação e muda pouco durante o ano.'}</p>
      <ol class="tab evo-c">${eqs.map(e => { const d = e.perf - (e.perf0 ?? e.perf); return `<li class="${e.id === G.eqId ? 'meu' : ''}"><i style="background:${e.cor}"></i><span>${esc(e.nome)}</span>${estrelas(estEquipe(e))}<em class="${d > 0.05 ? 'sobe' : d < -0.05 ? 'desce' : ''}">${Math.abs(d) < 0.05 ? '=' : fmt(d)}</em></li>`; }).join('')}</ol></div>
      <div><h3>Pilotos</h3><p class="nota">Jovens crescem mais rápido, ainda mais quando andam acima do carro; depois dos 30 o ritmo começa a cair. O potencial é o teto (para os mais novos, uma estimativa).</p>
      <ol class="tab evo-p">${pils.map(p => `<li class="${p.id === G.pilotoId ? 'meu' : p.eq === G.eqId ? 'comp' : ''}"><i style="background:${equipe(p.eq).cor}"></i><span>${esc(nomeP(p))}<small>${p.idade} anos · ritmo ${p.ritmo}${p.evoTemp ? ` (+${p.evoTemp} no ano)` : ''}${p.evo ? ` · ${p.evo.ano}: ${p.evo.para > p.evo.de ? '+' + (p.evo.para - p.evo.de) : p.evo.para < p.evo.de ? p.evo.para - p.evo.de : 'estável'}` : ''}</small></span>${estrelas(estPot(p))}</li>`).join('')}</ol></div></div>
      ${novs.length ? `<h3>Últimas notícias</h3><ul class="news">${novs.map(n => `<li>Etapa ${n.rodada}: ${esc(n.txt)}</li>`).join('')}</ul>` : ''}`;
  } else if (abaCentral === 'rel') {
    const ids = new Set([...pilotosCat(G.cat).map(p => p.id), ...Object.keys(G.afin).filter(id => piloto(id) && piloto(id).eq)]);
    const lista = [...ids].map(piloto).sort((x, y) => afin(y.id) - afin(x.id));
    a.innerHTML = `<p class="nota">Afinidade alta faz o piloto confiar no seu rádio e, se ele mudar de equipe ou subir de categoria, pedir você. O respeito do chefe decide a renovação; a reputação traz propostas de outras equipes.</p>
      <ol class="rel">${lista.map(p => `<li class="${p.id === G.pilotoId ? 'meu' : ''}"><i style="background:${equipe(p.eq).cor}"></i><span>${esc(nomeP(p))}<small>${esc(equipe(p.eq).nome)} · ${CATS[p.cat].curto}${TEMPERAMENTOS[p.temp].nome ? ' · ' + TEMPERAMENTOS[p.temp].nome : ''}</small></span>${barra(afin(p.id), corAfin(afin(p.id)), 'Afinidade')}<em>${afin(p.id)} · ${txtAfin(afin(p.id))}</em></li>`).join('')}</ol>`;
  } else if (abaCentral === 'car') {
    a.innerHTML = salaTrofeus() + `<h3>Carreira</h3><dl class="resumo"><dt>Corridas</dt><dd>${G.eng.corridas}</dd><dt>Vitórias</dt><dd>${G.eng.vit}</dd><dt>Pódios</dt><dd>${G.eng.pod}</dd><dt>Ganhos</dt><dd>${fmtDin(G.eng.ganhos)}</dd><dt>Títulos</dt><dd>${G.eng.titulos.length ? G.eng.titulos.map(esc).join('<br>') : '–'}</dd></dl>
      ${G.hist.length ? `<ol class="hist">${G.hist.map(h => `<li><b>${h.ano}</b><i style="background:${h.cor}"></i><span>${esc(h.eq)} · ${CATS[h.cat].curto}<small>com ${esc(h.piloto)}</small></span><em>${h.titP ? 'CAMPEÃO · ' : ''}${h.pos}º no campeonato${h.pod != null ? ` · ${h.pod} pódio${h.pod === 1 ? '' : 's'} · ${h.pole} pole${h.pole === 1 ? '' : 's'}` : ''}${h.vit ? ` · ${h.vit} vitória${h.vit > 1 ? 's' : ''}` : ''}</em></li>`).join('')}</ol>` : '<p class="nota">Sua história começa agora.</p>'}`;
  } else {
    a.innerHTML = `<div class="grid-eq">${equipesCat(G.cat).sort((x, y) => y.perf - x.perf).map(e => `<div class="ge" style="--c:${e.cor}"><b>${esc(e.nome)}</b>${estrelas(estEquipe(e))}${e.pil.map(id => { const p = piloto(id); return `<span>#${p.num} ${esc(nomeP(p))} ${estrelas(estPiloto(p))}</span>`; }).join('')}</div>`).join('')}</div>`;
  }
}

/* ---------- fim de semana: treino, acerto e classificação ---------- */
const BAL = ['dianteira', 'neutro', 'traseira'];
const BAL_TXT = { dianteira: 'Mais carga na dianteira', neutro: 'Equilíbrio neutro', traseira: 'Mais carga na traseira' };
function fimDeSemana(circ) {
  const p = piloto(G.pilotoId), e = equipe(G.eqId);
  const ideal = { asa: circ.asa, bal: pick(BAL) };
  const acerta = R() < clamp(0.45 + afin(p.id) / 250 + G.eng.st.acerto * 0.06, 0, 0.95);
  const dito = acerta ? ideal.bal : pick(BAL.filter(b => b !== ideal.bal));
  const fala = { dianteira: '"O carro sai de frente nas curvas lentas, não quer virar."', traseira: '"A traseira está solta na saída das curvas, mal consigo acelerar."', neutro: '"O equilíbrio está bom. Só falta um pouco de velocidade."' }[dito];
  const asaFala = G.eng.st.acerto >= 2.5 ? ` Pelos dados, ${circ.asa === 'baixa' ? 'as retas pedem pouca asa' : circ.asa === 'alta' ? 'as curvas lentas pedem muita asa' : 'o meio-termo de asa funciona'}.` : '';
  const sp = temSprint(G.cat, circ.id), al = alocacao(G.cat, circ, sp), dev = devolucoes(G.cat, sp), rec = devolucaoRecomendada(G.cat, circ, sp), podeEscolher = G.cat === 'mundial';
  const tot = Object.values(al).reduce((a, b) => a + b, 0);
  const regraJogos = G.cat === 'mundial' ? `Regra de 2026: a Pirelli entrega ${tot} jogos secos por piloto${sp ? ' no fim de semana com sprint' : ''} (${al.H} duros, ${al.D} médios e ${al.M} macios), e quem chega ao Q3 ganha um macio extra só para o Q3. A divisão é fixa; a decisão da equipe é quais jogos gastar e quando. ${dev} jogo${dev > 1 ? 's são devolvidos' : ' é devolvido'} nos treinos livres: escolha qual${dev > 1 ? 'is' : ''}.`
    : G.cat === 'acesso' ? `Regra da F2: a Pirelli tem quatro compostos para a F2 (duro, médio, macio e supermacio) e leva dois por etapa; aqui, ${PNEUS[compostos(G.cat, circ)[0]].nome.toLowerCase()} (prime) e ${PNEUS[compostos(G.cat, circ)[1]].nome.toLowerCase()} (option). São 5 jogos secos por piloto, 3 prime e 2 option; um prime volta para a Pirelli depois do treino livre. Na corrida principal é obrigatório usar os dois.`
    : `Regra da F3: a gama tem duro, médio e macio, mas cada etapa usa um só; aqui, o ${PNEUS[circ.compF3].nome.toLowerCase()}. São 4 jogos secos para a classificação, a sprint e a corrida principal.`;
  tela(`${guiaHTML('acerto')}<section class="painel largo fds"><span class="k">Treino livre · ${esc(circ.gp)}</span>
    <div class="fds-topo">${miniPista(circ, 200, 120, e.cor)}<div><h2>Acerto do carro</h2><p>${esc(circ.pista)} · ${esc(circ.cidade)} · ${TIPO_TXT[circ.tipo]} · ${temSprint(G.cat, circ.id) ? `sprint de ${voltasSprint(G.cat, circ)} voltas e ${G.cat === 'mundial' ? 'GP' : 'corrida principal'} de ${voltasDe(G.cat, circ)}` : `${voltasDe(G.cat, circ)} voltas`} · previsão: ${prevChuva(circ)} de chuva</p></div></div>
    <div class="radio-fala"><b>${esc(p.sob)} no rádio:</b> ${esc(fala)}${asaFala ? `<span class="nota">${esc(asaFala)}</span>` : ''}<small>A leitura do piloto é mais confiável quanto maior a afinidade (${afin(p.id)}) e a sua estrela em Acerto.</small></div>
    <form id="fAcerto" class="acerto">
      <fieldset><legend>Asa</legend>${['baixa', 'media', 'alta'].map(a => `<label><input type="radio" name="asa" value="${a}" ${a === 'media' ? 'checked' : ''}> ${ASA_TXT[a]}</label>`).join('')}</fieldset>
      <fieldset><legend>Balanço</legend>${BAL.map(b => `<label><input type="radio" name="bal" value="${b}" ${b === 'neutro' ? 'checked' : ''}> ${BAL_TXT[b]}</label>`).join('')}</fieldset>
      <fieldset class="plano-pn"><legend>Pneus do fim de semana</legend>
        <p class="nota">${esc(regraJogos)}</p>
        <div class="pn-lista">${Object.entries(al).reverse().map(([pn, n]) => `<div class="pn-lin"><span class="pn ${pn}">${pnL(pn)}</span><b>${PNEUS[pn].nome}${G.cat === 'acesso' ? (pn === compostos(G.cat, circ)[0] ? ' (prime)' : ' (option)') : ''}</b><span>${n} jogo${n > 1 ? 's' : ''}</span>${podeEscolher ? `<label>devolver nos treinos <select name="dev_${pn}" data-dev>${Array.from({ length: Math.min(n, dev) + 1 }, (_, k) => `<option value="${k}" ${(rec[pn] || 0) === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` : (rec[pn] ? `<span class="nota">${rec[pn]} devolvido no treino (regra)</span>` : '')}<small>~${Math.round(vidaPneu(G.cat, circ, pn))} voltas</small></div>`).join('')}</div>
        ${podeEscolher ? `<p class="nota" id="devMsg"></p><button type="button" class="bt mini cl" id="btRecPn">Usar o recomendado</button>` : ''}
        <p class="nota"><b>Recomendado:</b> ${esc(textoRecomendado(G.cat, circ, sp))}${G.cat === 'base' ? ' Na F3 não há parada obrigatória: o jogo é poupar pneu.' : CATS[G.cat].obrig ? ' Regra: na corrida principal, usar os dois' + (G.cat === 'mundial' ? ' (ou mais) compostos' : ' compostos') + ' no seco.' : ''} O pneu de largada você escolhe no grid, antes de cada corrida.</p>
        ${temSprint(G.cat, circ.id) ? meteoHTML(circ, true) : ''}${meteoHTML(circ)}
        <p class="nota"><b>Se chover:</b> ${G.cat === 'mundial' ? 'na F1 há o <span class="pn I">I</span> intermediário (chuva leve e média) e o <span class="pn W">W</span> de chuva (muita água)' : 'na ' + CATS[G.cat].curto + ' há um só pneu de chuva, o <span class="pn W">W</span>; não existe intermediário'}. Os jogos de chuva não entram nesta conta.</p>
      </fieldset>
      <button class="bt am grande" type="submit">Ir para a classificação</button>
    </form></section>`);
  $('#fAcerto').onsubmit = ev => {
    ev.preventDefault();
    const f = new FormData(ev.target), asa = f.get('asa'), bal = f.get('bal');
    const devolve = podeEscolher ? Object.fromEntries(Object.keys(al).map(pn => [pn, +(f.get('dev_' + pn) || 0)])) : rec;
    if (podeEscolher && Object.values(devolve).reduce((a, b) => a + b, 0) !== dev) { $('#devMsg').textContent = `Escolha exatamente ${dev} jogo${dev > 1 ? 's' : ''} para devolver.`; $('#devMsg').className = 'nota ruim'; $('#devMsg').focus?.(); return; }
    const ord = ['baixa', 'media', 'alta'], da = Math.abs(ord.indexOf(asa) - ord.indexOf(ideal.asa)), db = Math.abs(BAL.indexOf(bal) - BAL.indexOf(ideal.bal));
    const setup = clamp(0.5 + (da === 0 ? 0.25 : da === 1 ? 0.1 : 0) + (db === 0 ? 0.18 : db === 1 ? 0.06 : 0) + G.eng.st.acerto * 0.02 + G.bonusAcerto, 0, 1);
    G.bonusAcerto = 0;
    G.fds = { rodada: G.temp.rodada, circ: circ.id, setup, acertos: { asa: da === 0, bal: db === 0 }, tempos: {}, jogos: criaJogos(G.cat, circ, sp, devolve) };
    salva();
    fluxoFds(circ);
  };
  if (podeEscolher) {
    const conta = () => { const s = [...document.querySelectorAll('[data-dev]')].reduce((a, x) => a + +x.value, 0), m = $('#devMsg'); m.textContent = s === dev ? `Pronto: ${dev} jogo${dev > 1 ? 's' : ''} para devolver.` : `Faltam ${dev - s > 0 ? dev - s : 0} de ${dev}${s > dev ? ` (você marcou ${s})` : ''}.`; m.className = 'nota ' + (s === dev ? 'bom' : 'ruim'); };
    document.querySelectorAll('[data-dev]').forEach(x => x.onchange = conta);
    $('#btRecPn').onclick = () => { document.querySelectorAll('[data-dev]').forEach(x => x.value = rec[x.name.slice(4)] || 0); conta(); };
    conta();
  }
}
function tempoQuali(p, setup, ultima) {
  const e = equipe(p.eq);
  const w8 = PESO_VOLTA[G.cat];
  let t = (62 - e.perf) * w8.c + (74 - p.ritmo) * w8.p + (1 - setup) * 0.75 + rnd(-1, 1) * (1 - p.cons / 100) * 0.6;
  if (ultima === 'limite') t += R() < 0.18 ? rnd(0.6, 1.4) : -0.18;
  return t;
}
function gridDe(setupMeu, ultima) {
  const lista = pilotosCat(G.cat).map(p => ({ p, t: tempoQuali(p, p.id === G.pilotoId ? setupMeu : rnd(0.55, 0.9), p.id === G.pilotoId ? ultima : null) }));
  return lista.sort((a, b) => a.t - b.t);
}
/* ---------- fim de semana: classificação(ões), sprint e corrida principal ---------- */
function fdsAtual(circ) { const f = G.fds; return f && G.temp && f.rodada === G.temp.rodada && f.circ === circ.id ? f : null; }
function fluxoFds(circ) {
  const f = fdsAtual(circ);
  if (!f) return fimDeSemana(circ);
  const sp = temSprint(G.cat, circ.id);
  if (G.cat === 'mundial') {
    if (sp && !f.sprintFeito) return f.gSprint ? telaGrid(circ, 'sprint') : classificacaoTela(circ, 'sprint');
    return f.gPrincipal ? telaGrid(circ, 'principal') : classificacaoTela(circ, 'principal');
  }
  if (!f.gPrincipal) return classificacaoTela(circ, 'unica');
  return telaGrid(circ, f.sprintFeito ? 'principal' : 'sprint');
}
function classificacaoTela(circ, modo) {
  const f = G.fds, p = piloto(G.pilotoId), setup = f.setup, ac = f.acertos || {}, sprint = modo === 'sprint';
  const tit = sprint ? 'Classificação da sprint' : 'Classificação';
  const expl = modo === 'unica' ? `<p class="nota">Esta sessão define o grid da corrida principal (a pole vale ${PONTOS_CAT[G.cat].pole} pontos). A sprint larga com os ${INVERTE[G.cat]} primeiros em ordem invertida.</p>`
    : sprint ? '<p class="nota">Fim de semana com sprint: esta sessão define só o grid da sprint. A classificação do GP vem depois dela.</p>' : '';
  tela(`${guiaHTML('quali')}<section class="painel largo"><span class="k">${tit} · ${esc(circ.gp)}</span><h2>${tit}</h2>
    <p>O acerto ficou ${setup > 0.85 ? '<b>muito bom</b>' : setup > 0.7 ? '<b>bom</b>' : setup > 0.6 ? 'razoável' : '<b>ruim</b>'}${ac.asa === undefined ? '' : ac.asa ? ' (a asa estava certa' : ' (a asa não era a ideal'}${ac.asa === undefined ? '' : ac.bal ? ', o balanço também)' : ', o balanço não)'}.</p>
    <p class="nota">${esc(textoFormato(G.cat, circ.id, sprint))}</p>${expl}
    <div class="acoes"><button class="bt am grande" id="qVivo" type="button">Assistir à classificação ao vivo<small>você decide quando ${esc(p.sob)} sai do box e acompanha a volta setor por setor</small></button></div>
    <details class="q-rapida"><summary>Prefere resolver numa volta só?</summary>
      <div class="acoes"><button class="bt cl" id="qLim" type="button">Volta no limite<small>ganha uns décimos, mas pode errar</small></button><button class="bt cl" id="qSeg" type="button">Volta limpa<small>sem risco</small></button></div></details></section>`);
  const vai = (ids, tempos) => {
    registraPole(ids, sprint);
    if (sprint) { f.gSprint = ids; f.tempos.sprint = tempos; }
    else {
      f.gPrincipal = ids; f.tempos.principal = tempos;
      if (modo === 'unica') { f.gSprint = inverteGrid(ids, INVERTE[G.cat]); f.pole = ids[0]; addPts(G.temp, ids[0], PONTOS_CAT[G.cat].pole); }
    }
    salva();
    telaGrid(circ, modo === 'principal' ? 'principal' : 'sprint');
  };
  const rapida = ult => { const g = gridDe(setup, ult), ids = g.map(x => x.p.id); gastaJogosQuali(f, circ, modo, ids.indexOf(G.pilotoId) + 1); vai(ids, Object.fromEntries(g.map(x => [x.p.id, x.t - g[0].t]))); };
  $('#qLim').onclick = () => rapida('limite'); $('#qSeg').onclick = () => rapida('segura');
  $('#qVivo').onclick = () => evento('quali-ao-vivo') || telaQuali({ cat: G.cat, circ, setup, meu: G.pilotoId, sprint, jogos: jogosFds(f, circ) }, r => vai(r.ids, r.tempos));
}
function telaGrid(circ, tipo) {
  const f = G.fds, ids = tipo === 'sprint' ? f.gSprint : f.gPrincipal, p = piloto(G.pilotoId), pos = ids.indexOf(G.pilotoId) + 1;
  const inv = tipo === 'sprint' && G.cat !== 'mundial', tempos = inv ? null : f.tempos[tipo];
  const nome = tipo === 'sprint' ? 'sprint' : G.cat === 'mundial' ? 'GP' : 'corrida principal';
  const L = tipo === 'sprint' ? voltasSprint(G.cat, circ) : voltasDe(G.cat, circ), tab = PONTOS_CAT[G.cat][tipo === 'sprint' ? 'sprint' : 'principal'];
  const notas = [];
  if (inv) notas.push(`Os ${INVERTE[G.cat]} primeiros da classificação largam em ordem invertida.`);
  if (f.pole && G.cat !== 'mundial') notas.push(`Pole da corrida principal: ${nomeP(piloto(f.pole))} (+${PONTOS_CAT[G.cat].pole} pontos)${tipo === 'sprint' ? `; ${esc(p.sob)} larga em ${f.gPrincipal.indexOf(G.pilotoId) + 1}º no domingo` : ''}.`);
  const js = jogosFds(f, circ), recJ = largadaRecomendada(G.cat, circ, js, tipo === 'sprint');
  // uma opção por composto e estado (novo ou o usado menos gasto)
  const ops = compostos(G.cat, circ).slice().reverse().flatMap(pn => { const nv = melhorJogo(js, pn, null, true), us = jogosDe(js, pn).filter(j => j.uso > 0).sort((a, b) => a.uso - b.uso)[0]; return [nv, us].filter(Boolean); });
  notas.push(`${L} voltas · pontos para os ${tab.length} primeiros (${tab.join('-')})${PONTOS_CAT[G.cat].vr ? ' e 1 pela volta mais rápida dentro do top 10' : ''}${tipo === 'sprint' ? ' · sem parada obrigatória' : ''}.`);
  tela(`${guiaHTML('grid')}<section class="painel largo"><span class="k">${tipo !== 'sprint' && G.cat === 'mundial' ? 'Grid do GP' : 'Grid da ' + nome} · ${esc(circ.gp)}</span><h2>${esc(p.sob)} larga em ${pos}º</h2>
    ${notas.map(n => `<p class="nota">${esc(n)}</p>`).join('')}
    ${meteoHTML(circ, tipo === 'sprint')}
    <fieldset class="larg-pn"><legend>Pneu de largada</legend>
      <p class="nota">Jogos que sobraram: ${resumoJogos(G.cat, circ, js).map(r => `${r.total} ${PNEUS[r.pn].nome.toLowerCase()}${r.total > 1 ? 's' : ''} (${r.novos} novo${r.novos === 1 ? '' : 's'})`).join(' · ') || 'nenhum'}.</p>
      <div class="larg-ops">${ops.map((j, i) => `<label class="larg-op${j.id === recJ?.id ? ' rec' : ''}"><input type="radio" name="largPn" value="${j.id}" ${j.id === (recJ || ops[0]).id ? 'checked' : ''}><span class="pn ${j.pn}">${pnL(j.pn)}</span><span><b>${PNEUS[j.pn].nome} ${j.uso === 0 ? 'novo' : `usado (${pctUso(G.cat, circ, j)}% gasto)`}</b><small>aguenta ~${Math.max(1, Math.round(vidaPneu(G.cat, circ, j.pn) - j.uso))} de ${L} voltas${j.id === recJ?.id ? ' · recomendado' : ''}</small></span></label>`).join('')}</div>
      <p class="nota">${tipo === 'sprint' ? 'Na sprint não há parada obrigatória: o ideal é um pneu que aguente a prova inteira.' : CATS[G.cat].obrig ? 'Na corrida principal você vai ter que parar e usar o outro composto.' : 'Sem parada obrigatória: dá para ir até o fim se o pneu aguentar.'} Os jogos que você gastar aqui não voltam no resto do fim de semana.</p>
    </fieldset>
    <ol class="grid-q">${ids.map((id, i) => { const x = piloto(id); return `<li class="${id === G.pilotoId ? 'meu' : x.eq === G.eqId ? 'comp' : ''}"><b>${i + 1}</b><i style="background:${equipe(x.eq).cor}"></i><span>${esc(nomeP(x))}<small>${esc(equipe(x.eq).nome)}</small></span><em>${tempos ? (i ? '+' + tempos[id].toFixed(3).replace('.', ',') : 'pole') : inv && i < INVERTE[G.cat] ? `${INVERTE[G.cat] - i}º na classif.` : ''}</em></li>`; }).join('')}</ol>
    <fieldset class="dur-ops"><legend>Duração da corrida ao vivo (em 1x)</legend>${Object.entries({ curta: 'Curta', normal: 'Normal', longa: 'Longa' }).map(([k, n]) => `<label><input type="radio" name="dur" value="${k}" ${opcoes().duracao === k ? 'checked' : ''}> ${n} <small>~${Math.max(1, Math.round(DUR_CORRIDA[G.cat] * FATOR_DUR[k] * (tipo === 'sprint' ? 0.5 : 1) / 60))} min</small></label>`).join('')}<small class="nota">Dá para acelerar a qualquer momento (2x, 4x, 8x). A câmera lenta automática desacelera no safety car, na janela de box, na chuva e nas últimas voltas.</small></fieldset>
    <div class="acoes"><button class="bt am grande" id="btLarga" type="button">Luzes apagadas: largar ${tipo === 'sprint' ? 'a sprint' : G.cat === 'mundial' ? 'o GP' : 'a corrida principal'}!</button></div></section>`);
  $('#btLarga').onclick = () => { const du = document.querySelector('[name=dur]:checked'); if (du) opcoes().duracao = du.value; const sel = document.querySelector('[name=largPn]:checked'); f.largadaJogo = sel ? sel.value : recJ && recJ.id; salva(); largaCorrida(circ, tipo); };
}
function largaCorrida(circ, tipo) {
  const f = G.fds, sprint = tipo === 'sprint', ids = sprint ? f.gSprint : f.gPrincipal;
  const S = novaCorrida(cfgCorrida(f, circ, ids, sprint));
  S.grid = ids.indexOf(G.pilotoId) + 1; S.exp = sprint ? Math.round((esperado(G.pilotoId) + S.grid) / 2) : esperado(G.pilotoId);
  corridaAoVivo(S, S => { salva(); telaResultado(S); });
}
// configuração da corrida com o jogo de pneus escolhido para a largada
function cfgCorrida(f, circ, ids, sprint) {
  const js = jogosFds(f, circ), j = js.find(x => x.id === f.largadaJogo && !x.fora) || largadaRecomendada(G.cat, circ, js, sprint);
  f.largadaJogo = null;
  return { cat: G.cat, circ, grid: ids, setup: f.setup, largada: j ? j.pn : compostos(G.cat, circ).slice(-1)[0], usoIni: j ? j.uso : 0, jogoId: j ? j.id : null, jogos: js, meu: G.pilotoId, comp: companheiros()[0], clima: climaRodada(circ, sprint), sprint, duracao: opcoes().duracao };
}
function simulaRapido(circ) {
  let f = fdsAtual(circ);
  if (!f) {
    const setup = clamp(0.62 + G.eng.st.acerto * 0.05 + rnd(-0.08, 0.08), 0, 1);
    f = G.fds = { rodada: G.temp.rodada, circ: circ.id, setup, acertos: {}, tempos: {} };
  }
  jogosFds(f, circ);
  const larg = (ids, sprint) => novaCorrida(cfgCorrida(f, circ, ids, sprint));
  if (G.cat !== 'mundial' && !f.gPrincipal) { const ids = gridDe(f.setup, 'segura').map(x => x.p.id); f.gPrincipal = ids; f.gSprint = inverteGrid(ids, INVERTE[G.cat]); f.pole = ids[0]; addPts(G.temp, ids[0], PONTOS_CAT[G.cat].pole); gastaJogosQuali(f, circ, 'unica', ids.indexOf(G.pilotoId) + 1); registraPole(ids, false); }
  let nota = '';
  if (temSprint(G.cat, circ.id) && !f.sprintFeito) {
    if (!f.gSprint) { f.gSprint = gridDe(f.setup, 'segura').map(x => x.p.id); gastaJogosQuali(f, circ, 'sprint', f.gSprint.indexOf(G.pilotoId) + 1); registraPole(f.gSprint, true); }
    const S1 = larg(f.gSprint, true); simulaInteira(S1);
    const r = classificacao(S1), c = S1.carros.find(x => x.meu), pos = c.dnf ? 0 : r.ordem.indexOf(c) + 1;
    registraResultado(circ.id, r.ordem.map(x => x.id), r.dnf.map(x => x.id), { meu: { pos, grid: f.gSprint.indexOf(G.pilotoId) + 1 }, vr: S1.melhorVolta.id }, 'sprint');
    registraEstat(S1, c, pos);
    f.sprintFeito = true; f.notaSprint = pos ? `Na sprint, ${pos}º lugar.` : 'Na sprint, abandono.';
  }
  if (!f.gPrincipal) { f.gPrincipal = gridDe(f.setup, 'segura').map(x => x.p.id); gastaJogosQuali(f, circ, 'principal', f.gPrincipal.indexOf(G.pilotoId) + 1); registraPole(f.gPrincipal, false); }
  const S = larg(f.gPrincipal, false);
  S.exp = esperado(G.pilotoId); S.grid = f.gPrincipal.indexOf(G.pilotoId) + 1; S.simulada = 1;
  simulaInteira(S);
  telaResultado(S);
}

/* ---------- resultado ---------- */
function telaResultado(S) {
  avisos = avisos.filter(a => a);
  const { ordem, dnf } = classificacao(S), c = S.carros.find(x => x.meu);
  const pos = c.dnf ? 0 : ordem.indexOf(c) + 1, exp = S.exp;
  const circ = S.circ;
  // efeitos da corrida
  const dif = c.dnf ? -6 : exp - pos;
  const kS = S.sprint ? 0.5 : 1, tipo = S.sprint ? 'sprint' : 'principal', tabP = PONTOS_CAT[G.cat][tipo];
  mexeResp(Math.round((clamp(Math.round(dif * 0.9), -6, 7) - (c.dnf === 'quebra' && c.estoura ? 4 : 0)) * kS), c.dnf ? 'abandono' : dif >= 0 ? 'resultado acima do esperado' : 'resultado abaixo do esperado');
  mexeRep((clamp(dif * 0.25, -1.5, 2) + (pos === 1 ? 1.5 : pos && pos <= 3 ? 0.6 : 0)) * (dif > 0 ? 1 - G.eng.rep / 125 : 1) * (CATS[G.cat].nivel === 1 ? 1 : 1.3) * kS, pos === 1 ? 'vitória' : pos && pos <= 3 ? 'pódio' : 'desempenho');
  if (pos && pos <= 3 && piloto(G.pilotoId).temp === 'carismatico') mexeRep(0.8, 'seu piloto carismático virou assunto na imprensa');
  mexeAfin(c.id, Math.round((clamp(Math.round(dif * 0.5), -4, 3) + (pos && pos <= 3 ? 1 : 0) - (afin(c.id) > 85 ? 1 : 0)) * kS), S.sprint ? 'resultado da sprint' : 'resultado da corrida');
  const salCorrida = S.sprint ? 0 : G.contrato.sal / CATS[G.cat].corridas, bonus = !S.sprint && pos && pos <= 3 ? G.contrato.bonus : 0;
  G.eng.ganhos += salCorrida + bonus; G.eng.xp += S.sprint ? 4 : 10;
  if (!S.sprint) { G.eng.corridas++; if (pos === 1) G.eng.vit++; if (pos && pos <= 3) G.eng.pod++; }
  registraEstat(S, c, pos);
  if (S.melhorVolta.id) { /* registrado na tabela */ }
  registraResultado(circ.id, ordem.map(x => x.id), dnf.map(x => x.id), { meu: { pos, grid: S.grid }, vr: S.melhorVolta.id }, tipo);
  const f = G.fds, nSprint = !S.sprint && f && f.notaSprint ? f.notaSprint + ' ' : '';
  if (S.sprint && f) { f.sprintFeito = true; f.notaSprint = pos ? `Na sprint, ${pos}º lugar.` : 'Na sprint, abandono.'; }
  if (!S.sprint) G.fds = null;
  G.flags.ultimoDnf = c.dnf || null;
  const ganhos = avisos.splice(0);
  const lider = ordem[0], comentario = c.dnf ? `"Não era o fim de semana. Vamos entender o que aconteceu." – ${equipe(G.eqId).chefe}` : dif >= 3 ? `"Corrida fantástica do muro. É isso que eu quero ver!" – ${equipe(G.eqId).chefe}` : dif >= 0 ? `"Fizemos o nosso trabalho." – ${equipe(G.eqId).chefe}` : `"Esperava mais. Precisamos de decisões melhores." – ${equipe(G.eqId).chefe}`;
  const tp = tabelaPilotos(), minhaPos = tp.findIndex(x => x.p.id === G.pilotoId) + 1;
  tela(`${guiaHTML('resultado')}<section class="painel largo"><span class="k">${S.sprint ? 'Sprint' : 'Resultado'} · ${esc(circ.gp)} · rodada ${S.sprint ? G.temp.rodada + 1 : G.temp.rodada} de ${G.temp.cal.length}</span>
    <h2>${c.dnf ? `${esc(c.p.sob)} abandonou` : pos === 1 ? `VITÓRIA de ${esc(c.p.sob)}!` : pos <= 3 ? `Pódio: ${esc(c.p.sob)} em ${pos}º` : `${esc(c.p.sob)} terminou em ${pos}º`}</h2>
    <p>${esc(nSprint)}Largou em ${S.grid}º · esperado: ${exp}º · ${S.decisoes} decisões no rádio${S.simulada ? ' (corrida simulada)' : ''}. ${esc(comentario)}</p>
    ${relatorioCorrida(S, c, pos)}
    <div class="duas">
      <ol class="res">${ordem.map((x, i) => `<li class="${x.meu ? 'meu' : x.id === S.comp ? 'comp' : ''}"><b>${i + 1}</b><i style="background:${x.e.cor}"></i><span>${esc(nomeP(x.p))}<small>${esc(x.e.nome)}${x.pen ? ' · +' + x.pen + 's' : ''}${S.melhorVolta.id === x.id ? ' · volta mais rápida' : ''}</small></span><em>${i < tabP.length ? '+' + tabP[i] : ''}${PONTOS_CAT[G.cat].vr && S.melhorVolta.id === x.id && i < 10 ? ' +1' : ''}</em></li>`).join('')}
        ${dnf.map(x => `<li class="dnf ${x.meu ? 'meu' : ''}"><b>–</b><i style="background:${x.e.cor}"></i><span>${esc(nomeP(x.p))}<small>${x.dnf === 'batida' ? 'batida' : 'quebra'}</small></span><em>ABAND.</em></li>`).join('')}</ol>
      <div><h3>O que mudou</h3><ul class="ganhos">${ganhos.map(g => `<li class="${g.startsWith('-') ? 'ruim' : 'bom'}">${esc(g)}</li>`).join('')}<li>${fmtDin(salCorrida + bonus)} recebidos${bonus ? ' (com bônus de pódio)' : ''}</li></ul>
        <h3>Campeonato</h3><ol class="tab">${tp.slice(0, 6).map((x, i) => `<li class="${x.p.id === G.pilotoId ? 'meu' : ''}"><b>${i + 1}</b><i style="background:${equipe(x.p.eq).cor}"></i><span>${esc(nomeP(x.p))}</span><em>${x.pts}</em></li>`).join('')}</ol>
        ${minhaPos > 6 ? `<p class="nota">${esc(c.p.sob)} é o ${minhaPos}º no campeonato.</p>` : ''}</div></div>
    <div class="acoes"><button class="bt am grande" id="btSegue" type="button">${S.sprint ? (G.cat === 'mundial' ? 'Ir para a classificação do GP' : 'Ir para a corrida principal') : 'Continuar'}</button></div></section>`);
  salva();
  $('#btSegue').onclick = () => { if (S.sprint) return fluxoFds(circ); const carta = sorteiaCarta(); if (carta) telaCarta(carta); else telaCentral(); };
}

// análise do engenheiro de dados: o que pesou no resultado e o que dava para fazer diferente
function relatorioCorrida(S, c, pos) {
  const r = S.rel; if (!r || !r.voltas.length) return '';
  const f1 = x => x.toFixed(1).replace('.', ','), nm = pn => PNEUS[pn].nome.toLowerCase(), pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const itens = [], fatores = [];
  if (c.ganhoLarg) { itens.push(`<b>Largada:</b> ${c.ganhoLarg > 0 ? 'ganhou' : 'perdeu'} ${pl(Math.abs(c.ganhoLarg), 'posição', 'posições')} na arrancada (largada ${largDe(c.p)} de 100).`); fatores.push({ p: Math.abs(c.ganhoLarg) * 2, t: c.ganhoLarg > 0 ? 'a ótima largada' : 'a largada ruim' }); }
  else itens.push('<b>Largada:</b> segurou a posição.');
  r.paradas.forEach(p => {
    itens.push(`<b>Volta ${p.volta}:</b> box, ${nm(p.de)} → ${nm(p.para)}, com o pneu a ${p.usoSaida}%${p.sc ? `; no safety car, a parada custou ~${f1(CATS[S.cat].pit * 0.45)}s a menos` : ''}${p.posAntes && p.posDepois ? `; ${p.posDepois > p.posAntes ? `caiu de ${p.posAntes}º para ${p.posDepois}º` : `voltou em ${p.posDepois}º`}` : ''}.`);
    if (p.sc) fatores.push({ p: 6, t: 'a parada barata no safety car' });
    if (p.usoSaida < 45 && !p.sc && !molhado(p.para) && !molhado(p.de)) itens.push(`<span class="nota">Essa parada veio cedo: o pneu ainda tinha ${100 - p.usoSaida}% de vida.</span>`);
  });
  if (!r.paradas.length && CATS[S.cat].obrig && !S.sprint && !c.dnf) itens.push('<b>Paradas:</b> nenhuma.');
  if (r.voltasCliff) { itens.push(`<b>Pneu acabado:</b> ${pl(r.voltasCliff, 'volta', 'voltas')} além do limite custaram ~${f1(r.perdaCliff)}s. Parar ${pl(r.voltasCliff, 'volta', 'voltas')} antes teria evitado essa perda.`); fatores.push({ p: r.perdaCliff, t: 'ficar tempo demais com o pneu acabado' }); }
  if (r.ataque || r.poupar) itens.push(`<b>Modos:</b> ${pl(r.ataque, 'volta', 'voltas')} atacando e ${pl(r.poupar, 'volta', 'voltas')} poupando.`);
  const passou = S.msgs.filter(m => m.txt.startsWith(`${c.p.sob} passa `)).length, perdeu = S.msgs.filter(m => m.txt.endsWith(` passa ${c.p.sob}.`)).length;
  itens.push(`<b>Na pista:</b> ${pl(passou, 'ultrapassagem feita', 'ultrapassagens feitas')} e ${pl(perdeu, 'sofrida', 'sofridas')}.`);
  if (passou !== perdeu) fatores.push({ p: Math.abs(passou - perdeu) * 1.5, t: passou > perdeu ? 'as ultrapassagens na pista' : 'as posições perdidas na pista' });
  if (c.melhor < 1e9 && S.melhorVolta.t < 1e9) itens.push(`<b>Ritmo:</b> melhor volta ${tempoFmt(c.melhor)}${S.melhorVolta.id === c.id ? ', a mais rápida da corrida' : `, ${f1(c.melhor - S.melhorVolta.t)}s mais lenta que a melhor da corrida`}.`);
  if (c.pen) { itens.push(`<b>Punição:</b> +${c.pen}s.`); fatores.push({ p: c.pen, t: 'a punição' }); }
  if (c.dnf) fatores.push({ p: 99, t: c.dnf === 'batida' ? 'a batida' : 'a quebra' });
  const chave = fatores.sort((a, b) => b.p - a.p)[0];
  const dec = r.decisoes.map(d => `<li>Volta ${d.volta} · ${esc((d.titulo || d.quem).replace(/[!:]+$/, ''))} → ${esc(d.escolha)}${d.rec === false ? ' <span class="nota">(diferente da sugestão dos dados)</span>' : ''}</li>`).join('');
  const n = S.carros.length, graf = r.voltas.map(v => `<i class="${r.paradas.some(p => p.volta === v.v) ? 'pit' : v.sc ? 'sc' : ''}" style="height:${Math.round((n - v.pos + 1) / n * 100)}%" title="Volta ${v.v}: ${v.pos}º"></i>`).join('');
  return `<div class="relat"><h3>Análise da corrida</h3>
    ${chave ? `<p class="chave">O que mais pesou: <b>${chave.t}</b>.</p>` : ''}
    <div class="graf" role="img" aria-label="Posição volta a volta, de ${r.voltas[0].pos}º a ${pos || 'abandono'}">${graf}</div><p class="nota">Posição volta a volta (mais alto = mais à frente; azul = parada, amarelo = safety car).</p>
    <ul>${itens.map(t => `<li>${t}</li>`).join('')}</ul>
    ${dec ? `<h4>Decisões no rádio</h4><ul>${dec}</ul>` : ''}</div>`;
}
/* ---------- paddock: decisões entre corridas ---------- */
function sorteiaCarta() {
  if (G.temp.rodada >= G.temp.cal.length) return null;
  if (R() > 0.6) return null;
  const ok = CARTAS.filter(c => !(G.flags['c_' + c.id] >= G.ano) && (!c.cond || c.cond()));
  if (!ok.length) return null;
  const c = pick(ok); G.flags['c_' + c.id] = c.repete ? 0 : G.ano;
  return c;
}
function telaCarta(c) {
  const ctx = c.ctx ? c.ctx() : {};
  tela(`<section class="painel carta"><span class="k">Paddock · entre corridas</span>
    <div class="quem"><span class="av">${esc((c.quem(ctx) || '?').slice(0, 1))}</span><div><b>${esc(c.quem(ctx))}</b><small>${esc(c.papel ? c.papel(ctx) : '')}</small></div></div>
    <p class="fala">${esc(c.txt(ctx))}</p>
    <div class="acoes col">${c.ops.map((o, i) => `<button class="bt ${i ? 'cl' : 'am'}" data-o="${i}" type="button">${esc(o.t)}</button>`).join('')}</div></section>`);
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    avisos = [];
    const r = c.ops[+b.dataset.o].f(ctx) || '';
    const lista = avisos.splice(0);
    salva();
    tela(`<section class="painel carta"><span class="k">Paddock</span><p class="fala">${esc(r)}</p>${lista.length ? `<ul class="ganhos">${lista.map(g => `<li class="${g.startsWith('-') ? 'ruim' : 'bom'}">${esc(g)}</li>`).join('')}</ul>` : ''}<div class="acoes"><button class="bt am" id="btOk" type="button">Seguir</button></div></section>`);
    $('#btOk').onclick = () => telaCentral();
  });
}
const outroPiloto = () => pick(pilotosCat(G.cat).filter(p => p.eq !== G.eqId));
const CARTAS = [
  { id: 'asa_teste', quem: () => piloto(G.pilotoId).sob, papel: () => 'seu piloto', txt: () => 'No treino livre, quero testar uma asa diferente do plano. Confia em mim?',
    ops: [{ t: 'Pode testar', f: () => { mexeAfin(G.pilotoId, 5, 'confiou nele'); if (R() < 0.45) { G.bonusAcerto = 0.08; return 'Ele achou um acerto melhor: bônus no próximo fim de semana.'; } return 'O teste não rendeu nada, mas ele gostou da confiança.'; } },
      { t: 'Segue o plano', f: () => { mexeAfin(G.pilotoId, -3, 'vetou o teste'); mexeResp(2, 'disciplina'); return 'O programa de treino seguiu como planejado.'; } }] },
  { id: 'foco_comp', cond: () => { const cp = companheiros()[0]; return cp && G.temp.rodada >= 3 && (G.temp.pts[cp] || 0) - (G.temp.pts[G.pilotoId] || 0) >= 15; },
    quem: () => equipe(G.eqId).chefe, papel: () => 'chefe da equipe', txt: () => `O ${piloto(companheiros()[0]).sob} está bem à frente no campeonato. Quero você ajudando ele também.`,
    ops: [{ t: 'Combinado, a equipe vem primeiro', f: () => { mexeResp(6, 'espírito de equipe'); mexeAfin(G.pilotoId, -6, 'se sentiu deixado de lado'); return 'O chefe gostou. Seu piloto, nem tanto.'; } },
      { t: 'Meu piloto vem primeiro', f: () => { mexeResp(-5, 'contrariou o chefe'); mexeAfin(G.pilotoId, 7, 'você bancou ele'); return 'Seu piloto soube e te agradeceu.'; } }] },
  { id: 'rival_dica', ctx: () => ({ e: equipe(outroPiloto().eq) }), quem: () => 'Engenheiro rival', papel: x => x.e.nome, txt: () => 'Ei, como vocês acertaram a traseira na última corrida? Fica entre nós.',
    ops: [{ t: 'Dá uma dica', f: () => { mexeRep(1, 'ajudou um colega'); if (R() < 0.3) { mexeResp(-8, 'vazou informação'); return 'O chefe descobriu. Não pegou bem.'; } return 'Ele ficou te devendo uma.'; } },
      { t: 'Segredo de equipe', f: () => { mexeResp(2, 'lealdade'); return 'Ele entendeu. Ou fingiu entender.'; } }] },
  { id: 'jornal', quem: () => 'Paula Antunes', papel: () => 'jornalista', txt: () => `O ${piloto(G.pilotoId).sob} merece continuar na equipe no ano que vem?`,
    ops: [{ t: '"Merece. É o melhor com quem já trabalhei."', f: () => { mexeAfin(G.pilotoId, 6, 'leu a entrevista'); mexeRep(1, 'boa entrevista'); return 'A frase rodou o paddock.'; } },
      { t: '"Ainda precisa evoluir."', f: () => { mexeAfin(G.pilotoId, -6, 'leu a entrevista'); mexeResp(3, 'sinceridade'); return 'O chefe gostou da sinceridade. O piloto não.'; } }] },
  { id: 'sondagem', ctx: () => ({ e: pick(Object.values(G.E).filter(e => e.id !== G.eqId && (e.cat === G.cat ? e.perf > equipe(G.eqId).perf : CATS[e.cat].nivel < CATS[G.cat].nivel))) }),
    cond: () => G.eng.rep >= 25, quem: x => x.e.chefe, papel: x => 'chefe da ' + x.e.nome, txt: x => `Gostamos do seu trabalho. Vamos conversar no fim do ano?`,
    ops: [{ t: 'Vamos conversar', f: x => { G.flags.sondado = x.e.id; mexeRep(2, 'está no radar'); if (R() < 0.25) { mexeResp(-6, 'a conversa vazou'); return 'A conversa vazou e seu chefe ficou sabendo.'; } return `A ${x.e.nome} vai lembrar de você no fim do ano.`; } },
      { t: 'Estou feliz aqui', f: () => { mexeResp(4, 'lealdade'); return 'Seu chefe ficou sabendo e gostou.'; } }] },
  { id: 'simulador', repete: 1, quem: () => 'Muro da equipe', papel: () => 'simulador', txt: () => 'Quer passar a noite no simulador afinando o acerto da próxima pista?',
    ops: [{ t: 'Vamos virar a noite', f: () => { G.bonusAcerto = 0.06; G.eng.xp += 5; mexeAfin(G.pilotoId, 2); return 'O carro chega mais acertado no próximo fim de semana.'; } },
      { t: 'Descansa a equipe', f: () => { mexeResp(1, 'cuidou do time'); return 'Todo mundo dormiu bem.'; } }] },
  { id: 'abalado', cond: () => G.flags.ultimoDnf === 'batida', quem: () => piloto(G.pilotoId).sob, papel: () => 'seu piloto', txt: () => 'Eu errei. Estraguei o fim de semana de todo mundo.',
    ops: [{ t: 'Conversa longa, cabeça erguida', f: () => { mexeAfin(G.pilotoId, 7, 'apoio depois da batida'); return 'Ele saiu da conversa outro.'; } },
      { t: 'Erro faz parte. Próxima.', f: () => { const t = mec(piloto(G.pilotoId)); mexeAfin(G.pilotoId, t === 'frio' ? 3 : t === 'sensivel' ? -4 : 0, 'resposta curta'); return 'Página virada.'; } }] },
  { id: 'trocar_eng', cond: () => afin(G.pilotoId) < 25 && companheiros().length, quem: () => equipe(G.eqId).chefe, papel: () => 'chefe da equipe', txt: () => `O ${piloto(G.pilotoId).sob} pediu outro engenheiro.`,
    ops: [{ t: 'Peço mais uma chance', f: () => { if (R() < 0.3 + G.eng.st.radio * 0.12) { mexeAfin(G.pilotoId, 15, 'nova chance'); return 'Vocês conversaram e decidiram tentar de novo.'; } trocaPiloto(); return `Não deu. Agora você trabalha com o ${piloto(G.pilotoId).sob}.`; } },
      { t: 'Aceito trocar de piloto', f: () => { trocaPiloto(); mexeResp(2, 'maturidade'); return `Agora você trabalha com o ${piloto(G.pilotoId).sob}.`; } }] },
  { id: 'jovem', ctx: () => { const de = ORDEM_CATS[ORDEM_CATS.indexOf(G.cat) - 1]; return { j: de ? pick(pilotosCat(de)) : outroPiloto() }; }, quem: x => nomeP(x.j), papel: x => `${x.j.idade} anos · ${CATS[x.j.cat].nome}`, txt: () => 'Pode olhar meus dados de telemetria? Quero aprender com você.',
    ops: [{ t: 'Claro, senta aqui', f: x => { mexeAfin(x.j.id, 15, 'você ajudou o jovem'); G.eng.xp += 3; return 'Quem sabe um dia vocês trabalham juntos.'; } },
      { t: 'Hoje não dá', f: () => 'Ele entendeu.' }] },
  { id: 'comp_dados', cond: () => companheiros().length, quem: () => piloto(companheiros()[0]).sob, papel: () => 'companheiro de equipe', txt: () => 'Você só passa os dados bons para o seu piloto. Isso não é equipe.',
    ops: [{ t: 'Divido tudo com você', f: () => { mexeAfin(companheiros()[0], 8, 'dividiu dados'); mexeAfin(G.pilotoId, -4, 'ciúme'); mexeResp(3, 'espírito de equipe'); return 'O clima na garagem melhorou.'; } },
      { t: 'Cada um com seu trabalho', f: () => { mexeAfin(companheiros()[0], -5); mexeAfin(G.pilotoId, 3, 'lealdade'); return 'O companheiro ficou de cara feia.'; } }] },
  { id: 'aniversario', cond: () => !piloto(G.pilotoId).real, quem: () => 'Garagem', papel: () => 'equipe', txt: () => `Hoje é aniversário do ${piloto(G.pilotoId).sob}.`,
    ops: [{ t: 'Bolo na garagem', f: () => { mexeAfin(G.pilotoId, 5, 'lembrou do aniversário'); G.eng.ganhos -= 0.3; return 'Teve até vela em forma de volante.'; } },
      { t: 'Mensagem rápida', f: () => { mexeAfin(G.pilotoId, 1); return 'Ele respondeu com um joinha.'; } }] },
  { id: 'upgrade', quem: () => equipe(G.eqId).chefe, papel: () => 'chefe da equipe', txt: () => 'A fábrica mandou peças novas. Estreamos já ou esperamos os testes?',
    ops: [{ t: 'Estreia já', f: () => { const e = equipe(G.eqId); if (R() < 0.6) { e.perf += 1.5; return 'Funcionou: o carro ficou mais rápido.'; } e.perf -= 0.8; return 'A peça não funcionou como esperado. O carro piorou um pouco.'; } },
      { t: 'Espera os testes', f: () => { equipe(G.eqId).perf += 0.6; return 'Evolução pequena, mas segura.'; } }] },
  { id: 'aumento', cond: () => G.eng.rep > 45, quem: () => 'Corredor do motorhome', papel: () => 'fofoca', txt: () => 'Você descobriu que o engenheiro do seu companheiro ganha mais do que você.',
    ops: [{ t: 'Pedir aumento ao chefe', f: () => { if (G.respeito >= 62) { G.contrato.sal = Math.round(G.contrato.sal * 1.15 / 5) * 5; mexeResp(-3, 'pediu aumento'); return `Aumento concedido: ${fmtDin(G.contrato.sal)} por ano.`; } mexeResp(-7, 'pediu aumento sem moral'); return 'O chefe disse que primeiro quer ver resultado.'; } },
      { t: 'Deixa pra lá', f: () => 'Dinheiro não é tudo. Mas ajuda.' }] },
  { id: 'promessa', cond: () => afin(G.pilotoId) >= 65 && G.temp.rodada >= G.temp.cal.length / 2, quem: () => piloto(G.pilotoId).sob, papel: () => 'seu piloto', txt: () => 'Recebi uma proposta de outra equipe. Se eu for, você vem comigo?',
    ops: [{ t: '"Se me chamarem, eu vou."', f: () => { G.flags.promessa = G.pilotoId; mexeAfin(G.pilotoId, 8, 'promessa'); if (R() < 0.3) mexeResp(-4, 'o chefe ouviu'); return 'Ele vai pedir você se trocar de equipe.'; } },
      { t: '"Meu lugar é aqui."', f: () => { mexeAfin(G.pilotoId, -4); mexeResp(4, 'lealdade'); return 'Ele respeitou, mas ficou chateado.'; } }] },
  { id: 'midia_rival', ctx: () => ({ r: outroPiloto() }), quem: () => 'Paula Antunes', papel: () => 'jornalista', txt: x => `Quer comentar a disputa entre o ${piloto(G.pilotoId).sob} e o ${x.r.sob} na última corrida?`,
    ops: [{ t: 'Defender o seu piloto', f: x => { mexeAfin(G.pilotoId, 5, 'você defendeu ele'); mexeAfin(x.r.id, -6, 'resposta na imprensa'); return 'A entrevista rendeu cliques.'; } },
      { t: 'Sem comentários', f: () => { mexeResp(2, 'discrição'); return 'O assunto morreu.'; } }] },
];
function trocaPiloto() { const cp = companheiros()[0]; if (cp) { G.pilotoId = cp; } }

/* ---------- fim de ano ---------- */
// sala de troféus: títulos e números da sua carreira, no total e por categoria
// resumo curto para a tela inicial (lê o save sem mexer no jogo atual)
function resumoTrofeus(g) {
  const est = g.eng.est || {}, soma = k => Object.values(est).reduce((a, s) => a + (s[k] || 0), 0), tt = (g.eng.titulos || []);
  const vit = g.eng.est ? soma('vit') : g.eng.vit || 0, pod = g.eng.est ? soma('pod') : g.eng.pod || 0, pole = soma('pole'), tit = tt.length;
  return `${tit} título${tit === 1 ? '' : 's'} · ${vit} vitória${vit === 1 ? '' : 's'} · ${pole} pole${pole === 1 ? '' : 's'} · ${pod} pódio${pod === 1 ? '' : 's'}`;
}
function salaTrofeus() {
  const tt = contaTitulos(), tot = totalEstat(), cats = ORDEM_CATS.slice().reverse().filter(c => G.eng.est[c] && (G.eng.est[c].gp || G.eng.est[c].spr));
  const tile = (n, rot, ouro) => `<div class="tro${ouro && n ? ' ouro' : ''}"><b>${n}</b><span>${rot}</span></div>`;
  const linha = (nome, s, tot) => `<tr${tot ? ' class="tot"' : ''}><th scope="row">${nome}</th><td>${s.gp}</td><td>${s.vit}</td><td>${s.pod}</td><td>${s.pole}</td><td>${s.vr}</td><td>${s.melhor ? s.melhor + 'º' : '–'}</td><td>${s.spr ? `${s.sprVit} / ${s.sprPod}` : '–'}</td></tr>`;
  const prim = cats.map(c => G.eng.est[c].primeira && `${CATS[c].curto}: ${esc(G.eng.est[c].primeira)}`).filter(Boolean);
  return `<h3>Sala de troféus</h3>
    <div class="trofeus">${tile(tt.pil, 'Títulos de pilotos', 1)}${tile(tt.eq, 'Títulos de equipes', 1)}${tile(tot.vit, 'Vitórias')}${tile(tot.pole, 'Poles')}${tile(tot.pod, 'Pódios')}${tile(tot.vr, 'Voltas mais rápidas')}</div>
    ${cats.length ? `<div class="scroll"><table class="est-cat"><caption class="vh">Números por categoria</caption><thead><tr><th scope="col">Categoria</th><th scope="col">GPs</th><th scope="col">Vitórias</th><th scope="col">Pódios</th><th scope="col">Poles</th><th scope="col">V. rápidas</th><th scope="col">Melhor</th><th scope="col">Sprints V/P</th></tr></thead>
      <tbody>${cats.map(c => linha(CATS[c].nome, G.eng.est[c])).join('')}${cats.length > 1 ? linha('Total', { ...tot, melhor: Math.min(...cats.map(c => G.eng.est[c].melhor || 99)) % 99 }, 1) : ''}</tbody></table></div>` : '<p class="nota">Os números aparecem depois da primeira corrida.</p>'}
    ${prim.length ? `<p class="nota">Primeira vitória · ${prim.join(' · ')}</p>` : ''}
    <p class="nota">Contam as corridas principais com o piloto que você engenheirou; sprints à parte (vitórias / pódios). Poles: grid da corrida principal${G.cat === 'mundial' || cats.includes('mundial') ? ` (na F1, mais ${tot.sprPole} da sprint)` : ''}.</p>`;
}
// resumo da evolução no fim do ano: seu piloto, quem mais subiu e quem caiu na sua categoria, e os carros
function evoFimAno(out) {
  if (!out.evolucao) return '';
  const meu = out.evolucao.find(x => x.id === G.pilotoId), cat = out.evolucao.filter(x => x.cat === out.cat && x.para !== x.de).sort((a, b) => (b.para - b.de) - (a.para - a.de));
  const linha = x => { const p = piloto(x.id), d = x.para - x.de; return `<li class="${d > 0 ? 'bom' : 'ruim'}">${esc(nomeP(p))} (${p.idade} anos): ritmo ${x.de} → ${x.para}</li>`; };
  const sobe = cat.filter(x => x.para > x.de).slice(0, 5), cai = cat.filter(x => x.para < x.de).slice(-3).reverse();
  const carros = (out.carros || []).filter(x => x.cat === out.cat).map(x => ({ ...x, d: x.para - x.de })).sort((a, b) => b.d - a.d);
  const fmt = g => (g >= 0 ? '+' : '') + g.toFixed(1).replace('.', ',');
  return `<h3>Evolução</h3>${meu ? `<p>${esc(nomeP(piloto(meu.id)))}: ${meu.de === meu.para ? `ritmo estável em <b>${meu.para}</b>` : `ritmo ${meu.de} → <b>${meu.para}</b>`}${meu.desemp > 0.3 ? ', impulsionado pela boa temporada' : meu.desemp < -0.3 ? ', freado por uma temporada abaixo do esperado' : ''}.</p>` : ''}
    <div class="duas"><div><h4>Quem mais evoluiu</h4><ul class="ganhos">${sobe.map(linha).join('') || '<li>Ninguém subiu.</li>'}</ul>${cai.length ? `<h4>Quem caiu</h4><ul class="ganhos">${cai.map(linha).join('')}</ul>` : ''}</div>
    <div><h4>Carros no ano (${CATS[out.cat].curto})</h4><ul class="ganhos">${carros.map(x => `<li class="${x.d > 0 ? 'bom' : x.d < 0 ? 'ruim' : ''}">${esc(equipe(x.id).nome)}: ${fmt(x.d)}</li>`).join('')}</ul></div></div>`;
}
// seu piloto subiu de categoria: ele chamou você ou não
function subidaMeu(out) {
  const s = out.subiuMeu; if (!s) return '';
  const p = piloto(s.id), e = equipe(s.para);
  return `<div class="novid subida" role="status"><p><b>${esc(p.sob)} subiu</b> para a ${CATS[e.cat].nome} pela ${esc(e.nome)}${equipe(s.de) && equipe(s.de).nome === e.nome ? ', a mesma equipe' : ''}. ${out.convite ? 'A amizade de vocês pesou: ele pediu à equipe para levar você junto. A proposta está entre as ofertas.' : `A amizade (afinidade ${afin(p.id)}) ainda não era forte o bastante para ele pedir você. Com afinidade alta, o piloto que sobe leva o engenheiro.`}</p></div>`;
}
function telaFimAno() {
  evento('temporada-concluida');
  const out = G.fimAno || (G.fimAno = fimTemporada());
  // meta do chefe
  if (!out.metaAplicada) { out.metaAplicada = 1; const meta = metaChefe(); mexeResp(out.posEquipe <= meta ? 8 : -(out.posEquipe - meta) * 3, out.posEquipe <= meta ? 'meta do chefe cumprida' : 'meta do chefe não cumprida'); out.avisos = avisos.splice(0); salva(); }
  const camp = c => { const x = out.tabelas[c].pilotos[0], eq = equipe((out.campeoes && out.campeoes[c] && out.campeoes[c].eq) || x?.p.eq); return x ? `${nomeP(x.p)}${eq ? ` (${eq.nome})` : ''}` : '–'; };
  tela(`<section class="painel largo"><span class="k">Fim da temporada ${out.ano}</span>
    <h2>${out.posPiloto === 1 ? `CAMPEÃO! ${esc(piloto(G.pilotoId).sob)} levou o título` : `${esc(piloto(G.pilotoId).sob)} terminou em ${out.posPiloto}º`}</h2>
    <p>Sua equipe foi a ${out.posEquipe}ª entre as equipes da ${CATS[out.cat].nome}.</p>
    <dl class="resumo">${ORDEM_CATS.slice().reverse().map(c => `<dt>Campeão ${CATS[c].nome}</dt><dd>${esc(camp(c))}</dd>`).join('')}</dl>
    ${out.avisos && out.avisos.length ? `<ul class="ganhos">${out.avisos.map(g => `<li class="${g.startsWith('-') ? 'ruim' : 'bom'}">${esc(g)}</li>`).join('')}</ul>` : ''}
    <h3>Evolua como engenheiro</h3><p class="nota">Você tem <b id="pts">${G.eng.pontosSkill}</b> ponto(s). Cada ponto vale meia estrela.</p>
    <div class="evol">${[['acerto', 'Acerto', 'leitura do piloto e qualidade do acerto'], ['estrategia', 'Estratégia', 'previsão do tempo, radar de chuva e dica nas decisões'], ['radio', 'Rádio', 'ganha afinidade mais rápido e perde menos']].map(([k, n, d]) => `<div><b>${n}</b> ${estrelas(G.eng.st[k])}<small>${d}</small><button class="bt mini am" data-sk="${k}" type="button" ${G.eng.pontosSkill && G.eng.st[k] < 5 ? '' : 'disabled'}>+½ estrela</button></div>`).join('')}</div>
    ${evoFimAno(out)}
    ${subidaMeu(out)}
    <h3>Mercado de pilotos</h3><ul class="news">${out.mercado.slice(0, 14).map(n => `<li>${esc(n)}</li>`).join('') || '<li>Mercado calmo.</li>'}</ul>
    <div class="acoes"><button class="bt am grande" id="btProp" type="button">${out.ano >= ANO_FINAL ? 'Ver o legado' : 'Ver propostas'}</button></div></section>`);
  document.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { if (G.eng.pontosSkill > 0) { G.eng.st[b.dataset.sk] = Math.min(5, G.eng.st[b.dataset.sk] + 0.5); G.eng.pontosSkill--; salva(); telaFimAno(); } });
  $('#btProp').onclick = () => { if (out.ano >= ANO_FINAL) { G.ano = out.ano + 1; G.encerrada = 1; salva(); return telaLegadoCarreira(); } telaPropostas(out.ofertas, false, out); };
}
