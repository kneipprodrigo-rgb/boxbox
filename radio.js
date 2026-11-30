/* ===================== RÁDIO POR VOZ ===================== */
// Você fala (microfone) ou digita; o piloto responde com voz sintética genérica (não imita a voz de ninguém).
// No claude.ai usa as capacidades da página: "dictation" (fala para texto) e "tts" (vozes do Claude).
// Fora dele, cai para as APIs do navegador (Web Speech) quando existem; sem nada disso, vale digitar.
const RADIO = (() => { const s = { on: false, mudo: false }; try { Object.assign(s, JSON.parse(localStorage.getItem('boxbox_radio') || '{}')); } catch (e) { } return s; })();
function salvaRadio() { try { localStorage.setItem('boxbox_radio', JSON.stringify({ on: RADIO.on, mudo: RADIO.mudo })); } catch (e) { } }
const RV = { tts: null, dic: null, ttsNao: false, dicNao: false, semLingua: false, alvo: null, buf: '', ouvindo: false, timer: null, limite: null, pend: 0, sr: null, falando: false };

// carrega as capacidades do claude.ai (quando a página roda lá)
function carregaRadio() {
  if (RV.carregado || !window.claude || typeof window.claude.use !== 'function') return;
  RV.carregado = true;
  window.claude.use('tts').then(t => { RV.tts = t; if (t) t.onState(e => { RV.falando = e.state !== 'idle'; if (e.state === 'idle' && e.reason === 'not_granted') { RV.ttsNao = true; avisoRadio('A leitura em voz alta foi desligada para este jogo. As falas continuam no texto.'); } }); }).catch(() => { });
  window.claude.use('dictation').then(d => {
    RV.dic = d; if (!d) return;
    d.onPartial(({ text }) => { if (RV.alvo && RV.alvo.parcial) RV.alvo.parcial(RV.buf + text); if (text) clearTimeout(RV.timer); else if (RV.buf.trim()) agendaFim(); });
    d.onFinal(({ text }) => { RV.buf += text; if (RV.alvo && RV.alvo.parcial) RV.alvo.parcial(RV.buf); agendaFim(); });
    d.onState(({ state, reason }) => {
      const on = state !== 'idle';
      if (on !== RV.ouvindo) { RV.ouvindo = on; if (RV.alvo && RV.alvo.estado) RV.alvo.estado(on); }
      if (state === 'idle') {
        clearTimeout(RV.timer); clearTimeout(RV.limite);
        if (reason === 'not_granted') { RV.dicNao = true; avisoRadio('O microfone ficou bloqueado para este jogo. Digite a mensagem no campo do rádio.'); }
        else if (reason === 'unavailable') { if (RV.semLingua) RV.dicNao = true; RV.semLingua = true; avisoRadio('O ditado não respondeu em português aqui. Tente de novo ou digite a mensagem.'); }
        else if (reason === 'rate_limited' || reason === 'upstream_error') avisoRadio('O microfone falhou agora. Tente de novo em instantes ou digite.');
        entregaFala();
      }
    });
  }).catch(() => { });
}
function agendaFim() { clearTimeout(RV.timer); RV.timer = setTimeout(() => { if (RV.dic) RV.dic.stop().catch(() => { }); else if (RV.sr) RV.sr.stop(); }, 900); }
function entregaFala() { const t = RV.buf.trim(); RV.buf = ''; if (RV.alvo && RV.alvo.parcial) RV.alvo.parcial(''); if (t && RV.alvo && RV.alvo.texto) RV.alvo.texto(t); }
function avisoRadio(txt) { if (RV.alvo && RV.alvo.aviso) RV.alvo.aviso(txt); }
const temMic = () => !!((RV.dic && !RV.dicNao) || (!RV.dic && (window.SpeechRecognition || window.webkitSpeechRecognition) && !RV.dicNao));

