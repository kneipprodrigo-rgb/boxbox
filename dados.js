/* ===================== DADOS: categorias, circuitos, equipes, nomes ===================== */
// Categorias fictícias com a estrutura das reais (nível F3, F2 e F1).
const CATS = {
  base: { id: 'base', nome: 'Fórmula Base', curto: 'BASE', nivel: 3, ref: 'o nível da F3', corridas: 10, voltas: 12, T0: 100, pit: 24, obrig: false, nEq: 10, porEq: 3, perf: [60, 70], idade: [16, 20], ritmo: [52, 76], salario: [55, 130], cor: '#2bb673' },
  acesso: { id: 'acesso', nome: 'Fórmula Acesso', curto: 'ACESSO', nivel: 2, ref: 'o nível da F2', corridas: 16, voltas: 16, T0: 92, pit: 23, obrig: true, nEq: 11, porEq: 2, perf: [63, 74], idade: [18, 24], ritmo: [60, 83], salario: [110, 260], cor: '#3aa0ff' },
  mundial: { id: 'mundial', nome: 'Mundial de Fórmula', curto: 'MUNDIAL', nivel: 1, ref: 'o nível da F1', corridas: 24, voltas: 22, T0: 84, pit: 21, obrig: true, nEq: 11, porEq: 2, perf: [62, 94], idade: [20, 38], ritmo: [72, 97], salario: [240, 950], cor: '#ffb000' },
};
const ORDEM_CATS = ['base', 'acesso', 'mundial'];
const PONTOS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

// Circuitos reais, citados pela cidade. tipo: rapido | misto | tecnico | rua ; asa ideal: baixa | media | alta
// ultra = facilidade de ultrapassar (0-1), desg = desgaste de pneus, chuva = chance de chuva, sc = chance de safety car
const CIRCUITOS = [
  { id: 'aus', gp: 'GP da Austrália', cidade: 'Melbourne', pais: 'AUS', tipo: 'misto', asa: 'media', ultra: .5, desg: 1, chuva: .2, sc: .45, esc: 1.0 },
  { id: 'chn', gp: 'GP da China', cidade: 'Xangai', pais: 'CHN', tipo: 'misto', asa: 'media', ultra: .65, desg: 1.1, chuva: .2, sc: .3, esc: 1.12 },
  { id: 'jpn', gp: 'GP do Japão', cidade: 'Suzuka', pais: 'JPN', tipo: 'rapido', asa: 'media', ultra: .35, desg: 1.15, chuva: .3, sc: .3, esc: 1.08 },
  { id: 'bhr', gp: 'GP do Bahrein', cidade: 'Sakhir', pais: 'BHR', tipo: 'misto', asa: 'media', ultra: .75, desg: 1.3, chuva: .02, sc: .3, esc: 1.1 },
  { id: 'sau', gp: 'GP da Arábia Saudita', cidade: 'Jidá', pais: 'SAU', tipo: 'rua', asa: 'baixa', ultra: .55, desg: .85, chuva: .02, sc: .5, esc: 1.06 },
  { id: 'mia', gp: 'GP de Miami', cidade: 'Miami', pais: 'EUA', tipo: 'rua', asa: 'media', ultra: .5, desg: 1, chuva: .2, sc: .4, esc: 1.05 },
  { id: 'can', gp: 'GP do Canadá', cidade: 'Montreal', pais: 'CAN', tipo: 'rapido', asa: 'baixa', ultra: .65, desg: .95, chuva: .3, sc: .5, esc: .9 },
  { id: 'mon', gp: 'GP de Mônaco', cidade: 'Monte Carlo', pais: 'MON', tipo: 'rua', asa: 'alta', ultra: .05, desg: .7, chuva: .2, sc: .55, esc: .88 },
  { id: 'esp', gp: 'GP da Espanha', cidade: 'Barcelona', pais: 'ESP', tipo: 'tecnico', asa: 'alta', ultra: .4, desg: 1.25, chuva: .1, sc: .2, esc: .95 },
  { id: 'aut', gp: 'GP da Áustria', cidade: 'Spielberg', pais: 'AUT', tipo: 'rapido', asa: 'baixa', ultra: .7, desg: 1, chuva: .3, sc: .3, esc: .78 },
  { id: 'gbr', gp: 'GP da Grã-Bretanha', cidade: 'Silverstone', pais: 'GBR', tipo: 'rapido', asa: 'media', ultra: .55, desg: 1.2, chuva: .45, sc: .35, esc: 1.05 },
  { id: 'bel', gp: 'GP da Bélgica', cidade: 'Spa', pais: 'BEL', tipo: 'rapido', asa: 'baixa', ultra: .75, desg: 1.05, chuva: .5, sc: .4, esc: 1.25 },
  { id: 'hun', gp: 'GP da Hungria', cidade: 'Budapeste', pais: 'HUN', tipo: 'tecnico', asa: 'alta', ultra: .2, desg: 1.1, chuva: .2, sc: .3, esc: .93 },
  { id: 'ned', gp: 'GP da Holanda', cidade: 'Zandvoort', pais: 'NED', tipo: 'tecnico', asa: 'alta', ultra: .2, desg: 1.05, chuva: .35, sc: .4, esc: .87 },
  { id: 'ita', gp: 'GP da Itália', cidade: 'Monza', pais: 'ITA', tipo: 'rapido', asa: 'baixa', ultra: .7, desg: .9, chuva: .2, sc: .35, esc: .96 },
  { id: 'mad', gp: 'GP de Madri', cidade: 'Madri', pais: 'ESP', tipo: 'rua', asa: 'media', ultra: .4, desg: 1, chuva: .1, sc: .45, esc: 1.0 },
  { id: 'aze', gp: 'GP do Azerbaijão', cidade: 'Baku', pais: 'AZE', tipo: 'rua', asa: 'baixa', ultra: .7, desg: .85, chuva: .05, sc: .6, esc: 1.2 },
  { id: 'sgp', gp: 'GP de Singapura', cidade: 'Singapura', pais: 'SGP', tipo: 'rua', asa: 'alta', ultra: .25, desg: 1, chuva: .3, sc: .7, esc: 1.12 },
  { id: 'usa', gp: 'GP dos Estados Unidos', cidade: 'Austin', pais: 'EUA', tipo: 'misto', asa: 'media', ultra: .6, desg: 1.2, chuva: .15, sc: .35, esc: 1.12 },
  { id: 'mex', gp: 'GP do México', cidade: 'Cidade do México', pais: 'MEX', tipo: 'misto', asa: 'alta', ultra: .45, desg: .95, chuva: .1, sc: .35, esc: .95 },
  { id: 'bra', gp: 'GP do Brasil', cidade: 'São Paulo', pais: 'BRA', tipo: 'misto', asa: 'media', ultra: .7, desg: 1.05, chuva: .5, sc: .5, esc: .85 },
  { id: 'lvg', gp: 'GP de Las Vegas', cidade: 'Las Vegas', pais: 'EUA', tipo: 'rua', asa: 'baixa', ultra: .7, desg: .8, chuva: .02, sc: .45, esc: 1.12 },
  { id: 'qat', gp: 'GP do Catar', cidade: 'Lusail', pais: 'QAT', tipo: 'rapido', asa: 'media', ultra: .45, desg: 1.35, chuva: .02, sc: .3, esc: 1.0 },
  { id: 'abu', gp: 'GP de Abu Dhabi', cidade: 'Yas Marina', pais: 'UAE', tipo: 'misto', asa: 'media', ultra: .5, desg: .95, chuva: .02, sc: .3, esc: 1.05 },
];
const CALENDARIO = {
  mundial: CIRCUITOS.map(c => c.id),
  acesso: ['aus', 'bhr', 'sau', 'mia', 'mon', 'esp', 'aut', 'gbr', 'bel', 'hun', 'ita', 'mad', 'aze', 'bra', 'qat', 'abu'],
  base: ['aus', 'bhr', 'mon', 'esp', 'aut', 'gbr', 'bel', 'hun', 'ita', 'mad'],
};
const CIRC = Object.fromEntries(CIRCUITOS.map(c => [c.id, c]));
const TIPO_TXT = { rapido: 'circuito rápido', misto: 'circuito misto', tecnico: 'circuito travado, de curvas lentas', rua: 'circuito de rua' };
const ASA_TXT = { baixa: 'Asa baixa', media: 'Asa média', alta: 'Asa alta' };

