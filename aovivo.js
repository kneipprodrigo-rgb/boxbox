/* ===================== CORRIDA AO VIVO: pista, torre, rádio e controles ===================== */
function corridaAoVivo(S, aoFim) {
  const c0 = S.carros.find(c => c.meu), circ = S.circ;
  window.scrollTo({ top: 0 });
  document.body.classList.add('corrida-on');
  const pnL = p => p === 'D' ? 'M' : p === 'M' ? 'S' : p, opsBox = compostos(S.cat, circ).concat('I');
  $('#tela').innerHTML = `<section class="corrida" aria-label="Corrida ao vivo">
    <div class="c-topo">
      <div class="c-tit"><span class="k">${esc(circ.gp)} · ${S.sprint ? 'Sprint' : G.cat === 'mundial' ? esc(circ.pista) : 'Corrida principal'}</span><b id="cVolta">Largada</b></div>
      <div class="c-chips"><span class="chip" id="cClima">Seco</span><span class="chip sc oculto" id="cSC">SAFETY CAR</span></div>
      <div class="c-vel" role="group" aria-label="Velocidade">${[1, 2, 4, 8].map(v => `<button type="button" class="bt mini" data-v="${v}" aria-pressed="${v === 1}">${v}x</button>`).join('')}
        <button type="button" class="bt mini cl" id="cPula">Pular para o fim</button>${document.fullscreenEnabled ? '<button type="button" class="bt mini cl" id="cFull">Tela cheia</button>' : ''}</div>
    </div>
    <div class="c-corpo">
      <div class="c-pista">
        <div class="c-ctrl" id="cCtrl">
          <span class="c-pos" id="cPos">P–</span>
          <span class="c-pn" id="cPn"></span>
          <div class="seg" role="group" aria-label="Modo do motor">${Object.entries(MODOS).map(([k, m]) => `<button type="button" class="bt mini" data-modo="${k}" aria-pressed="false">${m.nome}</button>`).join('')}</div>
          <div class="c-boxw"><button type="button" class="bt mini am" id="cBox">BOX</button>
            <div class="m-box oculto" id="cBoxOp" role="menu">${opsBox.map(p => `<button type="button" class="bt mini" role="menuitem" data-pn="${p}"><span class="pn ${p}">${pnL(p)}</span> ${PNEUS[p].nome} <small>~${Math.round(vidaPneu(S.cat, circ, p))} voltas</small></button>`).join('')}</div></div>
        </div>
        <div class="c-tela"><canvas id="cCv" role="img" aria-label="Pista com a posição de todos os carros"></canvas><div class="c-band oculto" id="cBand"></div></div>
        <div class="c-hud" id="cHud"></div>
      </div>
      <aside class="c-lado">
        <div class="c-torre"><div class="t-cab"><span>Pos</span><span>Piloto</span><span>Dif.</span><span>Pneu</span></div><ol id="cTorre"></ol><p class="c-vr" id="cVR"></p></div>
        <div class="c-radio"><h3>Rádio e pista</h3><ol id="cFeed" aria-live="polite"></ol></div>
      </aside>
    </div>
    <div class="c-dec oculto" id="cDec" role="dialog" aria-modal="false" aria-labelledby="cDecT"></div>
  </section>`;
  const cv = $('#cCv'), ctx = cv.getContext('2d'), W = 640, H = 400, dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
  const pi = pista(circ), BOXD = pi.box * (pi.larg / 2 + 5), CL = Math.max(9, Math.min(13, pi.larg * 0.9)), CW = CL * 0.52;
  let vel = 1, vivo = true, pausa = null, tPrev = performance.now(), ultDom = 0, nMsg = 0, chuvaGotas = Array.from({ length: 70 }, () => [Math.random() * W, Math.random() * H]);
  document.querySelectorAll('.c-vel [data-v]').forEach(b => b.onclick = () => { vel = +b.dataset.v; document.querySelectorAll('.c-vel [data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#cPula').onclick = () => { if (pausa) return; vivo = false; simulaInteira(S); termina(); };
  const termina = () => { vivo = false; if (!S.penAplicada) { S.penAplicada = 1; if (!corridaAcabou(S)) simulaInteira(S); else penalidades(S); } desenha(); dom(); aoFim(S); };

  const c = c0;
  document.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { c.modo = b.dataset.modo; c.modoAte = 0; S.recalc = 0; painelMeu(); });
  $('#cBox').onclick = () => { if (c.boxPara) { c.boxPara = null; msg(S, 'Box cancelado.', '', true); painelMeu(); } else $('#cBoxOp').classList.toggle('oculto'); };
  document.querySelectorAll('[data-pn]').forEach(b => b.onclick = () => { c.boxPara = b.dataset.pn; $('#cBoxOp').classList.add('oculto'); msg(S, `Box, box! ${PNEUS[c.boxPara].nome} na próxima volta.`, '', true); painelMeu(); });
  if (!window.__bbFechaBox) { window.__bbFechaBox = 1; document.addEventListener('click', ev => { const op = $('#cBoxOp'); if (op && !op.classList.contains('oculto') && !ev.target.closest('.c-boxw')) op.classList.add('oculto'); }); }
  if ($('#cFull')) {
    $('#cFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { $('#cFull').remove(); }); };
    document.onfullscreenchange = () => { const b = $('#cFull'); if (b) b.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; };
  }
  function painelMeu() {
    const ord = ordemAtual(S), pos = ord.indexOf(c) + 1, fr = ord[pos - 2], tr = ord[pos];
    const dg = (a, b) => ((a.dist - b.dist) * S.T).toFixed(1).replace('.', ',');
    const dz = desgaste(S, c), cor = dz > 100 ? '#ff5a4f' : dz > 75 ? '#ffb000' : '#2ecc71';
    $('#cPos').textContent = c.dnf ? 'ABAND.' : 'P' + pos;
    $('#cPn').innerHTML = `<span class="pn ${c.pneu}">${pnL(c.pneu)}</span><span><b>${PNEUS[c.pneu].nome}</b> · ${c.idade} v<span class="mini-barra" aria-label="Desgaste ${dz}%"><i style="width:${Math.min(100, dz)}%;background:${cor}"></i></span></span><small>${dz}%</small>`;
    document.querySelectorAll('[data-modo]').forEach(b => { const on = c.modo === b.dataset.modo; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = !!(c.dnf || c.fim); });
    const bx = $('#cBox'); bx.textContent = c.boxPara ? `Cancelar box (${PNEUS[c.boxPara].nome})` : 'BOX'; bx.disabled = !!(c.dnf || c.fim);
    $('#cHud').innerHTML = `<b>${esc(nomeP(c.p))}</b> <small>${esc(c.e.nome)} · #${c.p.num}</small>
      <span>${fr && !c.dnf ? `à frente: ${esc(fr.p.cod)} +${dg(fr, c)}s` : c.dnf ? '' : 'liderando'}${tr && !tr.dnf && !c.dnf ? ` · atrás: ${esc(tr.p.cod)} −${dg(c, tr)}s` : ''}</span>
      <span>Última ${tempoFmt(c.ultima)} · Melhor ${tempoFmt(c.melhor)}</span>
      <span>Afinidade <b style="color:${corAfin(afin(c.id))}">${afin(c.id)}</b> · Respeito do chefe <b>${Math.round(G.respeito)}</b></span>`;
  }
  function dom() {
    const ord = ordemAtual(S), lider = ord[0];
    $('#cVolta').textContent = S.fimLider ? 'Bandeirada' : `Volta ${Math.min(S.L, Math.max(1, S.voltaLider))} de ${S.L}`;
    $('#cClima').textContent = S.w > 0.6 ? 'Chuva forte' : S.w > 0.25 ? 'Chuva' : S.w > 0.05 ? 'Garoa' : S.chuvaRadar && G.eng.st.estrategia >= 2 && S.voltaLider < S.chuvaRadar && S.chuvaRadar - S.voltaLider <= 5 ? `Radar: chuva em ~${S.chuvaRadar - S.voltaLider} volta(s)` : 'Seco';
    const vr = S.melhorVolta.id && S.carros.find(x => x.id === S.melhorVolta.id); $('#cVR').innerHTML = vr ? `Volta mais rápida: <b>${esc(vr.p.cod)}</b> ${tempoFmt(S.melhorVolta.t)}` : '';
    $('#cClima').className = 'chip' + (S.w > 0.05 ? ' chuva' : '');
    $('#cSC').classList.toggle('oculto', !S.sc);
    $('#cTorre').innerHTML = ord.map((c, i) => `<li class="${c.meu ? 'meu' : ''} ${c.id === S.comp ? 'comp' : ''} ${c.dnf ? 'dnf' : ''}"><b>${c.dnf ? '–' : i + 1}</b><i style="background:${c.e.cor}"></i><span class="cod">${esc(c.p.cod)}</span><span class="gap">${gapTxt(S, c, lider)}</span><span class="pn ${c.pneu}">${c.pneu === 'D' ? 'M' : c.pneu === 'M' ? 'S' : c.pneu}</span>${c.parado > 0 && c.noBox ? '<u>BOX</u>' : `<em>${c.idade}</em>`}</li>`).join('');
    const novas = S.msgs.slice(nMsg); nMsg = S.msgs.length;
    for (const m of novas) $('#cFeed').insertAdjacentHTML('afterbegin', `<li class="${m.tipo} ${m.meu ? 'meu' : ''}"><b>V${m.volta}</b><span>${esc(m.txt)}</span></li>`);
    const f = $('#cFeed'); while (f.children.length > 40) f.lastChild.remove();
    painelMeu();
  }
  function desenha() {
    ctx.fillStyle = '#0e151d'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.03)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    // pista
    const caminho = () => { ctx.beginPath(); pi.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); };
    ctx.lineJoin = 'round';
    caminho(); ctx.strokeStyle = '#4a5869'; ctx.lineWidth = pi.larg + 5; ctx.stroke();
    caminho(); ctx.strokeStyle = S.w > 0.05 ? `rgb(${40 - S.w * 10},${48 - S.w * 8},${60})` : '#262f3b'; ctx.lineWidth = pi.larg; ctx.stroke();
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
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(q.ty, q.tx));
      if (c.meu) { ctx.fillStyle = 'rgba(255,176,0,.35)'; ctx.beginPath(); ctx.arc(0, 0, CL * 0.85, 0, 7); ctx.fill(); }
      ctx.fillStyle = c.e.cor; ctx.strokeStyle = c.meu ? '#ffb000' : c.id === S.comp ? '#fff' : 'rgba(0,0,0,.6)'; ctx.lineWidth = c.meu ? 2.2 : 1.2;
      rr(ctx, -CL / 2, -CW / 2, CL, CW, 2.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.e.cor2; ctx.fillRect(-1, -CW / 2, 2, CW);
      ctx.restore();
      if (c.meu || c.id === S.comp || c === ord[0]) {
        const t = c === ord[0] && !c.meu ? `P1 ${c.p.cod}` : c.p.cod;
        ctx.font = '700 11px "Barlow Condensed", "Arial Narrow", sans-serif';
        const w = ctx.measureText(t).width + 8;
        ctx.fillStyle = c.meu ? '#ffb000' : 'rgba(10,14,20,.85)'; rr(ctx, x - w / 2, y - 22, w, 14, 4); ctx.fill();
        ctx.fillStyle = c.meu ? '#111' : '#e8eef5'; ctx.fillText(t, x - w / 2 + 4, y - 11);
      }
    }
    if (S.sc) { const l = ord[0], q = pontoPista(pi, l.dist + 0.012); ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.font = '700 7px sans-serif'; ctx.fillText('SC', q.x - 5, q.y + 2.5); }
    if (S.w > 0.05) {
      ctx.strokeStyle = `rgba(160,190,220,${0.15 + S.w * 0.35})`; ctx.lineWidth = 1;
      for (const g of chuvaGotas) { g[1] += 6; g[0] -= 1.5; if (g[1] > H) { g[1] = -10; g[0] = Math.random() * W + 40; } ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.lineTo(g[0] - 3, g[1] + 9); ctx.stroke(); }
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
      ${dica ? '' : '<p class="nota">Com mais estrela em Estratégia, os dados passam a mostrar a melhor opção.</p>'}</div>`;
    d.classList.remove('oculto');
    d.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { ev.ops[+b.dataset.op].f(); S.decisoes++; S.recalc = 0; d.classList.add('oculto'); pausa = null; tPrev = performance.now(); dom(); });
    setTimeout(() => { const b = d.querySelector('[data-op]'); if (b) b.focus({ preventScroll: true }); }, 30);
  }
  function quadro(t) {
    if (!vivo || !cv.isConnected) return;
    const dt = Math.min(0.1, (t - tPrev) / 1000); tPrev = t;
    if (!pausa) {
      let sim = dt * vel * S.T * S.L / (DUR_CORRIDA[S.cat] * (S.sprint ? 0.5 : 1));
      while (sim > 0 && !pausa) {
        const st = Math.min(0.5, sim); sim -= st;
        passo(S, st);
        const ev = checaRadio(S);
        if (ev) { if (window.__VEL === 0) decideAuto(S, ev); else mostraDecisao(ev); }
        if (corridaAcabou(S)) { desenha(); return termina(); }
      }
    }
    desenha();
    if (t - ultDom > 250) { ultDom = t; dom(); }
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
