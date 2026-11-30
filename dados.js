/* ===================== DADOS: categorias, circuitos, equipes, pilotos ===================== */
// Fórmula 3, Fórmula 2 e Fórmula 1, com equipes e calendários reais de 2026.
const CATS = {
  base: { id: 'base', nome: 'Fórmula 3', curto: 'F3', nivel: 3, ref: '10 etapas · 30 carros', corridas: 10, voltas: 12, T0: 100, pit: 24, obrig: false, nEq: 10, porEq: 3, perf: [60, 70], idade: [16, 20], ritmo: [52, 76], salario: [55, 130], cor: '#2bb673' },
  acesso: { id: 'acesso', nome: 'Fórmula 2', curto: 'F2', nivel: 2, ref: '16 etapas · 22 carros', corridas: 16, voltas: 16, T0: 92, pit: 23, obrig: true, nEq: 11, porEq: 2, perf: [63, 74], idade: [18, 24], ritmo: [60, 83], salario: [110, 260], cor: '#3aa0ff' },
  mundial: { id: 'mundial', nome: 'Fórmula 1', curto: 'F1', nivel: 1, ref: '24 GPs · 22 carros', corridas: 24, voltas: 22, T0: 84, pit: 21, obrig: true, nEq: 11, porEq: 2, perf: [62, 94], idade: [20, 38], ritmo: [72, 97], salario: [240, 950], cor: '#ffb000' },
};
const ORDEM_CATS = ['base', 'acesso', 'mundial'];
const PONTOS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const ANO_INICIAL = 2026;

