<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="logo.svg"><img src="logo-claro.svg" alt="BOX BOX" height="96"></picture></p>

# BOX BOX: engenheiro de corrida

Jogo de navegador em que você é o engenheiro de corrida. O piloto acelera; quem decide é você: acerto do carro, classificação, estratégia de pneus, paradas, modo do motor e as conversas no rádio. A carreira começa na Fórmula 3, passa pela Fórmula 2 e chega à Fórmula 1, com equipes e pilotos da temporada 2026.

## Como jogar

Abra o `index.html` no navegador (Chrome ou Edge recomendados). Não precisa de servidor nem de instalação; para o modo Pilotar, a pasta `vendor/` precisa estar junto do `index.html`. O progresso fica salvo no próprio navegador.

## O que tem no jogo

- **Três categorias:** F3 (10 etapas), F2 (16) e F1 (24), com as equipes reais de 2026. Os pilotos das três categorias são os do grid real de 2026. Dos pilotos reais o jogo usa só dados esportivos (nome, país, ano de nascimento, número e equipe); as notas são estimativas do jogo.
- **Pistas reais:** os 24 traçados do calendário, desenhados a partir de dados geográficos dos circuitos.
- **Fim de semana completo:** acerto, classificação, sprint e corrida principal.
  - F1: Q1, Q2 e Q3, com seis sprints na temporada (SQ1, SQ2 e SQ3).
  - F2: sprint com os 10 primeiros invertidos; a pole vale 2 pontos.
  - F3: sprint com os 12 primeiros invertidos; um composto de pneu por etapa.
  - Mônaco na F2 e na F3: classificação em dois grupos, com grid alternado.
- **Pneus do fim de semana:** a alocação real de 2026. A F1 tem 13 jogos (2 duros, 3 médios e 8 macios), ou 12 no fim de semana com sprint, mais um macio extra para quem chega ao Q3; a F2 tem 5 (3 prime e 2 option); a F3 tem 4 do único composto da etapa. Na F1 você escolhe quais jogos devolver nos treinos, com uma opção recomendada. Cada saída na classificação gasta um jogo, e antes de cada sprint ou corrida você escolhe o pneu de largada entre os jogos novos e usados que sobraram.
- **Compostos:** a F1 usa duro, médio e macio em toda etapa; a F2 recebe dois dos quatro compostos da gama (duro, médio, macio e supermacio), conforme a pista, com as escolhas de 2026 em Melbourne (macio e supermacio) e Spa (médio e supermacio); a F3 usa um só por etapa (duro, médio ou macio). Na chuva, a F1 tem o intermediário e o pneu de chuva; F2 e F3 têm só o pneu de chuva. Na tela, as letras seguem a TV: SS supermacio, S macio, M médio, H duro, I intermediário e W chuva.
- **Largada:** as cinco luzes acendem e apagam na tela, a arrancada roda em câmera lenta e cada piloto tem um atributo de largada que, junto com o pneu, faz ganhar ou perder posições.
- **Evolução:**
  - Pilotos: evoluem pela idade, pelo potencial e pelo desempenho na temporada; jovens que andam acima do carro crescem mais rápido, inclusive durante o ano.
  - Carros da F1: pacotes de atualização a cada quatro etapas (quem está atrás no campeonato desenvolve um pouco mais).
  - F2 e F3: o carro é igual para todos, então só a operação das equipes varia pouco de um ano para o outro.
