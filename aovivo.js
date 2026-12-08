/* ===================== CORRIDA AO VIVO: pista, torre, rádio e controles ===================== */
function corridaAoVivo(S, aoFim) {
  const c0 = S.carros.find(c => c.meu), circ = S.circ;
  window.scrollTo({ top: 0 });
  document.body.classList.add('corrida-on');
  document.body.classList.toggle('espectador', !!S.espectador);
  const pnL = letraPneu, opsBox = compostos(S.cat, circ).concat(chuvasDe(S.cat));
  $('#tela').innerHTML = `<section class="corrida" aria-label="Corrida ao vivo">
    <div class="c-topo">
      <div class="c-tit"><span class="k">${esc(circ.gp)} · ${S.sprint ? 'Sprint' : G.cat === 'mundial' ? esc(circ.pista) : 'Corrida principal'}</span><b id="cVolta">Largada</b></div>
      <div class="c-chips"><button type="button" class="chip met-tog" id="cClima" aria-expanded="false" aria-controls="cMeteo" title="Abrir a meteorologia">Seco</button><span class="chip sc oculto" id="cSC">SAFETY CAR</span><span class="chip pitc oculto" id="cPit" aria-live="polite"></span><span class="chip lento oculto" id="cLento"></span></div>
      <div class="c-vel" role="group" aria-label="Velocidade">${[1, 2, 4, 8].map(v => `<button type="button" class="bt mini" data-v="${v}" aria-pressed="${v === 1}">${v}x</button>`).join('')}
        <label class="q-lenta" title="Desacelera sozinho no safety car, na janela de box, na chuva e nas últimas voltas"><input type="checkbox" id="cAutoLento" ${opcoes().lento ? 'checked' : ''}> câmera lenta nos momentos-chave</label>
        <button type="button" class="bt mini cl r-tog" id="cRadio" aria-pressed="${RADIO.on}">Rádio por voz</button><button type="button" class="bt mini cl" id="cPula">Pular para o fim</button>${document.fullscreenEnabled ? '<button type="button" class="bt mini cl" id="cFull">Tela cheia</button>' : ''}</div>
    </div>
    <div class="c-corpo">
      <div class="c-pista">
        <div class="c-ctrl" id="cCtrl">
          <span class="c-pos" id="cPos">P–</span>
          <span class="c-pn" id="cPn"></span>
          <div class="seg" role="group" aria-label="Modo do motor">${Object.entries(MODOS).map(([k, m]) => `<button type="button" class="bt mini" data-modo="${k}" aria-pressed="false">${m.nome}</button>`).join('')}</div>
          ${micMiniHTML()}<div class="c-boxw"><button type="button" class="bt mini am" id="cBox">BOX</button>
            <div class="m-box oculto" id="cBoxOp" role="menu">${opsBox.map(p => `<button type="button" class="bt mini" role="menuitem" data-pn="${p}"><span class="pn ${p}">${pnL(p)}</span> ${PNEUS[p].nome} <small data-pninfo>~${Math.round(vidaPneu(S.cat, circ, p))} voltas</small></button>`).join('')}</div></div>
        </div>
        <div class="c-tela"><canvas id="cCv" role="img" aria-label="Pista com a posição de todos os carros"></canvas><div class="c-band oculto" id="cBand"></div></div>
        <div class="c-meteo oculto" id="cMeteo" role="region" aria-label="Meteorologia"></div>
        <div class="c-hud" id="cHud"></div>
      </div>
      <aside class="c-lado">
        <div class="c-torre"><div class="t-cab"><span>Pos</span><span>Piloto</span><span>Dif.</span><span>Pneu</span></div><ol id="cTorre"></ol><p class="c-vr" id="cVR"></p></div>
        <div class="c-radio"><h3>Rádio e pista</h3>${barraRadioHTML('cRb')}<ol id="cFeed" aria-live="polite"></ol></div>
      </aside>
    </div>
    <div class="c-dec oculto" id="cDec" role="dialog" aria-modal="false" aria-labelledby="cDecT"></div>
  </section>`;
  const cv = $('#cCv'), ctx = cv.getContext('2d'), W = 640, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
  const pi = pista(circ), BOXD = pi.box * (pi.larg / 2 + 5), CL = Math.max(9, Math.min(13, pi.larg * 0.9)), CW = CL * 0.52;
  // largada: as cinco luzes acendem uma a uma e apagam; a arrancada roda em câmera lenta
  let luzes = window.__VEL === 0 || S.voltaLider > 0 ? null : { t0: null, hold: rnd(0.5, 1.5), n: 0 }, apagou = 0, pausaGuia = false;
  const posTorre = new Map(), mudouTorre = new Map();
  // grafismo no estilo da transmissão: ultrapassagens do seu piloto, safety car, volta mais rápida e chuva
  let grafAte = 0;
  function grafismo(m) {
    if (!OPJ.grafismos || window.__VEL === 0) return;
    const meu = c0.p.sob, t = m.txt;
    let tag = '', cor = '#ffb000', sub = '';
    if (m.tipo === 'sc') { tag = 'SC'; cor = '#ffd21f'; }
    else if (/volta mais rápida/i.test(t)) { tag = 'VMR'; cor = '#a35bf0'; }
    else if (m.tipo === 'chuva') { tag = 'CHUVA'; cor = '#3d9df5'; }
    else if (t.startsWith(meu + ' passa')) { tag = 'ULTRAPASSAGEM'; cor = '#29c46f'; }
    else if (t.includes(' passa ' + meu)) { tag = 'PERDEU POSIÇÃO'; cor = '#e5322a'; }
    else return;
    const tela = document.querySelector('.c-tela'); if (!tela) return;
    tela.querySelector('.grafismo')?.remove();
    const g = document.createElement('div'); g.className = 'grafismo'; g.style.setProperty('--gc', cor); g.style.setProperty('--gc2', cor);
    g.innerHTML = `<span class="g-tag">${tag}</span><span class="g-txt">${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>`;
    tela.appendChild(g); grafAte = performance.now() + 2800;
    setTimeout(() => { if (performance.now() >= grafAte - 50) { g.classList.add('sai'); setTimeout(() => g.remove(), 420); } }, 2800);
  }
  let vel = 1, vivo = true, pausa = null, pausaRadio = false, escolheAtual = null, tPrev = performance.now(), ultDom = 0, nMsg = 0, chuvaGotas = Array.from({ length: 70 }, () => [Math.random() * W, Math.random() * H]);
  document.querySelectorAll('.c-vel [data-v]').forEach(b => b.onclick = () => { vel = +b.dataset.v; document.querySelectorAll('.c-vel [data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#cPula').onclick = () => { if (pausa) return; luzes = null; vivo = false; simulaInteira(S); termina(); };
  const termina = () => { vivo = false; radioFim(); if (!S.penAplicada) { S.penAplicada = 1; if (!corridaAcabou(S)) simulaInteira(S); else penalidades(S); } desenha(); dom(); aoFim(S); };

  const c = c0;
  document.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { c.modo = b.dataset.modo; c.modoAte = 0; S.recalc = 0; painelMeu(); });
  $('#cBox').onclick = () => { if (c.boxPara) { c.boxPara = null; msg(S, 'Você: Cancela o box, fica na pista.', 'eu', true); painelMeu(); } else $('#cBoxOp').classList.toggle('oculto'); };
  document.querySelectorAll('[data-pn]').forEach(b => b.onclick = () => { c.boxPara = b.dataset.pn; $('#cBoxOp').classList.add('oculto'); msg(S, `Você: Box, box! ${PNEUS[c.boxPara].nome} na próxima volta.`, 'eu', true); painelMeu(); });
  if (!window.__bbFechaBox) { window.__bbFechaBox = 1; document.addEventListener('click', ev => { const op = $('#cBoxOp'); if (op && !op.classList.contains('oculto') && !ev.target.closest('.c-boxw')) op.classList.add('oculto'); }); }
  if ($('#cFull')) {
    $('#cFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { $('#cFull').remove(); }); };
    document.onfullscreenchange = () => { const b = $('#cFull'); if (b) b.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; };
  }
  /* ---------- rádio por voz ---------- */
  let rPneu = c.pneu, rIdade = 0, rUlt = 0, rFim = false, rLider = false, rMsg = S.msgs.length;
  const pts = PONTOS_CAT[S.cat][S.sprint ? 'sprint' : 'principal'].length;
  function ligaRadio(raiz) { ligaBarraRadio(raiz, { texto: radioTexto, aviso: t => { msg(S, t, 'ruim'); dom(); }, pausa: on => { pausaRadio = on; tPrev = performance.now(); } }); }
  // tudo o que o piloto e o muro dizem aparece no rádio com o nome de quem falou
  function fala(txt, quem = 'piloto', prio = false) { msg(S, quem === 'piloto' ? `${c.p.sob}: “${txt}”` : `Muro: ${txt}`, quem === 'piloto' ? 'pil' : 'info', quem === 'piloto'); falaRadio(txt, quem, c.p, prio); }
  function radioTexto(txt) {
    msg(S, `Você: “${txt}”`, 'eu', true);
    if (pausa && escolheAtual) {
      const i = escolheOpcao(txt, pausa.ops);
      if (i < 0) { fala(respostaR('naoEntendi', c.p)); msg(S, `Não entendi. Diga uma das opções (${pausa.ops.map((o, k) => `${k + 1}: ${o.t.replace(/["“”]/g, '')}`).join(' · ')}).`, 'ruim'); dom(); return; }
      const o = pausa.ops[i].t;
      fala(respostaR(/^Box/.test(o) ? 'box' : /ataque|máximo/i.test(o) ? 'ataque' : /Poupar/.test(o) ? 'poupar' : 'ok', c.p));
      return escolheAtual(i);
    }
    if (c.dnf || c.fim) { fala('A corrida já acabou para nós.', 'muro'); dom(); return; }
    const it = intencaoCorrida(txt), ord = ordemAtual(S), pos = ord.indexOf(c) + 1, fr = ord[pos - 2], tr = ord[pos], resta = S.L - c.volta;
    if (it.tipo === 'box') {
      let pn = it.pn || pneuSugerido(), nota = '';
      if (S.cat === 'base' && !molhado(pn) && pn !== S.circ.compF3) { nota = ` Na F3 só temos o ${PNEUS[S.circ.compF3].nome.toLowerCase()} nesta etapa.`; pn = S.circ.compF3; }
      else if (molhado(pn) && !chuvasDe(S.cat).includes(pn)) { const alt = chuvasDe(S.cat)[0]; nota = ` Na ${CATS[S.cat].curto} não tem intermediário: vamos de pneu de chuva.`; pn = alt; }
      else if (!compostos(S.cat, S.circ).includes(pn) && !molhado(pn)) { const alt = pneuSugerido(); nota = ` Não temos ${PNEUS[pn].nome.toLowerCase()} nesta etapa: vamos de ${PNEUS[alt].nome.toLowerCase()}.`; pn = alt; }
      else if (!temJogo(S, c, pn)) { const alt = pneuSugerido(); nota = ` Não sobrou jogo de ${PNEUS[pn].nome.toLowerCase()}: vamos de ${PNEUS[alt].nome.toLowerCase()}.`; pn = alt; }
      c.boxPara = pn; msg(S, `Box chamado: ${PNEUS[pn].nome.toLowerCase()} na próxima volta.`, '', true);
      if (nota) fala(nota.trim(), 'muro'); fala(respostaR('box', c.p));
    } else if (it.tipo === 'cancela') {
      if (c.boxPara) { c.boxPara = null; msg(S, 'Box cancelado.', '', true); fala(respostaR('cancela', c.p)); } else fala('Não tinha box chamado. Sigo na pista.');
    } else if (it.tipo === 'modo') {
      c.modo = it.modo; c.modoAte = 0; S.recalc = 0; msg(S, `Modo ${MODOS[it.modo].nome.toLowerCase()}.`, '', true); fala(respostaR(it.modo, c.p));
    } else if (it.tipo === 'info') {
      const dz = desgaste(S, c), dg = (a, b) => (a.dist - b.dist) * S.T;
      let t = '', quem = 'muro';
      if (it.sobre === 'pneu') { t = sentimentoPneu(dz); quem = 'piloto'; msg(S, `Telemetria: pneu ${PNEUS[c.pneu].nome.toLowerCase()} com ${c.idade} voltas, desgaste ${dz}%.`, ''); }
      else if (it.sobre === 'gap') t = `${fr ? `À frente, ${fr.p.sob}, a ${segTxt(dg(fr, c))}.` : 'Estamos liderando.'}${tr && !tr.dnf ? ` Atrás, ${tr.p.sob}, a ${segTxt(dg(c, tr))}.` : ''}`;
      else if (it.sobre === 'pos') t = `Estamos em P${pos}. Faltam ${resta} voltas.`;
      else if (it.sobre === 'voltas') t = resta <= 1 ? 'Última volta!' : `Faltam ${resta} voltas.`;
      else { t = textoPrevisao(S); if ((S.chuva || 0) >= 0.05 && !molhado(c.pneu)) t += ' E estamos de pneu liso.'; }
      fala(t, quem);
    } else if (it.tipo === 'elogio') {
      fala(respostaR('elogio', c.p));
      if ((S.rElogio || 0) < 2 && c.volta - (S.rElogioV ?? -99) >= 5) { S.rElogio = (S.rElogio || 0) + 1; S.rElogioV = c.volta; mexeAfin(c.id, mec(c.p) === 'sensivel' ? 3 : 2, 'apoio no rádio'); }
    } else { fala(respostaR('naoEntendi', c.p)); msg(S, `Não entendi. Exemplos: ${DICA_CORRIDA}.`, 'ruim'); }
    dom();
  }
  function pneuSugerido() {
    const resta = S.L - c.volta, precisa = S.obrig && c.usados.size < 2 && !usouChuva(c) && S.w < 0.2;
    if (S.w > 0.3) return pneuChuva(S);
    const cs = compostos(S.cat, S.circ).filter(p => temJogo(S, c, p)), o = cs.filter(p => vidaPneu(S.cat, S.circ, p) >= resta * 0.92 && !(precisa && c.usados.has(p)));
    return o.length ? o[o.length - 1] : (precisa && cs.find(p => !c.usados.has(p))) || cs[0] || compostos(S.cat, S.circ)[0];
  }
  // momentos-chave: a corrida desacelera sozinha para você decidir com calma
  let scAntes = false, chuvaAntes = false, gastoAvisado = -1;
  function marcaMomento(motivo, voltas = 1.2) { S.lentoAte = Math.max(S.lentoAte || 0, S.t + S.T * voltas); S.lentoMotivo = motivo; }
  function momento() {
    if (c.dnf || c.fim || S.fimLider) return null;
    if (S.L - c.volta <= 2 && S.voltaLider >= 1) return 'últimas voltas';
    return S.t < (S.lentoAte || 0) ? S.lentoMotivo : null;
  }
  function vigiaMomentos() {
    if (S.sc && !scAntes) marcaMomento('safety car', 1.5); scAntes = !!S.sc;
    const chove = S.w > 0.15; if (chove && !chuvaAntes) marcaMomento('chuva', 1.5); chuvaAntes = chove;
    if (desgaste(S, c) >= 70 && gastoAvisado !== c.pits && S.L - c.volta > 3) { gastoAvisado = c.pits; marcaMomento('janela de box', 1.5); }
    const m = momento(), el = $('#cLento'), on = !!m && $('#cAutoLento').checked;
    el.classList.toggle('oculto', !on); el.textContent = on ? `Câmera lenta: ${m}` : '';
  }
  $('#cAutoLento').onchange = ev => { opcoes().lento = ev.target.checked; salva(); };
  // o muro avisa quando o carro logo à frente, o de trás ou o companheiro vão para o box
  const pitsAntes = Object.fromEntries(S.carros.map(x => [x.id, x.pits]));
  let ordAntes = null;
  function alertaBox(ord) {
    const ref = ordAntes || ord, m0 = ref.indexOf(c);
    for (const x of S.carros) {
      if (x.pits > pitsAntes[x.id] && !x.meu && !c.dnf && !c.fim && !S.fimLider) {
        const i0 = ref.indexOf(x), pn = PNEUS[x.pneu].pl, velho = c.idade >= 6, resta = S.L - c.volta;
        const rel = i0 === m0 - 1 ? 'frente' : i0 === m0 + 1 ? 'tras' : x.id === S.comp ? 'comp' : null;
        if (rel) marcaMomento('janela de box', 1.2);
        if (rel === 'frente') fala(`${x.p.sob}, logo à frente, foi para o box e pôs ${pn}.${velho && resta > 3 ? ' Podemos parar na próxima volta ou ficar fora e tentar o overcut.' : ''}`, 'muro');
        else if (rel === 'tras') fala(`${x.p.sob}, logo atrás, foi para o box e pôs ${pn}.${velho && resta > 3 ? ' É o undercut: para cobrir, temos que parar na próxima volta.' : ''}`, 'muro');
        else if (rel === 'comp') fala(`${x.p.sob}, nosso companheiro, parou e pôs ${pn}.`, 'muro');
      }
      pitsAntes[x.id] = x.pits;
    }
    ordAntes = ord;
  }
  // falas espontâneas do piloto (poucas, para não poluir)
  function radioEventos() {
    const novas = S.msgs.slice(rMsg); rMsg = S.msgs.length;
    if (!RADIO.on || pausa || c.dnf || c.fim) return;
    const ord = ordemAtual(S), pos = ord.indexOf(c) + 1, agora = performance.now(), livre = agora - rUlt > 9000;
    // reage só ao que de fato aconteceu na pista (ultrapassagens registradas pela simulação)
    const lg = novas.find(m => m.txt.startsWith(`Largada: ${c.p.sob} `));
    if (lg) { fala(/ganha/.test(lg.txt) ? pick(['Boa largada! Ganhamos posições.', 'Largada perfeita!']) : /perde/.test(lg.txt) ? pick(['Patinei demais na largada...', 'Largada ruim, desculpem.']) : 'Largada limpa, posição mantida.'); rUlt = agora; }
    const passou = novas.some(m => m.txt.startsWith(`${c.p.sob} passa `)), perdeu = novas.some(m => m.txt.endsWith(` passa ${c.p.sob}.`));
    if ((c.pneu !== rPneu || c.idade < rIdade) && livre) { fala(pick(['Pneus novos, o carro voltou a ter aderência.', 'Boa parada, pessoal!'])); rUlt = agora; }
    else if (livre && S.voltaLider > 1) {
      if (pos === 1 && !rLider) { rLider = true; fala('Estamos liderando! Vamos manter.'); rUlt = agora; }
      else if (passou && R() < 0.6) { fala(pick(['Passei! Mais um.', 'Ganhamos uma posição!', 'Essa foi boa!'])); rUlt = agora; }
      else if (perdeu && !passou && R() < 0.5) { fala(pick(['Perdi a posição.', 'Não deu para segurar.'])); rUlt = agora; }
    }
    rPneu = c.pneu; rIdade = c.idade;
  }
  function radioFim() {
    if (!RADIO.on || rFim) return; rFim = true;
    const pos = classificacao(S).ordem.indexOf(c) + 1;
    fala(c.dnf ? 'Acabou para nós... desculpem, pessoal.' : pos === 1 ? 'Vencemos! Que corrida! Obrigado, time!' : pos <= 3 ? `Pódio! P${pos}! Valeu, pessoal!` : pos <= pts ? `P${pos}. Pontos importantes, bom trabalho.` : `P${pos}. Não foi o nosso dia. Vamos voltar mais fortes.`, 'piloto', true);
  }
  $('#cRadio').onclick = () => {
    RADIO.on = !RADIO.on; salvaRadio();
    $('#cRadio').setAttribute('aria-pressed', RADIO.on); $('#cRb').classList.toggle('oculto', !RADIO.on); document.querySelectorAll('[data-rmicx]').forEach(b => b.classList.toggle('oculto', !RADIO.on));
    if (RADIO.on) { carregaRadio(); radioClique(); msg(S, `Rádio por voz ligado. Clique em Falar (ou tecla R) e fale, ou digite. Exemplos: ${DICA_CORRIDA}.`, 'info'); fala('Rádio ok, estou ouvindo vocês.', 'piloto', true); }
    else { calaRadio(); if (RV.ouvindo) abreMic(); }
    dom();
  };
  if (luzes) { evento('corrida-ao-vivo'); if (guiaPendente('corrida')) { pausaGuia = true; guiaBloqueia('corrida', () => { pausaGuia = false; tPrev = performance.now(); }); } }
  ligaRadio($('#cRb'));
  function painelMeu() {
    const ord = ordemAtual(S), pos = ord.indexOf(c) + 1, fr = ord[pos - 2], tr = ord[pos];
    const dg = (a, b) => ((a.dist - b.dist) * S.T).toFixed(1).replace('.', ',');
    const dz = desgaste(S, c), cor = dz > 100 ? '#ff5a4f' : dz > 75 ? '#ffb000' : '#2ecc71';
    $('#cPos').textContent = c.dnf ? 'ABAND.' : 'P' + pos;
    $('#cPn').innerHTML = `<span class="pn ${c.pneu}">${pnL(c.pneu)}</span><span><b>${PNEUS[c.pneu].nome}</b> · ${c.idade} v<span class="mini-barra" aria-label="Desgaste ${dz}%"><i style="width:${Math.min(100, dz)}%;background:${cor}"></i></span></span><small>${dz}%</small>`;
    document.querySelectorAll('[data-modo]').forEach(b => { const on = c.modo === b.dataset.modo; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = !!(c.dnf || c.fim); });
    document.querySelectorAll('[data-pn]').forEach(b => {
      const pn = b.dataset.pn, j = !molhado(pn) && S.jogos ? melhorJogo(S.jogos, pn, c.jogo) : null, vida = Math.round(vidaPneu(S.cat, circ, pn));
      b.disabled = !temJogo(S, c, pn) || !!(c.dnf || c.fim);
      b.querySelector('[data-pninfo]').textContent = molhado(pn) || !S.jogos ? `~${vida} voltas` : !j ? 'sem jogo' : j.uso === 0 ? `novo · ~${vida} voltas` : `usado ${pctUso(S.cat, circ, j)}% · ~${Math.max(1, Math.round(vida - j.uso))} voltas`;
    });
    const bx = $('#cBox'); bx.textContent = c.boxPara ? `Cancelar box (${PNEUS[c.boxPara].nome})` : 'BOX'; bx.disabled = !!(c.dnf || c.fim);
    $('#cHud').innerHTML = `<b>${esc(nomeP(c.p))}</b> <small>${esc(c.e.nome)} · #${c.p.num}</small>
      <span>${fr && !c.dnf ? `à frente: ${esc(fr.p.cod)} +${dg(fr, c)}s` : c.dnf ? '' : 'liderando'}${tr && !tr.dnf && !c.dnf ? ` · atrás: ${esc(tr.p.cod)} −${dg(c, tr)}s` : ''}</span>
      <span>Última ${tempoFmt(c.ultima)} · Melhor ${tempoFmt(c.melhor)} · ${c.pits} parada${c.pits === 1 ? '' : 's'}</span>
      ${!c.dnf && !c.fim && S.largou ? (() => { const pj = projecaoBox(S, c), dz = desgaste(S, c), f1 = s => s.toFixed(1).replace('.', ','); return `<span class="estr${dz >= 65 ? ' quente' : ''}"><b>Box agora:</b> volta em P${pj.pos}${pj.frente ? ` · ${f1(pj.frente.gap)}s atrás de ${esc(pj.frente.x.p.cod)}` : ''}${pj.tras ? ` · ${f1(pj.tras.gap)}s à frente de ${esc(pj.tras.x.p.cod)}` : ''}</span><span class="estr${dz >= 65 ? ' quente' : ''}">Pneu ${dz}%${pj.perdaAgora >= 0.15 ? ` · já perde ~${f1(pj.perdaAgora)}s/volta para um novo` : ''}${dz >= 65 && S.L - c.volta > 3 ? ' · janela de box aberta' : ''}</span>`; })() : ''}
      ${S.espectador ? '' : `<span>Afinidade <b style="color:${corAfin(afin(c.id))}">${afin(c.id)}</b> · Respeito do chefe <b>${Math.round(G.respeito)}</b></span>`}`;
  }
  // meteorologia: chuva agora, água na pista, radar das próximas voltas e quando trocar de pneu
  let metAberto = null, metV = -1;   // null = automático (abre quando a chuva importa)
  $('#cClima').onclick = () => { metAberto = !metOn(); metV = -1; meteo(); };
  const metOn = () => metAberto ?? (S.chuva >= 0.05 || S.w >= 0.08 || !!previsaoMeteo(S).comeca);
  function meteo() {
    const ag = S.chuva || 0, pv = previsaoMeteo(S), ch = $('#cClima'), pn = p => p === 'liso' ? 'pneu liso' : p === 'W' ? 'pneu de chuva' : PNEUS[p].nome.toLowerCase();
    ch.textContent = ag >= 0.05 ? `Chuva ${CHUVA_TXT(ag)} · pista ${Math.round(S.w * 100)}%` : S.w >= 0.08 ? `Sem chuva · pista ${Math.round(S.w * 100)}%` : pv.comeca ? `Radar: chuva em ~${pv.comeca} volta${pv.comeca > 1 ? 's' : ''}` : 'Seco';
    ch.className = 'chip met-tog' + (ag >= 0.05 || S.w >= 0.26 ? ' chuva' : '');
    const on = metOn(), el = $('#cMeteo'); ch.setAttribute('aria-expanded', on); el.classList.toggle('oculto', !on);
    if (!on || metV === pv.v0) return;   // o painel muda uma vez por volta
    metV = pv.v0;
    const ideal = pneuIdeal(S.cat, S.w), troca = pv.ideal.findIndex(x => x !== ideal), pr = [];
    if (pv.comeca) pr.push(`chuva em ~${pv.comeca} volta${pv.comeca > 1 ? 's' : ''}`);
    if (pv.para) pr.push(`a chuva para em ~${pv.para}`); else if (ag >= 0.05) pr.push(`chuva por mais de ${pv.H} voltas`);
    if (pv.liso) pr.push(`pneu liso em ~${pv.liso} (volta ${pv.v0 + pv.liso})`);
    if (troca >= 0 && !pv.liso) pr.push(`melhor pneu: ${pn(pv.ideal[troca])} em ~${troca + 1} volta${troca ? 's' : ''}`);
    el.innerHTML = `<div class="met-cab"><b>Meteorologia</b><button type="button" class="bt mini cl" id="cMetX" aria-label="Fechar a meteorologia">×</button></div>
      <div class="met-agora"><span>Chuva <b>${CHUVA_TXT(ag)}</b></span><span>Pista <b>${PISTA_TXT(S.w)}</b> (${Math.round(S.w * 100)}% de água)</span><span>Melhor agora: <b>${pn(ideal)}</b></span></div>
      <div class="met-radar" role="img" aria-label="Radar das próximas ${pv.H} voltas: ${pv.ch.map((x, i) => `+${i + 1} ${CHUVA_TXT(x)}`).join(', ')}">${pv.ch.map((x, i) => `<span style="--h:${Math.max(4, Math.round(x * 100))}%;--a:${(1 - (i / pv.H) * 0.55).toFixed(2)}" class="${pv.ideal[i] === 'liso' ? 'l' : pv.ideal[i]}" title="volta ${pv.v0 + i + 1}: chuva ${CHUVA_TXT(x)}, pista ${Math.round(pv.w[i] * 100)}%"></span>`).join('')}</div>
      <div class="met-eixo"><span>+1</span><span>+${Math.ceil(pv.H / 2)}</span><span>+${pv.H} voltas</span></div>
      <p>${pr.length ? 'Previsão: ' + pr.join(' · ') + '.' : `Radar limpo nas próximas ${pv.H} voltas.`}<small>Altura da barra: chuva. Cor: melhor pneu (cinza liso, verde intermediário, azul chuva). Alcance e precisão crescem com as estrelas de Estratégia; quanto mais longe, mais incerto.</small></p>`;
    $('#cMetX').onclick = () => { metAberto = false; meteo(); };
  }
  function dom() {
    const ord = ordemAtual(S), lider = ord[0];
    $('#cVolta').textContent = S.fimLider ? 'Bandeirada' : `Volta ${Math.min(S.L, Math.max(1, S.voltaLider))} de ${S.L}`;
    meteo();
    const vr = S.melhorVolta.id && S.carros.find(x => x.id === S.melhorVolta.id); $('#cVR').innerHTML = (vr ? `Volta mais rápida: <b>${esc(vr.p.cod)}</b> ${tempoFmt(S.melhorVolta.t)} · ` : '') + 'número ao lado do pneu = paradas';
    $('#cSC').classList.toggle('oculto', !S.sc);
    const pitando = ord.filter(x => !x.dnf && x.pitAte > S.t), chip = $('#cPit');
    chip.classList.toggle('oculto', !pitando.length); chip.textContent = pitando.length ? `No box: ${pitando.slice(0, 6).map(x => x.p.cod).join(' · ')}${pitando.length > 6 ? ` +${pitando.length - 6}` : ''}` : '';
    alertaBox(ord); vigiaMomentos();
    if (!pausa && !pausaGuia && !c.dnf && desgaste(S, c) >= 60 && guiaPendente('pneu')) { pausaGuia = true; guiaBloqueia('pneu', () => { pausaGuia = false; tPrev = performance.now(); }); }
    const agora = performance.now(); ord.forEach((x, i) => { const a = posTorre.get(x.id); if (a != null && a !== i && !x.dnf) mudouTorre.set(x.id, [i < a ? 'sobe' : 'desce', agora]); posTorre.set(x.id, i); });
    $('#cTorre').innerHTML = ord.map((c, i) => `<li class="${(mudouTorre.get(c.id) || [])[1] > agora - 2200 ? mudouTorre.get(c.id)[0] + ' ' : ''}${c.meu ? 'meu' : ''} ${c.id === S.comp ? 'comp' : ''} ${c.dnf ? 'dnf' : ''} ${!c.dnf && c.pitAte > S.t ? 'pit' : ''}"><b>${c.dnf ? '–' : i + 1}</b><i style="background:${c.e.cor}"></i><span class="cod">${esc(c.p.cod)}</span><span class="gap">${gapTxt(S, c, lider)}</span><span class="pnw" title="${c.pits} parada(s)"><span class="pn ${c.pneu}">${letraPneu(c.pneu)}</span>${c.pits ? `<sup>${c.pits}</sup>` : ''}</span>${c.parado > 0 && c.noBox ? '<u>BOX</u>' : !c.dnf && c.pitAte > S.t ? '<u class="sai">SAIU</u>' : `<em>${c.idade}</em>`}</li>`).join('');
    const novas = S.msgs.slice(nMsg); nMsg = S.msgs.length;
    for (const m of novas) { $('#cFeed').insertAdjacentHTML('afterbegin', `<li class="${m.tipo} ${m.meu ? 'meu' : ''}"><b>V${m.volta}</b><span>${esc(m.txt)}</span></li>`); grafismo(m); }
    const f = $('#cFeed'); while (f.children.length > 60) f.lastChild.remove();
    painelMeu();
  }
  function desenha() {
    ctx.fillStyle = '#141517'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.03)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    // pista
    const caminho = () => { ctx.beginPath(); pi.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); };
    ctx.lineJoin = 'round';
    desenhaPistaTV(ctx, pi, { w: S.w });
    // box (faixa ao lado da reta, perto da largada)
    ctx.beginPath();
    for (let f = -0.05; f <= 0.04; f += 0.004) { const q = pontoPista(pi, f), x = q.x - q.ty * BOXD, y = q.y + q.tx * BOXD; f === -0.05 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = 'rgba(143,163,184,.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    // linha de chegada
    const s0 = pontoPista(pi, 0), nq = Math.max(3, Math.round(pi.larg / 4.4));
    for (let k = -nq; k < nq; k++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (k + j) % 2 ? '#fff' : '#111'; ctx.fillRect(s0.x - s0.ty * k * 2.2 + s0.tx * (j - 1) * 2.2, s0.y + s0.tx * k * 2.2 + s0.ty * (j - 1) * 2.2, 2.2, 2.2); }
    // carros
    const ord = ordemAtual(S);
    const lista = S.carros.filter(c => !c.dnf).slice().sort((a, b) => (a.meu - b.meu) || ((a.id === S.comp) - (b.id === S.comp)));
    for (const c of lista) {
      const q = pontoPista(pi, c.fim ? 0.003 : c.dist), box = c.parado > 0 && c.noBox;
      const x = box ? q.x - q.ty * BOXD : q.x, y = box ? q.y + q.tx * BOXD : q.y;
      desenhaCarroTV(ctx, x, y, Math.atan2(q.ty, q.tx), c.e.cor, c.e.cor2, CL * 1.15, c.meu ? '#ffb000' : c.id === S.comp ? '#ffffff' : null);
      const pitou = c.pitAte > S.t && !c.fim;
      if (pitou) { ctx.strokeStyle = '#3aa0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, CL * 0.95, 0, 7); ctx.stroke(); } // anel azul: está parando ou acabou de parar
      if (c.meu || c.id === S.comp || c === ord[0]) {
        const t = (c === ord[0] && !c.meu ? `P1 ${c.p.cod}` : c.p.cod) + (pitou ? ' · BOX' : '');
        ctx.font = '700 11px Archivo, "Arial Narrow", sans-serif';
        const w = ctx.measureText(t).width + 8;
        ctx.fillStyle = c.meu ? '#ffb000' : pitou ? '#1d5f9e' : 'rgba(10,14,20,.85)'; rr(ctx, x - w / 2, y - 22, w, 14, 4); ctx.fill();
        ctx.fillStyle = c.meu ? '#111' : '#efede7'; ctx.fillText(t, x - w / 2 + 4, y - 11);
      }
    }
    if (S.sc) { const l = ord[0], q = pontoPista(pi, l.dist + 0.012); ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.font = '700 7px sans-serif'; ctx.fillText('SC', q.x - 5, q.y + 2.5); }
    if ((S.chuva || 0) >= 0.05) {   // gotas só enquanto chove; a pista molhada continua molhada depois
      ctx.strokeStyle = `rgba(160,190,220,${0.15 + S.chuva * 0.35})`; ctx.lineWidth = 1;
      for (const g of chuvaGotas) { g[1] += 6; g[0] -= 1.5; if (g[1] > H) { g[1] = -10; g[0] = Math.random() * W + 40; } ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.lineTo(g[0] - 3, g[1] + 9); ctx.stroke(); }
    }
    // semáforo da largada
    if (luzes) {
      const x0 = W / 2 - 80, y0 = 14;
      ctx.fillStyle = 'rgba(8,10,14,.92)'; rr(ctx, x0 - 8, y0 - 6, 176, 60, 8); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const x = x0 + i * 32 + 13, on = i < luzes.n;
        for (const dy of [12, 34]) { ctx.beginPath(); ctx.arc(x, y0 + dy, 9, 0, 7); ctx.fillStyle = on ? '#ff2a2a' : '#2b1013'; if (on) { ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 12; } ctx.fill(); ctx.shadowBlur = 0; }
      }
    } else if (apagou && performance.now() - apagou < 1400) {
      ctx.font = '800 30px Archivo, "Arial Narrow", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(8,10,14,.85)'; rr(ctx, W / 2 - 150, 16, 300, 44, 8); ctx.fill();
      ctx.fillStyle = '#7df0a8'; ctx.fillText('LUZES APAGADAS!', W / 2, 49); ctx.textAlign = 'start';
    }
    const band = $('#cBand');
    if (band) { const txt = S.fimLider ? 'BANDEIRADA' : S.sc ? 'SAFETY CAR' : ''; band.textContent = txt; band.className = 'c-band' + (txt ? '' : ' oculto') + (S.sc && !S.fimLider ? ' sc' : ''); }
  }
  function mostraDecisao(ev) {
    pausa = ev;
    const d = $('#cDec'), dica = G.eng.st.estrategia >= 2.5;
    d.innerHTML = `<div class="dec-card"><span class="k">Rádio · volta ${Math.max(1, S.voltaLider)}</span><h3 id="cDecT">${esc(ev.titulo)}</h3>
      <p class="fala"><b>${esc(ev.quem)}:</b> ${esc(ev.fala)}</p>
      <div class="dec-ops">${ev.ops.map((o, i) => `<button type="button" class="bt ${i === 0 ? 'am' : 'cl'}" data-op="${i}">${esc(o.t)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${dica && i === ev.rec ? '<em>os dados recomendam</em>' : ''}</button>`).join('')}</div>
      ${dica ? '' : '<p class="nota">Com mais estrela em Estratégia, os dados passam a mostrar a melhor opção.</p>'}
      ${RADIO.on ? `<div class="r-dec"><p class="nota">Responda pelo rádio: diga o que fazer (por exemplo “${esc(ev.ops[0].t.replace(/["“”]/g, ''))}”) ou “opção 1”, “opção 2”.</p>${barraRadioHTML('cDr')}</div>` : ''}</div>`;
    d.classList.remove('oculto');
    escolheAtual = i => { ev.ops[i].f(); S.decisoes++; anotaDecisao(S, ev, ev.ops[i]); S.recalc = 0; d.classList.add('oculto'); pausa = null; escolheAtual = null; tPrev = performance.now(); ligaRadio($('#cRb')); dom(); };
    d.querySelectorAll('[data-op]').forEach(b => b.onclick = () => escolheAtual(+b.dataset.op));
    if (RADIO.on) { ligaRadio(d); falaRadio(ev.fala, ev.quem === c.p.sob ? 'piloto' : /chefe/.test(ev.quem) ? 'chefe' : 'muro', c.p, true); }
    setTimeout(() => { const b = d.querySelector('[data-op]'); if (b) b.focus({ preventScroll: true }); }, 30);
  }
  function quadro(t) {
    if (!vivo || !cv.isConnected) return;
    const dt = Math.min(0.1, (t - tPrev) / 1000); tPrev = t;
    if (luzes && pausaGuia) { desenha(); requestAnimationFrame(quadro); return; }
    if (luzes) {
      luzes.t0 ??= t;
      const e = (t - luzes.t0) / 1000;
      const nAnt = luzes.n; luzes.n = clamp(Math.floor((e - 0.6) / 0.8) + 1, 0, 5); if (luzes.n > nAnt) SOM.toca('luz');
      if (e > 0.6 + 4 * 0.8 + 0.8 + luzes.hold) { luzes = null; apagou = t; tPrev = t; SOM.toca('largada'); if (RADIO.on) radioClique(); }
      desenha(); requestAnimationFrame(quadro); return;
    }
    if (!pausa && !pausaRadio && !pausaGuia) {
      const lento = !S.largou || S.t < (S.lancFim || 0) + S.T * 0.06, mom = momento();
      const velEf = lento ? 0.25 : mom && $('#cAutoLento').checked ? Math.min(vel, 1) * 0.6 : vel;
      let sim = dt * velEf * S.T * S.L / (DUR_CORRIDA[S.cat] * FATOR_DUR[S.duracao || 'normal'] * (S.sprint ? 0.5 : 1));
      while (sim > 0 && !pausa) {
        const st = Math.min(0.5, sim); sim -= st;
        passo(S, st);
        const ev = checaRadio(S);
        if (ev) { if (window.__VEL === 0 || S.espectador) decideAuto(S, ev); else mostraDecisao(ev); }
        if (corridaAcabou(S)) { desenha(); return termina(); }
      }
    }
    desenha();
    if (t - ultDom > 250) { ultDom = t; dom(); radioEventos(); }
    requestAnimationFrame(quadro);
  }
  dom(); desenha();
  if (window.__VEL === 0) { simulaInteira(S); return termina(); }
  requestAnimationFrame(quadro);
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function miniPista(circ, w = 220, h = 140, cor = '#ffb000') {
  const pi = pista(circ), k = Math.min(w / 640, h / 400), ox = (w - 640 * k) / 2, oy = (h - 400 * k) / 2;
  const d = pi.pts.map((p, i) => `${i ? 'L' : 'M'}${(ox + p.x * k).toFixed(1)} ${(oy + p.y * k).toFixed(1)}`).join('') + 'Z';
  const s = pi.pts[0];
  return `<svg class="minipista" viewBox="0 0 ${w} ${h}" role="img" aria-label="Traçado de ${esc(circ.cidade)}"><path d="${d}" fill="none" stroke="#3c4757" stroke-width="${Math.max(3.5, pi.larg * k * 1.15).toFixed(1)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${Math.max(1.6, pi.larg * k * 0.38).toFixed(1)}" stroke-linejoin="round"/><rect x="${(ox + s.x * k - 2).toFixed(1)}" y="${(oy + s.y * k - 5).toFixed(1)}" width="4" height="10" fill="#fff"/></svg>`;
}
