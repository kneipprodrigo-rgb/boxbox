/* ===================== DADOS: categorias, circuitos, equipes, pilotos ===================== */
// Fórmula 3, Fórmula 2 e Fórmula 1, com equipes e calendários reais de 2026.
const CATS = {
  base: { id: 'base', nome: 'Fórmula 3', curto: 'F3', nivel: 3, ref: '10 etapas · 30 carros', corridas: 10, voltas: 12, T0: 100, pit: 24, obrig: false, nEq: 10, porEq: 3, perf: [60, 70], idade: [16, 20], ritmo: [52, 76], salario: [55, 130], cor: '#2bb673' },
  acesso: { id: 'acesso', nome: 'Fórmula 2', curto: 'F2', nivel: 2, ref: '16 etapas · 22 carros', corridas: 16, voltas: 16, T0: 92, pit: 23, obrig: true, nEq: 11, porEq: 2, perf: [63, 74], idade: [18, 24], ritmo: [60, 86], salario: [110, 260], cor: '#3aa0ff' },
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
  { id: 'mad', gp: 'GP da Espanha', pista: 'Madring', cidade: 'Madri', pais: 'ESP', tipo: 'rua', asa: 'media', ultra: .4, desg: 1, chuva: .1, sc: .45, volta: 95.7, km: 5.416 },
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
// Voltas reais de cada corrida. F1: GP de 2026. F2: corrida principal (regulamento: menor número de voltas que passe de 170 km;
// Mônaco tem 42 e a Hungria, 160 km). F3: corrida principal de cada etapa (45 min + 1 volta), pelas classificações oficiais.
const VOLTAS = { aus: [58, 33, 23], chn: [56], jpn: [53], bhr: [57, 32, 22], sau: [50, 28], mia: [57, 32], can: [70, 39], mon: [78, 42, 27],
  esp: [66, 37, 25], aut: [71, 40, 26], gbr: [52, 29, 21], bel: [44, 25, 15], hun: [70, 37, 23], ned: [72], ita: [53, 30, 22], mad: [57, 32, 19],
  aze: [51, 29], sgp: [62], usa: [56], mex: [71], bra: [71], lvg: [50], qat: [57, 32], abu: [58, 33] };
for (const c of CIRCUITOS) { const v = VOLTAS[c.id]; c.voltas = { mundial: v[0], acesso: v[1] || null, base: v[2] || null }; }
// Sprint. F2 e F3: em todas as etapas, com os 10 (F2) ou 12 (F3) primeiros da classificação invertidos.
// F1 2026: seis fins de semana com sprint de 100 km e classificação própria; sem parada obrigatória.
const SPRINT_F1 = ['chn', 'mia', 'can', 'gbr', 'ned', 'sgp'];
const INVERTE = { acesso: 10, base: 12 };
// voltas da sprint [F1, F2, F3]. F1: 100 km; F2: 120 km (Mônaco 100 km); F3: classificações oficiais (Mônaco e Spa aproximados)
const VOLTAS_SPRINT = { chn: [19], mia: [19, 23], can: [23, 28], gbr: [17, 21, 18], ned: [24], sgp: [21], aus: [0, 23, 20], bhr: [0, 23, 19],
  sau: [0, 20], mon: [0, 30, 22], esp: [0, 26, 21], aut: [0, 28, 21], bel: [0, 18, 13], hun: [0, 28, 18], ita: [0, 21, 18], mad: [0, 22, 16],
  aze: [0, 20], qat: [0, 23], abu: [0, 23] };
const IDX_CAT = { mundial: 0, acesso: 1, base: 2 };
const temSprint = (cat, cid) => cat !== 'mundial' || SPRINT_F1.includes(cid);
const voltasSprint = (cat, circ) => (VOLTAS_SPRINT[circ.id] || [])[IDX_CAT[cat]] || Math.round((circ.voltas[cat] || 20) * 0.7);
// Pontos de 2026. F1: sem ponto por volta mais rápida (desde 2025). F2/F3: 2 pela pole da principal e 1 pela volta mais rápida (se no top 10).
const PONTOS_CAT = {
  mundial: { principal: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], sprint: [8, 7, 6, 5, 4, 3, 2, 1], pole: 0, vr: 0 },
  acesso: { principal: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], sprint: [10, 8, 6, 5, 4, 3, 2, 1], pole: 2, vr: 1 },
  base: { principal: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], sprint: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], pole: 2, vr: 1 },
};
// A F3 recebe um único composto seco por etapa (escolhido pela Pirelli conforme o desgaste da pista); a F2, dois.
for (const c of CIRCUITOS) c.compF3 = c.desg >= 1.15 ? 'H' : c.desg <= 0.8 ? 'M' : 'D';
// Tempo de volta em relação à F1 (pelas voltas mais rápidas de corrida de 2026)
const FATOR_VOLTA = { mundial: 1, acesso: 1.13, base: 1.21 };
// Peso do carro e do piloto. Na F1 o carro manda; F2 e F3 usam carro igual para todos, então pesa mais o piloto.
const PESO_VOLTA = { mundial: { c: 0.05, p: 0.03 }, acesso: { c: 0.014, p: 0.05 }, base: { c: 0.012, p: 0.05 } };
const PESO_RAPIDO = { mundial: { c: 0.6, p: 0.42 }, acesso: { c: 0.15, p: 0.85 }, base: { c: 0.15, p: 0.85 } };
// Pneus: voltas de vida (com desgaste 1,0) e segundos perdidos quando gastos. F2 e F3 têm desgaste proposital e sem aquecedores (F2).
const VIDA_PNEU = { mundial: { S: 14, M: 20, D: 30, H: 40, I: 34, W: 40 }, acesso: { S: 8, M: 12, D: 19, H: 27, I: 24, W: 28 }, base: { S: 18, M: 22, D: 26, H: 30, I: 26, W: 30 } };
const PERDA_PNEU = { mundial: { S: 2.1, M: 1.8, D: 1.5, H: 1.2, I: 1.4, W: 1.2 }, acesso: { S: 2.8, M: 2.4, D: 2.0, H: 1.7, I: 1.8, W: 1.6 }, base: { S: 2.0, M: 2.0, D: 2.0, H: 2.0, I: 1.8, W: 1.6 } };
// Duração de uma corrida em 1x, em segundos reais
const DUR_CORRIDA = { mundial: 150, acesso: 110, base: 90 };
// duração da corrida ao vivo em 1x: curta (a original), normal (o dobro) ou longa (quatro vezes)
const FATOR_DUR = { curta: 1, normal: 2, longa: 4 };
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
    ['ART Grand Prix', '#e6e6e6', '#111111', 65], ['Prema Racing', '#e10600', '#ffffff', 63], ['Rodin Motorsport', '#2f2f2f', '#f4d000', 65],
    ['MP Motorsport', '#ff6b00', '#1c2b4a', 64], ['Hitech', '#b10d2a', '#ffffff', 62], ['DAMS Lucas Oil', '#0057b8', '#e4002b', 61], ['AIX Racing', '#00a99d', '#111111', 60]],
};