// Circuitos reais. tipo: rapido | misto | tecnico | rua ; asa ideal: baixa | media | alta
// ultra = facilidade de ultrapassar (0-1), desg = desgaste de pneus, chuva = chance de chuva, sc = chance de safety car
// volta = tempo de referência de uma volta de F1 em ritmo de corrida (s), aproximado; km = extensão real
const CIRCUITOS = [
  { id: 'aus', gp: 'GP da Austrália', pista: 'Albert Park', cidade: 'Melbourne', pais: 'AUS', tipo: 'misto', asa: 'media', ultra: .5, desg: 1, chuva: .2, sc: .45, volta: 78.1, km: 5.278 },
  { id: 'chn', gp: 'GP da China', pista: 'Circuito Internacional de Xangai', cidade: 'Xangai', pais: 'CHN', tipo: 'misto', asa: 'media', ultra: .65, desg: 1.1, chuva: .2, sc: .3, volta: 94.2, km: 5.451 },
  { id: 'jpn', gp: 'GP do Japão', pista: 'Suzuka', cidade: 'Suzuka', pais: 'JPN', tipo: 'rapido', asa: 'media', ultra: .35, desg: 1.15, chuva: .3, sc: .3, volta: 90.5, km: 5.807 },
  { id: 'bhr', gp: 'GP do Bahrein', pista: 'Circuito Internacional do Bahrein', cidade: 'Sakhir', pais: 'BHR', tipo: 'misto', asa: 'media', ultra: .75, desg: 1.3, chuva: .02, sc: .3, volta: 93.4, km: 5.412 },
  { id: 'sau', gp: 'GP da Arábia Saudita', pista: 'Circuito da Corniche', cidade: 'Jidá', pais: 'SAU', tipo: 'rua', asa: 'baixa', ultra: .55, desg: .85, chuva: .02, sc: .5, volta: 90.8, km: 6.174 },
  { id: 'mia', gp: 'GP de Miami', pista: 'Autódromo Internacional de Miami', cidade: 'Miami', pais: 'EUA', tipo: 'rua', asa: 'media', ultra: .5, desg: 1, chuva: .2, sc: .4, volta: 89.6, km: 5.412 },
  { id: 'can', gp: 'GP do Canadá', pista: 'Circuito Gilles Villeneuve', cidade: 'Montreal', pais: 'CAN', tipo: 'rapido', asa: 'baixa', ultra: .65, desg: .95, chuva: .3, sc: .5, volta: 73.7, km: 4.361 },
  { id: 'mon', gp: 'GP de Mônaco', pista: 'Circuito de Mônaco', cidade: 'Monte Carlo', pais: 'MON', tipo: 'rua', asa: 'alta', ultra: .05, desg: .7, chuva: .2, sc: .55, volta: 72.8, km: 3.337 },
  { id: 'esp', gp: 'GP de Barcelona-Catalunha', pista: 'Circuito de Barcelona-Catalunha', cidade: 'Barcelona', pais: 'ESP', tipo: 'tecnico', asa: 'alta', ultra: .4, desg: 1.25, chuva: .1, sc: .2, volta: 74.4, km: 4.657 },
  { id: 'aut', gp: 'GP da Áustria', pista: 'Red Bull Ring', cidade: 'Spielberg', pais: 'AUT', tipo: 'rapido', asa: 'baixa', ultra: .7, desg: 1, chuva: .3, sc: .3, volta: 66.6, km: 4.318 },
  { id: 'gbr', gp: 'GP da Grã-Bretanha', pista: 'Silverstone', cidade: 'Silverstone', pais: 'GBR', tipo: 'rapido', asa: 'media', ultra: .55, desg: 1.2, chuva: .45, sc: .35, volta: 88.3, km: 5.891 },
  { id: 'bel', gp: 'GP da Bélgica', pista: 'Spa-Francorchamps', cidade: 'Spa', pais: 'BEL', tipo: 'rapido', asa: 'baixa', ultra: .75, desg: 1.05, chuva: .5, sc: .4, volta: 104.6, km: 7.004 },
  { id: 'hun', gp: 'GP da Hungria', pista: 'Hungaroring', cidade: 'Budapeste', pais: 'HUN', tipo: 'tecnico', asa: 'alta', ultra: .2, desg: 1.1, chuva: .2, sc: .3, volta: 78.4, km: 4.381 },
  { id: 'ned', gp: 'GP da Holanda', pista: 'Zandvoort', cidade: 'Zandvoort', pais: 'NED', tipo: 'tecnico', asa: 'alta', ultra: .2, desg: 1.05, chuva: .35, sc: .4, volta: 71.4, km: 4.259 },
  { id: 'ita', gp: 'GP da Itália', pista: 'Monza', cidade: 'Monza', pais: 'ITA', tipo: 'rapido', asa: 'baixa', ultra: .7, desg: .9, chuva: .2, sc: .35, volta: 82.0, km: 5.793 },
  { id: 'mad', gp: 'GP da Espanha', pista: 'Madring', cidade: 'Madri', pais: 'ESP', tipo: 'rua', asa: 'media', ultra: .4, desg: 1, chuva: .1, sc: .45, volta: 95.7, km: 5.474 },
  { id: 'aze', gp: 'GP do Azerbaijão', pista: 'Circuito de Rua de Baku', cidade: 'Baku', pais: 'AZE', tipo: 'rua', asa: 'baixa', ultra: .7, desg: .85, chuva: .05, sc: .6, volta: 105.1, km: 6.003 },
  { id: 'sgp', gp: 'GP de Singapura', pista: 'Marina Bay', cidade: 'Singapura', pais: 'SGP', tipo: 'rua', asa: 'alta', ultra: .25, desg: 1, chuva: .3, sc: .7, volta: 92.8, km: 4.927 },
  { id: 'usa', gp: 'GP dos Estados Unidos', pista: 'Circuito das Américas', cidade: 'Austin', pais: 'EUA', tipo: 'misto', asa: 'media', ultra: .6, desg: 1.2, chuva: .15, sc: .35, volta: 96.2, km: 5.513 },
  { id: 'mex', gp: 'GP da Cidade do México', pista: 'Autódromo Hermanos Rodríguez', cidade: 'Cidade do México', pais: 'MEX', tipo: 'misto', asa: 'alta', ultra: .45, desg: .95, chuva: .1, sc: .35, volta: 78.6, km: 4.304 },
  { id: 'bra', gp: 'GP de São Paulo', pista: 'Interlagos', cidade: 'São Paulo', pais: 'BRA', tipo: 'misto', asa: 'media', ultra: .7, desg: 1.05, chuva: .5, sc: .5, volta: 72.3, km: 4.309 },
  { id: 'lvg', gp: 'GP de Las Vegas', pista: 'Circuito de Rua de Las Vegas', cidade: 'Las Vegas', pais: 'EUA', tipo: 'rua', asa: 'baixa', ultra: .7, desg: .8, chuva: .02, sc: .45, volta: 96.7, km: 6.201 },
  { id: 'qat', gp: 'GP do Catar', pista: 'Circuito Internacional de Lusail', cidade: 'Lusail', pais: 'QAT', tipo: 'rapido', asa: 'media', ultra: .45, desg: 1.35, chuva: .02, sc: .3, volta: 82.6, km: 5.419 },
  { id: 'abu', gp: 'GP de Abu Dhabi', pista: 'Yas Marina', cidade: 'Abu Dhabi', pais: 'UAE', tipo: 'misto', asa: 'media', ultra: .5, desg: .95, chuva: .02, sc: .3, volta: 85.5, km: 5.281 },
];
for (const c of CIRCUITOS) c.esc = c.volta / 84;
// Calendários de 2026: F1 com os 24 GPs anunciados; F2 com as 14 etapas originais mais Miami e Montreal
// (que entraram no lugar de Bahrein e Jidá); F3 com as 10 etapas anunciadas.
const CALENDARIO = {
  mundial: CIRCUITOS.map(c => c.id),
  acesso: ['aus', 'bhr', 'sau', 'mia', 'can', 'mon', 'esp', 'aut', 'gbr', 'bel', 'hun', 'ita', 'mad', 'aze', 'qat', 'abu'],
  base: ['aus', 'bhr', 'mon', 'esp', 'aut', 'gbr', 'bel', 'hun', 'ita', 'mad'],
};
const CIRC = Object.fromEntries(CIRCUITOS.map(c => [c.id, c]));
const TIPO_TXT = { rapido: 'circuito rápido', misto: 'circuito misto', tecnico: 'circuito travado, de curvas lentas', rua: 'circuito de rua' };
const ASA_TXT = { baixa: 'Asa baixa', media: 'Asa média', alta: 'Asa alta' };