- **Ritmo da corrida:** duração curta, normal ou longa e câmera lenta automática no safety car, na janela de box, na chuva e nas últimas voltas.
- **Painel de estratégia:** mostra ao vivo em que posição o piloto voltaria se parasse agora, quem ficaria à frente e atrás e quanto o pneu atual já perde por volta.
- **Análise da corrida:** depois de cada prova, o que mais pesou no resultado, a posição volta a volta, as paradas, o tempo perdido com pneu acabado e as decisões do rádio.
- **Guia da primeira corrida:** apresenta um sistema por vez, na ordem em que aparecem (dá para desligar ou rever).
- **Classificação ao vivo:** você decide quando o piloto sai do box, quantas voltas rápidas ele faz e se ataca no limite. Acompanha a volta setor por setor, com setores coloridos, delta, linha de corte, evolução da pista, tráfego e bandeiras.
- **Corrida ao vivo:**
  - Comandos: modos poupar, normal e atacar; chamada de box com escolha de composto.
  - Imprevistos: safety car, chuva com radar e ordens de equipe.
  - Meteorologia: boletim antes da largada (chance, quando começa, se é pancada ou chuva longa, intensidade e quanto a pista leva para secar) e, na corrida, um painel com chuva agora, água na pista, radar das próximas voltas e o melhor pneu. A pista enche de água rápido, mas seca devagar quando a chuva para. O alcance e a precisão da previsão crescem com as estrelas de Estratégia.
  - Desgaste de pneu por categoria.
- **Rádio por voz** (opcional): fale com o piloto pelo microfone ou digite ("box, pneu médio", "pode atacar", "como estão os pneus?") e ouça as respostas. As vozes são sintéticas e genéricas; o jogo não imita a voz de nenhum piloto real.
- **Carreira:**
  - Relações: afinidade com os pilotos e respeito do chefe de equipe.
  - Contratos: propostas de outras equipes e salário.
  - Mercado de transferências entre temporadas.
  - As três categorias correm no mesmo ano, nos fins de semana da F1: a central mostra quem venceu nas outras e a classificação de F1, F2 e F3.
  - Subida de pilotos: os melhores da F3 recebem proposta da F2, de preferência da mesma equipe; a F2 alimenta a F1. Como na regra real, o campeão da F2 não pode continuar na categoria: sobe ou vira reserva. Quem perde a vaga na F1 espera até dois anos como reserva.
  - Se o seu piloto sobe e a amizade é forte, ele pede à nova equipe para levar você junto.

## Menu e modos de jogo

O jogo abre num menu principal (dá para navegar com as setas e o Enter; o Esc volta ao menu de qualquer tela fora da corrida):

- **Carreira:** continuar a carreira salva ou começar outra.
- **Modo Marca:** sua própria equipe, da F3 à F1 (detalhes abaixo).
- **Pilotar (beta):** você ao volante, numa corrida noturna no Bahrein (veja abaixo).
- **Corrida rápida:** escolha categoria, pista, equipe, piloto, clima, grid e duração e largue. Nada dela mexe na carreira ou na marca.
- **Desafios:** 12 situações prontas, como chuva chegando em Interlagos, segurar a liderança em Mônaco com pneu gasto ou largar em último em Monza. Cada uma vale de 1 a 3 estrelas.
- **Desafio do dia:** uma situação sorteada pela data, a mesma para todo mundo naquele dia.
- **Conquistas:** 27 medalhas (bronze, prata e ouro) da carreira, da marca, dos desafios e do modo Pilotar. Aparecem na hora, num aviso no canto da tela.
- **Sala de troféus** e **Opções** (efeitos sonoros, volume, transições, grafismos da corrida, guia e rádio por voz).

Na carreira, o resultado de cada corrida mostra a posição em destaque e o pódio, e a central mostra a carta do seu piloto com a nota geral. Na corrida ao vivo, a torre de tempos marca quem ganhou e quem perdeu posição, e avisos no estilo da transmissão aparecem nas ultrapassagens do seu piloto, no safety car, na chuva e na volta mais rápida. Os sons de interface são sintetizados no próprio navegador e podem ser desligados no botão do topo.

## Pilotar (beta)

Você é o piloto, na visão do cockpit: halo, volante com display (marcha, velocidade, bateria e luzes de giro), bico e rodas à vista.