// Equipes fictícias. perf = desempenho do carro (0-100)
const EQUIPES0 = {
  mundial: [['Vortex Racing', '#ff7a00', '#14161a', 92], ['Aurora Corse', '#d7262e', '#ffd34d', 89], ['Titan Motorsport', '#a9b4bf', '#0b1f33', 87],
    ['Stellar GP', '#1f3d99', '#ff3b6b', 84], ['Emerald Racing', '#0e8a5f', '#d8f3e6', 79], ['Boreal Racing', '#3aa0ff', '#ffffff', 75],
    ['Solar Team', '#f5c400', '#1b1b1b', 72], ['Nebula Racing', '#7d3cff', '#f0e6ff', 70], ['Kestrel GP', '#e9e9e9', '#d11f2f', 68],
    ['Cobalt Racing', '#00a3a3', '#0d2b2b', 66], ['Ridgeline', '#b5651d', '#fff1e0', 63]],
  acesso: [['Lince Racing', '#e4572e', '#fff'], ['Pégaso Motorsport', '#5b8def', '#fff'], ['Orion Junior', '#2ec4b6', '#0b2b2b'], ['Tucano Racing', '#ffbf1f', '#1b1b1b'],
    ['Fênix GP', '#c81d25', '#ffd166'], ['Zênite Racing', '#9b5de5', '#fff'], ['Delta Corse', '#00a86b', '#fff'], ['Kappa Motorsport', '#f15bb5', '#fff'],
    ['Halley Racing', '#7a7f87', '#fff'], ['Marlin GP', '#1d3557', '#a8dadc'], ['Quasar Team', '#ff9f1c', '#2b2d42']],
  base: [['Piranha Racing', '#ef476f', '#fff'], ['Colibri GP', '#06d6a0', '#073b4c'], ['Arara Junior', '#118ab2', '#ffd166'], ['Bisão Racing', '#8d6e63', '#fff'],
    ['Coruja Motorsport', '#6c757d', '#ffd166'], ['Lobo Racing', '#264653', '#e9c46a'], ['Gavião GP', '#e76f51', '#fff'], ['Tubarão Racing', '#457b9d', '#fff'],
    ['Raposa Junior', '#f4a261', '#1b1b1b'], ['Lontra Racing', '#2a9d8f', '#fff']],
};

