/* ===================== PILOTAR (beta): você ao volante, visão do cockpit, uma corrida no Bahrein ===================== */
/* Física simplificada de carro de 2026 (motor + bateria), carros da IA seguindo um perfil de velocidade calculado
   da curvatura da pista real, e a cena 3D montada com three.js (carregado só quando este modo abre). */
const PIL_PISTA = 'bhr';
const PIL = {
  m: 770, g: 9.81, rho: 1.2, CdA: 1.5, ClA: 3.2, mu: 1.7, muFreio: 1.9, ice: 400, ersMax: 350, bat: 4,
  w: 7.5,               // meia largura da pista (m)
  modos: [{ id: 'recarga', nome: 'Recarga', kw: 0, rec: 0.12 }, { id: 'equilibrado', nome: 'Equilibrado', kw: 180, rec: 0 }, { id: 'ataque', nome: 'Ataque', kw: 350, rec: 0 }],
};
const PIL_OPC = (() => { const o = { voltas: 5, grid: 'meio', dif: 'medio', eq: null, pil: null, cam: 'cockpit' }; try { Object.assign(o, JSON.parse(localStorage.getItem('boxbox_pilotar') || '{}')); } catch (e) { } return o; })();
const salvaPilOpc = () => { try { localStorage.setItem('boxbox_pilotar', JSON.stringify(PIL_OPC)); } catch (e) { } };
const soTeclado = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches;

function carregaThree() {
  if (window.THREE) return Promise.resolve(window.THREE);
  return new Promise((ok, erro) => {
    const s = document.createElement('script'); s.src = 'vendor/three.min.js';
    s.onload = () => window.THREE ? ok(window.THREE) : erro(new Error('three.js não carregou'));
    s.onerror = () => erro(new Error('three.js não carregou'));
    document.head.appendChild(s);
  });
}