- **Pista:** o Bahrein, à noite, com os refletores, as zebras, as placas de frenagem, o pórtico com as cinco luzes e o grid de 2026. O traçado vem dos dados reais da pista, em escala real.
- **Comandos (só no computador, com teclado):** W ou seta para cima acelera; S ou seta para baixo freia (parado, engata a ré); A e D ou as setas laterais esterçam; Q e E ou 1, 2 e 3 trocam o modo da bateria; C troca a câmera (cockpit ou atrás do carro); R devolve o carro à pista; Esc pausa.
- **Câmbio e modo ultrapassagem automáticos:** o câmbio tem 8 marchas; o modo ultrapassagem liga sozinho quando você está a menos de 1 segundo do carro da frente e dá mais energia por alguns segundos.
- **Bateria manual:** *Recarga* (menos potência, enche a bateria), *Equilibrado* (dura algumas voltas) e *Ataque* (máxima potência, esvazia em menos de uma volta). Ela também recarrega nas frenagens e quando você tira o pé.
- **Corrida:** 3, 5 ou 10 voltas, largando da pole, do meio, do fundo ou pela força do carro, com os rivais em três dificuldades. Os carros da IA seguem um perfil de velocidade calculado das curvas da pista, abrem para ultrapassar e se defendem.
- O 3D usa o three.js (licença MIT), que fica em `vendor/three.min.js` e só é carregado quando este modo abre.

## Modo Marca

Em vez de engenheiro, você é dono de uma marca de corrida, como a LN4 Fusion do Lando Norris.

- **Criação:** você escolhe o nome, as cores do carro e, se quiser, um patrocinador fundador que entra no nome da equipe (Vaca + Motorsport = Vaca Motorsport). Depois compra a vaga de uma das três equipes mais fracas da Fórmula 3.
- **Pré-temporada:** contrata os pilotos, fecha patrocínios, melhora a estrutura e escolhe o piloto reserva e o piloto de testes.
  - **Pilotos:** na F3 e na F2, os pilotos pagam pela vaga; os mais fortes pagam menos. Na F1, as estrelas cobram salário. Também dá para contratar pilotos reais da Fórmula E, da IndyCar e do WEC, como Wehrlein, Drugovich, Palou e Rosenqvist.
  - **Patrocínio:** um master pode dar nome à equipe e trocar as cores do carro, e há até quatro secundários. Cada contrato tem uma meta: cumprida, rende bônus; duas perdidas encerram o contrato.
  - **Estrutura:** engenharia, box, simulador e, na F1, fábrica e orçamento até o teto de gastos. Há também uma academia de pilotos. O reserva assume quando um titular se machuca; o piloto de testes melhora o acerto e o desenvolvimento.
- **Temporada:** roda em quatro blocos sobre o calendário da F1, com as três categorias juntas e duas decisões antes de cada bloco. O dinheiro entra e sai em quatro parcelas.
- **Fim de ano:** prêmios, metas dos patrocinadores, reputação, mercado e evolução dos pilotos. Quem você formou e chega à F1 por outra equipe rende um bônus.
- **Subida:** com reputação 25, as equipes mais fracas da F2 aceitam vender a inscrição. Para a F1 é preciso completar duas temporadas na F2 e ter reputação 55.
  - **Nova equipe:** US$ 450 milhões de taxa antidiluição (o valor pago pela Cadillac) mais US$ 150 milhões de montagem.
  - **Comprar uma equipe pronta:** mais caro, e os sócios pedem mais participação, mas vem com carro, fábrica, pilotos e patrocínios.
  - **Financiamento:** montadora, fundo de investimento, adiantamento de patrocínio e banco. Você precisa manter pelo menos 51% da marca.
- **Números de referência:** temporada de F3 por piloto cerca de £ 1,15 milhão; F2 € 2 a 3 milhões; teto de gastos da F1 US$ 215 milhões em 2026; equipes de F1 valendo de US$ 2,7 a 8,2 bilhões em 2026 (Sportico). Os valores de compra de equipes de F1 são comprimidos pelo jogo.
- A marca fica salva no navegador, separada da carreira de engenheiro.