// Equipes reais de 2026. perf = desempenho do carro (0-100), pela classificação de construtores de 2026
const EQUIPES0 = {
  mundial: [['Mercedes', '#27f4d2', '#111111', 93], ['Ferrari', '#e8002d', '#ffe14d', 90], ['McLaren', '#ff8000', '#111111', 87],
    ['Red Bull Racing', '#3671c6', '#ffcc00', 87], ['Racing Bulls', '#6692ff', '#ffffff', 79], ['Alpine', '#0093cc', '#ff87bc', 77],
    ['Haas', '#f2f2f2', '#d10a1e', 73], ['Audi', '#9aa1a6', '#e2001a', 72], ['Williams', '#64c4ff', '#00205b', 70],
    ['Aston Martin', '#229971', '#cedc00', 68], ['Cadillac', '#5b5b5b', '#ffffff', 64]],
  acesso: [['Campos Racing', '#ffc20e', '#c8102e', 74], ['Invicta Racing', '#b8962e', '#111111', 73], ['MP Motorsport', '#ff6b00', '#1c2b4a', 72],
    ['Rodin Motorsport', '#2f2f2f', '#f4d000', 72], ['ART Grand Prix', '#e6e6e6', '#111111', 70], ['DAMS Lucas Oil', '#0057b8', '#e4002b', 69],
    ['Trident', '#1b3c8c', '#cfd8e3', 68], ['Hitech', '#b10d2a', '#ffffff', 67], ['Prema Racing', '#e10600', '#ffffff', 65],
    ['AIX Racing', '#00a99d', '#111111', 64], ['Van Amersfoort Racing', '#f28c00', '#003b8e', 63]],
  base: [['Campos Racing', '#ffc20e', '#c8102e', 70], ['Trident', '#1b3c8c', '#cfd8e3', 68], ['Van Amersfoort Racing', '#f28c00', '#003b8e', 66],
    ['ART Grand Prix', '#e6e6e6', '#111111', 65], ['Prema Racing', '#e10600', '#ffffff', 65], ['Rodin Motorsport', '#2f2f2f', '#f4d000', 64],
    ['MP Motorsport', '#ff6b00', '#1c2b4a', 63], ['Hitech', '#b10d2a', '#ffffff', 62], ['DAMS Lucas Oil', '#0057b8', '#e4002b', 61], ['AIX Racing', '#00a99d', '#111111', 60]],
};