// Pilotos reais de 2026 (F1 e F2), na ordem das equipes acima.
// [nome, sobrenome, país, ano de nascimento, número, código, ritmo, constância, chuva, pneus, agressividade]
// As notas são do jogo, estimadas pelos resultados de 2026 (F2: classificação depois de Baku; F3: campeonato de 2026, com Ugochukwu campeão,
// Slater vice e Taponen em 3º). Dos pilotos reais o jogo guarda só dados esportivos: nome, país, ano de nascimento, número e equipe.
const PILOTOS0 = {
  mundial: [
    [['Kimi', 'Antonelli', 'ITA', 2006, 12, 'ANT', 95, 88, 84, 86, 63], ['George', 'Russell', 'GBR', 1998, 63, 'RUS', 93, 90, 86, 87, 60]],
    [['Charles', 'Leclerc', 'MON', 1997, 16, 'LEC', 92, 84, 85, 82, 66], ['Lewis', 'Hamilton', 'GBR', 1985, 44, 'HAM', 92, 90, 94, 91, 56]],
    [['Lando', 'Norris', 'GBR', 1999, 1, 'NOR', 93, 86, 89, 88, 58], ['Oscar', 'Piastri', 'AUS', 2001, 81, 'PIA', 90, 88, 80, 89, 56]],
    [['Max', 'Verstappen', 'NED', 1997, 3, 'VER', 96, 93, 96, 91, 70], ['Isack', 'Hadjar', 'FRA', 2004, 6, 'HAD', 87, 80, 80, 82, 66]],
    [['Liam', 'Lawson', 'NZL', 2002, 30, 'LAW', 84, 78, 78, 80, 67], ['Arvid', 'Lindblad', 'GBR', 2007, 41, 'LIN', 84, 74, 76, 78, 66]],
    [['Pierre', 'Gasly', 'FRA', 1996, 10, 'GAS', 86, 85, 84, 84, 58], ['Franco', 'Colapinto', 'ARG', 2003, 43, 'COL', 82, 74, 78, 78, 64]],
    [['Esteban', 'Ocon', 'FRA', 1996, 31, 'OCO', 84, 84, 84, 83, 58], ['Oliver', 'Bearman', 'GBR', 2005, 87, 'BEA', 85, 78, 80, 81, 64]],
    [['Nico', 'Hülkenberg', 'GER', 1987, 27, 'HUL', 85, 88, 84, 84, 52], ['Gabriel', 'Bortoleto', 'BRA', 2004, 5, 'BOR', 84, 80, 78, 81, 60]],
    [['Alexander', 'Albon', 'THA', 1996, 23, 'ALB', 86, 86, 82, 85, 54], ['Carlos', 'Sainz', 'ESP', 1994, 55, 'SAI', 88, 88, 84, 87, 56]],
    [['Fernando', 'Alonso', 'ESP', 1981, 14, 'ALO', 89, 90, 92, 93, 60], ['Lance', 'Stroll', 'CAN', 1998, 18, 'STR', 80, 76, 82, 78, 56]],
    [['Sergio', 'Pérez', 'MEX', 1990, 11, 'PER', 84, 82, 82, 92, 54], ['Valtteri', 'Bottas', 'FIN', 1989, 77, 'BOT', 84, 86, 80, 84, 48]],
  ],
  acesso: [
    [['Noel', 'León', 'MEX', 2004, 5, 'LEO', 79, 78, 74, 76, 62], ['Nikola', 'Tsolov', 'BUL', 2006, 6, 'TSO', 85, 81, 78, 80, 67]],
    [['Rafael', 'Câmara', 'BRA', 2005, 1, 'CAM', 85, 85, 80, 84, 60], ['Joshua', 'Dürksen', 'PAR', 2003, 2, 'DUR', 77, 74, 74, 76, 65]],
    [['Gabriele', 'Minì', 'ITA', 2005, 9, 'MIN', 81, 82, 76, 80, 58], ['Oliver', 'Goethe', 'GER', 2004, 10, 'GOE', 72, 72, 72, 74, 60]],
    [['Martinius', 'Stenshorne', 'NOR', 2005, 14, 'STE', 78, 76, 76, 76, 62], ['Alex', 'Dunne', 'IRL', 2005, 15, 'DUN', 84, 79, 76, 78, 68]],
    [['Kush', 'Maini', 'IND', 2000, 16, 'MAI', 77, 80, 74, 78, 56], ['Tasanapol', 'Inthraphuvasak', 'THA', 2005, 17, 'INT', 76, 74, 74, 76, 62]],
    [['Dino', 'Beganovic', 'SWE', 2004, 7, 'BEG', 79, 80, 76, 78, 58], ['Roman', 'Bilinski', 'POL', 2004, 8, 'BIL', 70, 70, 70, 72, 60]],
    [['Laurens', 'van Hoepen', 'NED', 2005, 24, 'HOE', 76, 74, 74, 76, 64], ['John', 'Bennett', 'GBR', 2004, 25, 'BEN', 72, 72, 72, 74, 58]],
    [['Ritomo', 'Miyata', 'JPN', 1999, 3, 'MIY', 76, 88, 76, 78, 50], ['Colton', 'Herta', 'EUA', 2000, 4, 'HER', 71, 70, 72, 72, 65]],
    [['Sebastián', 'Montoya', 'COL', 2005, 11, 'MTY', 71, 72, 72, 72, 58], ['Mari', 'Boya', 'ESP', 2004, 12, 'BOY', 69, 70, 70, 72, 58]],
    [['Emerson', 'Fittipaldi', 'BRA', 2007, 20, 'FIT', 71, 70, 70, 72, 60], ['Cian', 'Shields', 'GBR', 2005, 21, 'SHI', 68, 68, 68, 70, 58]],
    [['Nicolás', 'Varrone', 'ARG', 2000, 22, 'VAR', 69, 70, 70, 72, 60], ['Rafael', 'Villagómez', 'MEX', 2001, 23, 'VIL', 72, 74, 72, 74, 56]],
  ],
  // F3 2026 (lista de inscritos da temporada; só dados esportivos: nome, país, ano de nascimento, número)
  base: [
    [['Ugo', 'Ugochukwu', 'EUA', 2007, 2, 'UGO', 80, 81, 77, 79, 60], ['Théophile', 'Naël', 'FRA', 2007, 1, 'NAE', 77, 78, 74, 76, 60], ['Ernesto', 'Rivera', 'MEX', 2008, 3, 'RIV', 75, 76, 72, 74, 60]],
    [['Freddie', 'Slater', 'GBR', 2008, 5, 'SLA', 80, 81, 77, 79, 60], ['Noah', 'Strømsted', 'DEN', 2007, 4, 'STM', 76, 77, 73, 75, 60], ['Matteo', 'De Palo', 'ITA', 2007, 6, 'DPA', 70, 71, 67, 69, 60]],
    [['Bruno', 'del Pino', 'ESP', 2006, 16, 'DPI', 75, 76, 72, 74, 60], ['Hiyu', 'Yamakoshi', 'JPN', 2006, 14, 'YAM', 74, 75, 71, 73, 60], ['Enzo', 'Deligny', 'FRA', 2008, 15, 'DEL', 73, 74, 70, 72, 60]],
    [['Taito', 'Kato', 'JPN', 2007, 10, 'KAT', 73, 74, 70, 72, 60], ['Maciej', 'Gładysz', 'POL', 2008, 11, 'GLA', 71, 72, 68, 70, 60], ['Kanato', 'Le', 'JPN', 2007, 12, 'KLE', 68, 69, 65, 67, 60]],
    [['James', 'Wharton', 'AUS', 2006, 21, 'WHA', 71, 72, 68, 70, 60], ['Louis', 'Sharp', 'NZL', 2007, 20, 'SHA', 68, 69, 65, 67, 60], ['José', 'Garfias', 'MEX', 2004, 22, 'GAR', 67, 68, 64, 66, 60]],
    [['Brando', 'Badoer', 'ITA', 2006, 18, 'BAD', 75, 76, 72, 74, 60], ['Pedro', 'Clerot', 'BRA', 2006, 17, 'CLE', 74, 75, 71, 73, 60], ['Christian', 'Ho', 'SGP', 2006, 19, 'CHO', 67, 68, 64, 66, 60]],
    [['Tuukka', 'Taponen', 'FIN', 2006, 8, 'TAP', 76, 77, 73, 75, 60], ['Alessandro', 'Giusti', 'FRA', 2006, 9, 'GIU', 71, 72, 68, 70, 60], ['Mattia', 'Colnaghi', 'ARG', 2008, 7, 'COL', 69, 70, 66, 68, 60]],
    [['Jin', 'Nakamura', 'JPN', 2005, 25, 'NAK', 72, 73, 69, 71, 60], ['Fionn', 'McLaughlin', 'IRL', 2007, 24, 'MCL', 68, 69, 65, 67, 60], ['Michael', 'Shin', 'KOR', 2004, 23, 'SHN', 66, 67, 63, 65, 60]],
    [['Gerrard', 'Xie', 'CHN', 2006, 31, 'XIE', 71, 72, 68, 70, 60], ['Nicola', 'Lacorte', 'ITA', 2007, 29, 'LAC', 68, 69, 65, 67, 60], ['Nandhavud', 'Bhirombhakdi', 'THA', 2006, 30, 'BHI', 66, 67, 63, 65, 60]],
    [['Brad', 'Benavides', 'EUA', 2001, 26, 'BNV', 67, 68, 64, 66, 60], ['Yevan', 'David', 'SRI', 2007, 27, 'DAV', 66, 67, 63, 65, 60], ['Fernando', 'Barrichello', 'BRA', 2005, 28, 'BAR', 66, 67, 63, 65, 60]]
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
// Perfil do piloto. Os fictícios têm personalidade; os reais têm só o estilo de pilotagem, tirado das notas do jogo.
const TEMPERAMENTOS = {
  calmo: { nome: 'Calmo', txt: 'aceita bem as ordens e quase não reclama' },
  explosivo: { nome: 'Explosivo', txt: 'rápido, briga muito e detesta ceder posição' },
  frio: { nome: 'Calculista', txt: 'confia nos números; gosta de engenheiro firme' },
  sensivel: { nome: 'Sensível', txt: 'rende mais quando se sente apoiado' },
  carismatico: { nome: 'Carismático', txt: 'adora a imprensa; os pódios dele aumentam a sua reputação' },
  cauteloso: { nome: 'Cauteloso', txt: 'arrisca pouco, quase não erra e hesita na hora de atacar' },
  agressivo: { nome: 'Agressivo', txt: 'estilo de pilotagem no jogo: ataca muito e não gosta de ceder posição' },
  tecnico: { nome: 'Técnico', txt: 'estilo de pilotagem no jogo: constante, guiado por dados e acerto' },
  equilibrado: { nome: 'Equilibrado', txt: 'estilo de pilotagem no jogo: sem ponto fraco evidente' },
  padrao: { nome: '', txt: '' },
};
const PERSONALIDADES = ['calmo', 'explosivo', 'frio', 'sensivel', 'carismatico', 'cauteloso'];
// como cada perfil reage no rádio (mecânica)
const MEC = { agressivo: 'explosivo', tecnico: 'frio', cauteloso: 'calmo', equilibrado: 'padrao', carismatico: 'calmo' };
const mec = p => MEC[p.temp] || p.temp;
function estiloReal(p) { return p.agres >= 65 ? 'agressivo' : p.cons >= 88 ? 'tecnico' : p.agres <= 52 ? 'cauteloso' : 'equilibrado'; }
// Transferência já anunciada para 2027: Rafael Câmara na Haas no lugar de Esteban Ocon
const TRANSF_2027 = [{ sob: 'Câmara', para: 'Haas', sai: 'Ocon', nota: 'contratação anunciada pela Haas em outubro de 2026' }];