// precisa ser chamada direto do clique ou da tecla (sem await antes)
function abreMic() {
  if (RV.ouvindo) { if (RV.dic) RV.dic.stop().catch(() => { }); else if (RV.sr) RV.sr.stop(); return true; }
  RV.buf = '';
  if (RV.dic && !RV.dicNao) {
    const p = RV.semLingua ? RV.dic.start() : RV.dic.start({ language: 'pt-BR' });
    p.then(() => { clearTimeout(RV.limite); RV.limite = setTimeout(() => RV.dic.stop().catch(() => { }), 12000); }).catch(e => {
      const c = e && e.code;
      if (c === 'not_granted') { RV.dicNao = true; avisoRadio('Sem permissão para o microfone. Digite a mensagem no campo do rádio.'); }
      else if (c === 'unavailable') { if (RV.semLingua) RV.dicNao = true; RV.semLingua = true; avisoRadio('O ditado não está disponível agora. Clique de novo ou digite.'); }
      else if (c === 'dismissed') avisoRadio('Para falar no rádio, permita o microfone quando o navegador perguntar.');
      else if (c && c !== 'stopped') avisoRadio('O microfone não abriu. Tente de novo ou digite.');
    });
    return true;
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR && !RV.dicNao) {
    try {
      const r = RV.sr = new SR(); r.lang = 'pt-BR'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
      r.onstart = () => { RV.ouvindo = true; if (RV.alvo && RV.alvo.estado) RV.alvo.estado(true); };
      r.onresult = ev => { let fin = '', par = ''; for (const x of ev.results) (x.isFinal ? (fin += x[0].transcript) : (par += x[0].transcript)); RV.buf = fin; if (RV.alvo && RV.alvo.parcial) RV.alvo.parcial(fin + par); };
      r.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { RV.dicNao = true; avisoRadio('O navegador bloqueou o microfone nesta página. Digite a mensagem no campo do rádio.'); } else if (ev.error === 'no-speech') avisoRadio('Não ouvi nada. Clique em Falar e fale logo em seguida.'); else if (ev.error !== 'aborted') avisoRadio('O reconhecimento de voz falhou. Digite a mensagem.'); };
      r.onend = () => { RV.ouvindo = false; RV.sr = null; if (RV.alvo && RV.alvo.estado) RV.alvo.estado(false); entregaFala(); };
      r.start(); return true;
    } catch (e) { RV.dicNao = true; }
  }
  return false;
}
if (!window.__bbRadioTecla) {
  window.__bbRadioTecla = 1;
  document.addEventListener('keydown', ev => {
    if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.key !== 'r' && ev.key !== 'R')) return;
    if (!RADIO.on || !RV.alvo || ev.target.closest('input,textarea,select,[contenteditable]')) return;
    ev.preventDefault();
    if (!abreMic() && RV.alvo.foca) RV.alvo.foca();
  });
}

