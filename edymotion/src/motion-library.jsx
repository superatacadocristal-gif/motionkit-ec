/* EdyMotion — original 2D choreography for objects and whole text. MIT.
 * Each track uses normalized time. Keep at least .10 between cues so the
 * default 650 ms animation has room for each beat even on a 24 fps comp.
 */
(function(){
  function pair(category,name,desc,exitDesc,aliases,enter,exit){
    // Keep the resting state identical between the two ends of a layer.
    enter.push(F(1));
    exit.unshift(F(0));
    mkPresets.push({category:category,name:name,kind:'dual',desc:desc,exitDesc:exitDesc,
      aliases:aliases,enter:enter,exit:exit});
  }

  // Short accents for prices, calls to action, badges and event titles.
  pair('Impacto','Carimbo','Bate como um selo e assenta.','Levanta o selo com um giro curto.',
    'selo preço oferta promoção etiqueta stamp slam badge logo',
    [F(0,0,-.14,1.72,-15,0),F(.18,0,-.1,1.5,-12,.95),F(.35,0,.025,.91,2),F(.54,0,-.01,1.045,-1)],
    [F(.32,0,.018,.92,2),F(.66,-.035,-.07,1.32,-9,.96),F(1,-.08,-.2,1.67,-18,0)]);
  pair('Impacto','Estilingue','Recua e dispara para a frente.','Puxa para trás e dispara para fora.',
    'mola disparo lançamento esporte elástico sling snap launch',
    [F(0,-.65,.08,.76,-7,0),F(.23,-.83,.12,.68,-10),F(.57,.15,-.02,1.09,3),F(.78,-.04,0,.99,-1)],
    [F(.34,-.16,.03,.94,-5),F(.53,-.18,.03,.92,-6),F(.84,.72,-.11,1.05,3,.8),F(1,1,-.15,1.08,5,0)]);
  pair('Impacto','Freada','Chega rápido e inclina ao frear.','Acelera depois de uma breve inclinação.',
    'desconto anúncio derrapagem velocidade skid slide drift',
    [F(0,-1,0,1,0,0),F(.17,-.48,0,1,1),F(.39,.06,0,1,12),F(.65,-.018,0,1,-4)],
    [F(.24,0,0,1,-8),F(.56,.14,0,1,-6),F(.86,.73,0,1,-2,.9),F(1,1,0,1,0,0)]);
  pair('Impacto','Queda livre','Cai, toca o chão e dá um salto.','Salta uma vez e despenca.',
    'queda gravidade produto bola chão drop gravity bounce',
    [F(0,.15,-.97,1,-23,0),F(.22,.13,-.81,1,-19),F(.48,.04,0,.92,5),F(.66,.02,-.24,1.02,-3),F(.86,0,0,.97,1)],
    [F(.15,0,0,.94),F(.37,.03,-.2,1.02,4),F(.71,.08,.12,1,10),F(1,.16,.96,.92,25,0)]);
  pair('Impacto','Falha digital','Desloca e recupera o sinal.','Perde o sinal em saltos curtos.',
    'glitch erro digital interferência gamer festa sinal tv jitter',
    [F(0,.19,0,1,0,0),F(.13,.19,0,1,0,.64),F(.24,-.11,.04,1.08,0,.9),F(.39,-.11,.04,1.08,0,.48),
      F(.52,.055,-.02,.98),F(.68,-.025,0,1,0,.82),F(.79)],
    [F(.16,-.04,0,1.02),F(.3,.12,.02,1,0,.66),F(.43,.12,.02,1,0,.85),F(.55,-.09,0,.96,0,.42),
      F(.72,.19,-.045,1.1,0,.62),F(1,.19,-.045,1.1,0,0)]);
  pair('Impacto','Contratempo','Encaixa em duas batidas alternadas.','Sai no ritmo de duas batidas.',
    'dança música festa ritmo beat dance kinetic punch',
    [F(0,0,.14,.56,-15,0),F(.22,0,-.07,1.08,-10),F(.42,0,.025,.87,-7),F(.64,0,-.04,1.16,6),F(.8,0,0,.99,2)],
    [F(.18,0,-.05,1.11,-6),F(.35,0,.02,.9,5),F(.6,0,-.065,1.04,10),F(1,0,.18,.59,18,0)]);

  // Camera language expressed only through the layer's 2D transforms.
  pair('Câmera','Aproximação','Aproxima devagar enquanto revela.','Avança suavemente até desaparecer.',
    'zoom lento push in cinema foto documentário institucional',
    [F(0,0,0,.81,0,0),F(.33,0,0,.87,0,.86)],
    [F(.62,0,0,1.1,0,.94),F(1,0,0,1.19,0,0)]);
  pair('Câmera','Plano aberto','Abre o enquadramento a partir do detalhe.','Recua e dissolve a imagem.',
    'detalhe plano geral zoom out reveal produto close abertura',
    [F(0,-.22,.12,1.68,0,0),F(.24,-.16,.087,1.46,0,.98),F(.66,-.024,.013,1.08)],
    [F(.4,.02,-.012,.94),F(.72,.085,-.046,.79,0,.88),F(1,.14,-.076,.67,0,0)]);
  pair('Câmera','Panorâmica','Percorre a cena de lado até parar.','Retoma o movimento lateral da cena.',
    'pan horizontal paisagem foto editorial tour panorama',
    [F(0,-.42,0,1.19,0,0),F(.29,-.31,0,1.16)],
    [F(.68,.3,0,1.15),F(1,.42,0,1.19,0,0)]);
  pair('Câmera','Chicote','Cruza o quadro com um giro brusco.','Gira e acelera para fora do quadro.',
    'whip pan esporte corte velocidade reels transição dinâmica',
    [F(0,.95,-.24,1.42,26,0),F(.24,.12,-.07,1.14,8,.98),F(.47,-.05,.01,1.03,-3)],
    [F(.43,.04,.012,1.02,2),F(.73,-.13,-.055,1.13,-7),F(1,-.93,-.22,1.43,-28,0)]);
  pair('Câmera','Travelling','Avança da base até o centro da cena.','Passa acima do enquadramento.',
    'travelling profundidade voo dolly vertical drone perspectiva',
    [F(0,0,.54,.57,0,0),F(.42,0,.27,.74,0,.96),F(.78,0,.035,.94)],
    [F(.33,0,-.04,1.06),F(.66,0,-.18,1.29),F(1,0,-.53,1.68,0,0)]);
  pair('Câmera','Órbita','Contorna o centro e pousa em curva.','Sai em curva ao redor do centro.',
    'trajetória orbital curva circular rotação orbit arco cinema',
    [F(0,.5,.41,.72,34,0),F(.24,.56,-.06,.8,21,.9),F(.48,.27,-.28,.91,9),F(.73,.035,-.13,.98,2)],
    [F(.27,-.035,.13,1.02,-2),F(.52,-.27,.28,1.09,-9),F(.76,-.56,.06,1.2,-21,.9),F(1,-.5,-.41,1.28,-34,0)]);

  // Lighter entrances for titles, lower thirds and editorial layouts.
  pair('Fluido','Tarja','Revela uma legenda com deslocamento curto.','Recolhe a legenda para a esquerda.',
    'legenda assinatura institucional cargo nome lower third clean minimal',
    [F(0,-.28,0,1,0,0),F(.46,-.04,0,1,0,.96)],
    [F(.46,-.025,0,1,0,.97),F(1,-.28,0,1,0,0)]);
  pair('Fluido','Maré','Sobe em uma onda e se acomoda.','Desce seguindo uma onda.',
    'onda água flutuação suave onda wave float liquid',
    [F(0,-.34,.46,.93,-7,0),F(.3,-.26,.04,.96,-4,.92),F(.58,-.13,-.09,1,3)],
    [F(.36,.12,-.08,1,3),F(.67,.25,.055,.96,-4,.95),F(1,.34,.46,.93,-7,0)]);
  pair('Fluido','Arremesso','Faz um arco antes de pousar.','É lançado em arco para a direita.',
    'arco produto arremessar parábola lançamento throw toss',
    [F(0,-.76,.4,.72,-68,0),F(.28,-.54,-.12,.92,-40,.95),F(.51,-.33,-.26,1.04,-19),F(.85,-.055,.01,.98,1)],
    [F(.15,.055,.01,.98,-1),F(.49,.33,-.26,1.04,19),F(.72,.54,-.12,.92,40,.95),F(1,.76,.4,.72,68,0)]);
  pair('Fluido','Folha','Desce em zigue-zague como uma folha.','Flutua de um lado para outro ao cair.',
    'confete papel vento flutuar leve zigzag leaf confetti',
    [F(0,-.16,-.71,.87,-17,0),F(.29,.17,-.46,.94,13,.88),F(.59,-.08,-.22,.98,-8),F(.8,.024,-.07,1,2)],
    [F(.24,.08,.07,1,7),F(.52,-.17,.25,.98,-14),F(.79,.13,.5,.92,13,.77),F(1,-.05,.74,.86,-6,0)]);
  pair('Fluido','Pêndulo','Oscila como uma placa pendurada.','Ganha balanço antes de soltar.',
    'placa pendurar oscilação balanço swing pendulum sinal',
    [F(0,.44,-.24,1,-36,0),F(.28,-.2,-.05,1,16,.98),F(.53,.09,-.012,1,-7),F(.78,-.03,0,1,2)],
    [F(.27,-.07,-.01,1,6),F(.57,.24,-.07,1,-18),F(.84,-.39,-.13,1,27,.93),F(1,-.5,.21,1,33,0)]);
  pair('Fluido','Escadinha','Encaixa no lugar em dois degraus.','Sobe dois degraus até sair.',
    'passos degraus etapas infográfico blocos slide steps stairs',
    [F(0,-.38,.32,1,0,0),F(.19,-.18,.32,1,0,.74),F(.43,-.18,.14),F(.7,0,.14)],
    [F(.3,0,-.14),F(.57,.18,-.14),F(.81,.18,-.32,1,0,.74),F(1,.38,-.32,1,0,0)]);

  // Every accent returns all animated channels to their original values.
  addHighlight('Clique',[F(0),F(.22,0,.035,.84),F(.38,0,.035,.84),F(.59,0,-.01,1.075),F(1)],
    'Afunda ao pressionar e volta ao soltar.','botão clique comprar toque tap click cta');
  addHighlight('Sino',[F(0),F(.14,.035,0,1.06,-19),F(.31,-.032,0,1.05,16),F(.48,.022,0,1.03,-11),
    F(.65,-.013,0,1.01,7),F(.81,.006,0,1,-3),F(1)],
    'Toca como um sino e perde força.','alerta notificação campainha sino bell ring');
  addHighlight('Batimento',[F(0),F(.15,0,0,1.18),F(.31,0,0,.96),F(.49,0,0,1.11),F(.67,0,0,.99),F(1)],
    'Pulsa duas vezes, como um coração.','curtida duplo pulso coração like heartbeat beat');
  addHighlight('Levitar',[F(0),F(.33,-.03,-.18,1.04,-2),F(.63,.03,-.18,1.04,2),F(1)],
    'Flutua um instante sobre a posição inicial.','flutuar suspender produto levitação hover float');
  addHighlight('Abalo',[F(0),F(.11,.045,-.075,1.1,2),F(.23,-.083,.048,1.1,-3),F(.37,.057,.027,1.08,1),
    F(.52,-.032,-.025,1.05,-1),F(.71,.015,.009,1.02,.4),F(1)],
    'Simula um impacto na câmera.','câmera impacto tremor terremoto shake hit');
  addHighlight('Vitrine',[F(0),F(.23,0,0,1.29),F(.72,0,0,1.29),F(1)],
    'Amplia e segura para ler a oferta.','valor produto preço promoção zoom pausa hold');
  addHighlight('Pirueta',[F(0),F(.18,0,.05,.89,-10),F(.52,0,-.28,1.13,32),F(.82,0,.02,.95,-5),F(1)],
    'Salta com giro e pousa no lugar.','festa dança pulo acrobacia jump twist');
  addHighlight('Olhe aqui',[F(0),F(.16,-.04,0,.98),F(.35,.2,0,1.07),F(.52,.045),F(.69,.16,0,1.04),F(1)],
    'Aponta duas vezes para a direita.','seta chamar atenção indicação arraste link pointer nudge');
})();