// Pilotos reais de 2026 (F1 e F2), na ordem das equipes acima.
// [nome, sobrenome, país, ano de nascimento, número, código, ritmo, constância, chuva, pneus, agressividade]
// As notas são do jogo, estimadas pelos resultados; a F3 usa pilotos fictícios (boa parte do grid real tem menos de 18 anos).
const PILOTOS0 = {
  mundial: [
    [['Kimi', 'Antonelli', 'ITA', 2006, 12, 'ANT', 92, 82, 82, 84, 66], ['George', 'Russell', 'GBR', 1998, 63, 'RUS', 93, 90, 86, 87, 60]],
    [['Charles', 'Leclerc', 'MON', 1997, 16, 'LEC', 93, 84, 85, 82, 64], ['Lewis', 'Hamilton', 'GBR', 1985, 44, 'HAM', 91, 90, 94, 91, 56]],
    [['Lando', 'Norris', 'GBR', 1999, 1, 'NOR', 93, 86, 89, 88, 58], ['Oscar', 'Piastri', 'AUS', 2001, 81, 'PIA', 91, 88, 80, 89, 56]],
    [['Max', 'Verstappen', 'NED', 1997, 3, 'VER', 96, 93, 96, 91, 66], ['Isack', 'Hadjar', 'FRA', 2004, 6, 'HAD', 87, 80, 80, 82, 64]],
    [['Liam', 'Lawson', 'NZL', 2002, 30, 'LAW', 84, 78, 78, 80, 66], ['Arvid', 'Lindblad', 'GBR', 2007, 41, 'LIN', 83, 74, 76, 78, 66]],
    [['Pierre', 'Gasly', 'FRA', 1996, 10, 'GAS', 86, 85, 84, 84, 58], ['Franco', 'Colapinto', 'ARG', 2003, 43, 'COL', 82, 74, 78, 78, 64]],
    [['Esteban', 'Ocon', 'FRA', 1996, 31, 'OCO', 84, 84, 84, 83, 58], ['Oliver', 'Bearman', 'GBR', 2005, 87, 'BEA', 85, 78, 80, 81, 64]],
    [['Nico', 'Hülkenberg', 'GER', 1987, 27, 'HUL', 85, 88, 84, 84, 52], ['Gabriel', 'Bortoleto', 'BRA', 2004, 5, 'BOR', 84, 80, 78, 81, 60]],
    [['Alexander', 'Albon', 'THA', 1996, 23, 'ALB', 86, 86, 82, 85, 54], ['Carlos', 'Sainz', 'ESP', 1994, 55, 'SAI', 88, 88, 84, 87, 56]],
    [['Fernando', 'Alonso', 'ESP', 1981, 14, 'ALO', 89, 90, 92, 93, 60], ['Lance', 'Stroll', 'CAN', 1998, 18, 'STR', 80, 76, 82, 78, 56]],
    [['Sergio', 'Pérez', 'MEX', 1990, 11, 'PER', 84, 82, 82, 92, 54], ['Valtteri', 'Bottas', 'FIN', 1989, 77, 'BOT', 84, 86, 80, 84, 50]],
  ],
  acesso: [
    [['Noel', 'León', 'MEX', 2004, 5, 'LEO', 77, 76, 72, 75, 62], ['Nikola', 'Tsolov', 'BUL', 2006, 6, 'TSO', 82, 78, 76, 78, 66]],
    [['Rafael', 'Câmara', 'BRA', 2005, 1, 'CAM', 82, 82, 76, 80, 58], ['Joshua', 'Dürksen', 'PAR', 2003, 2, 'DUR', 75, 72, 72, 74, 64]],
    [['Gabriele', 'Minì', 'ITA', 2005, 9, 'MIN', 80, 80, 74, 78, 58], ['Oliver', 'Goethe', 'GER', 2004, 10, 'GOE', 70, 70, 70, 72, 60]],
    [['Martinius', 'Stenshorne', 'NOR', 2005, 14, 'STE', 74, 72, 72, 74, 60], ['Alex', 'Dunne', 'IRL', 2005, 15, 'DUN', 80, 76, 74, 76, 66]],
    [['Kush', 'Maini', 'IND', 2000, 16, 'MAI', 75, 76, 72, 76, 58], ['Tasanapol', 'Inthraphuvasak', 'THA', 2005, 17, 'INT', 74, 72, 72, 74, 60]],
    [['Dino', 'Beganovic', 'SWE', 2004, 7, 'BEG', 77, 76, 74, 76, 58], ['Roman', 'Bilinski', 'POL', 2004, 8, 'BIL', 68, 68, 68, 70, 60]],
    [['Laurens', 'van Hoepen', 'NED', 2005, 24, 'HOE', 74, 72, 72, 74, 62], ['John', 'Bennett', 'GBR', 2004, 25, 'BEN', 70, 70, 70, 72, 58]],
    [['Ritomo', 'Miyata', 'JPN', 1999, 3, 'MIY', 74, 76, 74, 76, 54], ['Colton', 'Herta', 'EUA', 2000, 4, 'HER', 71, 70, 70, 72, 62]],
    [['Sebastián', 'Montoya', 'COL', 2005, 11, 'MTY', 69, 70, 70, 70, 58], ['Mari', 'Boya', 'ESP', 2004, 12, 'BOY', 67, 68, 68, 70, 58]],
    [['Emerson', 'Fittipaldi', 'BRA', 2007, 20, 'FIT', 69, 68, 68, 70, 60], ['Cian', 'Shields', 'GBR', 2005, 21, 'SHI', 66, 66, 66, 68, 58]],
    [['Nicolás', 'Varrone', 'ARG', 2000, 22, 'VAR', 67, 68, 68, 70, 60], ['Rafael', 'Villagómez', 'MEX', 2001, 23, 'VIL', 70, 72, 70, 72, 56]],
  ],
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
  padrao: { nome: '', txt: '' }, // pilotos reais: sem personalidade inventada
  calmo: { nome: 'Calmo', txt: 'aceita bem as ordens e quase não reclama' },
  explosivo: { nome: 'Explosivo', txt: 'rápido, briga muito e detesta ceder posição' },
  frio: { nome: 'Calculista', txt: 'confia nos números; gosta de engenheiro firme' },
  sensivel: { nome: 'Sensível', txt: 'rende mais quando se sente apoiado' },
};