// vozes: o seu piloto ganha uma voz e um ritmo de fala fixos (sintéticos); o muro tem outra
function vozDe(quem, p) {
  if (quem === 'muro') return { voice: 'buttery', rate: 1.05, pitch: 0.92 };
  if (quem === 'chefe') return { voice: 'rounded', rate: 0.98, pitch: 0.85 };
  const h = hashStr(p ? p.id + p.sob : 'piloto');
  return { voice: ['glassy', 'airy', 'rounded'][h % 3], rate: 1.08 + (h % 5) * 0.04, pitch: 0.9 + ((h >> 4) % 5) * 0.07 };
}
const limpaFala = t => String(t).replace(/\([^)]*\)/g, '').replace(/["“”]/g, '').replace(/\bP(\d+)\b/g, 'P$1').replace(/\s+/g, ' ').trim();
function falaRadio(txt, quem = 'piloto', p = null, prio = false) {
  if (!RADIO.on || RADIO.mudo || RV.ttsNao || RV.ouvindo) return;
  const t = limpaFala(txt); if (!t) return;
  if (!prio && RV.pend > 1) return; // não deixa acumular falas atrasadas
  const v = vozDe(quem, p);
  radioClique();
  if (RV.tts) {
    RV.pend++;
    const linha = [{ text: t.slice(0, 600), voice: v.voice, rate: v.rate, language: 'pt-BR' }];
    (prio ? RV.tts.speak(linha) : RV.tts.add(linha)).catch(e => { if (e && e.code === 'not_granted') { RV.ttsNao = true; avisoRadio('A leitura em voz alta está desligada para este jogo. As falas seguem no texto.'); } }).finally(() => { RV.pend = Math.max(0, RV.pend - 1); });
  } else if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
    try {
      if (prio) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t), vs = window.speechSynthesis.getVoices().filter(x => /^pt/i.test(x.lang));
      u.lang = 'pt-BR'; u.rate = v.rate; u.pitch = v.pitch;
      if (vs.length) u.voice = vs.find(x => /BR/i.test(x.lang) && hashStr(x.name + (p ? p.id : quem)) % 2) || vs.find(x => /BR/i.test(x.lang)) || vs[0];
      RV.pend++; u.onend = u.onerror = () => { RV.pend = Math.max(0, RV.pend - 1); };
      window.speechSynthesis.speak(u);
    } catch (e) { }
  }
}
function calaRadio() { try { if (RV.tts) RV.tts.stop().catch(() => { }); else if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { } RV.pend = 0; }
// chiado curto de rádio (só se o navegador deixar tocar som)
let _actx = null;
function radioClique() {
  if (RADIO.mudo) return;
  try {
    _actx = _actx || new (window.AudioContext || window.webkitAudioContext)();
    if (_actx.state === 'suspended') _actx.resume().catch(() => { });
    const n = Math.floor(_actx.sampleRate * 0.09), b = _actx.createBuffer(1, n, _actx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = _actx.createBufferSource(), f = _actx.createBiquadFilter(), g = _actx.createGain();
    f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.9; g.gain.value = 0.05;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(_actx.destination); s.start();
  } catch (e) { }
}

/* ---------- entender o que o engenheiro disse ---------- */
const normR = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
function pneuDito(t) {
  if (/\b(super ?macio|super ?macios|super ?soft|super ?softs|roxo|roxos)\b/.test(t)) return 'S';
  if (/\b(macio|macios|soft|softs|vermelho|vermelhos)\b/.test(t)) return 'M';
  if (/\b(medio|medios|medium|amarelo|amarelos)\b/.test(t)) return 'D';
  if (/\b(duro|duros|hard|branco|brancos)\b/.test(t)) return 'H';
  if (/\b(intermediario|intermediarios|inter|inters|verde|verdes)\b/.test(t)) return 'I';
  if (/\b(pneu de chuva|pneus de chuva|de chuva|chuva forte|chuva extrema|full wet|wet|azul|azuis)\b/.test(t)) return 'W';
  return null;
}
const RX = {
  cancela: /\b(cancela|cancelar|cancelado|esquece|desconsidera)\b|\bnao (para|pare|entra|entre|vem|venha)\b|\bfica (na pista|fora)\b/,
  box: /\b(box|boxe|boks|pit|pit stop|para|parar|pare|entra|entre|entrar|vem pro box|vem para o box|troca|trocar|troque)\b/,
  pneuInfo: /\b(como (esta|estao|ta|tao) (o|os) pneu|pneu|pneus|borracha|desgaste|aderencia)\b/,
  gap: /\b(gap|diferenca|distancia|frente|atras|tras|quanto (ele|o carro))\b/,
  pos: /\b(posicao|colocacao|lugar|em que|onde estamos|qual a nossa)\b/,
  voltas: /\b(quantas voltas|faltam|falta|voltas)\b/,
  clima: /\b(clima|chuva|chover|chovendo|radar|nuvem|nuvens|vai molhar)\b/,
  ataque: /\b(ataca|ataque|atacar|pra cima|para cima|empurra|acelera|push|vai com tudo|manda ver|passa ele|pode passar)\b/,
  poupar: /\b(poupa|poupar|poupe|economiza|economizar|cuida|cuidar|tira o pe|alivia|maneira|segura o ritmo|administra)\b/,
  normal: /\b(normal|padrao|ritmo de corrida|volta ao normal)\b/,
  elogio: /\b(boa|bom trabalho|muito bem|excelente|isso ai|mandou bem|parabens|show|perfeito|sensacional|valeu|vamos|bora|forca|grande|incrivel)\b/,
  sim: /^(sim|pode|positivo|claro|manda|vai|ok|okay|beleza|confirmo|confirmado|copiado|afirmativo|isso)\b/,
  nao: /^(nao|negativo|nada disso|nem pensar)\b/
};
function intencaoCorrida(txt) {
  const t = normR(txt), pn = pneuDito(t);
  if (!t) return { tipo: 'nada' };
  if (RX.cancela.test(t)) return { tipo: 'cancela' };
  if (RX.box.test(t) && !/\b(para (o|a|os|as) (frente|tras))\b/.test(t)) return { tipo: 'box', pn };
  if (pn && /\b(coloca|bota|poe|vamos de|quero)\b/.test(t)) return { tipo: 'box', pn };
  if (RX.poupar.test(t)) return { tipo: 'modo', modo: 'poupar' };
  if (RX.ataque.test(t)) return { tipo: 'modo', modo: 'ataque' };
  if (RX.normal.test(t)) return { tipo: 'modo', modo: 'normal' };
  if (RX.pneuInfo.test(t)) return { tipo: 'info', sobre: 'pneu' };
  if (RX.clima.test(t)) return { tipo: 'info', sobre: 'clima' };
  if (RX.gap.test(t)) return { tipo: 'info', sobre: 'gap' };
  if (RX.pos.test(t)) return { tipo: 'info', sobre: 'pos' };
  if (RX.voltas.test(t)) return { tipo: 'info', sobre: 'voltas' };
  if (RX.elogio.test(t)) return { tipo: 'elogio' };
  return { tipo: 'nada' };
}
// na classificação uma frase pode trazer várias ordens: "duas voltas, no limite, pode sair"
function intencaoQuali(txt) {
  const t = normR(txt), acts = [];
  if (!t) return acts;
  if (/\b(aborta|abortar|aborte|cancela|cancelar|recolhe)\b|\b(volta|vem|entra) (pro|para o|no) box\b/.test(t)) return [{ tipo: 'aborta' }];
  if (/\b(duas|2) voltas\b|\bmais uma volta\b/.test(t)) acts.push({ tipo: 'plano', n: 2 });
  else if (/\b(uma|1) volta\b|\bso uma\b/.test(t)) acts.push({ tipo: 'plano', n: 1 });
  if (/\b(limite|ataca|ataque|com tudo|arrisca|arriscar)\b/.test(t)) acts.push({ tipo: 'modo', modo: 'limite' });
  else if (/\b(limpa|sem risco|tranquil\w*|seguro|segura|nao arrisca)\b/.test(t)) acts.push({ tipo: 'modo', modo: 'normal' });
  if (/\b(sai|sair|saia|manda|libera|liberado|bora|vamos|pista)\b|\b(pode ir|vai vai|vai para a pista|vai pra pista)\b/.test(t) && !/\b(quanto|qual)\b/.test(t)) acts.push({ tipo: 'sai' });
  if (acts.length) return acts;
  if (/\b(quanto tempo|falta|faltam|relogio|minutos)\b/.test(t)) return [{ tipo: 'info', sobre: 'relogio' }];
  if (/\b(tempo|posicao|lugar|corte|diferenca|como estamos|pole)\b/.test(t)) return [{ tipo: 'info', sobre: 'pos' }];
  if (RX.elogio.test(t)) return [{ tipo: 'elogio' }];
  return [];
}
// escolhe uma das opções de uma decisão de rádio a partir da frase
const GRUPOS_R = [
  ['box', 'boxe', 'para', 'parar', 'pare', 'entra', 'entrar', 'troca', 'trocar', 'pit', 'agora', 'chama'],
  ['fica', 'ficar', 'segue', 'seguir', 'continua', 'aguenta', 'mantem', 'pista', 'espera', 'esperar', 'aguarda', 'mais', 'aposta'],
  ['ataca', 'ataque', 'atacar', 'cima', 'empurra', 'acelera', 'pode'],
  ['paciencia', 'espera', 'tranquilo', 'cair', 'calma'],
  ['defende', 'defesa', 'dentro', 'fecha', 'protege', 'segura'],
  ['briga', 'brigar', 'brigarem', 'corrida', 'livre'],
  ['ordem', 'obedece', 'abre', 'passagem', 'deixa', 'ceder', 'cede'],
  ['maximo', 'libera', 'motor', 'tudo'],
  ['casa', 'traz', 'leva', 'termina', 'seguro', 'risco'],
  ['poupa', 'poupar', 'economiza', 'cuida', 'chega', 'fim'],
  ['campeonato', 'pontos', 'nao briga', 'deixa passar', 'deixa ir', 'nao defende'],
  ['foca', 'pilota', 'dados', 'plano', 'numeros'],
  ['muito bem', 'apoio', 'indo bem', 'confia']
];
function tokensR(t) {
  const n = normR(t), out = new Set(n.split(' ').filter(w => w.length >= 3).map(w => w.slice(0, 5)));
  GRUPOS_R.forEach((g, i) => { if (g.some(w => (' ' + n + ' ').includes(' ' + w + ' '))) out.add('#' + i); });
  const pn = pneuDito(n); if (pn) out.add('$' + pn);
  return out;
}
function escolheOpcao(txt, ops) {
  const t = normR(txt);
  const ord = t.match(/^(?:a |opcao |numero |alternativa )?(1|um|uma|primeira|primeiro|2|dois|duas|segunda|segundo|3|tres|terceira|terceiro)$/) || t.match(/\b(?:opcao|numero|alternativa) (1|um|uma|primeira|2|dois|duas|segunda|3|tres|terceira)\b/);
  if (ord) { const i = /^(1|um|uma|primeir)/.test(ord[1]) ? 0 : /^(2|dois|duas|segund)/.test(ord[1]) ? 1 : 2; if (ops[i]) return i; }
  const tk = tokensR(t);
  const pts = ops.map(o => {
    const ot = tokensR(o.t), os = tokensR(o.sub || '');
    let s = 0;
    for (const x of tk) { if (ot.has(x)) s += x[0] === '#' ? 2 : x[0] === '$' ? 3 : 1; else if (os.has(x)) s += 0.5; }
    for (const x of ot) if (x[0] === '$' && !tk.has(x) && [...tk].some(y => y[0] === '$')) s -= 3; // falou outro composto
    return s;
  });
  const max = Math.max(...pts), i = pts.indexOf(max);
  if (max > 0) return i; // empate: fica com a primeira, que é a sugerida
  if (RX.sim.test(t) && !RX.nao.test(t)) return 0;
  if (RX.nao.test(t) && ops.length === 2) return 1;
  return -1;
}

/* ---------- respostas do piloto (genéricas; não citam outros pilotos) ---------- */
const RESP_R = {
  box: { padrao: ['Copiado, box nesta volta.', 'Entendido, entrando.'], explosivo: ['Box, box, copiado!', 'Entrando! Parada rápida, pessoal!'], frio: ['Box nesta volta. Copiado.'], sensivel: ['Ok, confio em vocês. Entrando.'], cauteloso: ['Entendido, entrando com cuidado.'] },
  cancela: { padrao: ['Ok, sigo na pista.', 'Copiado, nada de box.'], explosivo: ['Decidam logo! Ok, sigo.'] },
  ataque: { padrao: ['Vamos para cima!', 'Copiado, modo ataque.'], explosivo: ['Agora sim! Deixa comigo.'], cauteloso: ['Ok, vou atacar, mas sem loucura.'], frio: ['Modo ataque. Entendido.'] },
  poupar: { padrao: ['Entendido, vou cuidar do pneu.', 'Ok, tirando o pé nas saídas.'], explosivo: ['Poupar de novo? Tá bom...'], frio: ['Gestão de pneu. Copiado.'] },
  normal: { padrao: ['Ok, ritmo normal.', 'Copiado.'] },
  elogio: { padrao: ['Valeu, pessoal!', 'Obrigado, vamos seguir assim.'], sensivel: ['Obrigado, isso me ajuda muito!'], frio: ['Ok. Vamos manter o plano.'], carismatico: ['É nós! Valeu, time!'], explosivo: ['Isso aí! Vamos buscar mais!'] },
  ok: { padrao: ['Copiado.', 'Entendido.'], explosivo: ['Beleza, vamos nessa!'], frio: ['Copiado.'] },
  naoEntendi: { padrao: ['Não entendi, repete?', 'O rádio cortou, pode repetir?'] },
  sai: { padrao: ['Saindo. Vou aquecer bem o pneu.', 'Copiado, saindo do box.'], explosivo: ['Bora! Saindo!'] },
  aborta: { padrao: ['Ok, abortando. Volto para o box.'], explosivo: ['Droga... ok, abortando.'] }
};
function respostaR(tipo, p) {
  const r = RESP_R[tipo] || RESP_R.ok, tp = p ? (r[p.temp] ? p.temp : r[mec(p)] ? mec(p) : 'padrao') : 'padrao';
  return pick(r[tp] || r.padrao);
}
function sentimentoPneu(dz) {
  return dz < 40 ? 'Os pneus estão ótimos.' : dz < 75 ? 'Ainda tem pneu, mas já começa a cair.' : dz <= 100 ? 'Estão no fim, a traseira está escorregando.' : 'Acabou o pneu, não tenho aderência nenhuma!';
}
const segTxt = s => s < 1 ? `${Math.round(s * 10)} décimo${Math.round(s * 10) === 1 ? '' : 's'}` : `${s.toFixed(1).replace('.', ',')} segundo${s >= 2 ? 's' : ''}`;
const DICA_CORRIDA = '"box", "box, pneu médio", "cancela o box", "pode atacar", "poupa pneu", "ritmo normal", "como estão os pneus?", "qual a diferença?", "quantas voltas faltam?", "vai chover?", "boa, mandou bem!"';
const DICA_QUALI = '"pode sair", "duas voltas", "no limite", "volta limpa", "aborta", "qual a posição?", "quanto tempo falta?"';

const MIC_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12z"/></svg>';
const micMiniHTML = () => `<button type="button" class="bt mini r-mini${RADIO.on ? '' : ' oculto'}" data-rmicx aria-pressed="false" aria-label="Falar no rádio (tecla R)" title="Falar no rádio (tecla R)">${MIC_SVG}</button>`;
// barra do rádio (botão de falar + campo de texto); devolve o HTML
function barraRadioHTML(id, ph = 'ou digite: box, ataca…') {
  return `<div class="r-barra${RADIO.on ? '' : ' oculto'}" id="${id}">
    <button type="button" class="bt mini am r-mic" data-rmic aria-pressed="false">${MIC_SVG}<span>Falar</span> <kbd>R</kbd></button>
    <form class="r-form" data-rform><label class="vh" for="${id}In">Mensagem de rádio</label><input id="${id}In" data-rin type="text" autocomplete="off" enterkeyhint="send" placeholder="${ph}"><button type="submit" class="bt mini cl r-env" aria-label="Enviar mensagem"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3 20.5 21 12 3 3.5v6.6l12 1.9-12 1.9z"/></svg></button></form>
    <p class="r-ouve oculto" data-rouve aria-live="polite"></p>
  </div>`;
}
// liga a barra a uma tela; h = { texto(txt), aviso(txt) }
function ligaBarraRadio(raiz, h) {
  const mic = raiz.querySelector('[data-rmic]'), form = raiz.querySelector('[data-rform]'), inp = raiz.querySelector('[data-rin]'), ouve = raiz.querySelector('[data-rouve]');
  if (!mic) return;
  const mics = () => [mic, ...document.querySelectorAll('[data-rmicx]')];
  const pintaMic = () => { mic.classList.toggle('oculto', !temMic()); document.querySelectorAll('[data-rmicx]').forEach(b => b.classList.toggle('sem', !temMic())); };
  pintaMic(); setTimeout(pintaMic, 1500); setTimeout(pintaMic, 4000);
  mics().forEach(b => b.onclick = () => { if (!abreMic()) { pintaMic(); inp.focus(); } });
  form.onsubmit = ev => { ev.preventDefault(); const t = inp.value.trim(); if (!t) return; inp.value = ''; h.texto(t); };
  RV.alvo = {
    texto: h.texto, aviso: h.aviso, foca: () => inp.focus(),
    parcial: t => { ouve.classList.toggle('oculto', !t && !RV.ouvindo); ouve.textContent = t ? `“${t}”` : RV.ouvindo ? 'Ouvindo… fale agora.' : ''; },
    estado: on => {
      mics().forEach(b => { b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); }); mic.querySelector('span').textContent = on ? 'Ouvindo…' : 'Falar';
      ouve.classList.toggle('oculto', !on); if (on) ouve.textContent = 'Ouvindo… fale agora.';
      pintaMic(); if (h.pausa) h.pausa(on);
    }
  };
}
