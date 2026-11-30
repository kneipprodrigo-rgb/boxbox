/* ===================== GUIA DA PRIMEIRA CORRIDA ===================== */
// Apresenta um sistema por vez, na ordem em que eles aparecem no primeiro fim de semana.
const GUIA = (() => { const g = { on: false, vistos: [], concluido: false }; try { Object.assign(g, JSON.parse(localStorage.getItem('boxbox_guia') || '{}')); } catch (e) { } return g; })();
function salvaGuia() { try { localStorage.setItem('boxbox_guia', JSON.stringify(GUIA)); } catch (e) { } }
const TEXTO_GUIA = {
  central: ['Sua central', 'Você é o engenheiro de corrida: o piloto pilota, você decide. Daqui você vai para cada fim de semana; as abas embaixo mostram o campeonato, a evolução de pilotos e carros e as suas relações com o piloto e o chefe. Clique em <b>Ir para o fim de semana</b>.'],
  acerto: ['Acerto e pneus', 'Escolha a asa e o balanço a partir do que o piloto conta: acertar os dois deixa o carro mais rápido o fim de semana inteiro. Embaixo estão os jogos de pneus que a regra dá. Na dúvida, fique com o <b>recomendado</b>.'],
  quali: ['Classificação', 'Assista <b>ao vivo</b> para decidir quando o piloto sai do box: no fim a pista está mais rápida, mas tem mais tráfego. Se preferir ir direto, use a opção de resolver numa volta só.'],
  qualiVivo: ['Classificação ao vivo', '<b>Mandar para a pista</b> tira o carro do box. Antes, escolha <b>1 ou 2 voltas</b> rápidas e se ele faz <b>volta limpa</b> (sem risco) ou vai <b>no limite</b> (mais rápido, mas pode errar). Cada saída gasta um jogo de pneus. Na torre, a linha vermelha separa quem está sendo eliminado.'],
  grid: ['Antes da largada', 'Escolha o <b>pneu de largada</b> (o recomendado já vem marcado) e a <b>duração</b> da corrida ao vivo. A normal é um bom começo.'],
  corrida: ['Na corrida', '<b>Poupar, Normal e Ataque</b> mudam o ritmo (atacar gasta mais pneu). <b>BOX</b> chama o piloto na próxima volta, e o painel embaixo à esquerda mostra <b>onde ele voltaria</b> se parasse agora. Quando o rádio fizer uma pergunta, a corrida para e espera você. Dá para acelerar com 2x, 4x e 8x.'],
  pneu: ['Hora de pensar no box', 'O pneu passou de 60%. Olhe a linha <b>Box agora</b> no painel: ela mostra em que posição o piloto voltaria e quem fica à frente e atrás. Pare antes de passar de 100%: daí em diante o pneu perde muito tempo por volta.'],
  resultado: ['Depois da corrida', 'A <b>análise da corrida</b> mostra o que mais pesou no resultado e o que dava para fazer diferente. É assim que você melhora de uma corrida para a outra. Pronto: o guia acaba aqui. Dá para revê-lo pela central quando quiser.']
};
const guiaPendente = id => GUIA.on && !GUIA.vistos.includes(id);
function marcaGuia(id) {
  if (!GUIA.vistos.includes(id)) GUIA.vistos.push(id);
  if (id === 'resultado' && !GUIA.concluido) { GUIA.concluido = true; GUIA.on = false; evento('guia-concluido'); }
  salvaGuia();
}
// cartão do guia dentro da página (não bloqueia)
function guiaHTML(id) {
  if (!guiaPendente(id)) return '';
  const [t, txt] = TEXTO_GUIA[id];
  return `<div class="guia" data-guia="${id}" role="note"><span class="k">Guia · ${t}</span><p>${txt}</p><div class="ops"><button type="button" class="bt mini am" data-guia-ok>Entendi</button><button type="button" class="bt mini cl" data-guia-fim>Desligar o guia</button></div></div>`;
}
function ligaGuia() {
  document.querySelectorAll('[data-guia]').forEach(el => {
    const id = el.dataset.guia;
    el.querySelector('[data-guia-ok]').onclick = () => { marcaGuia(id); el.remove(); };
    el.querySelector('[data-guia-fim]').onclick = () => { GUIA.on = false; salvaGuia(); document.querySelectorAll('[data-guia]').forEach(x => x.remove()); };
  });
}
// cartão que pausa a corrida ou a classificação até o jogador ler
function guiaBloqueia(id, aoFechar) {
  if (!guiaPendente(id)) return false;
  const [t, txt] = TEXTO_GUIA[id], d = document.createElement('div');
  d.className = 'c-dec guia-dec';
  d.innerHTML = `<div class="dec-card" role="dialog" aria-modal="true" aria-labelledby="gTit"><span class="k">Guia</span><h3 id="gTit">${t}</h3><p>${txt}</p><div class="dec-ops"><button type="button" class="bt am" data-ok>Entendi, continuar</button><button type="button" class="bt cl" data-fim>Desligar o guia</button></div></div>`;
  (document.querySelector('.corrida') || document.body).appendChild(d);
  const fecha = () => { d.remove(); aoFechar(); };
  d.querySelector('[data-ok]').onclick = () => { marcaGuia(id); fecha(); };
  d.querySelector('[data-fim]').onclick = () => { GUIA.on = false; salvaGuia(); fecha(); };
  setTimeout(() => d.querySelector('[data-ok]').focus({ preventScroll: true }), 30);
  return true;
}

/* ===================== MEDIÇÃO DE USO ===================== */
// Contagem anônima de visitas e de marcos do jogo (GoatCounter: sem cookies e sem dados pessoais).
// Só funciona no site publicado no GitHub Pages e só depois de preencher o endereço da conta abaixo.
const GOATCOUNTER = '';  // exemplo: 'https://boxbox.goatcounter.com/count'
function ligaContador() {
  if (!GOATCOUNTER || !/github\.io$/.test(location.hostname) || document.querySelector('script[data-goatcounter]')) return;
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = GOATCOUNTER;
  document.head.appendChild(s);
}
function evento(nome) {
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'evento/' + nome, title: nome, event: true }); } catch (e) { }
}