// Nomes fictícios por país (sem sobrenomes de pilotos famosos)
const NOMES = {
  BRA: [['Lucas', 'Gabriel', 'Rafael', 'Thiago', 'Mateus', 'Caio', 'Bruno', 'Enzo', 'Davi', 'Igor', 'Vitor', 'Henrique'], ['Andrade', 'Moreira', 'Teixeira', 'Ribeiro', 'Cardoso', 'Pacheco', 'Fontana', 'Duarte', 'Rezende', 'Toledo', 'Lacerda', 'Brandão'], ['Beatriz', 'Júlia', 'Lara']],
  GBR: [['Oliver', 'Harry', 'Jack', 'Freddie', 'Archie', 'Theo', 'Alfie', 'Henry'], ['Whitmore', 'Ashby', 'Calloway', 'Pemberton', 'Fairfax', 'Hollis', 'Brennan', 'Marsh'], ['Amelia', 'Isla', 'Sophie']],
  NED: [['Daan', 'Sem', 'Luuk', 'Bram', 'Jesse', 'Thijs'], ['Bakker', 'Visser', 'Mulder', 'Vermeer', 'Smit', 'Kuipers'], ['Fenna', 'Noor']],
  ESP: [['Pablo', 'Álvaro', 'Diego', 'Marcos', 'Iker', 'Hugo'], ['Navarro', 'Ortega', 'Morales', 'Castillo', 'Vidal', 'Serrano'], ['Lucía', 'Carmen']],
  FRA: [['Théo', 'Louis', 'Arthur', 'Jules', 'Maxime', 'Lucien'], ['Lefèvre', 'Moreau', 'Girard', 'Rousseau', 'Fontaine', 'Chevalier'], ['Chloé', 'Inès']],
  ITA: [['Matteo', 'Lorenzo', 'Andrea', 'Tommaso', 'Federico', 'Davide'], ['Rinaldi', 'Ferraro', 'Marchetti', 'Colombo', 'Gallo', 'Santoro'], ['Giulia', 'Sofia']],
  GER: [['Lukas', 'Jonas', 'Felix', 'Leon', 'Paul', 'Finn'], ['Becker', 'Hoffmann', 'Krüger', 'Wagner', 'Brandt', 'Vogel'], ['Lena', 'Mia']],
  JPN: [['Haruto', 'Ren', 'Sota', 'Yuto', 'Kaito', 'Riku'], ['Takeda', 'Morita', 'Ishikawa', 'Fujita', 'Okada', 'Hayashi'], ['Yui', 'Hina']],
  AUS: [['Lachlan', 'Cooper', 'Mitchell', 'Riley', 'Hamish'], ['Harding', 'Doyle', 'McKay', 'Fraser', 'Gallagher'], ['Matilda']],
  MEX: [['Santiago', 'Emiliano', 'Andrés', 'Rodrigo', 'Mateo'], ['Herrera', 'Navarrete', 'Salinas', 'Cortés', 'Ibarra'], ['Valeria']],
  EUA: [['Logan', 'Tyler', 'Mason', 'Carter', 'Hunter'], ['Reynolds', 'Brooks', 'Sullivan', 'Hayes', 'Parker'], ['Madison', 'Avery']],
  ARG: [['Tomás', 'Valentín', 'Joaquín', 'Agustín', 'Bautista'], ['Ferreyra', 'Benítez', 'Sosa', 'Aguirre', 'Domínguez'], ['Martina']],
  FIN: [['Eetu', 'Aleksi', 'Onni', 'Väinö'], ['Laine', 'Nieminen', 'Salonen', 'Koskinen'], ['Aino']],
  CHN: [['Hao', 'Ming', 'Yichen', 'Zihan'], ['Zhang', 'Liu', 'Wang', 'Chen'], ['Xinyi']],
};
const PAIS_PESO = { BRA: 3, GBR: 3, NED: 2, ESP: 2, FRA: 2, ITA: 2, GER: 2, JPN: 1.5, AUS: 1.5, MEX: 1, EUA: 1.5, ARG: 1, FIN: 1, CHN: 1 };
const TEMPERAMENTOS = {
  calmo: { nome: 'Calmo', txt: 'aceita bem as ordens e quase não reclama' },
  explosivo: { nome: 'Explosivo', txt: 'rápido, briga muito e detesta ceder posição' },
  frio: { nome: 'Calculista', txt: 'confia nos números; gosta de engenheiro firme' },
  sensivel: { nome: 'Sensível', txt: 'rende mais quando se sente apoiado' },
};