/* ---------- tela de preparação ---------- */
function telaPilotar() {
  if (!EF.ativo || G.efemero !== 'pilotar') { if (EF.ativo) saiEfemero(); entraEfemero('mundial', 'pilotar'); }
  const eqs = equipesCat('mundial').slice().sort((a, b) => b.perf - a.perf);
  const e = eqs.find(x => x.nome === PIL_OPC.eq) || eqs[3], pils = e.pil.map(piloto), p = pils.find(x => x.sob === PIL_OPC.pil) || pils[0];
  const circ = CIRC[PIL_PISTA];
  const op = (grupo, val, tit, sub) => `<button type="button" class="escolha" role="radio" aria-checked="${PIL_OPC[grupo] === val}" data-g="${grupo}" data-v="${val}"><b>${tit}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  const tecla = t => `<kbd class="tk">${t}</kbd>`;
  tela(`<section class="painel largo pil-prep"><div class="sub-cab"><div><span class="k">Beta · você ao volante</span><h2>Pilotar</h2></div><button class="bt cl mini volta-menu" type="button" data-menu>${ico('voltar')} Menu</button></div>
    ${soTeclado() ? '<p class="aviso">Por enquanto este modo é só para computador, com teclado. No celular ele ainda não funciona.</p>' : ''}
    <div class="pil-topo">${miniPista(circ, 260, 160, '#ffb000')}<div><h3>${esc(circ.gp)} · ${esc(circ.pista)}</h3><p class="nota">Corrida noturna sob os refletores, com o grid da Fórmula 1 de 2026. Câmbio e modo ultrapassagem são automáticos; a bateria é com você.</p>
      <div class="pil-teclas"><span>${tecla('W')} ou ${tecla('↑')} acelera</span><span>${tecla('S')} ou ${tecla('↓')} freia (parado: ré)</span><span>${tecla('A')} ${tecla('D')} ou ${tecla('←')} ${tecla('→')} esterça</span><span>${tecla('Q')} ${tecla('E')} ou ${tecla('1')}${tecla('2')}${tecla('3')} modo da bateria</span><span>${tecla('C')} câmera</span><span>${tecla('R')} volta para a pista</span><span>${tecla('Esc')} pausa</span></div></div></div>
    <h3 class="passo-tit"><i>1</i>Equipe e piloto</h3>
    <div class="escolhas equipes" role="radiogroup" aria-label="Equipe">${eqs.map((x, i) => `<button type="button" class="escolha" role="radio" aria-checked="${x.id === e.id}" data-g="eq" data-v="${esc(x.nome)}" style="--c:${x.cor}"><span class="faixa"></span><b>${esc(x.nome)}</b><small>${i + 1}ª força do grid</small></button>`).join('')}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:12px" role="radiogroup" aria-label="Piloto">${pils.map(x => `<button type="button" class="escolha" role="radio" aria-checked="${x.id === p.id}" data-g="pil" data-v="${esc(x.sob)}" style="padding:8px">${cartaPiloto(x, e)}</button>`).join('')}</div>
    <h3 class="passo-tit"><i>2</i>Corrida</h3>
    <div class="escolhas" role="radiogroup" aria-label="Voltas">${[3, 5, 10].map(n => op('voltas', n, `${n} voltas`, `~${Math.round(n * 1.6)} min`)).join('')}</div>
    <div class="escolhas" role="radiogroup" aria-label="Largada" style="margin-top:8px">${op('grid', 'pole', 'Da pole', '1º no grid')}${op('grid', 'meio', 'Do meio', '11º no grid')}${op('grid', 'fundo', 'Do fundo', 'último no grid')}${op('grid', 'carro', 'Pela força do carro', 'a posição que o carro costuma largar')}</div>
    <div class="escolhas" role="radiogroup" aria-label="Dificuldade" style="margin-top:8px">${op('dif', 'facil', 'Fácil', 'para pegar o jeito do teclado')}${op('dif', 'medio', 'Médio', 'rivais de corrida de verdade')}${op('dif', 'dificil', 'Difícil', 'rivais perto do limite')}</div>
    <div class="resumo-sel"><p><b>${esc(p.nome)} ${esc(p.sob)}</b> · ${esc(e.nome)} · ${PIL_OPC.voltas} voltas</p><button class="bt am" id="pilVai" type="button" ${soTeclado() ? 'disabled' : ''}>Ir para o grid</button></div></section>`);
  document.querySelector('[data-menu]').onclick = () => irAoMenu();
  document.querySelectorAll('.escolha[data-g]').forEach(b => b.onclick = () => {
    const g = b.dataset.g; PIL_OPC[g] = g === 'voltas' ? +b.dataset.v : b.dataset.v;
    if (g === 'eq') PIL_OPC.pil = null;
    salvaPilOpc(); const y = scrollY; telaPilotar(); scrollTo({ top: y });
  });
  $('#pilVai').onclick = () => { escolheEquipe(e.id, p.id); iniciaPilotar(); };
}

/* ---------- geometria da pista (metros) a partir do traçado real ---------- */
function geometriaPista(THREE, circ) {
  const pi = pista(circ), raw = pi.pts;
  let comp = 0; for (let i = 0; i < raw.length; i++) { const a = raw[i], b = raw[(i + 1) % raw.length]; comp += Math.hypot(b.x - a.x, b.y - a.y); }
  const k = circ.km * 1000 / comp, cx = raw.reduce((s, p) => s + p.x, 0) / raw.length, cy = raw.reduce((s, p) => s + p.y, 0) / raw.length;
  const ctrl = raw.filter((_, i) => i % 2 === 0).map(p => new THREE.Vector3((p.x - cx) * k, 0, (p.y - cy) * k));
  const curva = new THREE.CatmullRomCurve3(ctrl, true, 'centripetal');
  const L = curva.getLength(), N = Math.round(L / 4), ds = L / N;
  const P = curva.getSpacedPoints(N).slice(0, N);
  const T = [], Nr = [], h = [];
  for (let i = 0; i < N; i++) {
    const a = P[(i - 1 + N) % N], b = P[(i + 1) % N], t = new THREE.Vector3().subVectors(b, a).normalize();
    T.push(t); Nr.push(new THREE.Vector3(-t.z, 0, t.x)); h.push(Math.atan2(t.z, t.x));
  }
  // curvatura (1/m, positiva = curva para a direita) suavizada
  let kap = h.map((_, i) => { let d = h[(i + 1) % N] - h[(i - 1 + N) % N]; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d / (2 * ds); });
  const suav = (arr, r) => arr.map((_, i) => { let s = 0; for (let j = -r; j <= r; j++) s += arr[(i + j + N) % N]; return s / (2 * r + 1); });
  kap = suav(kap, 2);
  // trajetória: puxa para dentro nas curvas, suavizada para abrir na entrada e na saída
  let linha = kap.map(c => Math.sign(c) * Math.min(1, Math.abs(c) * 45) * (PIL.w - 1.4));
  linha = suav(suav(linha, 9), 9).map(v => Math.max(-(PIL.w - 1.2), Math.min(PIL.w - 1.2, v)));
  return { P, T, Nr, h, kap, linha, N, ds, L, curva };
}
// perfil de velocidade da volta ideal (curvas pela aderência, frenagem para trás e aceleração para frente)
function perfilVelocidade(gp, potKw) {
  const { N, ds, kap } = gp, c = PIL, kd = 0.5 * c.rho * c.ClA / c.m, kar = 0.5 * c.rho * c.CdA / c.m;
  const vTop = 100, v = new Array(N);
  for (let i = 0; i < N; i++) { const kk = Math.abs(kap[i]) * 0.78; v[i] = kk <= c.mu * kd ? vTop : Math.min(vTop, Math.sqrt(c.mu * c.g / (kk - c.mu * kd))); }
  for (let rep = 0; rep < 2; rep++) {
    for (let j = 2 * N; j > 0; j--) { const i = j % N, n = (i + 1) % N, ab = c.muFreio * (c.g + kd * v[n] * v[n]) * 0.92; v[i] = Math.min(v[i], Math.sqrt(v[n] * v[n] + 2 * ab * ds)); }
    for (let j = 0; j < 2 * N; j++) { const i = j % N, n = (i + 1) % N, vi = Math.max(5, v[i]); const a = Math.min(c.mu * (c.g + kd * vi * vi) * 0.6, potKw * 1000 / (c.m * vi)) - kar * vi * vi; v[n] = Math.min(v[n], Math.sqrt(Math.max(0, vi * vi + 2 * a * ds))); }
  }
  return v;
}

/* ---------- texturas desenhadas no navegador ---------- */
function texCanvas(THREE, w, h, f, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  return t;
}
function ruido(ctx, w, h, base, amp, n = 9000, tam = 2) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const v = Math.random(); ctx.fillStyle = `rgba(${v > 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * amp})`; ctx.fillRect(Math.random() * w, Math.random() * h, tam, tam); }
}

/* ---------- carro de F1 (2026) montado com peças simples; o nariz aponta para +X ---------- */
function montaCarro(THREE, e, idx, env, opts = {}) {
  const g = new THREE.Group();
  const tinta = new THREE.MeshStandardMaterial({ color: e.cor, metalness: 0.45, roughness: 0.32, envMap: env, envMapIntensity: 1.1 });
  const tinta2 = new THREE.MeshStandardMaterial({ color: e.cor2 || '#ffffff', metalness: 0.4, roughness: 0.35, envMap: env });
  const carbono = new THREE.MeshStandardMaterial({ color: 0x141416, metalness: 0.3, roughness: 0.55, envMap: env, envMapIntensity: 0.6 });
  const borracha = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.92 });
  const aro = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, metalness: 0.8, roughness: 0.35, envMap: env });
  const caixa = (w, h, d, mat, x, y, z, rz = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.z = rz; m.rotation.y = ry; g.add(m); return m; };
  caixa(4.3, 0.05, 1.45, carbono, -0.2, 0.06, 0);                 // assoalho
  caixa(1.9, 0.46, 0.74, tinta, 0.05, 0.36, 0);                    // cockpit / monocoque
  caixa(1.75, 0.25, 0.36, tinta, 1.6, 0.3, 0, -0.07);              // bico
  caixa(0.7, 0.14, 0.3, tinta2, 2.35, 0.2, 0, -0.1);               // ponta do bico
  caixa(0.46, 0.035, 1.96, carbono, 2.62, 0.09, 0);                // asa dianteira
  caixa(0.32, 0.03, 1.9, tinta2, 2.5, 0.15, 0, 0.12);
  for (const s of [-1, 1]) caixa(0.52, 0.2, 0.03, carbono, 2.55, 0.16, s * 0.98);
  for (const s of [-1, 1]) { caixa(1.5, 0.42, 0.44, tinta, -0.85, 0.3, s * 0.58); caixa(0.06, 0.3, 0.34, carbono, -0.08, 0.32, s * 0.58); }
  caixa(0.55, 0.07, 0.62, carbono, 0.38, 0.6, 0);                  // borda do cockpit, à frente do volante
  for (const s of [-1, 1]) caixa(1.45, 0.17, 0.09, tinta, -0.2, 0.66, s * 0.37);   // laterais do cockpit (escondem os sidepods)
  caixa(1.7, 0.42, 0.48, tinta, -1.45, 0.46, 0, 0.06);             // capa do motor
  caixa(1.25, 0.32, 0.02, tinta2, -1.7, 0.8, 0, 0.12);             // barbatana
  if (!opts.semCabeca) {
    caixa(0.5, 0.36, 0.36, tinta, -0.72, 0.83, 0);                 // tomada de ar
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshStandardMaterial({ color: e.cor2 || '#ffffff', metalness: 0.5, roughness: 0.25, envMap: env }));
    cap.position.set(-0.3, 0.8, 0); g.add(cap);
    caixa(0.16, 0.06, 0.09, new THREE.MeshStandardMaterial({ color: idx % 2 ? 0x111111 : 0xf2e600, roughness: 0.5 }), -0.72, 1.04, 0); // câmera do T: amarela no primeiro carro, preta no segundo
  }
  // halo
  const halo = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.85, 0.95, -0.44), new THREE.Vector3(-0.3, 1.08, -0.46), new THREE.Vector3(0.22, 1.08, -0.26), new THREE.Vector3(0.36, 1.07, 0), new THREE.Vector3(0.22, 1.08, 0.26), new THREE.Vector3(-0.3, 1.08, 0.46), new THREE.Vector3(-0.85, 0.95, 0.44)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(halo, 48, 0.024, 8, false), carbono));
  const pilar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.56, 8), carbono); pilar.position.set(0.55, 0.85, 0); pilar.rotation.z = -1.0; g.add(pilar);
  // asa traseira
  caixa(0.34, 0.05, 1.0, carbono, -2.42, 0.84, 0, 0.12); caixa(0.24, 0.04, 1.0, tinta2, -2.5, 0.95, 0, 0.28);
  for (const s of [-1, 1]) caixa(0.62, 0.46, 0.03, tinta, -2.45, 0.78, s * 0.51);
  caixa(0.08, 0.5, 0.06, carbono, -2.3, 0.55, 0);
  // retrovisores
  for (const s of [-1, 1]) { caixa(0.05, 0.05, 0.12, tinta, 0.12, 0.7, s * 0.66); caixa(0.02, 0.02, 0.12, carbono, 0.12, 0.66, s * 0.56, 0, 0.3 * s); }
  // rodas com a faixa do composto
  const rodas = [];
  const faixa = new THREE.MeshStandardMaterial({ color: opts.composto || 0xffd21f, roughness: 0.6 });
  for (const [x, larg] of [[1.75, 0.37], [-1.75, 0.44]]) for (const s of [-1, 1]) {
    const r = new THREE.Group(); r.position.set(x, 0.36, s * 0.8);
    const pneu = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, larg, 22), borracha); pneu.rotation.x = Math.PI / 2; r.add(pneu);
    const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, larg + 0.01, 16), aro); cubo.rotation.x = Math.PI / 2; r.add(cubo);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.014, 6, 24), faixa); anel.position.z = s * (larg / 2 + 0.006); r.add(anel);
    g.add(r); rodas.push(r);
  }
  g.userData.rodas = rodas;
  // sombra de contato
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.3), new THREE.MeshBasicMaterial({ map: SOMBRA_TEX, transparent: true, depthWrite: false, opacity: 0.75 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.025; g.add(sombra);
  return g;
}
let SOMBRA_TEX = null;

/* ---------- a corrida ---------- */
function iniciaPilotar() {
  const fundo = document.createElement('div'); fundo.id = 'pilotar'; fundo.innerHTML = '<div class="pil-carrega"><b>Montando o Bahrein…</b><small>carregando a pista, os carros e as luzes</small></div>';
  document.body.appendChild(fundo); document.body.classList.add('pilotando', 'corrida-on');
  cortina();
  carregaThree().then(THREE => setTimeout(() => corridaPilotar(THREE, fundo), 30)).catch(() => {
    fundo.innerHTML = '<div class="pil-carrega"><b>Não deu para carregar o 3D</b><small>O arquivo vendor/three.min.js precisa estar junto do jogo. Abra o jogo pelo site ou pela pasta completa.</small><button class="bt am" type="button" id="pilSai">Voltar</button></div>';
    $('#pilSai').onclick = () => { fundo.remove(); document.body.classList.remove('pilotando', 'corrida-on'); telaPilotar(); };
  });
}
function corridaPilotar(THREE, raiz) {
  const circ = CIRC[PIL_PISTA], gp = geometriaPista(THREE, circ), { P, T, Nr, N, ds, L, linha } = gp;
  const totalVoltas = PIL_OPC.voltas, dif = { facil: 0.8, medio: 0.875, dificil: 0.955 }[PIL_OPC.dif] || 0.875;
  const perfil = perfilVelocidade(gp, 640);
  raiz.innerHTML = `<canvas id="pilCv"></canvas>
    <div class="ph ph-esq"><div class="ph-pos"><b id="phPos">P–</b><span id="phVolta">VOLTA –</span></div><ol class="ph-torre" id="phTorre"></ol></div>
    <div class="ph ph-dir"><dl class="ph-tempos"><dt>Volta</dt><dd id="phAtual">–</dd><dt>Última</dt><dd id="phUlt">–</dd><dt>Melhor</dt><dd id="phMelhor">–</dd></dl><canvas id="phMapa" width="200" height="140" aria-hidden="true"></canvas></div>
    <div class="ph ph-baixo"><div class="ph-bat"><div class="ph-bat-cab"><span>Bateria</span><b id="phModo">Equilibrado</b></div><div class="ph-bat-barra"><i id="phBat"></i></div><div class="ph-modos" id="phModos">${PIL.modos.map((m, i) => `<span data-m="${i}"><kbd>${i + 1}</kbd>${m.nome}</span>`).join('')}</div></div>
      <div class="ph-ultra" id="phUltra">Ultrapassagem</div>
      <div class="ph-vel"><b id="phVel">0</b><small>km/h</small><span id="phMarcha">N</span></div></div>
    <div class="ph-luzes" id="phLuzes" aria-hidden="true">${[0, 1, 2, 3, 4].map(() => '<span><i></i><i></i></span>').join('')}</div>
    <div class="ph-msg" id="phMsg" role="status" aria-live="polite"></div>
    <div class="ph-pausa oculto" id="phPausa"><div><h2>Pausa</h2><div class="acoes col"><button class="bt am grande" id="phCont" type="button">Continuar</button><button class="bt cl" id="phRein" type="button">Recomeçar a corrida</button><button class="bt cl" id="phSair" type="button">Sair para o menu</button></div><p class="nota">W A S D ou setas · Q E ou 1 2 3 bateria · C câmera · R volta para a pista</p></div></div>`;
  const cv = $('#pilCv');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const cena = new THREE.Scene();
  const corFog = new THREE.Color(0x1c1626);
  cena.fog = new THREE.Fog(corFog, 260, 2100); cena.background = corFog;
  const camera = new THREE.PerspectiveCamera(74, 16 / 9, 0.05, 4000); cena.add(camera);
  const aniso = renderer.capabilities.getMaxAnisotropy();

  // céu noturno com brilho da cidade no horizonte
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {}, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec3 vP; void main(){ float y = vP.y; vec3 topo = vec3(.012,.018,.045); vec3 meio = vec3(.07,.05,.12); vec3 horiz = vec3(.42,.2,.12); vec3 c = mix(horiz, meio, smoothstep(-.02,.12,y)); c = mix(c, topo, smoothstep(.12,.6,y)); gl_FragColor = vec4(c,1.); }' }));
  cena.add(ceu);
  { const n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = 0.15 + Math.random() * 1.3, r = 2800; pos.set([Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r], i * 3); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    cena.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xcfd6ff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }))); }
  // mapa de reflexo para a pintura dos carros (céu + faixas de luz dos refletores)
  const envCena = new THREE.Scene(); envCena.background = new THREE.Color(0x0c0e18);
  for (let i = 0; i < 10; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(30, 4), new THREE.MeshBasicMaterial({ color: 0xfff1d8, side: THREE.DoubleSide })); const a = i / 10 * 6.28; l.position.set(Math.cos(a) * 60, 30 + (i % 3) * 8, Math.sin(a) * 60); l.lookAt(0, 0, 0); envCena.add(l); }
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0x2a2420 })); chao.rotation.x = -Math.PI / 2; chao.position.y = -5; envCena.add(chao);
  const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(envCena, 0.04).texture;
  // luz: refletores (de cima, quente) e céu
  cena.add(new THREE.HemisphereLight(0x8a96c8, 0x3a2c22, 0.75));
  const sol = new THREE.DirectionalLight(0xfff0dc, 1.7); sol.position.set(120, 400, 80); cena.add(sol);

  SOMBRA_TEX = texCanvas(THREE, 128, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.scale(1, h / w); c.fillStyle = gr; c.fillRect(0, 0, w, w); c.restore(); });
  SOMBRA_TEX.wrapS = SOMBRA_TEX.wrapT = THREE.ClampToEdgeWrapping;

  // fita ao longo da pista entre dois afastamentos laterais (d0 e d1, em metros, positivo = direita)
  function fita(d0, d1, y0, y1, mat, vEsc = 10, filtro = null) {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const k = i % N, p = P[k], n = Nr[k], s = i * ds;
      const a0 = typeof d0 === 'function' ? d0(k) : d0, a1 = typeof d1 === 'function' ? d1(k) : d1;
      pos.push(p.x + n.x * a0, y0, p.z + n.z * a0, p.x + n.x * a1, y1, p.z + n.z * a1);
      uv.push(0, s / vEsc, 1, s / vEsc);
      if (i < N && (!filtro || filtro(k))) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); cena.add(m); return m;
  }
  // chão de areia
  const areia = texCanvas(THREE, 256, 256, (c, w, h) => ruido(c, w, h, '#8f7556', 0.18, 14000, 2), [260, 260]); areia.anisotropy = aniso;
  const solo = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ map: areia, roughness: 1 })); solo.rotation.x = -Math.PI / 2; solo.position.y = -0.05; cena.add(solo);
  // área de escape de asfalto, pintada nas bordas
  const escape = texCanvas(THREE, 64, 256, (c, w, h) => { ruido(c, w, h, '#4a4b4f', 0.16, 2500, 1); }, [1, 1]);
  fita(-PIL.w - 22, -PIL.w + 0.2, 0.005, 0.005, new THREE.MeshStandardMaterial({ map: escape, roughness: 0.95 }), 16);
  fita(PIL.w - 0.2, PIL.w + 22, 0.005, 0.005, new THREE.MeshStandardMaterial({ map: escape, roughness: 0.95 }), 16);
  // asfalto com as linhas brancas e o emborrachado no meio
  const asfalto = texCanvas(THREE, 512, 512, (c, w, h) => {
    ruido(c, w, h, '#38393c', 0.07, 30000, 2); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 40 + Math.random() * 120, 0, 0, 7); c.fill(); }
    const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,.22)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e9e7e0'; c.fillRect(6, 0, 10, h); c.fillRect(w - 16, 0, 10, h);
  });
  asfalto.anisotropy = aniso;
  fita(-PIL.w, PIL.w, 0.012, 0.012, new THREE.MeshStandardMaterial({ map: asfalto, roughness: 0.82, metalness: 0.05 }), 14);
  // zebras nas curvas
  const zebra = texCanvas(THREE, 32, 128, (c, w, h) => { for (let y = 0; y < h; y += 32) { c.fillStyle = '#d42a22'; c.fillRect(0, y, w, 16); c.fillStyle = '#ece9e2'; c.fillRect(0, y + 16, w, 16); } });
  const naCurva = k => Math.abs(gp.kap[k]) > 0.012;
  const zMat = new THREE.MeshStandardMaterial({ map: zebra, roughness: 0.7 });
  fita(-PIL.w - 1.3, -PIL.w, 0.03, 0.03, zMat, 4, naCurva); fita(PIL.w, PIL.w + 1.3, 0.03, 0.03, zMat, 4, naCurva);
  // muros com placas e a tela de proteção
  const placas = ['BOX BOX', 'HISTÓRIA HOJE', 'QUEM É O POLÍTICO', 'BRASIL NO TEMPO', 'BOX BOX', 'SAKHIR NIGHT RACE'];
  const placaTex = texCanvas(THREE, 1024, 64, (c, w, h) => { const cs = ['#ffb000', '#14161a', '#e5322a', '#efede7', '#1d2a55', '#0e6b4a']; placas.forEach((t, i) => { const x = i * w / placas.length; c.fillStyle = cs[i]; c.fillRect(x, 0, w / placas.length, h); c.fillStyle = ['#17130a', '#ffb000', '#fff', '#17130a', '#fff', '#fff'][i]; c.font = 'italic 900 30px Archivo, Arial, sans-serif'; c.textAlign = 'center'; c.fillText(t, x + w / placas.length / 2, 43); }); });
  const muroMat = new THREE.MeshStandardMaterial({ map: placaTex, roughness: 0.6, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: placaTex, emissiveIntensity: 0.25 });
  fita(-PIL.w - 22, -PIL.w - 22, 0, 1.1, muroMat, 90); fita(PIL.w + 22, PIL.w + 22, 0, 1.1, muroMat, 90);
  const telaTex = texCanvas(THREE, 64, 64, (c, w, h) => { c.strokeStyle = 'rgba(200,200,205,.55)'; c.lineWidth = 2; for (let i = -64; i < 128; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 64); c.stroke(); c.beginPath(); c.moveTo(i + 64, 0); c.lineTo(i, 64); c.stroke(); } });
  const telaMat = new THREE.MeshBasicMaterial({ map: telaTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.6 });
  fita(-PIL.w - 22, -PIL.w - 22, 1.1, 4.2, telaMat, 3); fita(PIL.w + 22, PIL.w + 22, 1.1, 4.2, telaMat, 3);
  // torres de iluminação (instanciadas) e o brilho das lâmpadas
  {
    const n = Math.floor(N / 14), poste = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 26, 6), new THREE.MeshStandardMaterial({ color: 0x55565c, roughness: 0.6 }), n);
    const cab = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 2.2, 3.4), new THREE.MeshStandardMaterial({ color: 0x222226, emissive: 0xfff3d6, emissiveIntensity: 0.6 }), n);
    const brilho = new Float32Array(n * 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let j = 0; j < n; j++) {
      const k = j * 14, lado = j % 2 ? 1 : -1, d = lado * (PIL.w + 27), x = P[k].x + Nr[k].x * d, z = P[k].z + Nr[k].z * d;
      m4.makeTranslation(x, 13, z); poste.setMatrixAt(j, m4);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -gp.h[k]); m4.compose(new THREE.Vector3(x, 26, z), q, new THREE.Vector3(1, 1, 1)); cab.setMatrixAt(j, m4);
      brilho.set([x - Nr[k].x * lado * 0.8, 26, z - Nr[k].z * lado * 0.8], j * 3);
    }
    cena.add(poste, cab);
    const glow = texCanvas(THREE, 64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.25, 'rgba(255,230,190,.55)'); gr.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    glow.wrapS = glow.wrapT = THREE.ClampToEdgeWrapping;
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(brilho, 3));
    cena.add(new THREE.Points(gg, new THREE.PointsMaterial({ map: glow, size: 13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff2dc })));
  }
  // reta dos boxes: arquibancada, prédio dos boxes, pórtico de largada e o grid pintado
  const sLarg = 0;
  {
    const ret = k => ({ p: P[k], n: Nr[k], t: T[k], h: gp.h[k] });
    const r0 = ret(0), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -r0.h);
    const publico = texCanvas(THREE, 512, 128, (c, w, h) => { c.fillStyle = '#1a1b20'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = `hsl(${Math.random() * 360},${30 + Math.random() * 50}%,${30 + Math.random() * 45}%)`; c.fillRect(Math.random() * w, Math.random() * h, 3, 4); } for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, y, w, 3); } }, [6, 1]);
    for (let j = -3; j <= 3; j++) {
      const k = (j * 25 + N) % N, r = ret(k), qq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -r.h);
      const arq = new THREE.Mesh(new THREE.BoxGeometry(96, 14, 18), [0, 0, 0, 0, 1, 0].map(i => i ? new THREE.MeshStandardMaterial({ map: publico, roughness: 0.9, emissive: 0x332a22, emissiveIntensity: 0.6 }) : new THREE.MeshStandardMaterial({ color: 0x2a2b30, roughness: 0.8 })));
      arq.position.set(r.p.x - r.n.x * (PIL.w + 36), 7, r.p.z - r.n.z * (PIL.w + 36)); arq.quaternion.copy(qq); arq.rotateX(0.32); cena.add(arq);
      const boxes = new THREE.Mesh(new THREE.BoxGeometry(96, 9, 14), new THREE.MeshStandardMaterial({ color: 0x2e3036, roughness: 0.5, emissive: 0x6f6650, emissiveIntensity: 0.25 }));
      boxes.position.set(r.p.x + r.n.x * (PIL.w + 34), 4.5, r.p.z + r.n.z * (PIL.w + 34)); boxes.quaternion.copy(qq); cena.add(boxes);
    }
    // pórtico com as cinco luzes
    const portico = new THREE.Group(); portico.position.set(r0.p.x, 0, r0.p.z); portico.quaternion.copy(q); cena.add(portico);
    const mt = new THREE.MeshStandardMaterial({ color: 0x1d1e22, roughness: 0.5 });
    for (const s of [-1, 1]) { const po = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8, 0.5), mt); po.position.set(0, 4, s * (PIL.w + 2)); portico.add(po); }
    const viga = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, PIL.w * 2 + 4.5), mt); viga.position.set(0, 7.6, 0); portico.add(viga);
    const luzes = [];
    for (let i = 0; i < 5; i++) for (const yy of [7.3, 7.9]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshStandardMaterial({ color: 0x220606, emissive: 0xff1a10, emissiveIntensity: 0 })); l.position.set(-0.42, yy, (i - 2) * 1.1); portico.add(l); luzes.push({ l, i }); }
    portico.userData.luzes = luzes; cena.userData.portico = portico;
    // linha de chegada e posições do grid
    const quad = texCanvas(THREE, 64, 8, (c, w, h) => { for (let x = 0; x < w; x += 4) for (let y = 0; y < h; y += 4) { c.fillStyle = (x / 4 + y / 4) % 2 ? '#111' : '#f2f2f2'; c.fillRect(x, y, 4, 4); } });
    const linhaCheg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, PIL.w * 2), new THREE.MeshStandardMaterial({ map: quad, roughness: 0.7 })); linhaCheg.rotation.x = -Math.PI / 2; linhaCheg.position.set(r0.p.x, 0.02, r0.p.z);
    const lc = new THREE.Group(); lc.position.copy(linhaCheg.position); lc.quaternion.copy(q); linhaCheg.position.set(0, 0, 0); lc.add(linhaCheg); cena.add(lc);
    const branco = new THREE.MeshBasicMaterial({ color: 0xe9e7e0 });
    for (let j = 0; j < 22; j++) { const s = -8 - j * 8, k = ((Math.round(s / ds)) % N + N) % N, d = j % 2 ? 2.6 : -2.6, r = ret(k);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 2.2), branco); m.rotation.x = -Math.PI / 2; const gg2 = new THREE.Group(); gg2.position.set(r.p.x + r.n.x * d + r.t.x * 3.1, 0.022, r.p.z + r.n.z * d + r.t.z * 3.1); gg2.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -r.h); gg2.add(m); cena.add(gg2); }
  }
  // placas de distância antes das frenagens fortes
  {
    const placa = d => texCanvas(THREE, 64, 64, (c, w, h) => { c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 30px Archivo, Arial'; c.textAlign = 'center'; c.fillText(d, 32, 44); });
    const mats = { 100: new THREE.MeshStandardMaterial({ map: placa('100'), emissive: 0xffffff, emissiveMap: placa('100'), emissiveIntensity: 0.4 }), 50: new THREE.MeshStandardMaterial({ map: placa('50'), emissive: 0xffffff, emissiveMap: placa('50'), emissiveIntensity: 0.4 }) };
    for (let i = 0; i < N; i++) {
      const a = perfil[i], b = perfil[(i + 12) % N];
      if (a > 70 && b < a * 0.62 && perfil[(i - 1 + N) % N] <= a) {
        for (const [dist, mat] of [[100, mats[100]], [50, mats[50]]]) { const k = (i + 25 - Math.round(dist / ds) + N) % N, lado = gp.kap[(i + 25) % N] > 0 ? -1 : 1, d = lado * (PIL.w + 3);
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), mat); pl.position.set(P[k].x + Nr[k].x * d, 1.2, P[k].z + Nr[k].z * d); pl.rotation.y = -gp.h[k] - Math.PI / 2; cena.add(pl); }
        i += 30;
      }
    }
  }

  /* ---------- carros ---------- */
  const eqs = equipesCat('mundial'), todos = eqs.flatMap(e => e.pil.map((id, i) => ({ p: piloto(id), e, i })));
  const ordemForca = todos.map(x => ({ ...x, f: x.e.perf * 0.7 + x.p.ritmo * 0.3 + rnd(-3, 3) })).sort((a, b) => b.f - a.f);
  let gridOrd = ordemForca.filter(x => x.p.id !== G.pilotoId), eu = ordemForca.find(x => x.p.id === G.pilotoId);
  const slot = PIL_OPC.grid === 'pole' ? 0 : PIL_OPC.grid === 'fundo' ? gridOrd.length : PIL_OPC.grid === 'meio' ? 10 : ordemForca.indexOf(eu);
  gridOrd.splice(slot, 0, eu);
  const carros = gridOrd.map((x, j) => {
    const meu = x.p.id === G.pilotoId;
    const skill = meu ? 1 : dif * (0.962 + (x.e.perf - 75) / 25 * 0.032 + (x.p.ritmo - 85) / 15 * 0.012);
    const obj = montaCarro(THREE, x.e, x.i, env, { semCabeca: meu, composto: 0xffd21f });
    cena.add(obj);
    return { p: x.p, e: x.e, meu, obj, skill, s: -8 - j * 8 - 3.1, d: j % 2 ? 2.6 : -2.6, v: 0, voltas: 0, reacao: meu ? 0 : 0.18 + Math.random() * 0.35, tFim: null, melhor: Infinity, ultima: null, tIni: 0, dAlvo: 0, cod: x.p.cod, ultra: 0, rodaAng: 0 };
  });
  const eu2 = carros.find(c => c.meu);
  eu2.h = gp.h[idx(eu2.s)]; eu2.x = 0; eu2.z = 0;
  { const k = idx(eu2.s), p = P[k]; eu2.x = p.x + Nr[k].x * eu2.d; eu2.z = p.z + Nr[k].z * eu2.d; }
  eu2.bat = PIL.bat * 0.82; eu2.modo = 1; eu2.marcha = 1; eu2.rpm = 4000; eu2.volante = 0; eu2.k = idx(eu2.s); eu2.pen = 0;

  /* ---------- volante com display ---------- */
  const disp = document.createElement('canvas'); disp.width = 512; disp.height = 256;
  const dctx = disp.getContext('2d'), dTex = new THREE.CanvasTexture(disp); dTex.colorSpace = THREE.SRGBColorSpace;
  const volante = new THREE.Group();
  {
    const forma = new THREE.Shape(); const w = 0.15, h = 0.085;
    forma.moveTo(-w, -h); forma.lineTo(w, -h); forma.quadraticCurveTo(w + 0.07, -h, w + 0.07, 0); forma.quadraticCurveTo(w + 0.07, h + 0.02, w - 0.02, h); forma.lineTo(-w + 0.02, h); forma.quadraticCurveTo(-w - 0.07, h + 0.02, -w - 0.07, 0); forma.quadraticCurveTo(-w - 0.07, -h, -w, -h);
    const base = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.55, metalness: 0.3, envMap: env }));
    base.position.z = -0.035; volante.add(base);
    for (const s of [-1, 1]) { const pega = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.12, 4, 10), new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.95 })); pega.position.set(s * 0.205, -0.005, -0.01); volante.add(pega); }
    const visor = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.085), new THREE.MeshBasicMaterial({ map: dTex, toneMapped: false })); visor.position.set(0, 0.012, 0.005); volante.add(visor);
    const cores = [0xe5322a, 0x29c46f, 0xffb000, 0x3d9df5];
    [[-0.12, -0.05], [0.12, -0.05], [-0.13, 0.04], [0.13, 0.04]].forEach(([x, y], i) => { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12), new THREE.MeshStandardMaterial({ color: cores[i], roughness: 0.4, emissive: cores[i], emissiveIntensity: 0.25 })); bt.rotation.x = Math.PI / 2; bt.position.set(x, y, 0.004); volante.add(bt); });
    volante.position.set(0, -0.215, -0.5); volante.rotation.x = -0.42; volante.scale.setScalar(1.05); camera.add(volante);
  }
  function desenhaDisplay(c) {
    const w = 512, h = 256, kmh = Math.round(Math.abs(c.v) * 3.6), pctRpm = Math.max(0, Math.min(1, (c.rpm - 9000) / 3800));
    dctx.fillStyle = '#050607'; dctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 15; i++) { const on = pctRpm * 15 > i; dctx.fillStyle = on ? (i < 5 ? '#29c46f' : i < 10 ? '#ff3a2a' : '#5aa8ff') : '#1b1d22'; dctx.beginPath(); dctx.arc(36 + i * 31, 22, 10, 0, 7); dctx.fill(); }
    dctx.textAlign = 'center'; dctx.fillStyle = '#fff'; dctx.font = '900 130px Archivo, Arial'; dctx.fillText(c.v < -0.3 ? 'R' : c.marcha, w / 2, 182);
    dctx.font = '800 54px Archivo, Arial'; dctx.textAlign = 'left'; dctx.fillText(kmh, 22, 120); dctx.font = '600 22px Archivo, Arial'; dctx.fillStyle = '#9b9a94'; dctx.fillText('km/h', 24, 148);
    const b = c.bat / PIL.bat; dctx.textAlign = 'right'; dctx.fillStyle = b < 0.2 ? '#ff5a4f' : '#ffd21f'; dctx.font = '800 50px Archivo, Arial'; dctx.fillText(Math.round(b * 100) + '%', w - 20, 120);
    dctx.font = '600 22px Archivo, Arial'; dctx.fillStyle = '#9b9a94'; dctx.fillText('bateria', w - 22, 148);
    dctx.fillStyle = '#1b1d22'; dctx.fillRect(22, 200, w - 44, 18); dctx.fillStyle = PIL.modos[c.modo].id === 'ataque' ? '#ff5a4f' : PIL.modos[c.modo].id === 'recarga' ? '#29c46f' : '#ffd21f'; dctx.fillRect(22, 200, (w - 44) * b, 18);
    dctx.textAlign = 'center'; dctx.font = '800 24px Archivo, Arial'; dctx.fillStyle = c.ultra > 0 ? '#5aa8ff' : '#efede7'; dctx.fillText(c.ultra > 0 ? 'ULTRAPASSAGEM' : PIL.modos[c.modo].nome.toUpperCase(), w / 2, 246);
    dTex.needsUpdate = true;
  }

  /* ---------- som do motor (sintetizado) ---------- */
  const AU = (() => {
    if (!OPJ.som) return null;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)(), mestre = ac.createGain(); mestre.gain.value = OPJ.vol * 0.55; mestre.connect(ac.destination);
      const filtro = ac.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 1200; filtro.Q.value = 2.5; filtro.connect(mestre);
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), o3 = ac.createOscillator(), g1 = ac.createGain(), g2 = ac.createGain(), g3 = ac.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; o3.type = 'sawtooth'; g1.gain.value = 0.16; g2.gain.value = 0.05; g3.gain.value = 0.07;
      o1.connect(g1); o2.connect(g2); o3.connect(g3); [g1, g2, g3].forEach(x => x.connect(filtro)); [o1, o2, o3].forEach(o => o.start());
      const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), x = buf.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
      const vento = ac.createBufferSource(); vento.buffer = buf; vento.loop = true; const fv = ac.createBiquadFilter(); fv.type = 'bandpass'; fv.frequency.value = 900; const gv = ac.createGain(); gv.gain.value = 0; vento.connect(fv); fv.connect(gv); gv.connect(mestre); vento.start();
      const pneu = ac.createBufferSource(); pneu.buffer = buf; pneu.loop = true; const fp = ac.createBiquadFilter(); fp.type = 'bandpass'; fp.frequency.value = 2600; fp.Q.value = 6; const gp2 = ac.createGain(); gp2.gain.value = 0; pneu.connect(fp); fp.connect(gp2); gp2.connect(mestre); pneu.start();
      return { ac, mestre, atualiza(rpm, acel, v, desliza) { const t = ac.currentTime, f = rpm / 60 * 3; o1.frequency.setTargetAtTime(f, t, 0.03); o2.frequency.setTargetAtTime(f * 0.5, t, 0.03); o3.frequency.setTargetAtTime(f * 1.5 + 3, t, 0.03); filtro.frequency.setTargetAtTime(500 + acel * 2600 + rpm / 8, t, 0.05); g1.gain.setTargetAtTime(0.06 + acel * 0.14, t, 0.05); gv.gain.setTargetAtTime(Math.min(0.12, v * v / 60000), t, 0.1); gp2.gain.setTargetAtTime(Math.min(0.16, desliza * 0.25), t, 0.05); },
        fecha() { try { ac.close(); } catch (e) { } } };
    } catch (e) { return null; }
  })();

  /* ---------- teclado ---------- */
  const tec = {};
  const ESC_TECLAS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'KeyW', 'KeyA', 'KeyS', 'KeyD'];
  let pausa = false, camModo = PIL_OPC.cam, estado = 'grid', tCorrida = 0, tLuzes = 0, luzOn = 0, tApaga = 0, fim = false, msgAte = 0;
  const onDown = ev => {
    if (ESC_TECLAS.includes(ev.key) || ESC_TECLAS.includes(ev.code)) ev.preventDefault();
    tec[ev.code] = true;
    if (ev.code === 'Escape' || ev.code === 'KeyP') { ev.stopPropagation(); return alternaPausa(); }
    if (pausa) return;
    if (ev.code === 'KeyC') { camModo = camModo === 'cockpit' ? 'tras' : 'cockpit'; PIL_OPC.cam = camModo; salvaPilOpc(); volante.visible = camModo === 'cockpit'; }
    if (ev.code === 'KeyQ') mudaModo(eu2.modo - 1); if (ev.code === 'KeyE') mudaModo(eu2.modo + 1);
    if (ev.code === 'Digit1' || ev.code === 'Numpad1') mudaModo(0); if (ev.code === 'Digit2' || ev.code === 'Numpad2') mudaModo(1); if (ev.code === 'Digit3' || ev.code === 'Numpad3') mudaModo(2);
    if (ev.code === 'KeyR' && estado === 'corrida') voltaParaPista();
  };
  const onUp = ev => { tec[ev.code] = false; };
  addEventListener('keydown', onDown, true); addEventListener('keyup', onUp, true);
  const blur = () => { for (const k in tec) tec[k] = false; if (estado === 'corrida' && !pausa && !fim) alternaPausa(); };
  addEventListener('blur', blur);
  function mudaModo(m) { m = Math.max(0, Math.min(2, m)); if (m === eu2.modo) return; eu2.modo = m; SOM.toca('clique'); mostra(`Bateria: ${PIL.modos[m].nome}`, 1.2); hudModos(); }
  function hudModos() { document.querySelectorAll('#phModos span').forEach(s => s.classList.toggle('on', +s.dataset.m === eu2.modo)); $('#phModo').textContent = PIL.modos[eu2.modo].nome; }
  function alternaPausa() {
    if (fim) return; pausa = !pausa; $('#phPausa').classList.toggle('oculto', !pausa);
    if (AU) pausa ? AU.ac.suspend() : AU.ac.resume();
    if (pausa) $('#phCont').focus(); tPrev = performance.now();
  }
  $('#phCont').onclick = () => alternaPausa();
  $('#phRein').onclick = () => { encerra(); iniciaPilotar(); };
  $('#phSair').onclick = () => { encerra(); irAoMenu(); };
  function mostra(t, dur = 2.2, cls = '') { const m = $('#phMsg'); m.textContent = t; m.className = 'ph-msg on ' + cls; msgAte = tCorrida + dur; }
  function voltaParaPista() { const k = idx(eu2.s); eu2.d = Math.max(-PIL.w + 2, Math.min(PIL.w - 2, linha[k])); eu2.h = gp.h[k]; eu2.v = 0; eu2.k = k; const p = P[k]; eu2.x = p.x + Nr[k].x * eu2.d; eu2.z = p.z + Nr[k].z * eu2.d; mostra('De volta à pista', 1.5); }

  function idx(s) { return ((Math.floor(s / ds) % N) + N) % N; }
  function posMundo(s, d) { const k = idx(s), f = (((s / ds) % N) + N) % N - k, a = P[k], b = P[(k + 1) % N], n = Nr[k]; return { x: a.x + (b.x - a.x) * f + n.x * d, z: a.z + (b.z - a.z) * f + n.z * d, k }; }
  const kd = 0.5 * PIL.rho * PIL.ClA / PIL.m, kar = 0.5 * PIL.rho * PIL.CdA / PIL.m;

  /* ---------- física do seu carro ---------- */
  let desliza = 0, acelIn = 0, tremor = 0;
  function fisicaEu(c, dt) {
    const acel = (tec.KeyW || tec.ArrowUp) ? 1 : 0, freio = (tec.KeyS || tec.ArrowDown) ? 1 : 0;
    const esq = (tec.KeyA || tec.ArrowLeft) ? 1 : 0, dir = (tec.KeyD || tec.ArrowRight) ? 1 : 0;
    const largou = estado === 'corrida';
    acelIn += ((largou || estado === 'luzes' ? acel : 0) - acelIn) * Math.min(1, dt * 9);
    const v = c.v, va = Math.abs(v);
    // volante: rápido em baixa, curto em alta
    const alvoV = (dir - esq), maxEst = Math.max(0.05, 0.36 - va * 0.0034);
    c.volante += (alvoV - c.volante) * Math.min(1, dt * (alvoV ? 4.2 : 7));
    const ang = c.volante * maxEst;
    // energia: motor a combustão + bateria (modo escolhido) + modo ultrapassagem automático
    const modo = PIL.modos[c.modo];
    let kw = PIL.ice;
    const deploy = c.bat > 0.02 ? modo.kw + (c.ultra > 0 ? 120 : 0) : 0;
    kw += Math.min(PIL.ersMax + 120, deploy) * acelIn;
    if (modo.rec && acelIn > 0.1) { kw -= 110 * acelIn; c.bat = Math.min(PIL.bat, c.bat + modo.rec * dt * acelIn); }
    // gasto da bateria em escala de jogo: o equilibrado dura umas voltas, o ataque esvazia em menos de uma
    if (deploy && acelIn > 0.05) c.bat = Math.max(0, c.bat - deploy * acelIn * dt / 1000 * 0.5 * (c.ultra > 0 ? 0.55 : 1));
    const fora = Math.abs(c.d) > PIL.w + 1.3, areia = Math.abs(c.d) > PIL.w + 22;
    const muSup = areia ? 0.45 : fora ? 0.92 : 1;
    const gripLong = PIL.mu * (PIL.g + kd * v * v) * muSup;
    let a = 0;
    if (!largou && estado !== 'fim') { a = 0; }
    else if (freio && v > 0.4) {
      a = -PIL.muFreio * (PIL.g + kd * v * v) * muSup * freio;
      c.bat = Math.min(PIL.bat, c.bat + Math.min(0.32, va * 0.0055) * freio * dt);   // regeneração na frenagem
    } else if (freio && v <= 0.4) { a = -6; }                                        // ré
    else {
      const tracao = Math.min(gripLong * 0.62, kw * 1000 / (PIL.m * Math.max(4, va)));
      a = tracao * acelIn - (acelIn < 0.05 && v > 0 ? 1.6 : 0);
      if (acelIn < 0.05 && v > 8) c.bat = Math.min(PIL.bat, c.bat + 0.06 * dt);
    }
    a -= Math.sign(v) * kar * v * v + Math.sign(v) * 0.15 * PIL.g * (areia ? 6 : fora ? 0.6 : 0.1);
    let nv = v + a * dt; if (v > 0 && nv < 0 && !(freio && v <= 0.4)) nv = 0; nv = Math.max(-8, nv);
    // curva: o que o volante pede contra o que o pneu aguenta (passou disso, o carro sai de frente)
    const kap = Math.tan(ang) / 3.6, latPede = nv * nv * Math.abs(kap), latMax = PIL.mu * (PIL.g + kd * nv * nv) * muSup;
    let kapEf = kap; desliza = 0;
    if (latPede > latMax && Math.abs(nv) > 3) { kapEf = Math.sign(kap) * latMax / (nv * nv); desliza = Math.min(1, (latPede - latMax) / latMax); nv -= Math.sign(nv) * desliza * 6 * dt; }
    c.h += kapEf * nv * dt;
    c.v = nv;
    c.x += Math.cos(c.h) * nv * dt; c.z += Math.sin(c.h) * nv * dt;
    // onde estou na pista (busca local perto do último ponto)
    let melhor = c.k, md = Infinity;
    for (let j = -25; j <= 25; j++) { const k = (c.k + j + N) % N, dx = c.x - P[k].x, dz = c.z - P[k].z, dd = dx * dx + dz * dz; if (dd < md) { md = dd; melhor = k; } }
    const kAnt = c.k; c.k = melhor;
    let dk = melhor - kAnt; if (dk > N / 2) dk -= N; if (dk < -N / 2) dk += N;
    const dx = c.x - P[melhor].x, dz = c.z - P[melhor].z;
    c.d = dx * Nr[melhor].x + dz * Nr[melhor].z;
    c.s += dk * ds + 0;
    // muro
    if (Math.abs(c.d) > PIL.w + 21.2) { const lado = Math.sign(c.d), alvo = lado * (PIL.w + 21); c.x -= Nr[melhor].x * (c.d - alvo); c.z -= Nr[melhor].z * (c.d - alvo); c.d = alvo; c.v *= 0.55; c.h = gp.h[melhor] - lado * 0.15; tremor = 1; SOM.toca('alerta'); mostra('No muro!', 1.2, 'ruim'); }
    // câmbio automático de 8 marchas
    const kmh = Math.abs(c.v) * 3.6, lim = [0, 95, 135, 170, 205, 240, 272, 300, 999];
    let m = 1; while (m < 8 && kmh > lim[m]) m++;
    if (m !== c.marcha) { c.marcha = m; }
    const ini = lim[m - 1], fimM = Math.min(lim[m], 345); c.rpm = 9600 + (kmh - ini) / Math.max(1, fimM - ini) * 3200;
    if (m === 1) c.rpm = 5000 + kmh / lim[1] * 7600;
    if (!largou) c.rpm = 5000 + acel * 6500 + Math.random() * 200;
    c.rpm = Math.max(4200, Math.min(13000, c.rpm));
    if (AU) AU.atualiza(c.rpm, Math.max(acel * (largou ? 1 : 0.7), 0.15), c.v, desliza);
  }

  /* ---------- IA ---------- */
  function iaPasso(c, dt, ordem) {
    if (c.tFim != null) { c.v = Math.max(0, c.v - 4 * dt); c.s += c.v * dt; return; }
    if (estado !== 'corrida' || tCorrida - tApaga < c.reacao) return;
    const k = idx(c.s), alvoV = perfil[(k + 2) % N] * c.skill * (c.ultra > 0 ? 1.015 : 1);
    // tráfego: carro à frente na mesma faixa
    let frente = null, gapF = Infinity;
    for (const o of carros) { if (o === c) continue; let gap = (o.voltas * L + o.s) - (c.voltas * L + c.s); if (gap < -L / 2) gap += L; if (gap > 0 && gap < 22 && Math.abs(o.d - c.d) < 2.3 && gap < gapF) { gapF = gap; frente = o; } }
    let vAlvo = alvoV;
    c.dAlvo = linha[(k + 8) % N];
    if (frente) {
      if (alvoV > frente.v + 1.5 && gapF < 18) { const lados = [frente.d + 3.2, frente.d - 3.2].filter(x => Math.abs(x) < PIL.w - 1.1); c.dAlvo = lados.sort((a, b) => Math.abs(a - c.d) - Math.abs(b - c.d))[0] ?? c.d; }
      if (gapF < 9 && Math.abs(frente.d - c.d) < 2) vAlvo = Math.min(vAlvo, frente.v - (gapF < 5 ? 2 : 0));
    }
    const a = vAlvo > c.v ? Math.min(PIL.mu * (PIL.g + kd * c.v * c.v) * 0.6, 640000 / (PIL.m * Math.max(4, c.v))) - kar * c.v * c.v : -PIL.muFreio * (PIL.g + kd * c.v * c.v) * 0.9;
    c.v = vAlvo > c.v ? Math.min(vAlvo, c.v + a * dt) : Math.max(vAlvo, c.v + a * dt);
    c.v = Math.max(0, c.v);
    c.d += Math.max(-3.2 * dt, Math.min(3.2 * dt, c.dAlvo - c.d));
    c.s += c.v * dt;
  }
  // contato entre carros (você e a IA)
  function contatos() {
    for (const o of carros) {
      if (o.meu) continue;
      let ds2 = (o.voltas * L + o.s) - (eu2.voltas * L + eu2.s); if (ds2 > L / 2) ds2 -= L; if (ds2 < -L / 2) ds2 += L;
      const dd = o.d - eu2.d;
      if (Math.abs(ds2) < 5.2 && Math.abs(dd) < 1.95) {
        const empurra = (1.95 - Math.abs(dd)) / 2 * Math.sign(dd || 1);
        if (Math.abs(ds2) > 3.5) { if (ds2 > 0) { eu2.v = Math.min(eu2.v, o.v - 1.5); } else o.v = Math.min(o.v, eu2.v - 1); }
        else { o.d += empurra; const k = idx(eu2.s); eu2.x -= Nr[k].x * empurra; eu2.z -= Nr[k].z * empurra; eu2.d -= empurra; eu2.v *= 0.985; }
        if (tCorrida - (contatos.t || 0) > 0.6) { contatos.t = tCorrida; tremor = 0.6; SOM.toca('alerta'); }
      }
    }
  }
  // modo ultrapassagem: liga sozinho a menos de 1 segundo do carro da frente
  function ultrapassagem(ordem) {
    ordem.forEach((c, i) => {
      if (i === 0 || c.tFim != null) { c.ultra = Math.max(0, c.ultra - 1 / 60); return; }
      const f = ordem[i - 1], gap = ((f.voltas * L + f.s) - (c.voltas * L + c.s)) / Math.max(10, c.v);
      if (gap < 1 && tCorrida - tApaga > 8) { if (c.meu && c.ultra <= 0) { mostra('Modo ultrapassagem ligado', 1.4, 'azul'); SOM.toca('ok'); } c.ultra = 3; }
      else c.ultra = Math.max(0, c.ultra - 1 / 60);
    });
  }
  function ordemCorrida() { return carros.slice().sort((a, b) => (a.tFim != null && b.tFim != null) ? a.tFim - b.tFim : a.tFim != null ? -1 : b.tFim != null ? 1 : (b.voltas * L + b.s) - (a.voltas * L + a.s)); }
  // voltas: cruza a linha de chegada
  function contaVolta(c, sAnt) {
    if (c.s >= L) { c.s -= L; c.voltas++; voltaFechou(c); }
    else if (c.s < -L / 2 && sAnt >= -L / 2 && c.voltas > 0) { c.s += L; c.voltas--; }
    else if (sAnt < 0 && c.s >= 0 && c.voltas === 0 && !c.largouLinha) { c.largouLinha = true; c.voltas = 0; c.tIni = tCorrida; }
  }
  function voltaFechou(c) {
    const tv = tCorrida - c.tIni; c.tIni = tCorrida;
    if (c.voltas >= 2 || (c.voltas === 1 && c.largouLinha)) { c.ultima = tv; if (tv < c.melhor) c.melhor = tv; }
    if (c.voltas > totalVoltas - 1 && c.tFim == null && c.voltas >= totalVoltas) c.tFim = tCorrida + (c.meu ? eu2.pen : 0);
    if (c.meu) {
      if (c.voltas === totalVoltas - 1) mostra('Última volta!', 2.5);
      else if (c.ultima && c.ultima === c.melhor && c.voltas >= 2) mostra('Sua melhor volta: ' + tempoFmt(c.ultima), 2.4, 'roxo');
      if (c.tFim != null) terminaCorrida();
    }
  }

  /* ---------- câmera ---------- */
  function poeCarros() {
    for (const c of carros) {
      let x, z, h;
      if (c.meu) { x = c.x; z = c.z; h = c.h; }
      else { const a = posMundo(c.s, c.d), b = posMundo(c.s + 3, c.d + (c.dAlvo - c.d) * 0.08); x = a.x; z = a.z; h = Math.atan2(b.z - a.z, b.x - a.x); }
      c.obj.position.set(x, 0, z); c.obj.rotation.y = -h;
      c.rodaAng = (c.rodaAng + c.v / 0.36 / 60) % 6.283;
      for (const r of c.obj.userData.rodas) r.children[0].rotation.y = c.rodaAng;
      if (c.meu) { const fr = c.obj.userData.rodas; fr[0].rotation.y = c.volante * 0.3; fr[1].rotation.y = c.volante * 0.3; }
    }
  }
  const alvoCam = new THREE.Vector3();
  function poeCamera(dt) {
    const c = eu2, ch = Math.cos(c.h), sh = Math.sin(c.h), vib = Math.min(1, Math.abs(c.v) / 80) * 0.006 + tremor * 0.03;
    tremor = Math.max(0, tremor - dt * 2.5);
    if (camModo === 'cockpit') {
      camera.position.set(c.x + ch * -0.36, 0.9 + (Math.random() - 0.5) * vib, c.z + sh * -0.36);
      alvoCam.set(c.x + ch * 20, 0.78 + (Math.random() - 0.5) * vib * 4, c.z + sh * 20);
      camera.fov = 72 + Math.min(10, Math.abs(c.v) / 9);
      c.obj.visible = true;
    } else {
      camera.position.set(c.x - ch * 7.5, 2.4, c.z - sh * 7.5);
      alvoCam.set(c.x + ch * 6, 0.9, c.z + sh * 6);
      camera.fov = 68 + Math.min(8, Math.abs(c.v) / 11);
    }
    camera.updateProjectionMatrix(); camera.lookAt(alvoCam);
    volante.rotation.z = -c.volante * 0.9;
  }

  /* ---------- HUD ---------- */
  const mapa = $('#phMapa'), mctx = mapa.getContext('2d');
  const mm = (() => { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } const e = Math.min(184 / (x1 - x0), 124 / (z1 - z0)); return { f: (x, z) => [8 + (x - x0) * e + (184 - (x1 - x0) * e) / 2, 8 + (z - z0) * e + (124 - (z1 - z0) * e) / 2] }; })();
  let ultHud = 0;
  function hud(ordem) {
    const pos = ordem.indexOf(eu2) + 1;
    $('#phPos').textContent = 'P' + pos; $('#phVolta').textContent = estado === 'grid' || estado === 'luzes' ? 'LARGADA' : `VOLTA ${Math.min(totalVoltas, eu2.voltas + 1)}/${totalVoltas}`;
    $('#phVel').textContent = Math.round(Math.abs(eu2.v) * 3.6); $('#phMarcha').textContent = eu2.v < -0.3 ? 'R' : estado === 'corrida' || eu2.v > 0.5 ? eu2.marcha : 'N';
    $('#phBat').style.width = (eu2.bat / PIL.bat * 100) + '%'; $('#phBat').className = eu2.bat / PIL.bat < 0.2 ? 'baixa' : '';
    $('#phUltra').classList.toggle('on', eu2.ultra > 0);
    $('#phAtual').textContent = eu2.largouLinha && estado === 'corrida' ? tempoFmt(tCorrida - eu2.tIni) : '–';
    if (tCorrida > msgAte) $('#phMsg').classList.remove('on');
    if (tCorrida - ultHud > 0.33) {
      ultHud = tCorrida;
      $('#phUlt').textContent = eu2.ultima ? tempoFmt(eu2.ultima) : '–'; $('#phMelhor').textContent = isFinite(eu2.melhor) ? tempoFmt(eu2.melhor) : '–';
      const lid = ordem[0];
      $('#phTorre').innerHTML = ordem.map((c, i) => { const gap = i === 0 ? 'Líder' : c.tFim != null && lid.tFim != null ? '+' + (c.tFim - lid.tFim).toFixed(1).replace('.', ',') : (() => { const dd = (lid.voltas * L + lid.s) - (c.voltas * L + c.s); return dd > L ? `+${Math.floor(dd / L)} v` : '+' + (dd / Math.max(20, c.v)).toFixed(1).replace('.', ','); })();
        return `<li class="${c.meu ? 'meu' : ''}${Math.abs(i - pos + 1) > 3 && i > 2 && !c.meu ? ' longe' : ''}"><b>${i + 1}</b><i style="background:${c.e.cor}"></i><span>${esc(c.cod)}</span><em>${gap}</em></li>`; }).join('');
    }
    mctx.clearRect(0, 0, 200, 140);
    mctx.strokeStyle = 'rgba(239,237,231,.85)'; mctx.lineWidth = 3; mctx.beginPath(); P.forEach((p, i) => { const [x, y] = mm.f(p.x, p.z); i ? mctx.lineTo(x, y) : mctx.moveTo(x, y); }); mctx.closePath(); mctx.stroke();
    for (const c of carros) { const q = c.meu ? { x: c.x, z: c.z } : posMundo(c.s, c.d), [x, y] = mm.f(q.x, q.z); mctx.fillStyle = c.meu ? '#ffb000' : c.e.cor; mctx.beginPath(); mctx.arc(x, y, c.meu ? 4.2 : 2.8, 0, 7); mctx.fill(); if (c.meu) { mctx.strokeStyle = '#111'; mctx.lineWidth = 1.5; mctx.stroke(); } }
  }

  /* ---------- largada: cinco luzes ---------- */
  function luzes(dt) {
    const lz = cena.userData.portico.userData.luzes, el = document.querySelectorAll('#phLuzes span');
    if (estado === 'grid' && tCorrida > 1.6) { estado = 'luzes'; tLuzes = tCorrida; $('#phLuzes').classList.add('on'); }
    if (estado === 'luzes') {
      const n = Math.min(5, Math.floor((tCorrida - tLuzes) / 0.9) + 1);
      if (n !== luzOn) { luzOn = n; SOM.toca('luz'); }
      if (n === 5 && !tApaga) tApaga = tLuzes + 4.5 + 0.4 + Math.random() * 1.6;
      if (tApaga && tCorrida >= tApaga) { estado = 'corrida'; luzOn = 0; SOM.toca('largada'); mostra('Luzes apagadas!', 1.6, 'verde'); setTimeout(() => $('#phLuzes').classList.remove('on'), 900); }
      // largada queimada
      if (eu2.v > 1.2 && estado === 'luzes' && !eu2.queimou) { eu2.queimou = true; eu2.pen = 5; mostra('Largada queimada: 5 segundos de punição', 3, 'ruim'); }
    }
    lz.forEach(({ l, i }) => l.material.emissiveIntensity = i < luzOn ? 3.2 : 0);
    el.forEach((s, i) => s.classList.toggle('on', i < luzOn));
  }

  /* ---------- fim ---------- */
  function terminaCorrida() {
    if (fim) return; fim = true;
    // quem não terminou: estima o tempo pelo que falta
    for (const c of carros) if (c.tFim == null) { const falta = totalVoltas * L - (c.voltas * L + c.s); c.tFim = tCorrida + Math.max(0, falta) / Math.max(30, c.v || 40) + 0.5; }
    const ordem = carros.slice().sort((a, b) => a.tFim - b.tFim), pos = ordem.indexOf(eu2) + 1;
    setTimeout(() => {
      encerra();
      const grid = gridOrd.findIndex(x => x.p.id === G.pilotoId) + 1;
      tela(`<section class="painel largo"><span class="k">Pilotar · beta · ${esc(circ.gp)}</span><h2>${pos === 1 ? 'Vitória!' : pos <= 3 ? 'Pódio!' : `Você terminou em ${pos}º`}</h2>
        <p>${esc(eu2.p.nome)} ${esc(eu2.p.sob)} · ${esc(eu2.e.nome)} · ${totalVoltas} voltas · sua melhor volta: <b>${isFinite(eu2.melhor) ? tempoFmt(eu2.melhor) : '–'}</b>${eu2.pen ? ` · ${eu2.pen} s de punição` : ''}</p>
        <ol class="res">${ordem.map((c, i) => `<li class="${c.meu ? 'meu' : ''}"><b>${i + 1}</b><i style="background:${c.e.cor}"></i><span>${esc(nomeP(c.p))}<small>${esc(c.e.nome)}</small></span><em>${i ? '+' + (c.tFim - ordem[0].tFim).toFixed(3).replace('.', ',') : tempoFmt(c.tFim)}</em></li>`).join('')}</ol>
        <div class="acoes"><button class="bt am" id="pilDeNovo" type="button">Correr de novo</button><button class="bt cl" id="pilMudar" type="button">Mudar as escolhas</button><button class="bt cl" type="button" data-menu>Menu principal</button></div></section>`);
      const sec = document.querySelector('#tela section');
      sec.querySelector('h2').insertAdjacentHTML('beforebegin', `<div class="res-hero ${pos === 1 ? 'ouro' : pos === 2 ? 'prata' : pos === 3 ? 'bronze' : ''}"><div class="res-pos">${pos}<sup>º</sup></div><div><p><span class="res-delta ${grid - pos > 0 ? 'sobe' : grid - pos < 0 ? 'desce' : ''}">${grid - pos > 0 ? '▲ ' + (grid - pos) : grid - pos < 0 ? '▼ ' + (pos - grid) : '='} posições</span><span class="res-delta">largou em ${grid}º</span></p></div></div>`);
      if (pos <= 3) { SOM.toca('podio'); confete(pos === 1 ? 220 : 120); }
      ganha('cockpit'); if (pos <= 3) ganha('cockpit-podio'); if (pos === 1) ganha('cockpit-vitoria');
      evento('pilotar-fim');
      $('#pilDeNovo').onclick = () => iniciaPilotar(); $('#pilMudar').onclick = () => telaPilotar(); document.querySelector('[data-menu]').onclick = () => irAoMenu();
    }, 2600);
    mostra(pos === 1 ? 'VITÓRIA!' : `Bandeirada: P${pos}`, 4, pos <= 3 ? 'verde' : '');
  }
  let raf = 0, tPrev = performance.now(), vivo = true;
  function encerra() {
    if (!vivo) return; vivo = false; cancelAnimationFrame(raf);
    removeEventListener('keydown', onDown, true); removeEventListener('keyup', onUp, true); removeEventListener('blur', blur); removeEventListener('resize', ajusta);
    if (AU) AU.fecha();
    cena.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
    renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { }
    raiz.remove(); document.body.classList.remove('pilotando', 'corrida-on');
  }
  function ajusta() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cv.style.width = w + 'px'; cv.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', ajusta); ajusta();
  volante.visible = camModo === 'cockpit'; hudModos();

  function passoFisica(dt) {
    tCorrida += dt;
    luzes(dt);
    const passos = 2, h = dt / passos;
    for (let i = 0; i < passos; i++) {
      const sAnt = eu2.s; fisicaEu(eu2, h); contaVolta(eu2, sAnt);
      for (const c of carros) if (!c.meu) { const s0 = c.s; iaPasso(c, h); contaVolta(c, s0); }
      contatos();
    }
    ultrapassagem(ordemCorrida());
  }
  function quadro(t) {
    if (!vivo) return;
    raf = requestAnimationFrame(quadro);
    let dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
    if (pausa) dt = 0;
    if (dt > 0) passoFisica(dt);
    poeCarros(); poeCamera(dt);
    desenhaDisplay(eu2);
    hud(ordemCorrida());
    renderer.render(cena, camera);
  }
  window.__pil = { carros, eu: eu2, gp, perfil, tec, estado: () => estado, encerra, passo: passoFisica, t: () => tCorrida, ordem: ordemCorrida };
  raf = requestAnimationFrame(quadro);
}
