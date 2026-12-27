// HybridFit v2 — 100% adaptado às máquinas reais da sua academia + Calistenia + 1 dia CrossFit + Cardio diário + Yoga Flex + Dieta Boa e Barata

window.HYBRID_DATA = {
  MODALITY_LABELS: {
    academia: 'Academia',
    crossfit: 'CrossFit',
    calistenia: 'Calistenia',
    corrida: 'Corrida',
    cardio: 'Cardio',
    yoga: 'Yoga Flex',
    mobilidade: 'Mobilidade',
    lutas: 'Lutas'
  },

  EXERCISES: {
    // === PEITO (Sem Peck Deck — somente o que tem na academia) ===
    supino_barra: {
      id: 'supino_barra',
      name: 'Supino Reto (com Barra)',
      modality: 'academia',
      muscle: 'Peitoral, Tríceps e Ombro Anterior',
      gif: './assets/gifs/supino-barra.gif',
      defaultSets: 4,
      defaultReps: '6-8',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Escápulas retraídas, pés firmes no chão, controle a descida até tocar levemente o peito e empurre com força.'
    },
    supino_inclinado_barra: {
      id: 'supino_inclinado_barra',
      name: 'Supino Inclinado (com Barra)',
      modality: 'academia',
      muscle: 'Peitoral Superior e Tríceps',
      gif: './assets/gifs/supino-inclinado-barra.gif',
      defaultSets: 4,
      defaultReps: '8-10',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Banco a 30°, desça a barra na parte alta do peitoral mantendo os cotovelos a ~45° do tronco.'
    },
    supino_declinado_barra: {
      id: 'supino_declinado_barra',
      name: 'Supino Declinado (com Barra / Articulado)',
      modality: 'academia',
      muscle: 'Peitoral Inferior e Médio',
      gif: './assets/gifs/supino-declinado-barra.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Ombros encaixados no banco, foco total na contração da porção inferior do peitoral.'
    },
    crucifixo_halter: {
      id: 'crucifixo_halter',
      name: 'Crucifixo Reto (com Halteres)',
      modality: 'academia',
      muscle: 'Peitoral (Alongamento Profundo)',
      gif: './assets/gifs/crucifixo-halter.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Substitui perfeitamente o Peck Deck! Cotovelos levemente flexionados, abra controlando até alongar bem o peito e feche apertando.'
    },

    // === COSTAS ===
    puxada_aberta: {
      id: 'puxada_aberta',
      name: 'Puxada Aberta (na Polia)',
      modality: 'academia',
      muscle: 'Latíssimo do Dorso (Largura)',
      gif: './assets/gifs/puxada-alta.gif',
      defaultSets: 4,
      defaultReps: '8-10',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Peito estufado, puxe a barra em direção à clavícula levando os cotovelos para baixo.'
    },
    puxada_fechada: {
      id: 'puxada_fechada',
      name: 'Puxada Fechada (na Polia)',
      modality: 'academia',
      muscle: 'Dorsal Inferior e Bíceps',
      gif: './assets/gifs/puxada-fechada.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Pegada fechada/triângulo, alongue bem no topo e puxe firme até o peito.'
    },
    pulldown_polia: {
      id: 'pulldown_polia',
      name: 'Pulldown (na Polia)',
      modality: 'academia',
      muscle: 'Latíssimo do Dorso (Isolado)',
      gif: './assets/gifs/pulldown-polia.gif',
      defaultSets: 3,
      defaultReps: '12-15',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Braços quase esticados, empurre a barra/corda em arco até a coxa espremendo a dorsal.'
    },
    remada_baixa_polia: {
      id: 'remada_baixa_polia',
      name: 'Remada Baixa (na Polia)',
      modality: 'academia',
      muscle: 'Costas Médias e Espessura',
      gif: './assets/gifs/remada-baixa-polia.gif',
      defaultSets: 3,
      defaultReps: '10-12',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Coluna ereta sem balançar o tronco, puxe no umbigo juntando as escápulas.'
    },
    remada_articulada: {
      id: 'remada_articulada',
      name: 'Remada Articulada',
      modality: 'academia',
      muscle: 'Dorsais e Romboides',
      gif: './assets/gifs/remada-articulada.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Peito bem apoiado no encosto para isolar 100% as costas sem sobrecarregar a lombar.'
    },
    remada_cavalinho: {
      id: 'remada_cavalinho',
      name: 'Remada Cavalinho',
      modality: 'academia',
      muscle: 'Espessura de Costas e Trapézio',
      gif: './assets/gifs/remada-cavalinho.gif',
      defaultSets: 4,
      defaultReps: '8-10',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Puxe explosivo levando os cotovelos para trás e segure 1 segundo no pico de contração.'
    },

    // === OMBROS ===
    desenvolvimento_articulado: {
      id: 'desenvolvimento_articulado',
      name: 'Desenvolvimento Articulado',
      modality: 'academia',
      muscle: 'Deltóide Anterior, Lateral e Tríceps',
      gif: './assets/gifs/desenvolvimento-articulado.gif',
      defaultSets: 4,
      defaultReps: '8-10',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Costas firmes no banco, empurre para cima sem bater o peso embaixo para manter tensão constante.'
    },
    desenvolvimento_halteres: {
      id: 'desenvolvimento_halteres',
      name: 'Desenvolvimento (com Halteres)',
      modality: 'academia',
      muscle: 'Ombros Completo e Estabilizadores',
      gif: './assets/gifs/desenvolvimento-halteres.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Desça os halteres até a linha das orelhas com cotovelos levemente à frente do tronco.'
    },
    elevacao_lateral: {
      id: 'elevacao_lateral',
      name: 'Elevação Lateral (com Halteres)',
      modality: 'academia',
      muscle: 'Deltóide Lateral',
      gif: './assets/gifs/elevacao-lateral.gif',
      defaultSets: 4,
      defaultReps: '12-15',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Eleve lateralmente até a altura dos ombros sem encolher o trapézio; controle a descida.'
    },
    elevacao_frontal: {
      id: 'elevacao_frontal',
      name: 'Elevação Frontal (com Halteres)',
      modality: 'academia',
      muscle: 'Deltóide Anterior',
      gif: './assets/gifs/elevacao-frontal.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Suba alternado ou simultâneo até a linha dos olhos sem balançar o corpo.'
    },
    crucifixo_inverso: {
      id: 'crucifixo_inverso',
      name: 'Crucifixo Inverso (com Halteres)',
      modality: 'academia',
      muscle: 'Deltóide Posterior e Postura',
      gif: './assets/gifs/crucifixo-inverso.gif',
      defaultSets: 3,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Tronco inclinado no banco ou em pé, abra os braços focando na parte de trás do ombro.'
    },
    remada_alta: {
      id: 'remada_alta',
      name: 'Remada Alta (com Barra)',
      modality: 'academia',
      muscle: 'Ombro Lateral e Trapézio',
      gif: './assets/gifs/remada-alta.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Pegada na largura dos ombros (mais confortável para o manguito), puxe pelos cotovelos até a linha do peito.'
    },

    // === BÍCEPS, TRÍCEPS & ANTEBRAÇO ===
    rosca_direta_barra: {
      id: 'rosca_direta_barra',
      name: 'Rosca Direta (com Barra)',
      modality: 'academia',
      muscle: 'Bíceps Braquial',
      gif: './assets/gifs/rosca-direta-barra.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Cotovelos fixos ao lado do corpo, sem jogar a lombar para trás.'
    },
    rosca_polia: {
      id: 'rosca_polia',
      name: 'Rosca Direta (na Polia)',
      modality: 'academia',
      muscle: 'Bíceps (Tensão Contínua)',
      gif: './assets/gifs/rosca-polia.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'O cabo mantém tensão máxima tanto no início quanto no topo do movimento.'
    },
    banco_scott: {
      id: 'banco_scott',
      name: 'Banco Scott (com Barra)',
      modality: 'academia',
      muscle: 'Bíceps (Pico e Braquial)',
      gif: './assets/gifs/banco-scott.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Braços bem apoiados no banco, desça controlando quase até estender e suba firme.'
    },
    rosca_martelo: {
      id: 'rosca_martelo',
      name: 'Rosca Martelo (com Halteres)',
      modality: 'academia',
      muscle: 'Braquial e Antebraço (Pegada)',
      gif: './assets/gifs/rosca-martelo.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Pegada neutra fortalece o antebraço e melhora sua pegada na barra fixa.'
    },
    rosca_inversa: {
      id: 'rosca_inversa',
      name: 'Rosca Inversa (com Barra)',
      modality: 'academia',
      muscle: 'Antebraços e Braquiorradial',
      gif: './assets/gifs/rosca-inversa.gif',
      defaultSets: 3,
      defaultReps: '12-15',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Pegada pronada (palmas para baixo), punhos firmes e alinhados.'
    },
    triceps_pulley: {
      id: 'triceps_pulley',
      name: 'Tríceps Pulley (Polia)',
      modality: 'academia',
      muscle: 'Tríceps Completo',
      gif: './assets/gifs/triceps-pulley-corda.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Cotovelos colados ao tronco, estenda completamente embaixo segurando 1s.'
    },
    triceps_frances: {
      id: 'triceps_frances',
      name: 'Tríceps Francês no Banco (com Halteres)',
      modality: 'academia',
      muscle: 'Tríceps (Cabeça Longa)',
      gif: './assets/gifs/triceps-frances.gif',
      defaultSets: 3,
      defaultReps: '10-12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Desça o halter atrás da cabeça mantendo os cotovelos fechados e apontando para o teto.'
    },

    // === PERNAS, GLÚTEOS & PANTURRILHAS ===
    agachamento_livre: {
      id: 'agachamento_livre',
      name: 'Agachamento Livre',
      modality: 'academia',
      muscle: 'Quadríceps, Glúteos e Core',
      gif: './assets/gifs/agachamento-barra.gif',
      defaultSets: 4,
      defaultReps: '6-8',
      defaultRest: 120,
      kind: 'strength',
      cues: 'Rei do treino de pernas! Abdômen travado, desça abaixo da paralela e suba empurrando o chão.'
    },
    agachamento_smith: {
      id: 'agachamento_smith',
      name: 'Agachamento Smith',
      modality: 'academia',
      muscle: 'Quadríceps e Glúteos',
      gif: './assets/gifs/agachamento-smith.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Pés levemente à frente da barra para máxima estabilidade e profundidade segura.'
    },
    agachamento_hack: {
      id: 'agachamento_hack',
      name: 'Agachamento Hack 45°',
      modality: 'academia',
      muscle: 'Quadríceps Profundo',
      gif: './assets/gifs/agachamento-hack.gif',
      defaultSets: 4,
      defaultReps: '8-10',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Costas e quadril bem colados no encosto, desça o máximo com controle sem tirar o calcanhar.'
    },
    leg_press: {
      id: 'leg_press',
      name: 'Leg Press 45°',
      modality: 'academia',
      muscle: 'Quadríceps e Glúteos',
      gif: './assets/gifs/leg-press.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Não tire a lombar do banco embaixo e não trave os joelhos no topo.'
    },
    agachamento_sissy: {
      id: 'agachamento_sissy',
      name: 'Agachamento Sissy',
      modality: 'academia',
      muscle: 'Quadríceps (Reto Femoral)',
      gif: './assets/gifs/agachamento-sissy.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Desça com quadril estendido e joelhos avançando; excelente isolador de quadríceps.'
    },
    agachamento_sumo: {
      id: 'agachamento_sumo',
      name: 'Agachamento Sumô (com Halteres)',
      modality: 'academia',
      muscle: 'Adutores, Glúteos e Quadríceps',
      gif: './assets/gifs/agachamento-sumo.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Pés bem afastados com pontas para fora, joelhos acompanhando a linha dos pés.'
    },
    cadeira_extensora: {
      id: 'cadeira_extensora',
      name: 'Cadeira Extensora',
      modality: 'academia',
      muscle: 'Quadríceps (Isolado)',
      gif: './assets/gifs/cadeira-extensora.gif',
      defaultSets: 3,
      defaultReps: '12-15',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Segure 1 segundo contraindo no topo e desça devagar. Fortalece o joelho para a corrida!'
    },
    mesa_flexora: {
      id: 'mesa_flexora',
      name: 'Mesa Flexora',
      modality: 'academia',
      muscle: 'Posterior de Coxa (Isquiotibiais)',
      gif: './assets/gifs/mesa-flexora.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Quadril firme contra o banco sem levantar o bumbum ao flexionar.'
    },
    cadeira_flexora: {
      id: 'cadeira_flexora',
      name: 'Cadeira Flexora',
      modality: 'academia',
      muscle: 'Posterior de Coxa (Alongado)',
      gif: './assets/gifs/cadeira-flexora.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'strength',
      cues: 'A trava bem ajustada sobre as coxas gera hipertrofia superior nos posteriores.'
    },
    stiff_halter: {
      id: 'stiff_halter',
      name: 'Stiff (com Halteres)',
      modality: 'academia',
      muscle: 'Posterior de Coxa e Glúteos',
      gif: './assets/gifs/stiff-halter.gif',
      defaultSets: 4,
      defaultReps: '10',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Empurre o quadril para trás com coluna reta e halteres raspando a frente das pernas.'
    },
    stiff_barra: {
      id: 'stiff_barra',
      name: 'Stiff (com Barra)',
      modality: 'academia',
      muscle: 'Posterior de Coxa e Lombar',
      gif: './assets/gifs/stiff-barra.gif',
      defaultSets: 4,
      defaultReps: '8-10',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Joelhos quase estendidos (destravados), sinta alongar bem o posterior antes de subir.'
    },
    elevacao_pelvica_maq: {
      id: 'elevacao_pelvica_maq',
      name: 'Elevação Pélvica Articulada',
      modality: 'academia',
      muscle: 'Glúteo Máximo (Potência de Passada)',
      gif: './assets/gifs/elevacao-pelvica-maq.gif',
      defaultSets: 4,
      defaultReps: '10-12',
      defaultRest: 75,
      kind: 'strength',
      cues: 'Queixo próximo ao peito, estenda o quadril até alinhar o tronco e contraia forte o glúteo no topo.'
    },
    gluteo_maquina: {
      id: 'gluteo_maquina',
      name: 'Glúteo Máquina',
      modality: 'academia',
      muscle: 'Glúteo Máximo',
      gif: './assets/gifs/gluteo-maquina.gif',
      defaultSets: 3,
      defaultReps: '12/lado',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Empurre para trás controlando a volta sem arquear a lombar.'
    },
    cadeira_abdutora: {
      id: 'cadeira_abdutora',
      name: 'Cadeira Abdutora',
      modality: 'academia',
      muscle: 'Glúteo Médio (Estabilidade na Corrida)',
      gif: './assets/gifs/cadeira-abdutora.gif',
      defaultSets: 3,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Glúteo médio forte evita dores no joelho e quadril em corridas longas!'
    },
    abducao_polia: {
      id: 'abducao_polia',
      name: 'Abdução de Quadril (na Polia)',
      modality: 'academia',
      muscle: 'Glúteo Médio Unilateral',
      gif: './assets/gifs/abducao-polia.gif',
      defaultSets: 3,
      defaultReps: '12/lado',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Tronco estável, eleve a perna lateralmente sem rodar o quadril.'
    },
    cadeira_adutora: {
      id: 'cadeira_adutora',
      name: 'Cadeira Adutora',
      modality: 'academia',
      muscle: 'Adutores da Coxa',
      gif: './assets/gifs/cadeira-adutora.gif',
      defaultSets: 3,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Previne pubalgia e lesões de virilha na corrida e mudanças de direção.'
    },
    panturrilha_sentada: {
      id: 'panturrilha_sentada',
      name: 'Panturrilha Sentada',
      modality: 'academia',
      muscle: 'Sóleo (Crucial para Corredores!)',
      gif: './assets/gifs/panturrilha-sentada.gif',
      defaultSets: 4,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'strength',
      cues: 'O sóleo absorve grande parte do impacto da corrida. Pausa de 1s embaixo e 1s no topo!'
    },
    panturrilha_hack: {
      id: 'panturrilha_hack',
      name: 'Panturrilha Hack 45°',
      modality: 'academia',
      muscle: 'Gastrocnêmio e Tendão de Aquiles',
      gif: './assets/gifs/panturrilha-hack.gif',
      defaultSets: 4,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'strength',
      cues: 'Amplitude máxima! Alongue bem o calcanhar para baixo antes de subir na ponta dos pés.'
    },

    // === CORE / ABDÔMEN (Peso Corporal) ===
    abdominal_reto: {
      id: 'abdominal_reto',
      name: 'Abdominal Reto / Prancha',
      modality: 'academia',
      muscle: 'Reto Abdominal e Estabilização',
      gif: './assets/gifs/abdominal-reto.gif',
      defaultSets: 3,
      defaultReps: '20',
      defaultRest: 45,
      kind: 'bodyweight',
      cues: 'Solte o ar ao subir enrolando a coluna (ou segure prancha isométrica com glúteos e abdômen firmes).'
    },
    abdominal_inferior: {
      id: 'abdominal_inferior',
      name: 'Abdominal Inferior (Elevação de Pernas)',
      modality: 'academia',
      muscle: 'Abdômen Inferior e Flexores',
      gif: './assets/gifs/abdominal-inferior.gif',
      defaultSets: 3,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'bodyweight',
      cues: 'Lombar colada no colchonete durante toda a descida das pernas.'
    },

    // === CALISTENIA (Sem Máquina — Peso Corporal!) ===
    barra_fixa: {
      id: 'barra_fixa',
      name: 'Barra Fixa (Pull-Up)',
      modality: 'calistenia',
      muscle: 'Dorsais, Bíceps e Força Relativa',
      gif: './assets/gifs/barra-fixa.gif',
      defaultSets: 4,
      defaultReps: '8',
      defaultRest: 90,
      kind: 'bodyweight',
      cues: 'Comece o treino de costas na barra fixa! Movimento limpo, peito em direção à barra.'
    },
    paralela: {
      id: 'paralela',
      name: 'Paralelas (Dips)',
      modality: 'calistenia',
      muscle: 'Peitoral Inferior, Tríceps e Ombros',
      gif: './assets/gifs/paralela.gif',
      defaultSets: 3,
      defaultReps: '10',
      defaultRest: 75,
      kind: 'bodyweight',
      cues: 'Incline levemente o tronco à frente para recrutar mais peito, ou fique mais reto para focar no tríceps.'
    },
    flexao: {
      id: 'flexao',
      name: 'Flexão de Braço',
      modality: 'calistenia',
      muscle: 'Peitoral, Tríceps e Core',
      gif: './assets/gifs/flexao.gif',
      defaultSets: 4,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'bodyweight',
      cues: 'Corpo em linha reta da cabeça ao calcanhar, peito próximo ao chão e subida explosiva.'
    },
    flexao_diamante: {
      id: 'flexao_diamante',
      name: 'Flexão Diamante',
      modality: 'calistenia',
      muscle: 'Tríceps e Peitoral Interno',
      gif: './assets/gifs/flexao-diamante.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'bodyweight',
      cues: 'Finalizador brutal de calistenia no dia de Peito & Tríceps! Mãos juntas abaixo do peito.'
    },
    flexao_declinada: {
      id: 'flexao_declinada',
      name: 'Flexão Declinada (Pés no Banco)',
      modality: 'calistenia',
      muscle: 'Peitoral Superior, Ombros e Core',
      gif: './assets/gifs/flexao-declinada.gif',
      defaultSets: 3,
      defaultReps: '12',
      defaultRest: 60,
      kind: 'bodyweight',
      cues: 'Pés apoiados no banco da academia, abdômen firme sem deixar a lombar ceder.'
    },
    hspu_parede: {
      id: 'hspu_parede',
      name: 'Flexão na Parede (Handstand / Pike)',
      modality: 'calistenia',
      muscle: 'Ombros e Controle Corporal',
      gif: './assets/gifs/hspu-parede.gif',
      defaultSets: 3,
      defaultReps: '6',
      defaultRest: 75,
      kind: 'bodyweight',
      cues: 'Se ainda estiver construindo força, faça em Pike Push-Up (pés no chão ou banco em V invertido).'
    },
    barra_fixa_lsit: {
      id: 'barra_fixa_lsit',
      name: 'Barra Fixa / Elevação L-Sit (Core)',
      modality: 'calistenia',
      muscle: 'Core Profundo e Costas',
      gif: './assets/gifs/barra-fixa-lsit.gif',
      defaultSets: 3,
      defaultReps: '8',
      defaultRest: 60,
      kind: 'bodyweight',
      cues: 'Sustente as pernas elevadas a 90° (ou joelhos dobrados se precisar) enquanto puxa ou segura isometria.'
    },
    pistol_apoiado: {
      id: 'pistol_apoiado',
      name: 'Agachamento Pistola Apoiado',
      modality: 'calistenia',
      muscle: 'Quadríceps Unilateral e Equilíbrio',
      gif: './assets/gifs/pistol-apoiado.gif',
      defaultSets: 3,
      defaultReps: '8',
      defaultRest: 60,
      kind: 'bodyweight',
      cues: 'Segure levemente na coluna do crossover/rack para equilíbrio e desça em uma perna só.'
    },

    // === CROSSFIT (1 ÚNICO DIA — 100% Adaptado à Academia sem equipamento de Box!) ===
    power_clean: {
      id: 'power_clean',
      name: 'Power Clean (Barra Livre)',
      modality: 'crossfit',
      muscle: 'Potência Corpo Inteiro',
      gif: './assets/gifs/power-clean.gif',
      defaultSets: 4,
      defaultReps: '5',
      defaultRest: 90,
      kind: 'strength',
      cues: 'Use a barra da academia com carga moderada! Extensão explosiva de quadril + recepção nos ombros.'
    },
    devil_press: {
      id: 'devil_press',
      name: 'Dumbbell Devil Press (com Halteres)',
      modality: 'crossfit',
      muscle: 'Full Body Metabólico',
      gif: './assets/gifs/devil-press.gif',
      defaultSets: 4,
      defaultReps: '8',
      defaultRest: 60,
      kind: 'strength',
      cues: 'Só precisa de um par de halteres! Burpee sobre os halteres + arremesso acima da cabeça.'
    },
    agachamento_salto: {
      id: 'agachamento_salto',
      name: 'Agachamento com Salto (Pliométrico)',
      modality: 'crossfit',
      muscle: 'Explosão de Pernas e Cardio',
      gif: './assets/gifs/agachamento-salto.gif',
      defaultSets: 4,
      defaultReps: '15',
      defaultRest: 45,
      kind: 'bodyweight',
      cues: 'Substitui o Box Jump sem precisar de caixa! Aterrisse macio amortecendo com quadril e tornozelos.'
    },
    burpees: {
      id: 'burpees',
      name: 'Burpees',
      modality: 'crossfit',
      muscle: 'Corpo Inteiro e Pulmão',
      gif: './assets/gifs/burpees.gif',
      defaultSets: 4,
      defaultReps: '12',
      defaultRest: 45,
      kind: 'bodyweight',
      cues: 'Ritmo constante, respire na descida e na subida sem prender o ar.'
    },
    polichinelos: {
      id: 'polichinelos',
      name: 'Polichinelos Explosivos',
      modality: 'crossfit',
      muscle: 'Aquecimento Metabólico e Cardio',
      gif: './assets/gifs/polichinelos.gif',
      defaultSets: 3,
      defaultReps: '45s',
      defaultRest: 15,
      kind: 'cardio',
      cues: 'Excelente aquecimento ou estação ativa dentro do WOD sem equipamento.'
    },

    // === CORRIDA & CARDIO ESSENCIAL (Esteira, Bike, Elíptico + Rua + Corda) ===
    corrida_zona2: {
      id: 'corrida_zona2',
      name: 'Corrida Contínua Zona 2 (Rua ou Esteira)',
      modality: 'corrida',
      muscle: 'Base Aeróbica (FC 65-75%)',
      gif: './assets/gifs/corrida.gif',
      defaultSets: 1,
      defaultReps: '30 min',
      defaultRest: 0,
      kind: 'cardio',
      cues: 'Ritmo confortável onde você consegue falar frases curtas. Constrói resistência sem atrapalhar a hipertrofia!'
    },
    corrida_joelhos_altos: {
      id: 'corrida_joelhos_altos',
      name: 'Educativo de Corrida (Joelhos Altos)',
      modality: 'corrida',
      muscle: 'Aquecimento e Cadência',
      gif: './assets/gifs/corrida-joelhos-altos.gif',
      defaultSets: 3,
      defaultReps: '40s',
      defaultRest: 20,
      kind: 'cardio',
      cues: 'Ativa tornozelos e melhora a técnica de passada antes dos tiros.'
    },
    tiros_corrida: {
      id: 'tiros_corrida',
      name: 'Corrida Intervalada — Tiros (8x400m ou 10x1min)',
      modality: 'corrida',
      muscle: 'VO2 Máximo e Velocidade',
      gif: './assets/gifs/esteira-ergometrica.gif',
      defaultSets: 8,
      defaultReps: '400m forte',
      defaultRest: 90,
      kind: 'cardio',
      cues: 'Faça na rua ou na esteira da academia: 1m30 forte / 1m30 trote leve (ou 8x400m).'
    },
    tempo_run: {
      id: 'tempo_run',
      name: 'Tempo Run — Corrida de Limiar',
      modality: 'corrida',
      muscle: 'Limiar de Lactato (Zona 3-4)',
      gif: './assets/gifs/corrida-passos-rapidos.gif',
      defaultSets: 1,
      defaultReps: '25 min',
      defaultRest: 0,
      kind: 'cardio',
      cues: '5 min aquece + 15 min em ritmo forte constante + 5 min desaquece (na rua ou esteira).'
    },
    longao_corrida: {
      id: 'longao_corrida',
      name: 'Longão de Corrida (Zona 2)',
      modality: 'corrida',
      muscle: 'Endurance Cardiovascular Máxima',
      gif: './assets/gifs/corrida.gif',
      defaultSets: 1,
      defaultReps: '45-60 min',
      defaultRest: 0,
      kind: 'cardio',
      cues: 'Treino principal de corrida da semana (6 a 10 km em ritmo constante). Hidrate-se bem!'
    },
    esteira_ergometrica: {
      id: 'esteira_ergometrica',
      name: 'Esteira Ergométrica (Cardio Finisher)',
      modality: 'cardio',
      muscle: 'Cardio Contínuo / Inclinado',
      gif: './assets/gifs/esteira-ergometrica.gif',
      defaultSets: 1,
      defaultReps: '15-20 min',
      defaultRest: 0,
      kind: 'cardio',
      cues: 'Corra em ritmo moderado ou caminhe com inclinação para fechar o WOD com cardio forte.'
    },
    bike_ergometrica: {
      id: 'bike_ergometrica',
      name: 'Bicicleta Ergométrica (Zona 2)',
      modality: 'cardio',
      muscle: 'Cardio Sem Impacto Pós-Pernas',
      gif: './assets/gifs/bike.gif',
      defaultSets: 1,
      defaultReps: '25 min',
      defaultRest: 0,
      kind: 'cardio',
      cues: 'Cadência 80-90 RPM em carga moderada. Ajuda a recuperar as pernas mantendo o cardio diário!'
    },
    eliptico: {
      id: 'eliptico',
      name: 'Elíptico Ergométrico',
      modality: 'cardio',
      muscle: 'Cardio Full Body Sem Impacto',
      gif: './assets/gifs/eliptico.gif',
      defaultSets: 1,
      defaultReps: '20-25 min',
      defaultRest: 0,
      kind: 'cardio',
      cues: 'Excelente opção no dia de pernas ou ombros: zero impacto nos joelhos e alta queima calórica.'
    },
    pular_corda: {
      id: 'pular_corda',
      name: 'Pular Corda (Intervalado)',
      modality: 'cardio',
      muscle: 'Cardio, Panturrilha e Agilidade',
      gif: './assets/gifs/pular-corda.gif',
      defaultSets: 8,
      defaultReps: '1 min',
      defaultRest: 30,
      kind: 'cardio',
      cues: 'Saltos curtos na ponta dos pés, giro pelos punhos.'
    },
    mountain_climber: {
      id: 'mountain_climber',
      name: 'Escalador de Montanha (HIIT Core)',
      modality: 'cardio',
      muscle: 'Cardio Anaeróbico e Core',
      gif: './assets/gifs/mountain-climber.gif',
      defaultSets: 4,
      defaultReps: '40s',
      defaultRest: 20,
      kind: 'cardio',
      cues: 'Mãos abaixo dos ombros, quadril firme e joelhos rápidos ao peito.'
    },
    caminhada_rapida: {
      id: 'caminhada_rapida',
      name: 'Corrida Leve / Caminhada Rápida (Regenerativo)',
      modality: 'corrida',
      muscle: 'Cardio Regenerativo (Zona 1-2)',
      gif: './assets/gifs/caminhada-rapida.gif',
      defaultSets: 1,
      defaultReps: '35-40 min',
      defaultRest: 0,
      kind: 'cardio',
      cues: 'Domingo é só cardio leve + Yoga! Acelera a recuperação muscular para começar segunda voando.'
    },

    // === MOBILIDADE ===
    puxada_escapular: {
      id: 'puxada_escapular',
      name: 'Puxada Escapular na Barra Fixa',
      modality: 'mobilidade',
      muscle: 'Escápulas e Ombros',
      gif: './assets/gifs/puxada-escapular.gif',
      defaultSets: 2,
      defaultReps: '12',
      defaultRest: 30,
      kind: 'mobility',
      cues: 'Braços retos, apenas deprima e retraia as escápulas antes do treino de costas.'
    },
    alongamento_peitoral_dinamico: {
      id: 'alongamento_peitoral_dinamico',
      name: 'Alongamento Dinâmico do Peitoral',
      modality: 'mobilidade',
      muscle: 'Peitoral e Mobilidade Torácica',
      gif: './assets/gifs/alongamento-peitoral-dinamico.gif',
      defaultSets: 2,
      defaultReps: '40s',
      defaultRest: 20,
      kind: 'mobility',
      cues: 'Abre o peito e prepara o manguito antes dos supinos e paralelas.'
    },
    flexores_quadril: {
      id: 'flexores_quadril',
      name: 'Alongamento de Flexores do Quadril',
      modality: 'mobilidade',
      muscle: 'Iliopsoas e Quadril',
      gif: './assets/gifs/flexores-quadril.gif',
      defaultSets: 2,
      defaultReps: '45s/lado',
      defaultRest: 15,
      kind: 'mobility',
      cues: 'Contraia o glúteo de trás e avance suavemente o quadril.'
    },
    alongamento_punho: {
      id: 'alongamento_punho',
      name: 'Mobilidade de Punhos',
      modality: 'mobilidade',
      muscle: 'Punhos e Antebraços',
      gif: './assets/gifs/alongamento-punho.gif',
      defaultSets: 2,
      defaultReps: '40s',
      defaultRest: 15,
      kind: 'mobility',
      cues: 'Prepara os punhos para desenvolvimentos, flexões e parada de mãos.'
    },
    quadril_90_90: {
      id: 'quadril_90_90',
      name: 'Mobilidade de Quadril 90-90',
      modality: 'mobilidade',
      muscle: 'Quadril (Pré-Agachamento)',
      gif: './assets/gifs/quadril-90-90.gif',
      defaultSets: 2,
      defaultReps: '10 trocas',
      defaultRest: 20,
      kind: 'mobility',
      cues: 'Solta o quadril para agachar mais fundo sem compensar na lombar.'
    },
    alongamento_piriforme: {
      id: 'alongamento_piriforme',
      name: 'Alongamento do Piriforme e Glúteos',
      modality: 'mobilidade',
      muscle: 'Glúteo Profundo',
      gif: './assets/gifs/alongamento-piriforme.gif',
      defaultSets: 2,
      defaultReps: '45s/lado',
      defaultRest: 15,
      kind: 'mobility',
      cues: 'Alivia a tensão pós-pernas e pós-corrida.'
    },
    isquiotibiais_deitado: {
      id: 'isquiotibiais_deitado',
      name: 'Alongamento de Isquiotibiais Deitado',
      modality: 'mobilidade',
      muscle: 'Posterior de Coxa',
      gif: './assets/gifs/isquiotibiais-deitado.gif',
      defaultSets: 2,
      defaultReps: '45s/lado',
      defaultRest: 15,
      kind: 'mobility',
      cues: 'Ideal após o longão de sábado.'
    },
    rotacao_espinhal: {
      id: 'rotacao_espinhal',
      name: 'Rotação Espinhal Deitado',
      modality: 'mobilidade',
      muscle: 'Coluna Lombar e Torácica',
      gif: './assets/gifs/rotacao-espinhal.gif',
      defaultSets: 2,
      defaultReps: '45s/lado',
      defaultRest: 15,
      kind: 'mobility',
      cues: 'Descomprime a coluna após a semana inteira de treinos.'
    },
    postura_sapo: {
      id: 'postura_sapo',
      name: 'Postura do Sapo (Abertura de Quadril)',
      modality: 'mobilidade',
      muscle: 'Adutores e Quadril',
      gif: './assets/gifs/postura-sapo.gif',
      defaultSets: 2,
      defaultReps: '60s',
      defaultRest: 20,
      kind: 'mobility',
      cues: 'Respire devagar e relaxe os adutores.'
    },
    panturrilha_parede: {
      id: 'panturrilha_parede',
      name: 'Alongamento de Panturrilha na Parede',
      modality: 'mobilidade',
      muscle: 'Panturrilha e Tornozelo',
      gif: './assets/gifs/panturrilha-parede.gif',
      defaultSets: 2,
      defaultReps: '45s/lado',
      defaultRest: 15,
      kind: 'mobility',
      cues: 'Solta o tendão de Aquiles para a próxima semana de corridas.'
    },

    // === LUTAS (BOXE & MUAY THAI — GIFS REAIS OFFLINE) ===
    boxe_passos: {
      id: 'boxe_passos',
      name: 'Footwork — Passos de Boxeador',
      modality: 'lutas',
      muscle: 'Agilidade, Base e Cardio de Luta',
      gif: './assets/gifs/boxe-passos.gif',
      defaultSets: 3,
      defaultReps: '60',
      defaultRest: 30,
      kind: 'bodyweight',
      cues: 'Mantenha o peso na ponta dos pés, guarda alta no rosto e deslocamento leve sem cruzar as pernas.'
    },
    boxe_sombra: {
      id: 'boxe_sombra',
      name: 'Boxe Sombra (Shadow Boxing)',
      modality: 'lutas',
      muscle: 'Coordenação, Guarda e Condicionamento',
      gif: './assets/gifs/boxe-sombra.gif',
      defaultSets: 3,
      defaultReps: '180',
      defaultRest: 60,
      kind: 'bodyweight',
      cues: 'Combine jab, direto, cruzado e movimentação de cabeça. Respire forte a cada golpe!'
    },
    boxe_jab: {
      id: 'boxe_jab',
      name: 'Jab Rápido (Mão da Frente)',
      modality: 'lutas',
      muscle: 'Velocidade, Distância e Ombros',
      gif: './assets/gifs/boxe-jab.gif',
      defaultSets: 4,
      defaultReps: '30',
      defaultRest: 30,
      kind: 'bodyweight',
      cues: 'Estale o jab em linha reta girando o punho no final e puxando imediatamente de volta para o queixo.'
    },
    boxe_direto: {
      id: 'boxe_direto',
      name: 'Direto de Direita (Cross)',
      modality: 'lutas',
      muscle: 'Potência, Rotação de Quadril e Core',
      gif: './assets/gifs/boxe-direto.gif',
      defaultSets: 4,
      defaultReps: '25',
      defaultRest: 30,
      kind: 'bodyweight',
      cues: 'A potência vem do pé de trás girando junto com o quadril! Mantenha a mão da frente protegendo o rosto.'
    },
    boxe_cruzado: {
      id: 'boxe_cruzado',
      name: 'Cruzado (Hook)',
      modality: 'lutas',
      muscle: 'Core Oblíquo, Peito e Ombros',
      gif: './assets/gifs/boxe-cruzado.gif',
      defaultSets: 4,
      defaultReps: '20',
      defaultRest: 30,
      kind: 'bodyweight',
      cues: 'Cotovelo na altura do punho a 90°, gire o tronco em bloco sem abrir demais o braço.'
    },
    boxe_gancho: {
      id: 'boxe_gancho',
      name: 'Gancho / Uppercut',
      modality: 'lutas',
      muscle: 'Pernas, Core e Explosão Curta',
      gif: './assets/gifs/boxe-gancho.gif',
      defaultSets: 4,
      defaultReps: '20',
      defaultRest: 30,
      kind: 'bodyweight',
      cues: 'Use um leve agachamento de pernas para impulsionar o gancho de baixo para cima.'
    },
    boxe_socos: {
      id: 'boxe_socos',
      name: 'Sequência Rápida de Socos (Burnout)',
      modality: 'lutas',
      muscle: 'Resistência de Ombros e Pulmão',
      gif: './assets/gifs/boxe-socos.gif',
      defaultSets: 4,
      defaultReps: '40',
      defaultRest: 30,
      kind: 'bodyweight',
      cues: 'Cadência alta e contínua no final do round mantendo os ombros protegendo o queixo.'
    },
    muay_chute_gancho: {
      id: 'muay_chute_gancho',
      name: 'Chute Circular / Gancho (Muay Thai)',
      modality: 'lutas',
      muscle: 'Quadril, Core e Potência de Chute',
      gif: './assets/gifs/muay-chute-gancho.gif',
      defaultSets: 4,
      defaultReps: '16',
      defaultRest: 45,
      kind: 'bodyweight',
      cues: 'Gire completamente o pé de apoio abrindo o quadril e retorne à base equilibrada.'
    }
  },

  // === YOGA FLEX (G:\Meu Drive\Yoga Flex - Retome sua Flexibilidade — com IDs reais do Google Drive!) ===
  YOGA_FLEX: [
    { id: 'yf_01', driveId: '1-YNA--dQXDD43YjvxrqBItmVFQoxUdsd', module: '01. Comece aqui', title: 'Comece Aqui (Boas-vindas e Guia)', duration: '5 min', path: '01. Comece aqui\\01. comece Aqui\\Aula.mp4', focus: 'Introdução ao método' },
    { id: 'yf_02', driveId: '1xwNpplUbt_SYQn135ToKS_rIHntU5D0k', module: '02. Ujjayi', title: 'Ujjayi Pranayama — Respiração da Vitória', duration: '8 min', path: '02. Ujjayi\\01. Ujjayi Pranayama - Respiracao da Vitoria\\Aula.mp4', focus: 'Controle respiratório (ótimo para corrida)' },
    { id: 'yf_03', driveId: '1wcEuMKdoqbZE1CkDTFEuS9byjSRfkTXO', module: '03. Sequências Primordiais', title: 'Primeira Sequência', duration: '15 min', path: '03. Sequencias primordiais\\01. Primeira Sequencia\\Aula.mp4', focus: 'Base de flexibilidade geral' },
    { id: 'yf_04', driveId: '1Gc2KpzvmMayXu6XvfkfNlHqMxBOk7IbN', module: '03. Sequências Primordiais', title: 'Saudação ao Sol com Melhorias', duration: '12 min', path: '03. Sequencias primordiais\\02. Saudacao ao Sol com melhorias\\Aula.mp4', focus: 'Aquecimento dinâmico' },
    { id: 'yf_05', driveId: '1BUJg8RYoopQSFVroMvPy9p9ykoeQgDrh', module: '03. Sequências Primordiais', title: 'Sequência Perfeita para Quadril Rígido e Dores na Coluna', duration: '18 min', path: '03. Sequencias primordiais\\03. Sequencia perfeita para quadril rigido e dores na coluna\\Aula.mp4', focus: 'Alívio de lombar e quadril' },
    { id: 'yf_06', driveId: '1l3YbPVXKl25up8OGAsPghwX9wEwvesKx', module: '04. 10 Minutos', title: 'Sequência para Acordar o Corpo através da Coluna', duration: '10 min', path: '04. 10 minutos\\01. Sequencia para acordar o corpo atraves da coluna - 10 minutos\\Aula.mp4', focus: 'Pós-Costas / mobilidade de coluna' },
    { id: 'yf_07', driveId: '1KA9rKw8KqOKz7eccbI44wO8TFeTomb-K', module: '04. 10 Minutos', title: 'Alongando em Todas as Direções', duration: '10 min', path: '04. 10 minutos\\02. Alongando em todas as direcoes - 10 minutos\\Aula.mp4', focus: 'Soltura rápida corpo todo' },
    { id: 'yf_08', driveId: '1Ry9TMWNa60nDwhmIWPh3ZC9E60JJWqQZ', module: '04. 10 Minutos', title: 'Abertura Frontal do Quadril', duration: '10 min', path: '04. 10 minutos\\03. Abertura Frontal do quadril - 10 minutos\\Aula.mp4', focus: 'Pós-CrossFit e corridas' },
    { id: 'yf_09', driveId: '15C5rawaXWndHj8EdXRK-wkPmf5ERPU_x', module: '04. 10 Minutos', title: 'Alongue o Corpo, Acalme a Mente', duration: '10 min', path: '04. 10 minutos\\04. Alongue o corpo, acalme a mente - 10 minutos\\Aula.mp4', focus: 'Descompressão noturna' },
    { id: 'yf_10', driveId: '1YxbbSGNGyZfAhoskyHNIuucXrHVH88Sx', module: '05. 15 Minutos', title: 'Sequência para Flexibilidade e Bem-estar', duration: '15 min', path: '05. 15\\01. Sequencia para Flexibilidade e Bem-estar 15 minutos\\Aula.mp4', focus: 'Flexibilidade progressiva' },
    { id: 'yf_11', driveId: '1szmWZ-fCJ1b45Nmk_HxQzIzvILay8e81', module: '05. 15 Minutos', title: 'Flexibilidade da Coluna ao Quadril', duration: '15 min', path: '05. 15\\02. Flexibilidade da Coluna ao Quadril - 15 minutos\\Aula.mp4', focus: 'Pós-Ombros/Core & Tempo Run' },
    { id: 'yf_12', driveId: '107ASy0TeN2sK7kEYmP2PqTyRJontuh6-', module: '05. 15 Minutos', title: 'Abertura Lateral de Quadril', duration: '15 min', path: '05. 15\\03. Abertura Lateral de Quadril - 15 minutos\\Aula.mp4', focus: 'Pós-Treino de Pernas' },
    { id: 'yf_13', driveId: '1h9gdc-tCKp0bUyjDcUeGoXuVMvPMXT9k', module: '05. 15 Minutos', title: 'Relaxamento e Alongamento', duration: '15 min', path: '05. 15\\04. Relaxamento e alongamento - 15 minutos\\Aula.mp4', focus: 'Recuperação profunda de domingo' },
    { id: 'yf_14', driveId: '1wvKa-hPnKFxHzPALtiHUqJI7_nXp7OPL', module: '06. Full Body', title: 'Alongamento Parte Posterior do Corpo', duration: '20 min', path: '06. Full Body\\01. Alongamento parte posterior do corpo - desperta vigor fisico e psiquico\\Aula.mp4', focus: 'Pós-Longão de Corrida' },
    { id: 'yf_15', driveId: '1HAdCUf1aEUnWrJ6U0rXZzyJLChOuRTxA', module: '06. Full Body', title: 'Costas e Abdômen', duration: '20 min', path: '06. Full Body\\02. Costas e Abdomen\\Aula.mp4', focus: 'Core e extensão torácica' },
    { id: 'yf_16', driveId: '1jAiZRKaoDwIOQIOEw6JcJrBjjrsliVQl', module: '06. Full Body', title: 'Abrindo a Caixa Torácica e os Ombros', duration: '20 min', path: '06. Full Body\\03. Abrindo a caixa toracica e os ombros\\Aula.mp4', focus: 'Pós-Peito e Tríceps' },
    { id: 'yf_17', driveId: '1UGduuMd-DQS4HnZ9XX4ZbkWyfYTXNDIg', module: '07. Mini Curso Suryanamaskar', title: 'Surya Namaskar A', duration: '10 min', path: '07. Mini Curso Suryanamaskar\\01. Surya Namaskar A\\Aula.mp4', focus: 'Fluxo energético' },
    { id: 'yf_18', driveId: '1dbCyvp7pOmepkiew9J-QVVQ4RxU4EVsw', module: '07. Mini Curso Suryanamaskar', title: 'Surya Namaskar B', duration: '12 min', path: '07. Mini Curso Suryanamaskar\\02. Surya Namaskar B\\Aula.mp4', focus: 'Força + mobilidade dinâmica' },
    { id: 'yf_19', driveId: '1BoAysuZPeocOk_hkV0zixkOViwtIZZaX', module: '07. Mini Curso Suryanamaskar', title: 'Surya Namaskar A e B Completo', duration: '15 min', path: '07. Mini Curso Suryanamaskar\\03. Surya A e B\\Aula.mp4', focus: 'Flow completo de domingo' }
  ],

  // === 24 VÍDEOS CURTOS EMBUTIDOS (OFFLINE NO APP — PESSOAS REAIS DO SEU GOOGLE DRIVE!) ===
  VIDEO_CLIPS: {
    cat_cow: { id: 'cat_cow', title: 'Cat Cow (Gato-Vaca)', category: 'alongamento', focus: 'Mobilidade de coluna e ombros', duration: '45s', video: './assets/videos/clips/cat-cow.mp4', driveId: '17huafhx45FAIAcomFGfSWryu3v4kj6-C' },
    postura_crianca: { id: 'postura_crianca', title: 'Postura da Criança', category: 'alongamento', focus: 'Descompressão de costas, ombros e lombar', duration: '60s', video: './assets/videos/clips/postura-crianca.mp4', driveId: '1x14GptBh173nSdVZNUAPefOX35tUEagM' },
    ql_em_pe: { id: 'ql_em_pe', title: 'Alongamento Lateral (QL em Pé)', category: 'alongamento', focus: 'Quadrado lombar e tronco', duration: '40s/lado', video: './assets/videos/clips/ql-em-pe.mp4', driveId: '1dpCCVdQJnZoc1M8AluacQ4hHo1ydoTNJ' },
    flexor_quadril_pe: { id: 'flexor_quadril_pe', title: 'Flexor do Quadril em Pé', category: 'alongamento', focus: 'Abertura rápida pré/pós corrida', duration: '40s/lado', video: './assets/videos/clips/flexor-quadril-pe.mp4', driveId: '1Hl2zioeMXMDLpDVIQNlAwlChJ60LF13q' },
    flexor_quadril_alcance: { id: 'flexor_quadril_alcance', title: 'Flexor do Quadril Ajoelhado c/ Alcance', category: 'alongamento', focus: 'Iliopsoas profundo pós-pernas', duration: '45s/lado', video: './assets/videos/clips/flexor-quadril-alcance.mp4', driveId: '12f0VhaXxf5JTEuw0_nS7rGkOEsoNS-sL' },
    pombo: { id: 'pombo', title: 'Postura do Pombo (Pigeon)', category: 'alongamento', focus: 'Glúteo profundo e rotação de quadril', duration: '60s/lado', video: './assets/videos/clips/pombo.mp4', driveId: '1asISG1USD5FP52H6XQrILMgK_vboOoHj' },
    figura_quatro_supino: { id: 'figura_quatro_supino', title: 'Figura Quatro Deitado', category: 'alongamento', focus: 'Piriforme, glúteos e ciático', duration: '45s/lado', video: './assets/videos/clips/figura-quatro-supino.mp4', driveId: '1hLAkx39xrRlr3eMg6W0YuSWascp_PAeO' },
    figura_quatro_sentado: { id: 'figura_quatro_sentado', title: 'Figura Quatro Sentado', category: 'alongamento', focus: 'Soltura rápida de quadril pós-longão', duration: '45s/lado', video: './assets/videos/clips/figura-quatro-sentado.mp4', driveId: '116ktxJh7dTXvX06szgkeU3BpeLenBa9h' },
    isquiotibiais_faixa: { id: 'isquiotibiais_faixa', title: 'Isquiotibiais Deitado com Faixa', category: 'alongamento', focus: 'Posterior de coxa pós-corrida', duration: '45s/lado', video: './assets/videos/clips/isquiotibiais-faixa.mp4', driveId: '1Wl2Qfp314hJgiHb3zkJ6idwn35csx6zd' },
    panturrilha_faixa: { id: 'panturrilha_faixa', title: 'Panturrilha Sentado com Faixa', category: 'alongamento', focus: 'Panturrilha e fascite plantar', duration: '45s/lado', video: './assets/videos/clips/panturrilha-faixa.mp4', driveId: '1ciSkckWsrEVOppNJp9dNvPYd8lYScdRU' },
    torcao_estocada_baixa: { id: 'torcao_estocada_baixa', title: 'Torção em Estocada Baixa', category: 'alongamento', focus: 'Coluna torácica + quadril (combo ouro)', duration: '45s/lado', video: './assets/videos/clips/torcao-estocada-baixa.mp4', driveId: '1tdHSjzOhdAOUVxM0Sm1mz3ZEwGY3EWV1' },
    joelho_no_peito: { id: 'joelho_no_peito', title: 'Joelho no Peito', category: 'alongamento', focus: 'Alívio imediato da região lombar', duration: '45s/lado', video: './assets/videos/clips/joelho-no-peito.mp4', driveId: '1wn0UnWm4xoxtBLJzvTpf0aLqEXxOye1P' },
    torcao_espinhal: { id: 'torcao_espinhal', title: 'Torção Espinhal Deitado', category: 'alongamento', focus: 'Rotação lombar e relaxamento', duration: '45s/lado', video: './assets/videos/clips/torcao-espinhal.mp4', driveId: '18VRLoVodaSYFjK1SW8CO9sJMArHeOEPf' },
    limpadores_parabrisa: { id: 'limpadores_parabrisa', title: 'Limpadores de Para-brisa', category: 'alongamento', focus: 'Mobilidade interna e externa do quadril', duration: '12 reps', video: './assets/videos/clips/limpadores-parabrisa.mp4', driveId: '1pdbkBRGL20It9kFu7uUtzrhSmMKUgcq5' },

    pular_corda_forma: { id: 'pular_corda_forma', title: 'Como Pular Corda com Forma Perfeita', category: 'corda', focus: 'Técnica limpa para CrossFit e Cardio', duration: 'Técnica', video: './assets/videos/clips/pular-corda-forma.mp4', driveId: '1LugLUSH2Mv5QtGaciMPmNBxd_yrRrcZa' },
    pular_corda_aquecimento: { id: 'pular_corda_aquecimento', title: 'Pular Corda — Aquecimento', category: 'corda', focus: 'Ritmo e aquecimento de panturrilha', duration: '2 min', video: './assets/videos/clips/pular-corda-aquecimento.mp4', driveId: '1Tnc57HJf4awDiEeorpfpCz4z-crassYv' },
    panturrilha_curvado: { id: 'panturrilha_curvado', title: 'Alongamento de Panturrilha Curvado', category: 'corda', focus: 'Pré/pós tiros de corrida', duration: '40s/lado', video: './assets/videos/clips/panturrilha-curvado.mp4', driveId: '15MdHTwqMR5RIcu0S2zvKbtT0N0iTe3_v' },
    quadriceps_em_pe: { id: 'quadriceps_em_pe', title: 'Alongamento de Quadríceps em Pé', category: 'corda', focus: 'Pós-pernas e pós-corrida', duration: '40s/lado', video: './assets/videos/clips/quadriceps-em-pe.mp4', driveId: '1xPAbNoVVnQhxA3kfT7ZrGkOcAnqbOqKn' },

    downward_dog: { id: 'downward_dog', title: 'Cachorro Olhando p/ Baixo (Down Dog)', category: 'yoga_solo', focus: 'Cadeia posterior completa + ombros', duration: '45s', video: './assets/videos/clips/downward-dog.mp4', driveId: '1IvGCNzDLptcTw3pxKSyjiOcfwwZZSXM9' },
    up_dog: { id: 'up_dog', title: 'Cachorro Olhando p/ Cima (Up Dog)', category: 'yoga_solo', focus: 'Abertura de peito e extensão lombar', duration: '30s', video: './assets/videos/clips/up-dog.mp4', driveId: '1xNa01ytrQDiSsxGJZHlmehqRfm6iig_B' },
    guerreiro_2: { id: 'guerreiro_2', title: 'Guerreiro II (Warrior II)', category: 'yoga_solo', focus: 'Força isométrica + abertura de quadril', duration: '45s/lado', video: './assets/videos/clips/guerreiro-2.mp4', driveId: '1ZKFPRI03Zvsxq240tDx3J7t2aNtq9j5O' },
    happy_baby: { id: 'happy_baby', title: 'Bebê Feliz (Happy Baby)', category: 'yoga_solo', focus: 'Relaxamento profundo de quadril e lombar', duration: '60s', video: './assets/videos/clips/happy-baby.mp4', driveId: '11hWLSSWIB8FvwtqygyKWODPT7klrGIe3' },
    lizard_pose: { id: 'lizard_pose', title: 'Postura do Lagarto (Lizard Pose)', category: 'yoga_solo', focus: 'Abertura avançada de flexor e virilha', duration: '45s/lado', video: './assets/videos/clips/lizard-pose.mp4', driveId: '1xKILyOC3cfU9QMat_OthZQjtaA3lVTBf' },
    bridge_yoga: { id: 'bridge_yoga', title: 'Ponte (Bridge Pose)', category: 'yoga_solo', focus: 'Ativação de glúteos + abertura torácica', duration: '45s', video: './assets/videos/clips/bridge.mp4', driveId: '1x3C9T3edrknkJx8b_OowdXM_1OKLQATc' }
  },

  // === TRAJETÓRIA DE 8 SEMANAS (Integrada do seu meu_plano_hibrido!) ===
  EIGHT_WEEK_PLAN: [
    { weeks: [1, 2], label: 'SEMANAS 1–2', title: 'Adaptação Híbrida', text: 'Domine a técnica nas máquinas, calistenia e construa o hábito do cardio diário.', list: ['Cargas moderadas (2–3 reps na reserva)', 'Corrida Zona 2 confortável (caminhar nos intervalos faz parte)', 'Finalize com 10 min de Alongamentos/Yoga'] },
    { weeks: [3, 4], label: 'SEMANAS 3–4', title: 'Construir Base Aeróbica & Força', text: 'Aumente apenas 1 variável por vez (carga OU volume de corrida).', list: ['Some +1–2 reps ou +2 kg quando ficar fácil', 'Complete os 8 tiros com ritmo constante', 'Monitore sono, água (3,5L) e proteína diária'] },
    { weeks: [5, 6], label: 'SEMANAS 5–6', title: 'Progressão Consistente', text: 'Evolução sólida na musculação + resistência maior no CrossFit e Longão.', list: ['Pequeno aumento de carga nos exercícios base', 'Longão de sábado chegando a 5–7 km sem parar', 'Use o Domingo regenerativo + Yoga Flex completo'] },
    { weeks: [7, 8], label: 'SEMANAS 7–8', title: 'Consolidar 5 km+ & Performance', text: 'Corpo mais forte, definido e fôlego de atleta híbrido.', list: ['Reduza pausas de corrida gradualmente', 'Bata novos recordes de carga e pace', 'Faça um teste controlado de 5 km (ou 10 km!)'] }
  ],

  // === ROTINA HÍBRIDA SEMANAL (1 DIA POR MEMBRO + DESCANSO MUSCULAR + 1 DIA CROSSFIT + 1 MISTO + CARDIO TODOS OS DIAS) ===
  WEEKLY_PLAN: [
    {
      id: 'seg',
      short: 'SEG',
      name: 'Segunda-feira',
      title: 'Peito + Tríceps (Musculação + Calistenia)',
      subtitle: 'Foco total em empurrar sem Peck Deck (com Crucifixo Halteres, Paralelas e Flexão Diamante) + Corrida Zona 2.',
      duration: '75 min',
      recoveryInfo: 'Peito & Tríceps trabalham hoje e descansam 96h até Sexta. Costas, Pernas e Ombros descansando.',
      cardioTargetMin: 30,
      cardioHighlight: 'Corrida Contínua Zona 2 — 30 min (rua ou esteira • ritmo conversacional)',
      modalities: ['academia', 'calistenia', 'corrida', 'yoga'],
      blocks: [
        { title: 'Ativação Pré-Treino', type: 'mob', items: ['alongamento_peitoral_dinamico'] },
        { title: 'Peito & Tríceps (Academia + Calistenia)', type: 'strength', items: ['supino_barra', 'supino_inclinado_barra', 'crucifixo_halter', 'paralela', 'triceps_pulley', 'triceps_frances', 'flexao_diamante'] },
        { title: 'Cardio Essencial — Corrida Base', type: 'cardio', items: ['corrida_zona2'] }
      ],
      clipIds: ['cat_cow', 'postura_crianca', 'ql_em_pe'],
      yogaIds: ['yf_07', 'yf_16']
    },
    {
      id: 'ter',
      short: 'TER',
      name: 'Terça-feira',
      title: 'Pernas + Glúteos + Panturrilha',
      subtitle: 'Dia completo de inferiores com as máquinas da sua academia + cardio sem impacto na Bike ou Elíptico.',
      duration: '80 min',
      recoveryInfo: 'Peito/Tríceps descansando (24h). Pernas treinam pesado hoje e terão 72h de recuperação até Sexta!',
      cardioTargetMin: 25,
      cardioHighlight: 'Bicicleta Ergométrica ou Elíptico Zona 2 — 25 min (baixo impacto pós-pernas)',
      modalities: ['academia', 'cardio', 'yoga'],
      blocks: [
        { title: 'Mobilidade de Quadril', type: 'mob', items: ['quadril_90_90'] },
        { title: 'Pernas, Glúteos & Panturrilha', type: 'strength', items: ['agachamento_livre', 'agachamento_hack', 'leg_press', 'cadeira_extensora', 'mesa_flexora', 'stiff_halter', 'cadeira_abdutora', 'panturrilha_sentada'] },
        { title: 'Cardio Essencial — Baixo Impacto', type: 'cardio', items: ['bike_ergometrica', 'eliptico'] },
        { title: 'Soltura Pós-Pernas', type: 'mob', items: ['alongamento_piriforme'] }
      ],
      clipIds: ['flexor_quadril_alcance', 'pombo', 'figura_quatro_supino', 'quadriceps_em_pe'],
      yogaIds: ['yf_12']
    },
    {
      id: 'qua',
      short: 'QUA',
      name: 'Quarta-feira',
      title: 'Costas + Bíceps + Antebraço (Musculação + Calistenia)',
      subtitle: 'Começando forte na Barra Fixa + puxadas/remadas da sua academia + Corrida Intervalada (Tiros).',
      duration: '80 min',
      recoveryInfo: 'Peito/Tríceps (48h descanso) e Pernas (24h descanso) recuperando. Costas/Bíceps terão 48h até Sexta.',
      cardioTargetMin: 30,
      cardioHighlight: 'Corrida Intervalada — Tiros 8x400m (ou 10x1min forte/leve na esteira)',
      modalities: ['academia', 'calistenia', 'corrida', 'yoga'],
      blocks: [
        { title: 'Ativação Escapular', type: 'mob', items: ['puxada_escapular'] },
        { title: 'Costas, Bíceps & Antebraço', type: 'strength', items: ['barra_fixa', 'puxada_aberta', 'remada_cavalinho', 'remada_baixa_polia', 'pulldown_polia', 'banco_scott', 'rosca_martelo', 'rosca_inversa'] },
        { title: 'Cardio Essencial — Tiros VO2', type: 'cardio', items: ['corrida_joelhos_altos', 'tiros_corrida'] }
      ],
      clipIds: ['panturrilha_curvado', 'torcao_estocada_baixa', 'downward_dog', 'up_dog'],
      yogaIds: ['yf_06']
    },
    {
      id: 'qui',
      short: 'QUI',
      name: 'Quinta-feira',
      title: 'Ombros + Core (Musculação + Calistenia) + Tempo Run',
      subtitle: 'Foco isolado em ombros 3D, abdômen blindado e calistenia + corrida de limiar.',
      duration: '75 min',
      recoveryInfo: 'Peito (72h), Pernas (48h) e Costas (24h) descansando! Dia focado em Ombros, Core e ritmo de corrida.',
      cardioTargetMin: 25,
      cardioHighlight: 'Tempo Run (Corrida de Limiar) — 25 min na rua ou esteira (ou Elíptico forte)',
      modalities: ['academia', 'calistenia', 'corrida', 'yoga'],
      blocks: [
        { title: 'Preparação de Punhos', type: 'mob', items: ['alongamento_punho'] },
        { title: 'Ombros & Core (Academia + Calistenia)', type: 'strength', items: ['desenvolvimento_articulado', 'desenvolvimento_halteres', 'elevacao_lateral', 'elevacao_frontal', 'crucifixo_inverso', 'remada_alta', 'hspu_parede', 'barra_fixa_lsit', 'abdominal_reto'] },
        { title: 'Cardio Essencial — Limiar', type: 'cardio', items: ['tempo_run'] }
      ],
      clipIds: ['torcao_espinhal', 'limpadores_parabrisa', 'lizard_pose', 'bridge_yoga'],
      yogaIds: ['yf_11']
    },
    {
      id: 'sex',
      short: 'SEX',
      name: 'Sexta-feira',
      title: 'CrossFit Híbrido (ÚNICO Dia de CrossFit!)',
      subtitle: '100% fazível na sua academia usando só barra livre, halteres, corda e peso corporal (sem equipamento de box!).',
      duration: '65 min',
      recoveryInfo: 'Peito (96h), Pernas (72h) e Costas (48h) já recuperados! Foco em potência metabólica e condicionamento.',
      cardioTargetMin: 35,
      cardioHighlight: 'WOD Metabólico (4 Rounds) + Pular Corda (8x1min) + Esteira 15 min',
      modalities: ['crossfit', 'cardio', 'yoga'],
      blocks: [
        { title: 'Aquecimento Metabólico', type: 'cardio', items: ['polichinelos'] },
        { title: 'CrossFit WOD (4 Rounds — Adaptado à Academia)', type: 'strength', items: ['power_clean', 'devil_press', 'agachamento_salto', 'flexao', 'burpees', 'mountain_climber'] },
        { title: 'Cardio Essencial — Finisher', type: 'cardio', items: ['pular_corda', 'esteira_ergometrica'] },
        { title: 'Soltura de Quadril', type: 'mob', items: ['flexores_quadril'] }
      ],
      clipIds: ['pular_corda_forma', 'pular_corda_aquecimento', 'flexor_quadril_pe'],
      yogaIds: ['yf_08']
    },
    {
      id: 'sab',
      short: 'SÁB',
      name: 'Sábado',
      title: 'Treino Misto (Full Body) + Longão de Corrida',
      subtitle: 'O grande Longão da semana + treino misto (Musculação + Calistenia) usando as máquinas complementares sem exagerar na fadiga.',
      duration: '85 min',
      recoveryInfo: 'Estímulo misto moderado para o corpo todo. Amanhã (Domingo) será descanso muscular TOTAL!',
      cardioTargetMin: 50,
      cardioHighlight: 'LONGÃO DA SEMANA — 45 a 60 min em Zona 2 (6 a 10 km)',
      modalities: ['corrida', 'academia', 'calistenia', 'yoga'],
      blocks: [
        { title: 'Cardio Essencial — Longão de Corrida', type: 'cardio', items: ['longao_corrida'] },
        { title: 'Treino Misto (Academia + Calistenia)', type: 'strength', items: ['supino_declinado_barra', 'puxada_fechada', 'remada_articulada', 'agachamento_smith', 'cadeira_flexora', 'elevacao_pelvica_maq', 'panturrilha_hack', 'rosca_polia', 'flexao_declinada', 'abdominal_inferior'] },
        { title: 'Soltura Posterior', type: 'mob', items: ['isquiotibiais_deitado'] }
      ],
      clipIds: ['isquiotibiais_faixa', 'panturrilha_faixa', 'figura_quatro_sentado'],
      yogaIds: ['yf_14']
    },
    {
      id: 'dom',
      short: 'DOM',
      name: 'Domingo',
      title: 'Só Corrida Leve / Cardio + Yoga Flex Completo',
      subtitle: 'Zero musculação para recuperar 100% as fibras musculares, mantendo o cardio leve ativo + flexibilidade profunda.',
      duration: '65 min',
      recoveryInfo: 'Descanso muscular TOTAL! Todos os membros chegam 100% recuperados para o ciclo de Segunda.',
      cardioTargetMin: 35,
      cardioHighlight: 'Corrida Leve / Caminhada Rápida / Bike — 35 a 40 min (Zona 1–2)',
      modalities: ['corrida', 'yoga', 'mobilidade'],
      blocks: [
        { title: 'Cardio Essencial — Só Corrida / Cardio Leve', type: 'cardio', items: ['caminhada_rapida'] },
        { title: 'Mobilidade Profunda', type: 'mob', items: ['rotacao_espinhal', 'postura_sapo', 'panturrilha_parede'] }
      ],
      clipIds: ['happy_baby', 'guerreiro_2', 'joelho_no_peito', 'pombo'],
      yogaIds: ['yf_02', 'yf_19', 'yf_05', 'yf_13']
    }
  ],

  // === DIETA BOA E BARATA (ATLETA HÍBRIDO — BRASIL) ===
  DIET_GOALS: {
    recomp: {
      id: 'recomp',
      label: 'Recomposição (Secar + Massa)',
      kcal: 2400,
      protein: 160,
      carbs: 280,
      fat: 65,
      note: 'Equilíbrio ideal para quem faz musculação + cardio todos os dias: mantém energia na corrida e constrói músculo gastando pouco.'
    },
    cut: {
      id: 'cut',
      label: 'Definição / Emagrecer',
      kcal: 2050,
      protein: 165,
      carbs: 210,
      fat: 55,
      note: 'Déficit moderado preservando massa magra e mantendo carboidrato suficiente antes da corrida/treino.'
    },
    bulk: {
      id: 'bulk',
      label: 'Ganho de Massa Limpo',
      kcal: 2850,
      protein: 165,
      carbs: 370,
      fat: 75,
      note: 'Superávit limpo e barato (mais arroz, aveia, cuscuz, banana e ovos) para compensar o alto gasto do cardio diário.'
    }
  },

  MEAL_PLAN: [
    {
      id: 'meal_1',
      time: '07:00 • Café da Manhã',
      title: 'Ovos + Aveia com Banana + Café',
      macros: '~490 kcal • 32g P • 55g C • 16g G',
      kcal: 490, p: 32, c: 55, f: 16,
      items: [
        '3 ovos inteiros mexidos ou cozidos',
        '1 banana prata/nanica amassada com 40g de aveia em flocos e canela',
        '1 xícara de café preto sem açúcar (ou com leite desnatado)'
      ],
      swap: 'Troca barata: 1 pão francês ou 100g de cuscuz pronto no lugar da aveia + banana.'
    },
    {
      id: 'meal_2',
      time: '12:30 • Almoço (Base Forte)',
      title: 'Arroz + Feijão + Frango/Carne Moída + Salada',
      macros: '~635 kcal • 45g P • 80g C • 15g G',
      kcal: 635, p: 45, c: 80, f: 15,
      items: [
        '150g a 200g de arroz branco cozido + 100g de feijão carioca/preto',
        '150g de peito de frango grelhado (ou sobrecoxa sem pele / patinho / acém moído)',
        'Salada à vontade (alface, tomate, cenoura ralada, beterraba) + 1 col. chá de azeite'
      ],
      swap: 'Troca ultra-barata: Fígado bovino acebolado (rico em ferro p/ corrida!), moela de frango ou 4 ovos + feijão.'
    },
    {
      id: 'meal_3',
      time: '16:00 • Pré-Treino (Energia pro Cardio)',
      title: 'Carboidrato Rápido + Cafeína',
      macros: '~320 kcal • 12g P • 50g C • 8g G',
      kcal: 320, p: 12, c: 50, f: 8,
      items: [
        '2 bananas + 30g de aveia (ou 1 pão francês com 1 col. sopa de pasta de amendoim / doce de leite)',
        '200ml de café preto (30–40 min antes do treino)',
        '500ml de água (beba bem antes da corrida!)'
      ],
      swap: 'Em dias de Longão ou Tiros: adicione 150g de batata-doce ou tapioca para sobrar energia.'
    },
    {
      id: 'meal_4',
      time: '20:00 • Pós-Treino / Jantar',
      title: 'Recuperação Muscular + Reposição de Glicogênio',
      macros: '~585 kcal • 45g P • 70g C • 14g G',
      kcal: 585, p: 45, c: 70, f: 14,
      items: [
        '150g de arroz, macarrão ou batata inglesa/mandioca cozida',
        '150g de frango desfiado, carne moída ou 1 lata de sardinha/atum + 2 ovos',
        'Legumes refogados (couve, abobrinha, brócolis ou repolho) + 5g de creatina'
      ],
      swap: 'Versão rápida (10 min): Omelete de 4 ovos com tomate + 150g de cuscuz ou macarrão.'
    },
    {
      id: 'meal_5',
      time: '22:00 • Ceia Econômica (Opcional)',
      title: 'Proteína Leve para o Sono',
      macros: '~260 kcal • 22g P • 20g C • 10g G',
      kcal: 260, p: 22, c: 20, f: 10,
      items: [
        '1 pote de iogurte natural (ou 250ml de leite) + 20g de aveia ou 1 fruta (maçã/mamão)',
        'OU 2 a 3 ovos cozidos / 1 dose de albumina ou whey concentrado'
      ],
      swap: 'Se já bateu a proteína no jantar, pode fazer só um chá ou 1 fruta leve.'
    }
  ],

  MEAL_PREP_TIPS: [
    'Domingo (1h): cozinhe 1,5 kg de peito/sobrecoxa desfiada + 1 kg de arroz + feijão para 5 dias.',
    'Ovos cozidos prontos na geladeira (12 un.) salvam qualquer dia corrido sem gastar com lanche.',
    'Beterraba cozida ou suco de beterraba + limão 2h antes da corrida melhora o fôlego gastando centavos.',
    'Compre frutas da estação e aveia/amendoim a granel para reduzir até 40% da conta do mercado.'
  ],

  GROCERY_CATEGORIES: [
    {
      id: 'proteinas',
      title: '🥩 Proteínas Baratas (Construção Muscular)',
      items: [
        { id: 'g_ovo', name: 'Ovo inteiro (cartela 30 un.)', tag: 'Campeão R$/g', tip: 'Base mais barata e versátil da dieta' },
        { id: 'g_peito_frango', name: 'Peito de frango (filé ou sassami)', tag: 'Essencial', tip: 'Magro, alto teor proteico e rende muito' },
        { id: 'g_sobrecoxa', name: 'Sobrecoxa de frango (sem pele)', tag: 'Mais barata', tip: 'Ótimo preço e saborosa assada ou cozida' },
        { id: 'g_carne_moida', name: 'Carne moída (acém, paleta ou patinho)', tag: 'Custo-benefício', tip: 'Peça para moer limpo (pouca gordura)' },
        { id: 'g_figado', name: 'Fígado bovino', tag: 'Super barato', tip: 'Riquíssimo em ferro e B12 — excelente p/ corrida!' },
        { id: 'g_moela', name: 'Moela de frango', tag: 'Ultra barato', tip: 'Quase zero gordura e muita proteína' },
        { id: 'g_sardinha', name: 'Sardinha em lata (óleo ou tomate)', tag: 'Ômega-3', tip: 'Anti-inflamatório barato p/ articulações' },
        { id: 'g_atum', name: 'Atum ralado/sólido em água', tag: 'Prático', tip: 'Salva jantares rápidos sem cozinhar' },
        { id: 'g_pts', name: 'Proteína Texturizada de Soja (PTS)', tag: '50% proteína', tip: 'A proteína mais barata por quilo no mercado' },
        { id: 'g_leite', name: 'Leite desnatado ou semidesnatado', tag: 'Cálcio + Prot', tip: 'Ótimo p/ vitaminas, café e ceia' },
        { id: 'g_iogurte', name: 'Iogurte natural integral/desnatado', tag: '2 ingredientes', tip: 'Barato (só leite e fermento) — evite os cheios de açúcar' },
        { id: 'g_ricota', name: 'Queijo minas frescal ou Ricota', tag: 'Leve', tip: 'Boa opção de proteína fria p/ lanches' },
        { id: 'g_supl_prot', name: 'Albumina ou Whey Concentrado (opcional)', tag: 'Praticidade', tip: 'Albumina é o suplemento proteico mais barato' }
      ]
    },
    {
      id: 'carbos',
      title: '🍚 Carboidratos Baratos (Combustível de Corrida & Força)',
      items: [
        { id: 'g_arroz', name: 'Arroz branco ou parboilizado', tag: 'Base diária', tip: 'Fácil digestão, ideal pré e pós-treino' },
        { id: 'g_feijao', name: 'Feijão carioca ou preto', tag: 'Fibras + Prot', tip: 'Combo perfeito de aminoácidos com arroz' },
        { id: 'g_aveia', name: 'Aveia em flocos (pacote 500g/1kg)', tag: 'Ouro', tip: 'Barata, sacia bem e dá energia estável' },
        { id: 'g_cuscuz', name: 'Flocão de milho (Cuscuz)', tag: 'R$ 3–5', tip: 'Pronto em 5 min, zero gordura, ótimo pré-treino!' },
        { id: 'g_batata_ing', name: 'Batata inglesa', tag: 'Alta saciedade', tip: 'Menos caloria por 100g — ótima para secar' },
        { id: 'g_batata_doce', name: 'Batata-doce', tag: 'Energia longa', tip: 'Excelente antes de treinos pesados ou longão' },
        { id: 'g_mandioca', name: 'Mandioca / Aipim', tag: 'Barata', tip: 'Carboidrato limpo e delicioso cozido' },
        { id: 'g_macarrao', name: 'Macarrão tradicional (sêmola)', tag: 'Pré-Longão', tip: 'Excelente na véspera do longão de sábado!' },
        { id: 'g_pao', name: 'Pão francês ou Pão de forma integral', tag: 'Prático', tip: 'Pré-treino simples e econômico' },
        { id: 'g_tapioca', name: 'Goma de tapioca', tag: 'Digestão rápida', tip: 'Boa opção pré-corrida para não pesar no estômago' },
        { id: 'g_lentilha', name: 'Lentilha ou Grão-de-bico', tag: 'Carbo + Prot', tip: 'Ótima variação do feijão no almoço' }
      ]
    },
    {
      id: 'frutas',
      title: '🍌 Frutas Acessíveis (Potássio, Energia & Hidratação)',
      items: [
        { id: 'g_banana', name: 'Banana (prata ou nanica)', tag: 'Ouro Corredor', tip: 'Potássio anti-cãibra + energia rápida e barata' },
        { id: 'g_maca', name: 'Maçã (pacote pequeno/turma)', tag: 'Saciedade', tip: 'Dura muito na geladeira e segura a fome' },
        { id: 'g_laranja', name: 'Laranja (pera ou lima)', tag: 'Vitamina C', tip: 'Imunidade alta mesmo treinando 7 dias' },
        { id: 'g_mamao', name: 'Mamão formosa', tag: 'Digestão', tip: 'Barato e excelente para o intestino' },
        { id: 'g_melancia', name: 'Melancia (fatia/metade)', tag: 'Pós-Corrida', tip: 'Hidrata muito e tem citrulina (recuperação!)' },
        { id: 'g_limao', name: 'Limão', tag: 'Temperos', tip: 'Tempera saladas e frango com zero caloria' },
        { id: 'g_abacaxi', name: 'Abacaxi ou Mexerica (da estação)', tag: 'Safra barata', tip: 'Compre sempre a fruta da estação mais em conta' }
      ]
    },
    {
      id: 'verduras',
      title: '🥦 Verduras & Legumes Baratos (Vitaminas & Performance)',
      items: [
        { id: 'g_beterraba', name: 'Beterraba', tag: 'Turbo Corrida!', tip: 'Rica em nitrato natural: melhora fôlego e vasodilatação!' },
        { id: 'g_cenoura', name: 'Cenoura', tag: 'Barata', tip: 'Dura semanas, ótima crua ralada ou cozida' },
        { id: 'g_alface', name: 'Alface (crespa ou americana)', tag: 'Volume', tip: 'Dá volume ao prato com quase zero caloria' },
        { id: 'g_couve', name: 'Couve manteiga', tag: 'Ferro + Cálcio', tip: 'Baratíssima e super nutritiva refogada' },
        { id: 'g_repolho', name: 'Repolho (verde ou roxo)', tag: 'Rende muito', tip: 'Um repolho dura a semana inteira!' },
        { id: 'g_tomate', name: 'Tomate', tag: 'Antioxidante', tip: 'Base para saladas, molhos e omeletes' },
        { id: 'g_abobrinha', name: 'Abobrinha e Chuchu', tag: 'Econômicos', tip: 'Ótimos refogados no jantar para saciedade' },
        { id: 'g_brocolis', name: 'Brócolis / Couve-flor', tag: 'Micronutrientes', tip: 'Ricos em fibras e antioxidantes' },
        { id: 'g_cebola_alho', name: 'Cebola, Alho e Cheiro-verde', tag: 'Sabor', tip: 'Deixa frango e arroz gostosos sem molhos caros' }
      ]
    },
    {
      id: 'gorduras_extras',
      title: '🥜 Gorduras Boas, Hidratação & Extras Custo-Benefício',
      items: [
        { id: 'g_amendoim', name: 'Amendoim torrado ou Pasta de amendoim', tag: 'Gordura boa', tip: 'Barato, calórico na medida e ótimo pré-treino' },
        { id: 'g_azeite', name: 'Azeite de oliva extra virgem (ou óleo canola)', tag: 'Hormônios', tip: 'Use medido na colher (1 col. chá por refeição)' },
        { id: 'g_abacate', name: 'Abacate (quando em safra)', tag: 'Gordura boa', tip: 'Excelente na ceia ou vitamina' },
        { id: 'g_linhaca', name: 'Linhaça ou Chia (a granel)', tag: 'Ômega-3/Fibra', tip: 'Compre a granel: sai muito mais barato' },
        { id: 'g_cafe', name: 'Café em pó tradicional', tag: 'Pré-treino R$', tip: 'Melhor pré-treino natural e mais barato que existe' },
        { id: 'g_creatina', name: 'Creatina Monohidratada (3–5g/dia)', tag: 'Nº 1 Ciência', tip: 'Único suplemento realmente essencial p/ força + recuperação' },
        { id: 'g_sal_temperos', name: 'Sal, Orégano, Páprica, Açafrão e Canela', tag: 'Eletrólitos', tip: 'Sal na medida evita queda de pressão na corrida!' },
        { id: 'g_doce_leite', name: 'Doce de leite ou Mel (opcional pré-treino)', tag: 'Carbo rápido', tip: '1 colher antes de tiros ou longão dá energia imediata' }
      ]
    }
  ],

  // === MODOS DE TREINO INTERCAMBIÁVEIS POR DIA ===
  WORKOUT_MODES: [
    { id: 'hibrido', label: '⚡ Híbrido', desc: 'Plano equilibrado (Musculação + Calistenia + Cardio)' },
    { id: 'musculacao', label: '🏋️ Musculação', desc: '100% aparelhos, barra e halteres da sua academia' },
    { id: 'calistenia', label: '🤸 Calistenia', desc: '100% peso corporal (barra, paralelas, flexões, core)' },
    { id: 'crossfit', label: '🔥 CrossFit', desc: 'WOD metabólico adaptado sem equipamento de box' },
    { id: 'fullbody', label: '🔄 Fullbody', desc: 'Corpo inteiro inspirado no seu Meu Plano Híbrido' }
  ],

  MODE_PRESETS: {
    musculacao: {
      seg: ['supino_barra', 'supino_inclinado_barra', 'supino_declinado_barra', 'crucifixo_halter', 'triceps_pulley', 'triceps_frances', 'corrida_zona2'],
      ter: ['agachamento_livre', 'agachamento_hack', 'leg_press', 'cadeira_extensora', 'mesa_flexora', 'stiff_halter', 'cadeira_abdutora', 'panturrilha_sentada', 'bike_ergometrica'],
      qua: ['puxada_aberta', 'puxada_fechada', 'remada_cavalinho', 'remada_baixa_polia', 'remada_articulada', 'banco_scott', 'rosca_martelo', 'rosca_inversa', 'tiros_corrida'],
      qui: ['desenvolvimento_articulado', 'desenvolvimento_halteres', 'elevacao_lateral', 'elevacao_frontal', 'crucifixo_inverso', 'remada_alta', 'abdominal_reto', 'tempo_run'],
      sex: ['supino_barra', 'remada_articulada', 'agachamento_smith', 'cadeira_flexora', 'elevacao_pelvica_maq', 'rosca_polia', 'triceps_pulley', 'esteira_ergometrica'],
      sab: ['supino_declinado_barra', 'puxada_fechada', 'agachamento_sumo', 'cadeira_adutora', 'panturrilha_hack', 'abdominal_inferior', 'longao_corrida'],
      dom: ['caminhada_rapida']
    },
    calistenia: {
      seg: ['paralela', 'flexao', 'flexao_declinada', 'flexao_diamante', 'abdominal_reto', 'corrida_zona2'],
      ter: ['pistol_apoiado', 'agachamento_salto', 'abdominal_inferior', 'caminhada_rapida'],
      qua: ['barra_fixa', 'barra_fixa_lsit', 'puxada_escapular', 'tiros_corrida'],
      qui: ['hspu_parede', 'paralela', 'flexao_declinada', 'barra_fixa_lsit', 'abdominal_reto', 'tempo_run'],
      sex: ['barra_fixa', 'paralela', 'flexao', 'pistol_apoiado', 'burpees', 'mountain_climber', 'pular_corda'],
      sab: ['barra_fixa', 'flexao_diamante', 'agachamento_salto', 'abdominal_inferior', 'longao_corrida'],
      dom: ['caminhada_rapida']
    },
    crossfit: {
      default: ['polichinelos', 'power_clean', 'devil_press', 'agachamento_salto', 'barra_fixa', 'flexao', 'burpees', 'mountain_climber', 'pular_corda', 'esteira_ergometrica']
    },
    fullbody: {
      seg: ['supino_barra', 'remada_baixa_polia', 'cadeira_extensora', 'mesa_flexora', 'rosca_polia', 'triceps_pulley', 'abdominal_reto', 'corrida_zona2'],
      ter: ['corrida_joelhos_altos', 'tiros_corrida'],
      qua: ['supino_inclinado_barra', 'puxada_aberta', 'agachamento_livre', 'cadeira_adutora', 'cadeira_abdutora', 'rosca_direta_barra', 'triceps_frances', 'abdominal_inferior'],
      qui: ['flexao', 'barra_fixa', 'pistol_apoiado', 'barra_fixa_lsit', 'tempo_run'],
      sex: ['supino_declinado_barra', 'remada_articulada', 'leg_press', 'cadeira_extensora', 'rosca_martelo', 'triceps_pulley', 'abdominal_reto', 'eliptico'],
      sab: ['longao_corrida', 'flexao', 'agachamento_salto', 'burpees'],
      dom: ['caminhada_rapida']
    }
  },

  // === ABA COMPLETA DE LUTAS: BOXE, MUAY THAI & JIU-JITSU ===
  COMBAT_ARTS: {
    boxe: {
      id: 'boxe',
      name: 'Boxe',
      icon: '🥊',
      roundSec: 180,
      restSec: 60,
      rounds: 6,
      tagline: 'Guarda, footwork, combinações de golpes e rounds de 3×1 min.',
      drills: ['boxe_passos', 'boxe_sombra', 'boxe_jab', 'boxe_direto', 'boxe_cruzado', 'boxe_gancho', 'boxe_socos', 'pular_corda'],
      clipIds: ['pular_corda_forma', 'pular_corda_aquecimento'],
      roundsPlan: [
        { id: 'bx_r1', title: 'Round 1 (3 min) — Aquecimento & Footwork', desc: 'Pular corda + passos de boxeador + movimentação sem cruzar os pés' },
        { id: 'bx_r2', title: 'Round 2 (3 min) — Sombra: Jab (1) e 1-2', desc: 'Foco em distância, retorno rápido da mão no queixo e giro de quadril' },
        { id: 'bx_r3', title: 'Round 3 (3 min) — Combos 1-2-3 + Esquiva', desc: 'Jab + Direto + Cruzado + esquiva lateral (slip) ou pêndulo' },
        { id: 'bx_r4', title: 'Round 4 (3 min) — Saco / Sombra Potência', desc: 'Sequências curtas explosivas (1-2-Gancho-Cruzado) na linha de cintura e cabeça' },
        { id: 'bx_r5', title: 'Round 5 (3 min) — Defesa & Contra-Golpe', desc: 'Bloqueio fechado + passo atrás + contra-ataque imediato de direto/cruzado' },
        { id: 'bx_r6', title: 'Round 6 (3 min) — Burnout + Core', desc: '30s socos rápidos + 30s movimentação (×3) + 2 min de prancha/abdominal' }
      ],
      techniques: [
        { id: 'bx_t1', name: 'Base equilibrada, queixo colado e guarda alta' },
        { id: 'bx_t2', name: 'Jab rápido estalado sem telegrafar' },
        { id: 'bx_t3', name: 'Direto (Cross) girando pé de trás e quadril' },
        { id: 'bx_t4', name: 'Cruzado (Hook) curto com cotovelo a 90°' },
        { id: 'bx_t5', name: 'Gancho (Uppercut) impulsionado pelas pernas' },
        { id: 'bx_t6', name: 'Esquiva lateral (Slip) e Pêndulo (Bob & Weave)' },
        { id: 'bx_t7', name: 'Combo 1-2-3-2 fluido saindo do ângulo' }
      ],
      videos: [
        { title: 'Fundamentos do Boxe: Base, Guarda e Postura', channel: 'Aula Técnica', url: 'https://www.youtube.com/results?search_query=boxe+iniciante+base+guarda+movimentacao+aula' },
        { title: 'Como Bater Jab, Direto, Cruzado e Gancho', channel: 'Golpes Básicos', url: 'https://www.youtube.com/results?search_query=como+bater+jab+direto+cruzado+gancho+boxe' },
        { title: 'Treino Guiado de Boxe Sombra (15 min)', channel: 'Treino em Casa', url: 'https://www.youtube.com/results?search_query=treino+boxe+sombra+guiado+rounds+portugues' },
        { title: 'Esquivas, Pêndulo e Defesa no Boxe', channel: 'Defesa', url: 'https://www.youtube.com/results?search_query=esquiva+pendulo+defesa+boxe+treino' },
        { title: 'Melhores Combinações no Saco de Pancada', channel: 'Saco & Potência', url: 'https://www.youtube.com/results?search_query=combinacoes+boxe+saco+de+pancada+treino' }
      ]
    },
    muaythai: {
      id: 'muaythai',
      name: 'Muay Thai',
      icon: '🦵',
      roundSec: 180,
      restSec: 60,
      rounds: 5,
      tagline: 'A arte das 8 armas: socos, chutes, joelhos, cotovelos e clinch.',
      drills: ['muay_chute_gancho', 'boxe_sombra', 'boxe_socos', 'corrida_joelhos_altos', 'pular_corda', 'burpees'],
      clipIds: ['pombo', 'flexor_quadril_pe', 'pular_corda_forma'],
      roundsPlan: [
        { id: 'mt_r1', title: 'Round 1 (3 min) — Corda + Base Thai & Marcha', desc: 'Ritmo Thai leve nos pés + soltura de quadril para chutes altos' },
        { id: 'mt_r2', title: 'Round 2 (3 min) — Sombra 8 Armas', desc: 'Alternar socos, teeps (chute frontal), joelhadas e cotovelos curtos' },
        { id: 'mt_r3', title: 'Round 3 (3 min) — Combos Mão + Chute', desc: 'Jab + Direto + Low Kick / Jab + Cruzado + Chute Circular na costela' },
        { id: 'mt_r4', title: 'Round 4 (3 min) — Clinch, Joelhos & Bloqueio', desc: 'Simulação de clinch com joelhadas fortes + elevação de bloqueio (Check)' },
        { id: 'mt_r5', title: 'Round 5 (3 min) — Sparring Técnico / Saco Forte', desc: 'Sequências de 4 golpes + 10 chutes alternados rápidos ao final do round' }
      ],
      techniques: [
        { id: 'mt_t1', name: 'Base alta Thai e guarda protegendo têmporas' },
        { id: 'mt_t2', name: 'Teep (Chute frontal) com perna da frente e de trás' },
        { id: 'mt_t3', name: 'Chute Circular (Low/Middle Kick) girando o pé de apoio' },
        { id: 'mt_t4', name: 'Bloqueio de canela (Check) com cotovelo fechado no joelho' },
        { id: 'mt_t5', name: 'Joelhada direta e lateral com projeção de quadril' },
        { id: 'mt_t6', name: 'Cotovelada horizontal e descendente na curta distância' },
        { id: 'mt_t7', name: 'Combo Jab-Direto-Cruzado + Low Kick pesado' }
      ],
      videos: [
        { title: 'Fundamentos do Muay Thai: Base, Guarda e Marcha', channel: 'Aula Técnica', url: 'https://www.youtube.com/results?search_query=muay+thai+iniciante+base+guarda+tecnica' },
        { title: 'Como Chutar Forte no Muay Thai (Low e Middle Kick)', channel: 'Chutes', url: 'https://www.youtube.com/results?search_query=como+chutar+muay+thai+low+kick+middle+kick+tecnica' },
        { title: 'Teep (Chute Frontal) e Controle de Distância', channel: 'Distância', url: 'https://www.youtube.com/results?search_query=teep+chute+frontal+muay+thai+como+fazer' },
        { title: 'Clinch, Joelhadas e Cotoveladas no Muay Thai', channel: 'Curta Distância', url: 'https://www.youtube.com/results?search_query=clinch+joelhada+cotovelada+muay+thai+aula' },
        { title: 'Treino Completo de Sombra Muay Thai (5 Rounds)', channel: 'Treino Guiado', url: 'https://www.youtube.com/results?search_query=treino+sombra+muay+thai+5+rounds+em+casa' }
      ]
    },
    jiujitsu: {
      id: 'jiujitsu',
      name: 'Jiu-Jitsu',
      icon: '🥋',
      roundSec: 300,
      restSec: 60,
      rounds: 5,
      tagline: 'Drills de solo, mapa de posições, pegada e rolas de 5×1 min.',
      drills: ['quadril_90_90', 'postura_sapo', 'rotacao_espinhal', 'barra_fixa', 'barra_fixa_lsit', 'abdominal_inferior'],
      clipIds: ['pombo', 'happy_baby', 'bridge_yoga', 'limpadores_parabrisa'],
      roundsPlan: [
        { id: 'bjj_r1', title: 'Bloco 1 (8 min) — Aquecimento de Tatame Solo', desc: 'Fuga de quadril (camarão) ida/volta + Ponte/Upa + Levantada técnica' },
        { id: 'bjj_r2', title: 'Bloco 2 (10 min) — Drills de Posição & Transição', desc: 'Repetições limpas de passagem de guarda ou raspagem da semana (20× cada lado)' },
        { id: 'bjj_r3', title: 'Bloco 3 (3×3 min) — Rolas Específicos (Posicional)', desc: 'Começar sempre na Guarda Fechada ou 100kg: quem passa/raspa reinicia' },
        { id: 'bjj_r4', title: 'Bloco 4 (5×5 min) — Rolas Livres (Sparring)', desc: '5 rolas de 5 min com 1 min de descanso focando em respiração e postura' },
        { id: 'bjj_r5', title: 'Bloco 5 (10 min) — Descompressão Lombar & Quadril', desc: 'MP4 Bebê Feliz + Pombo + Ponte (previne lesões de lombar e joelho!)' }
      ],
      techniques: [
        { id: 'bjj_t1', name: 'Fuga de quadril (Camarão / Shrimp) dos dois lados' },
        { id: 'bjj_t2', name: 'Levantada técnica protegendo o rosto' },
        { id: 'bjj_t3', name: 'Escape da Montada (Upa + Reposição cotovelo-joelho)' },
        { id: 'bjj_t4', name: 'Raspagem Tesoura e Pêndulo na Guarda Fechada' },
        { id: 'bjj_t5', name: 'Passagem Toreando e Passagem de Pressão (Over-Under)' },
        { id: 'bjj_t6', name: 'Estabilização nos 100 kg e Controle da Montada' },
        { id: 'bjj_t7', name: 'Pegada das Costas (Ganchos/Seatbelt) + Mata-Leão' },
        { id: 'bjj_t8', name: 'Defesas básicas: Armlock, Triângulo e Guilhotina' }
      ],
      videos: [
        { title: '📘 Livro Gracie Jiu-Jitsu (Helio Gracie — Seu Drive)', channel: 'PDF Completo (317 pág.)', url: 'https://drive.google.com/file/d/1cn92yRy86HilxTRsB4Co8dDgNyFsIwvr/view' },
        { title: 'Drills Solo de Jiu-Jitsu (Fuga de Quadril, Upa e Levantada)', channel: 'Solo em Casa', url: 'https://www.youtube.com/results?search_query=drills+solo+jiu+jitsu+fuga+de+quadril+levantada+tecnica' },
        { title: '3 Raspagens Essenciais da Guarda Fechada', channel: 'Guarda', url: 'https://www.youtube.com/results?search_query=raspagens+guarda+fechada+jiu+jitsu+basico' },
        { title: 'Passagens de Guarda Fundamentais (Toreando & Pressão)', channel: 'Passagem', url: 'https://www.youtube.com/results?search_query=passagem+de+guarda+basica+jiu+jitsu+toreando' },
        { title: 'Escapes de Montada e 100 kg no Jiu-Jitsu', channel: 'Defesa', url: 'https://www.youtube.com/results?search_query=saida+montada+100kg+jiu+jitsu+upa+fuga+quadril' },
        { title: 'Estratégia para Rolas e Sparring (Respiração e Postura)', channel: 'Rolas / Sparring', url: 'https://www.youtube.com/results?search_query=dicas+para+rolas+sparring+jiu+jitsu+iniciante' }
      ]
    }
  }
};