### Sobre o rádio por voz

- **No site do jogo** (fora do claude.ai): o microfone usa o reconhecimento de voz do próprio navegador. No Chrome e no Edge, o áudio é processado pelo serviço do navegador (Google ou Microsoft). As vozes usam as do sistema.
- **No Safari e no Firefox:** pode não haver reconhecimento de voz. Nesse caso, digite a mensagem no campo do rádio.
- **Na versão publicada no claude.ai:** são usados o ditado e as vozes da própria plataforma.

## Estrutura do código

O jogo é um único arquivo HTML, montado a partir das partes abaixo pelo `build.py`:

| Arquivo | Conteúdo |
| --- | --- |
| `base.html` | Página, estilos e marcadores onde entram os scripts |
| `pistas.js` | Traçados dos circuitos (pontos já processados) |
| `dados.js` | Categorias, circuitos, voltas, pneus, pontos, equipes e pilotos |
| `motor.js` | Carreira, campeonato, contratos e mercado |
| `corrida.js` | Simulação da corrida e decisões de rádio |
| `radio.js` | Rádio por voz: microfone, vozes e interpretação dos comandos |
| `aovivo.js` | Tela da corrida ao vivo |
| `quali.js` | Classificação ao vivo |
| `telas.js` | Demais telas: início, central, fim de semana, resultados |
| `marca.js` | Modo Marca: criação, pré-temporada, blocos com decisões, patrocínio, finanças e entrada na F1 |
| `jogo.js` | Menu principal, sons, transições, conquistas, cartas de piloto, corrida rápida e desafios |
| `pilotar.js` | Modo Pilotar (beta): cena 3D, física do carro, IA, HUD e som do motor |
| `tema.css` | Identidade visual (cores, tipografia, painéis, menu, HUD) |
| `fontes/` | Fontes Archivo e JetBrains Mono (licença SIL OFL), embutidas no HTML pelo `build.py` |
| `vendor/` | three.js r159 (licença MIT), usado só no modo Pilotar |
| `tools/` | Scripts usados para gerar os traçados a partir dos dados geográficos |

Para gerar o `index.html` depois de editar alguma parte:

```
python3 build.py
```

## Créditos e avisos

- Fontes: [Archivo](https://github.com/Omnibus-Type/Archivo) e [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), ambas sob a SIL Open Font License (licenças em `fontes/`). Motor 3D: [three.js](https://threejs.org), licença MIT (em `vendor/`).
- O modo Pilotar é inspirado no jeito de câmera dos jogos de corrida modernos, mas tem visual próprio: não usa interface, imagens ou marcas de outros jogos. As placas na beira da pista são de projetos do autor.
- Os traçados foram gerados a partir do projeto [f1-circuits](https://github.com/bacinger/f1-circuits), de Tomislav Bacinger, sob licença MIT. A licença está em [`LICENCA-f1-circuits.md`](LICENCA-f1-circuits.md).
- Nomes de equipes, pilotos, categorias e circuitos são usados apenas para identificação. Este é um jogo independente, sem ligação com a FIA, a Formula One, a Fórmula 2, a Fórmula 3 ou as equipes.
- Os números de desempenho dos pilotos e carros são estimativas do jogo, não dados oficiais.
- Falas de rádio, chefes de equipe e jornalistas são fictícios. No Modo Marca, patrocinadores, montadoras e fundos são fictícios.
- No site do GitHub Pages, o jogo pode contar visitas e marcos (carreira iniciada, corrida ao vivo, temporada concluída) com o GoatCounter, que não usa cookies nem guarda dados pessoais. Os números ficam em [boxbox.goatcounter.com](https://boxbox.goatcounter.com/) (o endereço está na constante `GOATCOUNTER`, em `guia.js`).
