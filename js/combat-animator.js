// HybridFit — 60 FPS Biomechanical Combat Animation Engine (Canvas 2D)
// Articulated anatomical fighters for Boxe (7), Muay Thai (7) & Gracie Jiu-Jitsu (7 — with 2-fighter grappling)
(() => {
  'use strict';

  const STAGE_W = 400;
  const STAGE_H = 300;
  const FLOOR_Y = 262;

  // ===== Math & Easing Helpers =====
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const EASINGS = {
    linear: (t) => t,
    smooth: (t) => t * t * (3 - 2 * t),
    snap: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -9 * t)),
    powerIn: (t) => t * t * t,
    backOut: (t) => {
      const c1 = 1.4;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
  };

  function lerpPt(p1, p2, t) {
    return [lerp(p1[0], p2[0], t), lerp(p1[1], p2[1], t)];
  }

  function lerpPose(a, b, t) {
    const out = {};
    const joints = [
      'hip', 'chest', 'head',
      'lSh', 'lEl', 'lHa',
      'rSh', 'rEl', 'rHa',
      'lHp', 'lKn', 'lFt',
      'rHp', 'rKn', 'rFt'
    ];
    for (let i = 0; i < joints.length; i++) {
      const k = joints[i];
      out[k] = lerpPt(a[k], b[k], t);
    }
    out.twist = lerp(a.twist || 0, b.twist || 0, t);
    out.pivotFoot = b.pivotFoot || a.pivotFoot || null;
    return out;
  }

  // Helper to construct a standing orthodox fighter pose around a base (cx, cy) with clean offsets
  // Facing RIGHT (+X). Lead side = Left (front), Rear side = Right (back)
  function standingPose(o = {}) {
    const cx = o.cx !== undefined ? o.cx : 185;
    const dy = o.dy || 0; // crouch offset (+ lowers body)
    const lean = o.lean || 0; // forward lean (+X)
    const hipY = 176 + dy;
    const chestY = 122 + dy + Math.abs(lean) * 0.14;
    const headY = 92 + dy + Math.abs(lean) * 0.18;
    const hipX = cx + lean * 0.35;
    const chestX = cx + 6 + lean;
    const headX = cx + 10 + lean * 1.15;

    return {
      hip: o.hip || [hipX, hipY],
      chest: o.chest || [chestX, chestY],
      head: o.head || [headX, headY],
      // Lead (front/left) arm — higher guard by default
      lSh: o.lSh || [chestX + 10, chestY + 2],
      lEl: o.lEl || [chestX + 26, chestY + 26],
      lHa: o.lHa || [chestX + 40, headY + 12],
      // Rear (back/right) arm — tight to chin
      rSh: o.rSh || [chestX - 10, chestY + 3],
      rEl: o.rEl || [chestX + 4, chestY + 28],
      rHa: o.rHa || [chestX + 22, headY + 14],
      // Lead (front/left) leg
      lHp: o.lHp || [hipX + 8, hipY + 4],
      lKn: o.lKn || [hipX + 26, hipY + 42 - dy * 0.35],
      lFt: o.lFt || [cx + 34, FLOOR_Y],
      // Rear (back/right) leg
      rHp: o.rHp || [hipX - 10, hipY + 4],
      rKn: o.rKn || [hipX - 24, hipY + 42 - dy * 0.35],
      rFt: o.rFt || [cx - 34, FLOOR_Y],
      twist: o.twist || 0,
      pivotFoot: o.pivotFoot || null
    };
  }

  // ===== 21 PROFESSIONAL BIOMECHANICAL ANIMATIONS =====
  const BOXE_BASE = standingPose({ cx: 175 });
  const MT_BASE = standingPose({
    cx: 172,
    dy: -4,
    lHa: [216, 94],
    rHa: [198, 96],
    lEl: [204, 134],
    rEl: [184, 136],
    lFt: [202, FLOOR_Y],
    rFt: [144, FLOOR_Y]
  });

  const ANIMATIONS_LIST = [
    // =========================================================================
    // BOXE (7 ANIMAÇÕES BIOMECÂNICAS)
    // =========================================================================
    {
      id: 'anim_boxe_jab',
      art: 'boxe',
      title: 'Jab Rápido + Passo (1)',
      subtitle: 'Snap de distância • Ombro protege o queixo',
      duration: 1.55,
      difficulty: 'Fundamental',
      muscles: 'Deltóide Anterior • Tríceps • Core • Panturrilha',
      trailJoint: 'lHa',
      trailColor: '#fb7185',
      cues: [
        '1. Passo curto com o pé da frente simultâneo à saída do punho (sem telegrafar).',
        '2. Gire o punho 90° no impacto (polegar para baixo) e cole o ombro esquerdo no queixo.',
        '3. Mão direita permanece travada protegendo o rosto durante todo o golpe.',
        '4. Retorne a mão em linha reta mais rápido do que saiu.'
      ],
      ytQuery: 'como bater jab perfeito boxe tecnica passo biomecanica',
      phases: [
        { t: 0.0, label: '1. Guarda Base' },
        { t: 0.25, label: '2. Passo + Extensão' },
        { t: 0.45, label: '3. Impacto Snap' },
        { t: 0.68, label: '4. Retorno Rápido' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: BOXE_BASE },
        {
          t: 0.28, ease: 'snap',
          p1: standingPose({
            cx: 194, dy: 4, lean: 14, twist: 0.35,
            lSh: [222, 126], lEl: [262, 118], lHa: [306, 110],
            rSh: [194, 129], rEl: [208, 152], rHa: [222, 108],
            lKn: [232, 218], lFt: [246, FLOOR_Y],
            rKn: [176, 222], rFt: [152, FLOOR_Y],
            pivotFoot: 'l'
          }),
          impact: { x: 312, y: 110, r: 22, label: 'SNAP!' },
          vectors: [
            { from: [152, 255], to: [246, 255], label: 'Impulso' },
            { from: [222, 126], to: [306, 110], label: 'Linha Reta' }
          ]
        },
        {
          t: 0.48, ease: 'smooth',
          p1: standingPose({
            cx: 192, dy: 4, lean: 12, twist: 0.3,
            lSh: [220, 126], lEl: [258, 118], lHa: [302, 110],
            rSh: [192, 129], rEl: [206, 152], rHa: [220, 108],
            lKn: [230, 218], lFt: [244, FLOOR_Y],
            rKn: [174, 222], rFt: [150, FLOOR_Y]
          })
        },
        { t: 0.78, ease: 'smooth', p1: BOXE_BASE },
        { t: 1.0, ease: 'linear', p1: BOXE_BASE }
      ]
    },

    {
      id: 'anim_boxe_jab_direto',
      art: 'boxe',
      title: 'Combo 1-2 (Jab + Direto com Pivô)',
      subtitle: 'Cadeia cinética completa: Pé → Quadril → Ombro → Punho',
      duration: 2.1,
      difficulty: 'Fundamental',
      muscles: 'Glúteo • Oblíquos • Peitoral • Tríceps • Panturrilha',
      trailJoint: 'rHa',
      trailColor: '#f43f5e',
      cues: [
        '1. Abra a distância com um Jab rápido enquanto carrega o quadril.',
        '2. Gire o pé de trás como se apagasse um cigarro no chão (pivô real).',
        '3. Transfira a energia do solo → quadril → tronco → ombro → direto reto.',
        '4. No impacto do direto, a mão esquerda já voltou para proteger o queixo!'
      ],
      ytQuery: 'combinacao jab direto boxe giro de quadril pivo tecnica',
      phases: [
        { t: 0.0, label: '1. Base' },
        { t: 0.22, label: '2. Jab (1)' },
        { t: 0.50, label: '3. Pivô + Direto (2)' },
        { t: 0.78, label: '4. Recuperação' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: BOXE_BASE },
        {
          t: 0.24, ease: 'snap',
          p1: standingPose({
            cx: 188, dy: 3, lean: 12, twist: 0.3,
            lSh: [216, 125], lEl: [255, 118], lHa: [298, 110],
            rSh: [188, 128], rEl: [200, 152], rHa: [214, 108],
            lKn: [224, 218], lFt: [236, FLOOR_Y],
            rKn: [168, 222], rFt: [148, FLOOR_Y]
          }),
          impact: { x: 304, y: 110, r: 16, label: '1. JAB' }
        },
        {
          t: 0.52, ease: 'snap',
          p1: standingPose({
            cx: 196, dy: 7, lean: 22, twist: -0.75,
            lSh: [204, 130], lEl: [210, 154], lHa: [224, 112],
            rSh: [226, 124], rEl: [272, 118], rHa: [322, 112],
            lKn: [234, 218], lFt: [242, FLOOR_Y],
            rKn: [188, 226], rFt: [154, FLOOR_Y - 6],
            pivotFoot: 'r'
          }),
          impact: { x: 328, y: 112, r: 28, label: '2. DIRETO!' },
          vectors: [
            { from: [154, 256], to: [204, 182], label: 'Pivô Pé→Quadril' },
            { from: [226, 124], to: [322, 112], label: 'Potência' }
          ]
        },
        {
          t: 0.70, ease: 'smooth',
          p1: standingPose({
            cx: 192, dy: 6, lean: 18, twist: -0.6,
            lSh: [202, 130], lEl: [208, 154], lHa: [222, 112],
            rSh: [222, 124], rEl: [266, 118], rHa: [314, 112],
            lKn: [230, 218], lFt: [240, FLOOR_Y],
            rKn: [184, 225], rFt: [152, FLOOR_Y - 4]
          })
        },
        { t: 0.90, ease: 'smooth', p1: BOXE_BASE },
        { t: 1.0, ease: 'linear', p1: BOXE_BASE }
      ]
    },

    {
      id: 'anim_boxe_cruzado',
      art: 'boxe',
      title: 'Cruzado / Hook Frontal (3)',
      subtitle: 'Cotovelo a 90° • Transferência de peso + pivô frontal',
      duration: 1.9,
      difficulty: 'Intermediário',
      muscles: 'Oblíquos • Peitoral • Deltóide • Quadril',
      trailJoint: 'lHa',
      trailColor: '#fb923c',
      cues: [
        '1. Carregue levemente o peso na perna da frente (sem abrir o cotovelo demais).',
        '2. Gire o pé da frente e transfira o peso para a perna de trás enquanto o tronco roda.',
        '3. Mantenha antebraço paralelo ao chão e cotovelo na mesma altura do punho (90°).',
        '4. Pare o giro na linha central e retorne à guarda imediatamente.'
      ],
      ytQuery: 'como bater cruzado hook perfeito boxe tecnica',
      phases: [
        { t: 0.0, label: '1. Guarda' },
        { t: 0.25, label: '2. Carga Frontal' },
        { t: 0.52, label: '3. Arco 90° + Pivô' },
        { t: 0.80, label: '4. Guarda' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: BOXE_BASE },
        {
          t: 0.25, ease: 'smooth',
          p1: standingPose({
            cx: 184, dy: 9, lean: 14, twist: 0.45,
            lSh: [212, 132], lEl: [222, 158], lHa: [234, 124],
            rSh: [188, 134], rEl: [204, 156], rHa: [216, 114],
            lKn: [224, 220], lFt: [230, FLOOR_Y],
            rKn: [164, 224], rFt: [144, FLOOR_Y]
          })
        },
        {
          t: 0.52, ease: 'snap',
          p1: standingPose({
            cx: 174, dy: 6, lean: 6, twist: -0.8,
            lSh: [200, 126], lEl: [244, 122], lHa: [276, 114],
            rSh: [176, 130], rEl: [192, 154], rHa: [208, 110],
            lKn: [212, 222], lFt: [224, FLOOR_Y - 5],
            rKn: [156, 220], rFt: [142, FLOOR_Y],
            pivotFoot: 'l'
          }),
          impact: { x: 282, y: 114, r: 26, label: 'HOOK 90°!' },
          vectors: [
            { from: [224, 255], to: [182, 182], label: 'Pivô Frontal' },
            { from: [244, 122], to: [278, 114], label: 'Arco Horizontal' }
          ]
        },
        {
          t: 0.70, ease: 'smooth',
          p1: standingPose({
            cx: 174, dy: 6, lean: 5, twist: -0.65,
            lSh: [198, 126], lEl: [240, 122], lHa: [270, 115],
            rSh: [176, 130], rEl: [192, 154], rHa: [208, 110],
            lKn: [212, 222], lFt: [224, FLOOR_Y - 3],
            rKn: [156, 220], rFt: [142, FLOOR_Y]
          })
        },
        { t: 0.90, ease: 'smooth', p1: BOXE_BASE },
        { t: 1.0, ease: 'linear', p1: BOXE_BASE }
      ]
    },

    {
      id: 'anim_boxe_upper',
      art: 'boxe',
      title: 'Uppercut / Gancho Ascendente (6)',
      subtitle: 'Explosão das pernas • Trajetória vertical no queixo',
      duration: 1.95,
      difficulty: 'Intermediário',
      muscles: 'Quadríceps • Glúteo • Core • Bíceps • Ombro',
      trailJoint: 'rHa',
      trailColor: '#facc15',
      cues: [
        '1. Flexione os joelhos descendo o ombro de trás (nunca abaixe a mão antes da hora!).',
        '2. Estenda pernas e quadril explosivamente para cima, girando o pé de trás.',
        '3. O punho sobe com a palma voltada para você, cortando a guarda pelo centro.',
        '4. Mão esquerda colada na têmpora e retorno imediato para a base.'
      ],
      ytQuery: 'como bater uppercut gancho ascendente boxe tecnica',
      phases: [
        { t: 0.0, label: '1. Guarda' },
        { t: 0.28, label: '2. Flexão & Carga' },
        { t: 0.54, label: '3. Explosão Ascendente' },
        { t: 0.80, label: '4. Guarda' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: BOXE_BASE },
        {
          t: 0.28, ease: 'smooth',
          p1: standingPose({
            cx: 174, dy: 20, lean: 4, twist: 0.35,
            lSh: [192, 140], lEl: [204, 166], lHa: [216, 122],
            rSh: [168, 146], rEl: [182, 184], rHa: [206, 174],
            lKn: [218, 224], lFt: [216, FLOOR_Y],
            rKn: [158, 226], rFt: [142, FLOOR_Y]
          })
        },
        {
          t: 0.54, ease: 'snap',
          p1: standingPose({
            cx: 186, dy: -6, lean: 14, twist: -0.65,
            lSh: [194, 118], lEl: [204, 144], lHa: [216, 102],
            rSh: [212, 116], rEl: [242, 138], rHa: [262, 92],
            lKn: [222, 214], lFt: [222, FLOOR_Y],
            rKn: [176, 218], rFt: [148, FLOOR_Y - 8],
            pivotFoot: 'r'
          }),
          impact: { x: 264, y: 88, r: 24, label: 'UPPER!' },
          vectors: [
            { from: [168, 240], to: [198, 166], label: 'Impulso Pernas' },
            { from: [224, 162], to: [262, 92], label: 'Arco Vertical' }
          ]
        },
        {
          t: 0.72, ease: 'smooth',
          p1: standingPose({
            cx: 184, dy: -3, lean: 10, twist: -0.5,
            lSh: [192, 120], lEl: [202, 146], lHa: [214, 104],
            rSh: [208, 118], rEl: [236, 140], rHa: [256, 98],
            lKn: [220, 216], lFt: [220, FLOOR_Y],
            rKn: [174, 219], rFt: [148, FLOOR_Y - 5]
          })
        },
        { t: 0.92, ease: 'smooth', p1: BOXE_BASE },
        { t: 1.0, ease: 'linear', p1: BOXE_BASE }
      ]
    },

    {
      id: 'anim_boxe_esquiva',
      art: 'boxe',
      title: 'Esquiva Lateral (Slip Esquerda/Direita)',
      subtitle: 'Sair da linha central • Olhos no alvo • Pronta p/ contragolpe',
      duration: 2.2,
      difficulty: 'Fundamental',
      muscles: 'Oblíquos • Quadríceps • Core • Panturrilha',
      trailJoint: 'head',
      trailColor: '#38bdf8',
      cues: [
        '1. Tire a cabeça apenas alguns centímetros fora da linha central (sem inclinar demais).',
        '2. Rotacione o ombro e dobre levemente os joelhos mantendo a guarda colada no rosto.',
        '3. Nunca tire os olhos do adversário durante a esquiva.',
        '4. O peso carregado na perna da esquiva já engatilha seu contragolpe!'
      ],
      ytQuery: 'como fazer esquiva lateral slip boxe defesa tecnica',
      phases: [
        { t: 0.0, label: '1. Base Central' },
        { t: 0.28, label: '2. Slip Frente (Esq)' },
        { t: 0.56, label: '3. Slip Trás (Dir)' },
        { t: 0.84, label: '4. Retorno Base' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: BOXE_BASE },
        {
          t: 0.28, ease: 'smooth',
          p1: standingPose({
            cx: 186, dy: 14, lean: 24, twist: 0.6,
            lSh: [212, 134], lEl: [226, 158], lHa: [238, 118],
            rSh: [198, 138], rEl: [212, 162], rHa: [224, 120],
            lKn: [228, 222], lFt: [224, FLOOR_Y],
            rKn: [164, 224], rFt: [144, FLOOR_Y]
          }),
          vectors: [{ from: [185, 92], to: [220, 108], label: 'Sai da Linha' }]
        },
        {
          t: 0.56, ease: 'smooth',
          p1: standingPose({
            cx: 164, dy: 15, lean: -14, twist: -0.6,
            lSh: [174, 136], lEl: [192, 160], lHa: [204, 120],
            rSh: [154, 138], rEl: [170, 162], rHa: [184, 120],
            lKn: [208, 222], lFt: [218, FLOOR_Y],
            rKn: [146, 222], rFt: [138, FLOOR_Y]
          }),
          vectors: [{ from: [218, 108], to: [162, 110], label: 'Carrega Direto' }]
        },
        { t: 0.85, ease: 'smooth', p1: BOXE_BASE },
        { t: 1.0, ease: 'linear', p1: BOXE_BASE }
      ]
    },

    {
      id: 'anim_boxe_pendulo',
      art: 'boxe',
      title: 'Pêndulo / Bob & Weave (Movimento em U)',
      subtitle: 'Passar por baixo do cruzado dobrando os joelhos',
      duration: 2.3,
      difficulty: 'Intermediário',
      muscles: 'Quadríceps • Glúteo • Core • Mobilidade Tornozelo',
      trailJoint: 'head',
      trailColor: '#22d3ee',
      cues: [
        '1. Dobre os JOELHOS (agachamento curto), nunca curve a coluna olhando para o chão.',
        '2. Desenhe um "U" fluido passando por baixo de um cruzado imaginário.',
        '3. Mãos coladas nas têmporas durante todo o mergulho.',
        '4. Suba já em novo ângulo lateral pronto para cruzar ou uppercut!'
      ],
      ytQuery: 'pendulo bob and weave boxe como fazer defesa cruzado',
      phases: [
        { t: 0.0, label: '1. Base Alta' },
        { t: 0.30, label: '2. Mergulho (Fundo do U)' },
        { t: 0.62, label: '3. Subida em Ângulo' },
        { t: 0.86, label: '4. Guarda Pronta' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: standingPose({ cx: 162 }) },
        {
          t: 0.32, ease: 'smooth',
          p1: standingPose({
            cx: 186, dy: 42, lean: 14, twist: 0.2,
            lSh: [208, 162], lEl: [224, 184], lHa: [234, 144],
            rSh: [188, 164], rEl: [204, 186], rHa: [216, 146],
            lKn: [232, 224], lFt: [224, FLOOR_Y],
            rKn: [162, 226], rFt: [142, FLOOR_Y]
          }),
          vectors: [{ from: [172, 92], to: [206, 134], label: 'Desce nos Joelhos' }]
        },
        {
          t: 0.64, ease: 'smooth',
          p1: standingPose({
            cx: 214, dy: 4, lean: 8, twist: -0.35,
            lKn: [248, 218], lFt: [252, FLOOR_Y],
            rKn: [192, 220], rFt: [176, FLOOR_Y]
          }),
          vectors: [{ from: [206, 134], to: [228, 96], label: 'Sobe em U' }]
        },
        { t: 0.90, ease: 'smooth', p1: standingPose({ cx: 162 }) },
        { t: 1.0, ease: 'linear', p1: standingPose({ cx: 162 }) }
      ]
    },

    {
      id: 'anim_boxe_combo4',
      art: 'boxe',
      title: 'Combo Pro: 1-2-3 + Pêndulo',
      subtitle: 'Jab + Direto + Cruzado + Defesa (Sequência de Luta)',
      duration: 3.1,
      difficulty: 'Avançado',
      muscles: 'Corpo Inteiro • Potência Rotacional • Cardio Anaeróbio',
      trailJoint: 'rHa',
      trailColor: '#f43f5e',
      cues: [
        '1. Jab rápido (1) abre a guarda e mede distância.',
        '2. Direto pesado (2) gira o pé de trás e transfere o peso à frente.',
        '3. Cruzado frontal (3) aproveita o retorno do quadril com cotovelo a 90°.',
        '4. Nunca termine parado: finalize sempre com Pêndulo/Esquiva saindo da linha!'
      ],
      ytQuery: 'combinacao 1 2 3 pendulo boxe sombra profissional',
      phases: [
        { t: 0.0, label: '1. Jab (1)' },
        { t: 0.25, label: '2. Direto (2)' },
        { t: 0.50, label: '3. Cruzado (3)' },
        { t: 0.74, label: '4. Pêndulo Saída' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: BOXE_BASE },
        {
          t: 0.18, ease: 'snap',
          p1: standingPose({
            cx: 186, dy: 3, lean: 12, twist: 0.3,
            lSh: [214, 125], lEl: [252, 118], lHa: [294, 110],
            rSh: [186, 128], rEl: [198, 152], rHa: [212, 108]
          }),
          impact: { x: 300, y: 110, r: 15, label: '1' }
        },
        {
          t: 0.38, ease: 'snap',
          p1: standingPose({
            cx: 194, dy: 7, lean: 22, twist: -0.75,
            lSh: [202, 130], lEl: [208, 154], lHa: [222, 112],
            rSh: [224, 124], rEl: [270, 118], rHa: [318, 112],
            rFt: [154, FLOOR_Y - 6], pivotFoot: 'r'
          }),
          impact: { x: 324, y: 112, r: 24, label: '2' }
        },
        {
          t: 0.60, ease: 'snap',
          p1: standingPose({
            cx: 184, dy: 6, lean: 8, twist: -0.8,
            lSh: [208, 126], lEl: [252, 122], lHa: [284, 114],
            rSh: [182, 130], rEl: [198, 154], rHa: [214, 110],
            lFt: [232, FLOOR_Y - 5], pivotFoot: 'l'
          }),
          impact: { x: 290, y: 114, r: 25, label: '3!' }
        },
        {
          t: 0.80, ease: 'smooth',
          p1: standingPose({
            cx: 198, dy: 38, lean: 16, twist: 0.25,
            lSh: [218, 158], lEl: [234, 180], lHa: [244, 140],
            rSh: [198, 160], rEl: [214, 182], rHa: [226, 142],
            lKn: [240, 224], lFt: [236, FLOOR_Y],
            rKn: [172, 226], rFt: [152, FLOOR_Y]
          })
        },
        { t: 1.0, ease: 'smooth', p1: BOXE_BASE }
      ]
    },

    // =========================================================================
    // MUAY THAI (7 ANIMAÇÕES BIOMECÂNICAS — ARTE DAS 8 ARMAS)
    // =========================================================================
    {
      id: 'anim_mt_teep',
      art: 'muaythai',
      title: 'Teep (Chute Frontal de Controle)',
      subtitle: 'Elevação de joelho (Chamber) + projeção explosiva de quadril',
      duration: 1.9,
      difficulty: 'Fundamental',
      muscles: 'Flexores de Quadril • Glúteo • Core • Quadríceps',
      trailJoint: 'lFt',
      trailColor: '#fb923c',
      cues: [
        '1. Suba o joelho da frente bem alto primeiro (chamber) para esconder o chute.',
        '2. Empurre o QUADRIL para frente estendendo a perna com a bola do pé (não chute para cima!).',
        '3. Incline levemente o tronco para trás mantendo a mão direita colada no queixo.',
        '4. Recolha o joelho antes de pousar o pé de volta na base Thai.'
      ],
      ytQuery: 'teep chute frontal muay thai tecnica quadril',
      phases: [
        { t: 0.0, label: '1. Base Thai' },
        { t: 0.24, label: '2. Sobe Joelho' },
        { t: 0.48, label: '3. Empurra Quadril' },
        { t: 0.78, label: '4. Recolhe & Base' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: MT_BASE },
        {
          t: 0.24, ease: 'smooth',
          p1: standingPose({
            cx: 162, dy: -2, lean: -6,
            lSh: [170, 122], lEl: [188, 146], lHa: [204, 102],
            rSh: [154, 124], rEl: [170, 146], rHa: [186, 100],
            lHp: [168, 174], lKn: [208, 142], lFt: [198, 184],
            rHp: [154, 176], rKn: [154, 218], rFt: [150, FLOOR_Y]
          })
        },
        {
          t: 0.48, ease: 'snap',
          p1: standingPose({
            cx: 160, dy: -4, lean: -18, twist: 0.25,
            lSh: [156, 122], lEl: [168, 154], lHa: [186, 172],
            rSh: [142, 122], rEl: [158, 144], rHa: [172, 98],
            lHp: [172, 172], lKn: [228, 160], lFt: [292, 152],
            rHp: [152, 174], rKn: [152, 216], rFt: [146, FLOOR_Y - 4]
          }),
          impact: { x: 298, y: 152, r: 24, label: 'TEEP!' },
          vectors: [
            { from: [172, 172], to: [292, 152], label: 'Empurra Quadril' }
          ]
        },
        {
          t: 0.70, ease: 'smooth',
          p1: standingPose({
            cx: 162, dy: -2, lean: -6,
            lHp: [168, 174], lKn: [208, 144], lFt: [198, 188],
            rHp: [154, 176], rKn: [154, 218], rFt: [150, FLOOR_Y]
          })
        },
        { t: 0.92, ease: 'smooth', p1: MT_BASE },
        { t: 1.0, ease: 'linear', p1: MT_BASE }
      ]
    },

    {
      id: 'anim_mt_lowkick',
      art: 'muaythai',
      title: 'Low Kick (Chute Circular Baixo)',
      subtitle: 'Passo 45° + giro total de quadril + corte com a canela na coxa',
      duration: 2.0,
      difficulty: 'Fundamental',
      muscles: 'Quadril • Oblíquos • Glúteo • Quadríceps • Panturrilha',
      trailJoint: 'rFt',
      trailColor: '#f43f5e',
      cues: [
        '1. Dê um passo diagonal 45° com o pé da frente abrindo o quadril para fora.',
        '2. Suba na ponta do pé de apoio e gire o quadril completamente ("virando a bacia").',
        '3. Acerte com a parte inferior da CANELA (não com o peito do pé) em ângulo descendente.',
        '4. Chicoteie o braço direito para baixo/trás gerando torque, mantendo a mão esquerda alta.'
      ],
      ytQuery: 'como dar low kick forte muay thai giro quadril canela',
      phases: [
        { t: 0.0, label: '1. Base Thai' },
        { t: 0.24, label: '2. Passo 45°' },
        { t: 0.50, label: '3. Giro & Canela' },
        { t: 0.80, label: '4. Retorno Base' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: MT_BASE },
        {
          t: 0.24, ease: 'smooth',
          p1: standingPose({
            cx: 184, dy: 4, lean: 6, twist: 0.3,
            lKn: [212, 218], lFt: [218, FLOOR_Y],
            rKn: [158, 220], rFt: [146, FLOOR_Y]
          })
        },
        {
          t: 0.50, ease: 'snap',
          p1: standingPose({
            cx: 186, dy: 0, lean: -14, twist: -0.9,
            lSh: [182, 122], lEl: [198, 142], lHa: [210, 98],
            rSh: [172, 126], rEl: [148, 158], rHa: [132, 192],
            lHp: [186, 174], lKn: [188, 216], lFt: [186, FLOOR_Y - 6],
            rHp: [196, 176], rKn: [246, 194], rFt: [298, 206],
            pivotFoot: 'l'
          }),
          impact: { x: 290, y: 204, r: 26, label: 'LOW KICK!' },
          vectors: [
            { from: [186, 254], to: [196, 176], label: 'Pivô 180°' },
            { from: [246, 194], to: [298, 206], label: 'Impacto Canela' }
          ]
        },
        {
          t: 0.72, ease: 'smooth',
          p1: standingPose({
            cx: 182, dy: 2, lean: -6, twist: -0.45,
            lHp: [184, 174], lKn: [188, 216], lFt: [186, FLOOR_Y - 2],
            rHp: [188, 176], rKn: [224, 204], rFt: [244, 232]
          })
        },
        { t: 0.92, ease: 'smooth', p1: MT_BASE },
        { t: 1.0, ease: 'linear', p1: MT_BASE }
      ]
    },

    {
      id: 'anim_mt_highkick',
      art: 'muaythai',
      title: 'Chute Circular Médio/Alto (Roundhouse)',
      subtitle: 'Pivô máximo na ponta do pé + chicote de quadril na costela/cabeça',
      duration: 2.15,
      difficulty: 'Intermediário',
      muscles: 'Flexores Quadril • Glúteo Médio • Oblíquos • Panturrilha',
      trailJoint: 'rFt',
      trailColor: '#ec4899',
      cues: [
        '1. Abra o pé de apoio a 45°–90° e suba na meia-ponta para girar livre sem forçar o joelho.',
        '2. Lance a perna relaxada como um chicote, virando totalmente o quadril no ponto de impacto.',
        '3. Mão direita desce em arco para contrabalancear enquanto a esquerda blinda o rosto.',
        '4. Recolha rápido sem perder o equilíbrio e retorne à base.'
      ],
      ytQuery: 'chute circular alto medio muay thai roundhouse kick tecnica',
      phases: [
        { t: 0.0, label: '1. Base Thai' },
        { t: 0.25, label: '2. Abertura & Pivô' },
        { t: 0.50, label: '3. Chicote Alto' },
        { t: 0.80, label: '4. Retorno' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: MT_BASE },
        {
          t: 0.25, ease: 'smooth',
          p1: standingPose({
            cx: 178, dy: 2, lean: -4,
            lKn: [204, 216], lFt: [204, FLOOR_Y],
            rHp: [176, 178], rKn: [212, 168], rFt: [196, 212]
          })
        },
        {
          t: 0.50, ease: 'snap',
          p1: standingPose({
            cx: 176, dy: -2, lean: -28, twist: -0.95,
            lSh: [162, 126], lEl: [178, 144], lHa: [192, 102],
            rSh: [152, 132], rEl: [128, 166], rHa: [112, 200],
            lHp: [174, 172], lKn: [176, 216], lFt: [174, FLOOR_Y - 8],
            rHp: [188, 168], rKn: [238, 136], rFt: [294, 104],
            pivotFoot: 'l'
          }),
          impact: { x: 292, y: 106, r: 28, label: 'ROUNDHOUSE!' },
          vectors: [
            { from: [174, 252], to: [188, 168], label: 'Giro Completo' },
            { from: [238, 136], to: [294, 104], label: 'Canela Alta' }
          ]
        },
        {
          t: 0.72, ease: 'smooth',
          p1: standingPose({
            cx: 174, dy: 0, lean: -12, twist: -0.45,
            lHp: [176, 174], lKn: [180, 216], lFt: [178, FLOOR_Y - 2],
            rHp: [182, 174], rKn: [222, 178], rFt: [242, 216]
          })
        },
        { t: 0.92, ease: 'smooth', p1: MT_BASE },
        { t: 1.0, ease: 'linear', p1: MT_BASE }
      ]
    },

    {
      id: 'anim_mt_joelhada',
      art: 'muaythai',
      title: 'Joelhada Frontal no Clinch (Khao Trong)',
      subtitle: 'Puxada de nuca + projeção horizontal do quadril + pé em ponta',
      duration: 1.85,
      difficulty: 'Fundamental',
      muscles: 'Glúteo • Core • Flexores Quadril • Dorsais (Puxada)',
      trailJoint: 'rKn',
      trailColor: '#fb923c',
      cues: [
        '1. Domine o clinch puxando a nuca do oponente para baixo em direção ao seu joelho.',
        '2. Suba na ponta do pé de apoio e PROJETE O QUADRIL para frente (não só dobre o joelho!).',
        '3. Aponte os dedos do pé da perna que ataca para baixo para travar e afiar o joelho.',
        '4. Incline os ombros ligeiramente para trás gerando alavanca máxima.'
      ],
      ytQuery: 'joelhada frontal clinch muay thai khao trong tecnica',
      phases: [
        { t: 0.0, label: '1. Pegada Clinch' },
        { t: 0.25, label: '2. Puxada Nuca' },
        { t: 0.52, label: '3. Projeção Joelho' },
        { t: 0.82, label: '4. Base' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          p1: standingPose({
            cx: 176, dy: -2, lean: 8,
            lSh: [190, 122], lEl: [222, 124], lHa: [248, 108],
            rSh: [178, 124], rEl: [212, 126], rHa: [244, 112],
            lFt: [204, FLOOR_Y], rFt: [148, FLOOR_Y]
          })
        },
        {
          t: 0.50, ease: 'snap',
          p1: standingPose({
            cx: 186, dy: -10, lean: -14, twist: -0.35,
            lSh: [178, 118], lEl: [206, 134], lHa: [226, 148],
            rSh: [168, 120], rEl: [198, 138], rHa: [222, 152],
            lHp: [182, 168], lKn: [184, 214], lFt: [180, FLOOR_Y - 10],
            rHp: [198, 166], rKn: [256, 146], rFt: [218, 200]
          }),
          impact: { x: 264, y: 144, r: 26, label: 'JOELHO!' },
          vectors: [
            { from: [248, 108], to: [224, 152], label: 'Puxada Clinch' },
            { from: [198, 166], to: [256, 146], label: 'Quadril p/ Frente' }
          ]
        },
        {
          t: 0.72, ease: 'smooth',
          p1: standingPose({
            cx: 184, dy: -6, lean: -8,
            lHp: [182, 170], lKn: [186, 216], lFt: [182, FLOOR_Y - 6],
            rHp: [194, 170], rKn: [240, 160], rFt: [206, 212]
          })
        },
        {
          t: 1.0, ease: 'smooth',
          p1: standingPose({
            cx: 176, dy: -2, lean: 8,
            lSh: [190, 122], lEl: [222, 124], lHa: [248, 108],
            rSh: [178, 124], rEl: [212, 126], rHa: [244, 112],
            lFt: [204, FLOOR_Y], rFt: [148, FLOOR_Y]
          })
        }
      ]
    },

    {
      id: 'anim_mt_cotovelada',
      art: 'muaythai',
      title: 'Cotovelada Horizontal (Sok Ti)',
      subtitle: 'Entrada curta + giro explosivo de quadril + lâmina do cotovelo',
      duration: 1.85,
      difficulty: 'Intermediário',
      muscles: 'Oblíquos • Deltóide • Peitoral • Trapézio',
      trailJoint: 'rEl',
      trailColor: '#f43f5e',
      cues: [
        '1. Dê um passo firme para dentro fechando a curta distância.',
        '2. Relaxe a mão próxima ao peito e gire quadril + ombros como um chicote horizontal.',
        '3. O cotovelo corta paralelo ao chão na altura da têmpora/sobrancelha.',
        '4. Mão esquerda permanece erguida protegendo seu rosto contra contragolpes.'
      ],
      ytQuery: 'cotovelada horizontal muay thai sok ti tecnica curta distancia',
      phases: [
        { t: 0.0, label: '1. Base Thai' },
        { t: 0.25, label: '2. Passo Curta Distância' },
        { t: 0.52, label: '3. Corte Horizontal' },
        { t: 0.82, label: '4. Guarda' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: MT_BASE },
        {
          t: 0.24, ease: 'smooth',
          p1: standingPose({
            cx: 196, dy: 4, lean: 14, twist: 0.4,
            lSh: [218, 124], lEl: [232, 146], lHa: [244, 102],
            rSh: [192, 128], rEl: [178, 134], rHa: [198, 126],
            lKn: [232, 218], lFt: [238, FLOOR_Y],
            rKn: [176, 220], rFt: [158, FLOOR_Y]
          })
        },
        {
          t: 0.52, ease: 'snap',
          p1: standingPose({
            cx: 204, dy: 6, lean: 20, twist: -0.9,
            lSh: [204, 128], lEl: [214, 152], lHa: [228, 106],
            rSh: [230, 122], rEl: [272, 112], rHa: [236, 122],
            lKn: [240, 218], lFt: [246, FLOOR_Y],
            rKn: [192, 222], rFt: [164, FLOOR_Y - 6],
            pivotFoot: 'r'
          }),
          impact: { x: 278, y: 112, r: 24, label: 'COTOVELO!' },
          vectors: [
            { from: [190, 132], to: [272, 112], label: 'Corte Curto' }
          ]
        },
        { t: 0.88, ease: 'smooth', p1: MT_BASE },
        { t: 1.0, ease: 'linear', p1: MT_BASE }
      ]
    },

    {
      id: 'anim_mt_bloqueio',
      art: 'muaythai',
      title: 'Defesa Canela (Check) + Contragolpe',
      subtitle: 'Escudo joelho-cotovelo + resposta imediata em Low Kick',
      duration: 2.4,
      difficulty: 'Fundamental',
      muscles: 'Core • Glúteo Médio • Equilíbrio Unipodal • Quadril',
      trailJoint: 'rFt',
      trailColor: '#4ade80',
      cues: [
        '1. Suba o joelho da frente em 45° para fora, encostando o cotovelo por FORA do joelho.',
        '2. Pé flexionado (dedos para cima) ativa o tibial anterior e protege a canela.',
        '3. Assim que o pé toca o chão, responda imediatamente com Low Kick com a perna de trás!',
        '4. Defesa sem resposta cede o ritmo da luta — sempre bloqueie e devolva!'
      ],
      ytQuery: 'bloqueio de canela check muay thai contragolpe chute',
      phases: [
        { t: 0.0, label: '1. Base Thai' },
        { t: 0.28, label: '2. Escudo (Check)' },
        { t: 0.62, label: '3. Contragolpe Kick' },
        { t: 0.88, label: '4. Base' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: MT_BASE },
        {
          t: 0.28, ease: 'snap',
          p1: standingPose({
            cx: 170, dy: -2, lean: 2, twist: 0.15,
            lSh: [184, 122], lEl: [204, 146], lHa: [208, 100],
            rSh: [164, 124], rEl: [180, 148], rHa: [194, 102],
            lHp: [176, 174], lKn: [208, 150], lFt: [204, 202],
            rHp: [162, 176], rKn: [160, 218], rFt: [158, FLOOR_Y]
          }),
          impact: { x: 212, y: 176, r: 20, label: 'BLOQUEIO!' },
          vectors: [{ from: [204, 146], to: [208, 150], label: 'Fecha Escudo' }]
        },
        {
          t: 0.44, ease: 'smooth',
          p1: standingPose({ cx: 180, dy: 2, lFt: [212, FLOOR_Y], rFt: [150, FLOOR_Y] })
        },
        {
          t: 0.66, ease: 'snap',
          p1: standingPose({
            cx: 186, dy: 0, lean: -14, twist: -0.9,
            lSh: [182, 122], lEl: [198, 142], lHa: [210, 98],
            rSh: [172, 126], rEl: [148, 158], rHa: [132, 192],
            lHp: [186, 174], lKn: [188, 216], lFt: [186, FLOOR_Y - 6],
            rHp: [196, 176], rKn: [246, 194], rFt: [298, 206],
            pivotFoot: 'l'
          }),
          impact: { x: 292, y: 204, r: 25, label: 'RESPOSTA!' }
        },
        { t: 0.90, ease: 'smooth', p1: MT_BASE },
        { t: 1.0, ease: 'linear', p1: MT_BASE }
      ]
    },

    {
      id: 'anim_mt_combo',
      art: 'muaythai',
      title: 'Combo Clássico: Jab + Direto + Low Kick',
      subtitle: 'Sobe a guarda do adversário em cima e corta a base embaixo',
      duration: 2.9,
      difficulty: 'Intermediário',
      muscles: 'Corpo Inteiro • Cadeia Rotacional • Explosão',
      trailJoint: 'rFt',
      trailColor: '#f43f5e',
      cues: [
        '1. Jab + Direto altos forçam o oponente a subir a guarda e plantar o peso na perna da frente.',
        '2. No final do direto, seu peso já está posicionado no pé esquerdo — pronto para girar.',
        '3. Solte o Low Kick pesado na coxa sem pausar entre a mão e a perna.',
        '4. Volte para a base Thai com as mãos altas.'
      ],
      ytQuery: 'combinacao jab direto low kick muay thai tecnica',
      phases: [
        { t: 0.0, label: '1. Jab' },
        { t: 0.25, label: '2. Direto' },
        { t: 0.56, label: '3. Low Kick' },
        { t: 0.85, label: '4. Base' }
      ],
      keyframes: [
        { t: 0.0, ease: 'smooth', p1: MT_BASE },
        {
          t: 0.20, ease: 'snap',
          p1: standingPose({
            cx: 184, dy: 2, lean: 12, twist: 0.3,
            lSh: [212, 124], lEl: [250, 116], lHa: [292, 108],
            rSh: [184, 126], rEl: [198, 148], rHa: [212, 104]
          }),
          impact: { x: 298, y: 108, r: 15, label: 'JAB' }
        },
        {
          t: 0.40, ease: 'snap',
          p1: standingPose({
            cx: 192, dy: 5, lean: 20, twist: -0.7,
            lSh: [200, 128], lEl: [208, 150], lHa: [222, 108],
            rSh: [222, 122], rEl: [266, 116], rHa: [314, 110],
            rFt: [152, FLOOR_Y - 5], pivotFoot: 'r'
          }),
          impact: { x: 320, y: 110, r: 20, label: 'DIRETO' }
        },
        {
          t: 0.66, ease: 'snap',
          p1: standingPose({
            cx: 190, dy: 0, lean: -14, twist: -0.9,
            lSh: [186, 122], lEl: [202, 142], lHa: [214, 98],
            rSh: [176, 126], rEl: [152, 158], rHa: [136, 192],
            lHp: [190, 174], lKn: [192, 216], lFt: [190, FLOOR_Y - 6],
            rHp: [200, 176], rKn: [250, 194], rFt: [302, 206],
            pivotFoot: 'l'
          }),
          impact: { x: 296, y: 204, r: 28, label: 'LOW KICK!' }
        },
        { t: 0.90, ease: 'smooth', p1: MT_BASE },
        { t: 1.0, ease: 'linear', p1: MT_BASE }
      ]
    },

    // =========================================================================
    // JIU-JITSU BRASILEIRO (7 ANIMAÇÕES DE TATAME — COM 2 LUTADORES!)
    // Baseado no livro Gracie Jiu-Jitsu (Helio Gracie) + Fundamentos Reais
    // =========================================================================
    {
      id: 'anim_bjj_shrimp',
      art: 'jiujitsu',
      title: 'Fuga de Quadril (Camarão / Shrimp)',
      subtitle: 'O drill mais importante do Jiu-Jitsu para criar espaço e repor guarda',
      duration: 2.3,
      difficulty: 'Fundamental',
      muscles: 'Core • Glúteo • Mobilidade de Quadril • Oblíquos',
      trailJoint: 'hip',
      trailColor: '#38bdf8',
      cues: [
        '1. Deitado de costas, traga os calcanhares bem perto do glúteo e cotovelos fechados (T-Rex).',
        '2. Gire para o ombro lateral (nunca fique com as costas chapadas no tatame!).',
        '3. Empurre o chão com o pé e projete o QUADRIL para trás formando um "C" com o corpo.',
        '4. Traga o joelho de baixo no espaço criado para repor a guarda.'
      ],
      ytQuery: 'fuga de quadril camarao shrimp jiu jitsu drill solo tecnica',
      phases: [
        { t: 0.0, label: '1. Costas no Tatame' },
        { t: 0.30, label: '2. Ponte no Ombro' },
        { t: 0.62, label: '3. Fuga do Quadril' },
        { t: 0.88, label: '4. Recolhe Guarda' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [142, 244], hip: [204, 248],
            lSh: [140, 242], lEl: [158, 224], lHa: [176, 212],
            rSh: [146, 248], rEl: [168, 232], rHa: [188, 218],
            lHp: [204, 246], lKn: [238, 206], lFt: [256, FLOOR_Y],
            rHp: [204, 250], rKn: [248, 214], rFt: [268, FLOOR_Y],
            twist: 0
          }
        },
        {
          t: 0.32, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [142, 240], hip: [202, 218],
            lSh: [140, 238], lEl: [164, 218], lHa: [194, 202],
            rSh: [146, 244], rEl: [172, 226], rHa: [204, 210],
            lHp: [202, 216], lKn: [240, 198], lFt: [258, FLOOR_Y],
            rHp: [202, 220], rKn: [250, 206], rFt: [272, FLOOR_Y],
            twist: 0.4
          },
          vectors: [{ from: [204, 248], to: [202, 212], label: 'Ponte Lateral' }]
        },
        {
          t: 0.64, ease: 'snap',
          p1: {
            head: [112, 240], chest: [142, 238], hip: [156, 246],
            lSh: [144, 234], lEl: [178, 212], lHa: [212, 202],
            rSh: [148, 242], rEl: [184, 222], rHa: [218, 212],
            lHp: [156, 244], lKn: [212, 224], lFt: [258, FLOOR_Y],
            rHp: [156, 248], rKn: [224, 236], rFt: [276, FLOOR_Y],
            twist: 0.7
          },
          impact: { x: 156, y: 244, r: 22, label: 'ESPAÇO!' },
          vectors: [
            { from: [202, 218], to: [152, 246], label: 'Quadril p/ Trás' },
            { from: [178, 212], to: [216, 202], label: 'Escudo Braços' }
          ]
        },
        {
          t: 1.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [142, 244], hip: [204, 248],
            lSh: [140, 242], lEl: [158, 224], lHa: [176, 212],
            rSh: [146, 248], rEl: [168, 232], rHa: [188, 218],
            lHp: [204, 246], lKn: [238, 206], lFt: [256, FLOOR_Y],
            rHp: [204, 250], rKn: [248, 214], rFt: [268, FLOOR_Y],
            twist: 0
          }
        }
      ]
    },

    {
      id: 'anim_bjj_upa',
      art: 'jiujitsu',
      title: 'Saída da Montada — Barrigada (Upa Gracie)',
      subtitle: '2 Lutadores • Prende braço e pé → Ponte explosiva → Inverte por cima',
      duration: 2.8,
      difficulty: 'Fundamental',
      muscles: 'Glúteo • Lombar • Core • Quadríceps',
      trailJoint: 'hip',
      trailColor: '#4ade80',
      cues: [
        '1. Domine UM braço do adversário colando no seu peito (tira o apoio lateral dele).',
        '2. Trave o pé do mesmo lado com o seu pé para impedir a base.',
        '3. Exploda o QUADRIL bem alto para cima (Upa / Barrigada) olhando por cima do ombro.',
        '4. Gire completamente caindo por cima com postura dentro da guarda do adversário!'
      ],
      ytQuery: 'saida da montada barrigada upa gracie jiu jitsu',
      phases: [
        { t: 0.0, label: '1. Montada (Prende)' },
        { t: 0.30, label: '2. Ponte Explosiva (Upa)' },
        { t: 0.62, label: '3. Inversão Total' },
        { t: 0.86, label: '4. Por Cima na Guarda' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          // P1 (Azul) embaixo na montada; P2 (Escuro) montado por cima
          p1: {
            head: [122, 242], chest: [158, 246], hip: [216, 248],
            lSh: [158, 244], lEl: [184, 224], lHa: [198, 204],
            rSh: [162, 248], rEl: [190, 226], rHa: [202, 208],
            lHp: [216, 246], lKn: [250, 206], lFt: [266, FLOOR_Y],
            rHp: [216, 250], rKn: [258, 212], rFt: [274, FLOOR_Y]
          },
          p2: {
            head: [188, 128], chest: [196, 158], hip: [216, 212],
            lSh: [192, 160], lEl: [194, 190], lHa: [196, 214],
            rSh: [204, 162], rEl: [176, 198], rHa: [166, 236],
            lHp: [212, 212], lKn: [212, 252], lFt: [258, FLOOR_Y],
            rHp: [220, 216], rKn: [222, 256], rFt: [268, FLOOR_Y]
          }
        },
        {
          t: 0.34, ease: 'snap',
          p1: {
            head: [124, 244], chest: [160, 232], hip: [218, 196],
            lSh: [162, 228], lEl: [186, 202], lHa: [202, 182],
            rSh: [166, 234], rEl: [192, 206], rHa: [206, 186],
            lHp: [218, 194], lKn: [254, 198], lFt: [266, FLOOR_Y],
            rHp: [218, 198], rKn: [260, 204], rFt: [274, FLOOR_Y]
          },
          p2: {
            head: [152, 114], chest: [174, 140], hip: [214, 174],
            lSh: [172, 144], lEl: [188, 172], lHa: [200, 186],
            rSh: [180, 144], rEl: [164, 174], rHa: [158, 204],
            lHp: [210, 174], lKn: [222, 218], lFt: [260, 248],
            rHp: [218, 178], rKn: [230, 222], rFt: [268, 252]
          },
          impact: { x: 218, y: 192, r: 24, label: 'UPA!' },
          vectors: [
            { from: [216, 248], to: [216, 184], label: 'Ponte Alta' },
            { from: [188, 128], to: [138, 120], label: 'Desequilíbrio' }
          ]
        },
        {
          t: 0.68, ease: 'smooth',
          // Inversão concluída: P1 (Azul) agora POR CIMA na guarda, P2 (Escuro) de costas!
          p1: {
            head: [210, 128], chest: [202, 158], hip: [192, 212],
            lSh: [206, 160], lEl: [226, 190], lHa: [240, 222],
            rSh: [194, 162], rEl: [214, 196], rHa: [232, 226],
            lHp: [196, 212], lKn: [190, 254], lFt: [148, FLOOR_Y],
            rHp: [188, 216], rKn: [182, 256], rFt: [140, FLOOR_Y]
          },
          p2: {
            head: [286, 242], chest: [252, 246], hip: [196, 248],
            lSh: [250, 244], lEl: [234, 222], lHa: [218, 208],
            rSh: [246, 248], rEl: [226, 228], rHa: [210, 212],
            lHp: [196, 246], lKn: [176, 204], lFt: [186, 228],
            rHp: [196, 250], rKn: [170, 212], rFt: [182, 234]
          },
          impact: { x: 204, y: 150, r: 18, label: 'POR CIMA!' }
        },
        {
          t: 0.88, ease: 'smooth',
          p1: {
            head: [210, 128], chest: [202, 158], hip: [192, 212],
            lSh: [206, 160], lEl: [226, 190], lHa: [240, 222],
            rSh: [194, 162], rEl: [214, 196], rHa: [232, 226],
            lHp: [196, 212], lKn: [190, 254], lFt: [148, FLOOR_Y],
            rHp: [188, 216], rKn: [182, 256], rFt: [140, FLOOR_Y]
          },
          p2: {
            head: [286, 242], chest: [252, 246], hip: [196, 248],
            lSh: [250, 244], lEl: [234, 222], lHa: [218, 208],
            rSh: [246, 248], rEl: [226, 228], rHa: [210, 212],
            lHp: [196, 246], lKn: [176, 204], lFt: [186, 228],
            rHp: [196, 250], rKn: [170, 212], rFt: [182, 234]
          }
        },
        {
          t: 1.0, ease: 'smooth',
          p1: {
            head: [122, 242], chest: [158, 246], hip: [216, 248],
            lSh: [158, 244], lEl: [184, 224], lHa: [198, 204],
            rSh: [162, 248], rEl: [190, 226], rHa: [202, 208],
            lHp: [216, 246], lKn: [250, 206], lFt: [266, FLOOR_Y],
            rHp: [216, 250], rKn: [258, 212], rFt: [274, FLOOR_Y]
          },
          p2: {
            head: [188, 128], chest: [196, 158], hip: [216, 212],
            lSh: [192, 160], lEl: [194, 190], lHa: [196, 214],
            rSh: [204, 162], rEl: [176, 198], rHa: [166, 236],
            lHp: [212, 212], lKn: [212, 252], lFt: [258, FLOOR_Y],
            rHp: [220, 216], rKn: [222, 256], rFt: [268, FLOOR_Y]
          }
        }
      ]
    },

    {
      id: 'anim_bjj_tesoura',
      art: 'jiujitsu',
      title: 'Raspagem Tesoura da Guarda (Scissor Sweep)',
      subtitle: '2 Lutadores • Fuga de quadril → Canela no abdômen → Raspagem p/ Montada',
      duration: 2.9,
      difficulty: 'Fundamental',
      muscles: 'Adutores • Core • Dorsais (Pegada) • Quadril',
      trailJoint: 'lFt',
      trailColor: '#38bdf8',
      cues: [
        '1. Pegada firme na gola e na manga do adversário na guarda fechada.',
        '2. Abra a guarda, fuja o quadril de lado e passe a canela de cima transversal no peito/barriga.',
        '3. Puxe o adversário para frente tirando o peso dele dos joelhos, e varra com a perna de baixo.',
        '4. Acompanhe o giro subindo direto para a MONTADA (2 + 4 pontos!).'
      ],
      ytQuery: 'raspagem tesoura guarda fechada jiu jitsu gracie tecnica',
      phases: [
        { t: 0.0, label: '1. Guarda & Pegada' },
        { t: 0.30, label: '2. Canela Transversal' },
        { t: 0.62, label: '3. Movimento Tesoura' },
        { t: 0.85, label: '4. Sobe Montada' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [144, 244], hip: [202, 248],
            lSh: [144, 242], lEl: [176, 214], lHa: [208, 178],
            rSh: [148, 246], rEl: [184, 224], rHa: [214, 194],
            lHp: [202, 246], lKn: [228, 206], lFt: [252, 212],
            rHp: [202, 250], rKn: [236, 218], rFt: [258, 222]
          },
          p2: {
            head: [218, 132], chest: [226, 162], hip: [242, 214],
            lSh: [222, 164], lEl: [206, 198], lHa: [192, 226],
            rSh: [232, 164], rEl: [216, 200], rHa: [204, 228],
            lHp: [238, 214], lKn: [240, 252], lFt: [284, FLOOR_Y],
            rHp: [246, 218], rKn: [248, 256], rFt: [292, FLOOR_Y]
          }
        },
        {
          t: 0.34, ease: 'smooth',
          // P1 posiciona canela transversal + puxa P2 desequilibrando
          p1: {
            head: [104, 236], chest: [138, 238], hip: [188, 248],
            lSh: [138, 234], lEl: [172, 202], lHa: [204, 172],
            rSh: [142, 242], rEl: [178, 214], rHa: [210, 192],
            lHp: [188, 244], lKn: [212, 192], lFt: [236, 186],
            rHp: [188, 250], rKn: [222, 252], rFt: [246, FLOOR_Y]
          },
          p2: {
            head: [196, 146], chest: [212, 172], hip: [242, 212],
            lSh: [208, 174], lEl: [192, 204], lHa: [184, 226],
            rSh: [218, 174], rEl: [204, 206], rHa: [196, 232],
            lHp: [238, 212], lKn: [242, 252], lFt: [284, FLOOR_Y],
            rHp: [246, 216], rKn: [248, 256], rFt: [292, FLOOR_Y]
          },
          vectors: [
            { from: [212, 192], to: [252, 182], label: 'Empurra Cima' },
            { from: [246, 256], to: [204, 256], label: 'Varre Baixo' }
          ]
        },
        {
          t: 0.66, ease: 'snap',
          // Raspagem completa: P1 montado em cima de P2!
          p1: {
            head: [218, 126], chest: [226, 156], hip: [228, 210],
            lSh: [222, 158], lEl: [234, 192], lHa: [244, 224],
            rSh: [232, 160], rEl: [210, 196], rHa: [198, 230],
            lHp: [224, 210], lKn: [222, 252], lFt: [264, FLOOR_Y],
            rHp: [232, 214], rKn: [230, 256], rFt: [272, FLOOR_Y]
          },
          p2: {
            head: [152, 242], chest: [188, 246], hip: [242, 248],
            lSh: [188, 244], lEl: [208, 222], lHa: [220, 206],
            rSh: [192, 248], rEl: [214, 226], rHa: [224, 212],
            lHp: [242, 246], lKn: [274, 212], lFt: [292, FLOOR_Y],
            rHp: [242, 250], rKn: [282, 218], rFt: [300, FLOOR_Y]
          },
          impact: { x: 226, y: 152, r: 22, label: 'MONTADA!' }
        },
        {
          t: 0.88, ease: 'smooth',
          p1: {
            head: [218, 126], chest: [226, 156], hip: [228, 210],
            lSh: [222, 158], lEl: [234, 192], lHa: [244, 224],
            rSh: [232, 160], rEl: [210, 196], rHa: [198, 230],
            lHp: [224, 210], lKn: [222, 252], lFt: [264, FLOOR_Y],
            rHp: [232, 214], rKn: [230, 256], rFt: [272, FLOOR_Y]
          },
          p2: {
            head: [152, 242], chest: [188, 246], hip: [242, 248],
            lSh: [188, 244], lEl: [208, 222], lHa: [220, 206],
            rSh: [192, 248], rEl: [214, 226], rHa: [224, 212],
            lHp: [242, 246], lKn: [274, 212], lFt: [292, FLOOR_Y],
            rHp: [242, 250], rKn: [282, 218], rFt: [300, FLOOR_Y]
          }
        },
        {
          t: 1.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [144, 244], hip: [202, 248],
            lSh: [144, 242], lEl: [176, 214], lHa: [208, 178],
            rSh: [148, 246], rEl: [184, 224], rHa: [214, 194],
            lHp: [202, 246], lKn: [228, 206], lFt: [252, 212],
            rHp: [202, 250], rKn: [236, 218], rFt: [258, 222]
          },
          p2: {
            head: [218, 132], chest: [226, 162], hip: [242, 214],
            lSh: [222, 164], lEl: [206, 198], lHa: [192, 226],
            rSh: [232, 164], rEl: [216, 200], rHa: [204, 228],
            lHp: [238, 214], lKn: [240, 252], lFt: [284, FLOOR_Y],
            rHp: [246, 218], rKn: [248, 256], rFt: [292, FLOOR_Y]
          }
        }
      ]
    },

    {
      id: 'anim_bjj_triangulo',
      art: 'jiujitsu',
      title: 'Triângulo da Guarda (Sankaku-Jime)',
      subtitle: '2 Lutadores • 1 braço dentro / 1 fora → Sobe quadril → Fecha cadeado',
      duration: 2.8,
      difficulty: 'Intermediário',
      muscles: 'Adutores • Core Inferior • Flexores Quadril • Posterior Coxa',
      trailJoint: 'rFt',
      trailColor: '#a855f7',
      cues: [
        '1. Empurre um braço do adversário no tatame e puxe o outro para dentro da sua guarda.',
        '2. Eleve o QUADRIL explosivamente lançando a perna por cima do ombro/pescoço dele.',
        '3. Puxe a cabeça dele, corte o ângulo para o lado e feche o tornozelo atrás do joelho.',
        '4. Aperte os joelhos fechando o triângulo e puxe a nuca para finalizar!'
      ],
      ytQuery: 'triangulo da guarda fechada jiu jitsu ajuste angulo tecnica',
      phases: [
        { t: 0.0, label: '1. 1 Braço Dentro' },
        { t: 0.32, label: '2. Sobe Quadril' },
        { t: 0.62, label: '3. Fecha Cadeado' },
        { t: 0.86, label: '4. Pressão & Finaliza' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [144, 244], hip: [200, 248],
            lSh: [144, 242], lEl: [176, 218], lHa: [208, 202],
            rSh: [148, 246], rEl: [182, 228], rHa: [216, 214],
            lHp: [200, 246], lKn: [232, 208], lFt: [256, 212],
            rHp: [200, 250], rKn: [240, 218], rFt: [262, 222]
          },
          p2: {
            head: [214, 146], chest: [226, 174], hip: [250, 218],
            lSh: [222, 176], lEl: [198, 202], lHa: [178, 228],
            rSh: [232, 176], rEl: [226, 214], rHa: [226, 248],
            lHp: [246, 218], lKn: [248, 252], lFt: [292, FLOOR_Y],
            rHp: [254, 220], rKn: [256, 256], rFt: [300, FLOOR_Y]
          }
        },
        {
          t: 0.34, ease: 'snap',
          // Sobe quadril e joga perna sobre pescoço/ombro
          p1: {
            head: [110, 242], chest: [142, 236], hip: [186, 196],
            lSh: [142, 234], lEl: [172, 204], lHa: [198, 178],
            rSh: [146, 238], rEl: [178, 208], rHa: [206, 184],
            lHp: [186, 194], lKn: [206, 144], lFt: [236, 134],
            rHp: [186, 198], rKn: [224, 172], rFt: [254, 180]
          },
          p2: {
            head: [206, 160], chest: [222, 182], hip: [252, 222],
            lSh: [218, 182], lEl: [194, 204], lHa: [174, 224],
            rSh: [228, 184], rEl: [230, 218], rHa: [234, 248],
            lHp: [248, 222], lKn: [250, 252], lFt: [292, FLOOR_Y],
            rHp: [256, 224], rKn: [258, 256], rFt: [300, FLOOR_Y]
          },
          vectors: [{ from: [200, 246], to: [186, 186], label: 'Sobe Quadril!' }]
        },
        {
          t: 0.65, ease: 'snap',
          // Triângulo fechado e travado com mãos na cabeça de P2
          p1: {
            head: [112, 242], chest: [146, 240], hip: [192, 212],
            lSh: [146, 238], lEl: [172, 198], lHa: [198, 168],
            rSh: [150, 242], rEl: [178, 202], rHa: [204, 170],
            lHp: [192, 210], lKn: [202, 152], lFt: [228, 176],
            rHp: [192, 214], rKn: [230, 176], rFt: [198, 156]
          },
          p2: {
            head: [204, 172], chest: [224, 192], hip: [256, 224],
            lSh: [220, 192], lEl: [192, 206], lHa: [172, 216],
            rSh: [230, 194], rEl: [234, 224], rHa: [238, 252],
            lHp: [252, 224], lKn: [254, 254], lFt: [294, FLOOR_Y],
            rHp: [260, 226], rKn: [262, 256], rFt: [302, FLOOR_Y]
          },
          impact: { x: 208, y: 168, r: 24, label: 'TRIÂNGULO!' },
          vectors: [{ from: [204, 168], to: [186, 196], label: 'Puxa Nuca + Fecha' }]
        },
        {
          t: 0.88, ease: 'smooth',
          p1: {
            head: [112, 242], chest: [146, 240], hip: [192, 212],
            lSh: [146, 238], lEl: [172, 198], lHa: [198, 168],
            rSh: [150, 242], rEl: [178, 202], rHa: [204, 170],
            lHp: [192, 210], lKn: [202, 152], lFt: [228, 176],
            rHp: [192, 214], rKn: [230, 176], rFt: [198, 156]
          },
          p2: {
            head: [204, 172], chest: [224, 192], hip: [256, 224],
            lSh: [220, 192], lEl: [192, 206], lHa: [172, 216],
            rSh: [230, 194], rEl: [234, 224], rHa: [238, 252],
            lHp: [252, 224], lKn: [254, 254], lFt: [294, FLOOR_Y],
            rHp: [260, 226], rKn: [262, 256], rFt: [302, FLOOR_Y]
          }
        },
        {
          t: 1.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [144, 244], hip: [200, 248],
            lSh: [144, 242], lEl: [176, 218], lHa: [208, 202],
            rSh: [148, 246], rEl: [182, 228], rHa: [216, 214],
            lHp: [200, 246], lKn: [232, 208], lFt: [256, 212],
            rHp: [200, 250], rKn: [240, 218], rFt: [262, 222]
          },
          p2: {
            head: [214, 146], chest: [226, 174], hip: [250, 218],
            lSh: [222, 176], lEl: [198, 202], lHa: [178, 228],
            rSh: [232, 176], rEl: [226, 214], rHa: [226, 248],
            lHp: [246, 218], lKn: [248, 252], lFt: [292, FLOOR_Y],
            rHp: [254, 220], rKn: [256, 256], rFt: [300, FLOOR_Y]
          }
        }
      ]
    },

    {
      id: 'anim_bjj_armlock',
      art: 'jiujitsu',
      title: 'Armlock da Guarda (Juji-Gatame)',
      subtitle: '2 Lutadores • Pé no quadril → Giro 90° → Perna sobre cabeça → Sobe quadril',
      duration: 2.8,
      difficulty: 'Fundamental',
      muscles: 'Adutores • Glúteo • Core • Pegada (Antebraços)',
      trailJoint: 'lFt',
      trailColor: '#f43f5e',
      cues: [
        '1. Domine o braço estendido do adversário puxando o punho contra o seu peito.',
        '2. Apoie o pé no quadril dele e gire seu tronco a 90° (olhando para a orelha dele).',
        '3. Passe a perna de cima pesada sobre a cabeça e FECHE OS JOELHOS apertando o ombro.',
        '4. Polegar do adversário apontando para cima + eleve devagar o quadril para finalizar!'
      ],
      ytQuery: 'armlock chave de braco da guarda fechada jiu jitsu gracie',
      phases: [
        { t: 0.0, label: '1. Domínio do Braço' },
        { t: 0.32, label: '2. Pé no Quadril & Giro' },
        { t: 0.64, label: '3. Perna na Cabeça' },
        { t: 0.86, label: '4. Elevação Quadril' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [144, 244], hip: [200, 248],
            lSh: [144, 242], lEl: [174, 218], lHa: [200, 200],
            rSh: [148, 246], rEl: [178, 224], rHa: [206, 206],
            lHp: [200, 246], lKn: [232, 208], lFt: [254, 214],
            rHp: [200, 250], rKn: [240, 218], rFt: [262, 222]
          },
          p2: {
            head: [216, 138], chest: [226, 168], hip: [248, 216],
            lSh: [222, 170], lEl: [202, 198], lHa: [186, 224],
            rSh: [232, 170], rEl: [216, 204], rHa: [206, 232],
            lHp: [244, 216], lKn: [246, 252], lFt: [290, FLOOR_Y],
            rHp: [252, 220], rKn: [254, 256], rFt: [298, FLOOR_Y]
          }
        },
        {
          t: 0.34, ease: 'smooth',
          p1: {
            head: [102, 236], chest: [138, 238], hip: [194, 232],
            lSh: [138, 236], lEl: [168, 212], lHa: [192, 196],
            rSh: [142, 240], rEl: [174, 218], rHa: [198, 202],
            lHp: [194, 230], lKn: [218, 174], lFt: [244, 152],
            rHp: [194, 234], rKn: [220, 206], rFt: [242, 218]
          },
          p2: {
            head: [224, 148], chest: [232, 176], hip: [250, 220],
            lSh: [226, 176], lEl: [202, 192], lHa: [180, 206],
            rSh: [236, 178], rEl: [224, 212], rHa: [218, 242],
            lHp: [246, 220], lKn: [248, 252], lFt: [292, FLOOR_Y],
            rHp: [254, 222], rKn: [256, 256], rFt: [300, FLOOR_Y]
          },
          vectors: [{ from: [218, 174], to: [244, 142], label: 'Sobe Perna Alta' }]
        },
        {
          t: 0.66, ease: 'snap',
          // Armlock encaixado: perna sobre rosto/peito, quadril elevado, braço de P2 estendido!
          p1: {
            head: [98, 244], chest: [134, 238], hip: [194, 208],
            lSh: [134, 236], lEl: [154, 212], lHa: [168, 196],
            rSh: [138, 240], rEl: [160, 216], rHa: [176, 198],
            lHp: [194, 206], lKn: [228, 168], lFt: [254, 200],
            rHp: [194, 212], rKn: [234, 184], rFt: [260, 222]
          },
          p2: {
            head: [244, 184], chest: [242, 204], hip: [256, 232],
            lSh: [236, 202], lEl: [198, 200], lHa: [166, 196],
            rSh: [248, 208], rEl: [244, 234], rHa: [242, 254],
            lHp: [254, 232], lKn: [260, 254], lFt: [302, FLOOR_Y],
            rHp: [262, 234], rKn: [268, 256], rFt: [308, FLOOR_Y]
          },
          impact: { x: 198, y: 200, r: 22, label: 'ARMLOCK!' },
          vectors: [
            { from: [194, 244], to: [194, 202], label: 'Eleva Quadril' },
            { from: [176, 198], to: [148, 212], label: 'Puxa Punho' }
          ]
        },
        {
          t: 0.88, ease: 'smooth',
          p1: {
            head: [98, 244], chest: [134, 238], hip: [194, 208],
            lSh: [134, 236], lEl: [154, 212], lHa: [168, 196],
            rSh: [138, 240], rEl: [160, 216], rHa: [176, 198],
            lHp: [194, 206], lKn: [228, 168], lFt: [254, 200],
            rHp: [194, 212], rKn: [234, 184], rFt: [260, 222]
          },
          p2: {
            head: [244, 184], chest: [242, 204], hip: [256, 232],
            lSh: [236, 202], lEl: [198, 200], lHa: [166, 196],
            rSh: [248, 208], rEl: [244, 234], rHa: [242, 254],
            lHp: [254, 232], lKn: [260, 254], lFt: [302, FLOOR_Y],
            rHp: [262, 234], rKn: [268, 256], rFt: [308, FLOOR_Y]
          }
        },
        {
          t: 1.0, ease: 'smooth',
          p1: {
            head: [108, 240], chest: [144, 244], hip: [200, 248],
            lSh: [144, 242], lEl: [174, 218], lHa: [200, 200],
            rSh: [148, 246], rEl: [178, 224], rHa: [206, 206],
            lHp: [200, 246], lKn: [232, 208], lFt: [254, 214],
            rHp: [200, 250], rKn: [240, 218], rFt: [262, 222]
          },
          p2: {
            head: [216, 138], chest: [226, 168], hip: [248, 216],
            lSh: [222, 170], lEl: [202, 198], lHa: [186, 224],
            rSh: [232, 170], rEl: [216, 204], rHa: [206, 232],
            lHp: [244, 216], lKn: [246, 252], lFt: [290, FLOOR_Y],
            rHp: [252, 220], rKn: [254, 256], rFt: [298, FLOOR_Y]
          }
        }
      ]
    },

    {
      id: 'anim_bjj_mataleao',
      art: 'jiujitsu',
      title: 'Mata-Leão das Costas (Rear Naked Choke)',
      subtitle: '2 Lutadores • Ganchos internos → Cinto → Cadeado no bíceps → Expansão',
      duration: 2.7,
      difficulty: 'Fundamental',
      muscles: 'Dorsais • Bíceps • Core • Adutores (Ganchos)',
      trailJoint: 'rHa',
      trailColor: '#fb7185',
      cues: [
        '1. Estabilize a pegada das costas com os dois ganchos (pés por dentro das coxas, sem cruzar!).',
        '2. Passe o antebraço bem fundo sob o queixo, alinhando seu cotovelo com o queixo dele.',
        '3. Feche a mão no seu próprio bíceps e esconda a outra mão atrás da nuca do adversário.',
        '4. Em vez de fazer só força no braço, EXPANDA O PEITO puxando os cotovelos para trás!'
      ],
      ytQuery: 'mata leao pegada das costas jiu jitsu gracie detalhes',
      phases: [
        { t: 0.0, label: '1. Costas + Ganchos' },
        { t: 0.30, label: '2. Braço sob Queixo' },
        { t: 0.62, label: '3. Cadeado Bíceps' },
        { t: 0.85, label: '4. Expansão Peitoral' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          // P1 (Azul) nas costas de P2 (Escuro), ambos sentados no tatame
          p1: {
            head: [152, 134], chest: [156, 166], hip: [164, 224],
            lSh: [154, 168], lEl: [188, 178], lHa: [216, 168],
            rSh: [162, 170], rEl: [194, 196], rHa: [218, 188],
            lHp: [164, 224], lKn: [210, 224], lFt: [242, 246],
            rHp: [164, 228], rKn: [214, 236], rFt: [248, 254]
          },
          p2: {
            head: [198, 136], chest: [194, 168], hip: [204, 226],
            lSh: [192, 170], lEl: [214, 198], lHa: [222, 172],
            rSh: [200, 172], rEl: [222, 200], rHa: [228, 176],
            lHp: [204, 226], lKn: [248, 212], lFt: [264, FLOOR_Y],
            rHp: [204, 230], rKn: [256, 220], rFt: [274, FLOOR_Y]
          }
        },
        {
          t: 0.34, ease: 'smooth',
          p1: {
            head: [154, 132], chest: [158, 164], hip: [166, 224],
            lSh: [156, 166], lEl: [196, 156], lHa: [218, 152],
            rSh: [164, 168], rEl: [196, 186], rHa: [214, 166],
            lHp: [166, 224], lKn: [212, 222], lFt: [244, 244],
            rHp: [166, 228], rKn: [216, 234], rFt: [250, 252]
          },
          p2: {
            head: [198, 138], chest: [194, 168], hip: [204, 226],
            lSh: [192, 170], lEl: [214, 190], lHa: [216, 156],
            rSh: [200, 172], rEl: [222, 194], rHa: [222, 162],
            lHp: [204, 226], lKn: [248, 212], lFt: [264, FLOOR_Y],
            rHp: [204, 230], rKn: [256, 220], rFt: [274, FLOOR_Y]
          }
        },
        {
          t: 0.66, ease: 'snap',
          // Expansão peitoral + cadeado fechado sob o queixo!
          p1: {
            head: [138, 140], chest: [148, 170], hip: [164, 224],
            lSh: [148, 170], lEl: [192, 156], lHa: [188, 146],
            rSh: [156, 172], rEl: [186, 154], rHa: [176, 134],
            lHp: [164, 224], lKn: [212, 220], lFt: [244, 244],
            rHp: [164, 228], rKn: [216, 232], rFt: [250, 252]
          },
          p2: {
            head: [192, 142], chest: [188, 172], hip: [202, 226],
            lSh: [186, 174], lEl: [208, 186], lHa: [204, 158],
            rSh: [194, 176], rEl: [214, 190], rHa: [210, 162],
            lHp: [202, 226], lKn: [248, 214], lFt: [264, FLOOR_Y],
            rHp: [202, 230], rKn: [256, 222], rFt: [274, FLOOR_Y]
          },
          impact: { x: 194, y: 154, r: 22, label: 'MATA-LEÃO!' },
          vectors: [
            { from: [158, 164], to: [134, 146], label: 'Expande Peito' },
            { from: [212, 222], to: [248, 246], label: 'Ganchos Firmes' }
          ]
        },
        {
          t: 0.88, ease: 'smooth',
          p1: {
            head: [138, 140], chest: [148, 170], hip: [164, 224],
            lSh: [148, 170], lEl: [192, 156], lHa: [188, 146],
            rSh: [156, 172], rEl: [186, 154], rHa: [176, 134],
            lHp: [164, 224], lKn: [212, 220], lFt: [244, 244],
            rHp: [164, 228], rKn: [216, 232], rFt: [250, 252]
          },
          p2: {
            head: [192, 142], chest: [188, 172], hip: [202, 226],
            lSh: [186, 174], lEl: [208, 186], lHa: [204, 158],
            rSh: [194, 176], rEl: [214, 190], rHa: [210, 162],
            lHp: [202, 226], lKn: [248, 214], lFt: [264, FLOOR_Y],
            rHp: [202, 230], rKn: [256, 222], rFt: [274, FLOOR_Y]
          }
        },
        {
          t: 1.0, ease: 'smooth',
          p1: {
            head: [152, 134], chest: [156, 166], hip: [164, 224],
            lSh: [154, 168], lEl: [188, 178], lHa: [216, 168],
            rSh: [162, 170], rEl: [194, 196], rHa: [218, 188],
            lHp: [164, 224], lKn: [210, 224], lFt: [242, 246],
            rHp: [164, 228], rKn: [214, 236], rFt: [248, 254]
          },
          p2: {
            head: [198, 136], chest: [194, 168], hip: [204, 226],
            lSh: [192, 170], lEl: [214, 198], lHa: [222, 172],
            rSh: [200, 172], rEl: [222, 200], rHa: [228, 176],
            lHp: [204, 226], lKn: [248, 212], lFt: [264, FLOOR_Y],
            rHp: [204, 230], rKn: [256, 220], rFt: [274, FLOOR_Y]
          }
        }
      ]
    },

    {
      id: 'anim_bjj_base',
      art: 'jiujitsu',
      title: 'Levantar em Base (Gracie Stand-Up)',
      subtitle: 'Defesa pessoal & tatame: levante protegido sem jamais dar as costas',
      duration: 2.4,
      difficulty: 'Fundamental',
      muscles: 'Core • Ombro (Apoio) • Glúteo • Mobilidade de Quadril',
      trailJoint: 'hip',
      trailColor: '#4ade80',
      cues: [
        '1. Sentado, apoie a mão direita atrás no tatame e finque o pé esquerdo no chão.',
        '2. Braço esquerdo fica estendido/alto na frente do rosto criando barreira de proteção.',
        '3. Eleve o QUADRIL alto apoiando peso na mão de trás e no pé da frente.',
        '4. Passe a perna de baixo para trás em um único movimento e levante já em base de luta!'
      ],
      ytQuery: 'levantar em base tecnica gracie jiu jitsu stand up',
      phases: [
        { t: 0.0, label: '1. Base Sentada' },
        { t: 0.32, label: '2. Eleva Quadril' },
        { t: 0.64, label: '3. Recua Perna' },
        { t: 0.86, label: '4. Em Pé Protegido' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          p1: {
            head: [176, 172], chest: [172, 202], hip: [190, 246],
            lSh: [176, 204], lEl: [206, 196], lHa: [234, 184],
            rSh: [164, 206], rEl: [146, 232], rHa: [134, FLOOR_Y],
            lHp: [192, 244], lKn: [224, 204], lFt: [238, FLOOR_Y],
            rHp: [188, 248], rKn: [228, 248], rFt: [264, FLOOR_Y]
          }
        },
        {
          t: 0.34, ease: 'smooth',
          p1: {
            head: [178, 152], chest: [174, 180], hip: [192, 214],
            lSh: [180, 182], lEl: [212, 172], lHa: [242, 162],
            rSh: [164, 184], rEl: [148, 222], rHa: [136, FLOOR_Y],
            lHp: [196, 212], lKn: [228, 208], lFt: [238, FLOOR_Y],
            rHp: [188, 216], rKn: [208, 236], rFt: [224, 248]
          },
          vectors: [
            { from: [190, 246], to: [192, 208], label: 'Sobe Quadril' },
            { from: [242, 248], to: [164, 250], label: 'Recua Perna' }
          ]
        },
        {
          t: 0.66, ease: 'snap',
          p1: standingPose({
            cx: 184, dy: 10, lean: 10,
            lSh: [200, 134], lEl: [224, 146], lHa: [242, 118],
            rSh: [182, 136], rEl: [196, 156], rHa: [214, 122],
            lKn: [222, 220], lFt: [228, FLOOR_Y],
            rKn: [160, 222], rFt: [140, FLOOR_Y]
          }),
          impact: { x: 194, y: 120, r: 20, label: 'EM BASE!' }
        },
        {
          t: 0.88, ease: 'smooth',
          p1: standingPose({
            cx: 184, dy: 10, lean: 10,
            lSh: [200, 134], lEl: [224, 146], lHa: [242, 118],
            rSh: [182, 136], rEl: [196, 156], rHa: [214, 122],
            lKn: [222, 220], lFt: [228, FLOOR_Y],
            rKn: [160, 222], rFt: [140, FLOOR_Y]
          })
        },
        {
          t: 1.0, ease: 'smooth',
          p1: {
            head: [176, 172], chest: [172, 202], hip: [190, 246],
            lSh: [176, 204], lEl: [206, 196], lHa: [234, 184],
            rSh: [164, 206], rEl: [146, 232], rHa: [134, FLOOR_Y],
            lHp: [192, 244], lKn: [224, 204], lFt: [238, FLOOR_Y],
            rHp: [188, 248], rKn: [228, 248], rFt: [264, FLOOR_Y]
          }
        }
      ]
    },

    {
      id: 'anim_bjj_passagem',
      art: 'jiujitsu',
      title: 'Passagem Toreando (Guarda Aberta)',
      subtitle: '2 Lutadores • Domínio nas calças → Desvio lateral → Estabiliza 100 kg',
      duration: 2.7,
      difficulty: 'Intermediário',
      muscles: 'Pernas • Core • Pegada • Agilidade Lateral',
      trailJoint: 'hip',
      trailColor: '#38bdf8',
      cues: [
        '1. Firme pegadas nas duas bocas da calça (ou joelhos) mantendo postura ativa em pé.',
        '2. Dê um passo lateral explosivo empurrando as pernas do guardeiro para o lado oposto.',
        '3. Mantenha o peito baixo colando o quadril/joelho na barriga sem deixar ele repor.',
        '4. Estabilize com peito pesado nos 100 kg (3 pontos garantidos!).'
      ],
      ytQuery: 'passagem de guarda toreando jiu jitsu tecnica passo a passo',
      phases: [
        { t: 0.0, label: '1. Pegada Calças' },
        { t: 0.34, label: '2. Desvio Lateral' },
        { t: 0.66, label: '3. Cola Pressão' },
        { t: 0.88, label: '4. 100 kg Estável' }
      ],
      keyframes: [
        {
          t: 0.0, ease: 'smooth',
          // P1 (Azul) passando guarda em pé; P2 (Escuro) na guarda aberta
          p1: standingPose({
            cx: 264, dy: 24, lean: -22,
            lSh: [242, 148], lEl: [222, 174], lHa: [196, 198],
            rSh: [252, 150], rEl: [234, 180], rHa: [204, 206],
            lHp: [258, 198], lKn: [236, 232], lFt: [232, FLOOR_Y],
            rHp: [268, 200], rKn: [284, 234], rFt: [294, FLOOR_Y]
          }),
          p2: {
            head: [96, 240], chest: [130, 244], hip: [182, 248],
            lSh: [130, 242], lEl: [152, 222], lHa: [176, 212],
            rSh: [134, 246], rEl: [158, 228], rHa: [182, 218],
            lHp: [182, 246], lKn: [196, 196], lFt: [226, 176],
            rHp: [182, 250], rKn: [204, 204], rFt: [232, 186]
          }
        },
        {
          t: 0.36, ease: 'snap',
          // Desvia as pernas de P2 para trás/lado e avança
          p1: standingPose({
            cx: 220, dy: 34, lean: -26,
            lSh: [194, 158], lEl: [198, 192], lHa: [206, 224],
            rSh: [204, 160], rEl: [210, 196], rHa: [216, 228],
            lHp: [216, 208], lKn: [196, 236], lFt: [194, FLOOR_Y],
            rHp: [226, 210], rKn: [244, 238], rFt: [254, FLOOR_Y]
          }),
          p2: {
            head: [96, 240], chest: [130, 244], hip: [180, 248],
            lSh: [130, 242], lEl: [152, 222], lHa: [174, 210],
            rSh: [134, 246], rEl: [158, 228], rHa: [180, 218],
            lHp: [180, 246], lKn: [208, 236], lFt: [238, 248],
            rHp: [180, 250], rKn: [214, 242], rFt: [244, 254]
          },
          vectors: [
            { from: [230, 178], to: [240, 246], label: 'Joga Pernas' },
            { from: [254, 160], to: [192, 162], label: 'Avança Peito' }
          ]
        },
        {
          t: 0.68, ease: 'snap',
          // Estabilizado nos 100 kg com peito colado em P2!
          p1: {
            head: [122, 186], chest: [148, 206], hip: [206, 224],
            lSh: [146, 206], lEl: [128, 232], lHa: [112, 240],
            rSh: [154, 210], rEl: [168, 236], rHa: [178, 244],
            lHp: [204, 224], lKn: [218, 254], lFt: [258, FLOOR_Y],
            rHp: [210, 228], rKn: [236, 256], rFt: [274, FLOOR_Y]
          },
          p2: {
            head: [96, 242], chest: [132, 246], hip: [186, 248],
            lSh: [132, 244], lEl: [148, 224], lHa: [162, 214],
            rSh: [136, 248], rEl: [154, 230], rHa: [168, 222],
            lHp: [186, 246], lKn: [222, 232], lFt: [254, FLOOR_Y],
            rHp: [186, 250], rKn: [228, 238], rFt: [262, FLOOR_Y]
          },
          impact: { x: 148, y: 206, r: 22, label: '100 KG!' }
        },
        {
          t: 0.88, ease: 'smooth',
          p1: {
            head: [122, 186], chest: [148, 206], hip: [206, 224],
            lSh: [146, 206], lEl: [128, 232], lHa: [112, 240],
            rSh: [154, 210], rEl: [168, 236], rHa: [178, 244],
            lHp: [204, 224], lKn: [218, 254], lFt: [258, FLOOR_Y],
            rHp: [210, 228], rKn: [236, 256], rFt: [274, FLOOR_Y]
          },
          p2: {
            head: [96, 242], chest: [132, 246], hip: [186, 248],
            lSh: [132, 244], lEl: [148, 224], lHa: [162, 214],
            rSh: [136, 248], rEl: [154, 230], rHa: [168, 222],
            lHp: [186, 246], lKn: [222, 232], lFt: [254, FLOOR_Y],
            rHp: [186, 250], rKn: [228, 238], rFt: [262, FLOOR_Y]
          }
        },
        {
          t: 1.0, ease: 'smooth',
          p1: standingPose({
            cx: 264, dy: 24, lean: -22,
            lSh: [242, 148], lEl: [222, 174], lHa: [196, 198],
            rSh: [252, 150], rEl: [234, 180], rHa: [204, 206],
            lHp: [258, 198], lKn: [236, 232], lFt: [232, FLOOR_Y],
            rHp: [268, 200], rKn: [284, 234], rFt: [294, FLOOR_Y]
          }),
          p2: {
            head: [96, 240], chest: [130, 244], hip: [182, 248],
            lSh: [130, 242], lEl: [152, 222], lHa: [176, 212],
            rSh: [134, 246], rEl: [158, 228], rHa: [182, 218],
            lHp: [182, 246], lKn: [196, 196], lFt: [226, 176],
            rHp: [182, 250], rKn: [204, 204], rFt: [232, 186]
          }
        }
      ]
    }
  ];

  const ANIMATIONS_BY_ID = {};
  const ANIMATIONS_BY_ART = { boxe: [], muaythai: [], jiujitsu: [] };
  ANIMATIONS_LIST.forEach((a) => {
    ANIMATIONS_BY_ID[a.id] = a;
    if (ANIMATIONS_BY_ART[a.art]) ANIMATIONS_BY_ART[a.art].push(a);
  });

  // ===== Pose Sampling Engine =====
  function sampleAnimation(anim, progress) {
    const t = ((progress % 1) + 1) % 1;
    const kfs = anim.keyframes;
    let i = 0;
    for (let k = 0; k < kfs.length - 1; k++) {
      if (t >= kfs[k].t && t <= kfs[k + 1].t) { i = k; break; }
    }
    const kfA = kfs[i];
    const kfB = kfs[Math.min(i + 1, kfs.length - 1)];
    const span = Math.max(0.0001, kfB.t - kfA.t);
    const rawLocal = clamp((t - kfA.t) / span, 0, 1);
    const easeFn = EASINGS[kfB.ease] || EASINGS.smooth;
    const localT = easeFn(rawLocal);

    const p1 = lerpPose(kfA.p1, kfB.p1, localT);
    const p2 = (kfA.p2 && kfB.p2) ? lerpPose(kfA.p2, kfB.p2, localT) : null;

    // Impact pulse peaks near kfB if kfB has impact, or fades right after kfA if kfA has impact
    let impact = null;
    if (kfB.impact && rawLocal > 0.72) {
      const strength = (rawLocal - 0.72) / 0.28;
      impact = { ...kfB.impact, alpha: strength };
    } else if (kfA.impact && rawLocal < 0.45) {
      const strength = 1 - rawLocal / 0.45;
      impact = { ...kfA.impact, alpha: strength * 0.9 };
    }

    const vectors = (kfB.vectors && rawLocal > 0.35) ? kfB.vectors : ((kfA.vectors && rawLocal < 0.4) ? kfA.vectors : []);

    let activePhase = anim.phases[0];
    for (let p = 0; p < anim.phases.length; p++) {
      if (t >= anim.phases[p].t) activePhase = anim.phases[p];
    }

    return { p1, p2, impact, vectors, activePhase, t };
  }

  // ===== Anatomical Silhouette Renderer (Canvas 2D) =====
  function drawTaperedSegment(ctx, pA, pB, rA, rB, fillStyle, strokeStyle) {
    const dx = pB[0] - pA[0];
    const dy = pB[1] - pA[1];
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;
    const ux = -dy / len;
    const uy = dx / len;

    ctx.beginPath();
    ctx.moveTo(pA[0] + ux * rA, pA[1] + uy * rA);
    ctx.lineTo(pB[0] + ux * rB, pB[1] + uy * rB);
    ctx.arc(pB[0], pB[1], rB, Math.atan2(uy, ux), Math.atan2(-uy, -ux), false);
    ctx.lineTo(pA[0] - ux * rA, pA[1] - uy * rA);
    ctx.arc(pA[0], pA[1], rA, Math.atan2(-uy, -ux), Math.atan2(uy, ux), false);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  function drawStageBackground(ctx, art) {
    // Rich dark sports studio radial spotlight
    const bg = ctx.createRadialGradient(STAGE_W * 0.52, STAGE_H * 0.4, 20, STAGE_W * 0.5, STAGE_H * 0.5, 280);
    if (art === 'boxe') {
      bg.addColorStop(0, '#172540');
      bg.addColorStop(0.65, '#0b1426');
      bg.addColorStop(1, '#060c18');
    } else if (art === 'muaythai') {
      bg.addColorStop(0, '#27172a');
      bg.addColorStop(0.65, '#120e20');
      bg.addColorStop(1, '#070914');
    } else {
      bg.addColorStop(0, '#10283d');
      bg.addColorStop(0.65, '#0a1829');
      bg.addColorStop(1, '#050c17');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Perspective mat/ring floor
    const floorGrad = ctx.createLinearGradient(0, FLOOR_Y - 18, 0, STAGE_H);
    if (art === 'jiujitsu') {
      floorGrad.addColorStop(0, 'rgba(30, 64, 110, 0.38)');
      floorGrad.addColorStop(1, 'rgba(10, 22, 42, 0.92)');
    } else {
      floorGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      floorGrad.addColorStop(1, 'rgba(7, 15, 28, 0.95)');
    }
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, FLOOR_Y - 12, STAGE_W, STAGE_H - FLOOR_Y + 12);

    // Subtle horizon ring/tatami line
    ctx.strokeStyle = art === 'jiujitsu' ? 'rgba(56, 189, 248, 0.34)' : 'rgba(244, 63, 94, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y - 12);
    ctx.lineTo(STAGE_W, FLOOR_Y - 12);
    ctx.stroke();

    // Perspective grid lines on floor
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = -40; x <= STAGE_W + 40; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y - 12);
      ctx.lineTo(STAGE_W * 0.5 + (x - STAGE_W * 0.5) * 1.45, STAGE_H);
      ctx.stroke();
    }

    // Subtle boxing/muay ropes in background
    if (art === 'boxe' || art === 'muaythai') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 2;
      [115, 162, 208].forEach((ry) => {
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(STAGE_W, ry);
        ctx.stroke();
      });
    }
  }

  function drawFighter(ctx, pose, options = {}) {
    const {
      art = 'boxe',
      role = 'primary', // primary | opponent
      alpha = 1,
      isGhost = false
    } = options;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Color palettes for high contrast & pro look
    let skinFront, skinBack, torsoColor, shortsColor, gloveColor, rimColor, beltColor;
    if (isGhost) {
      const gCol = role === 'opponent' ? 'rgba(148,163,184,0.22)' : (art === 'jiujitsu' ? 'rgba(56,189,248,0.20)' : 'rgba(244,63,94,0.20)');
      skinFront = skinBack = torsoColor = shortsColor = gloveColor = gCol;
      rimColor = null;
      beltColor = null;
    } else if (art === 'jiujitsu') {
      if (role === 'primary') {
        skinFront = '#eab894';
        skinBack = '#c69270';
        torsoColor = '#2563eb'; // Royal Blue BJJ Gi
        shortsColor = '#1d4ed8';
        gloveColor = '#eab894';
        rimColor = 'rgba(147, 197, 253, 0.55)';
        beltColor = '#0f172a'; // Black belt
      } else {
        skinFront = '#d2a182';
        skinBack = '#ac7e61';
        torsoColor = '#475569'; // Slate Opponent Gi
        shortsColor = '#334155';
        gloveColor = '#d2a182';
        rimColor = 'rgba(203, 213, 225, 0.35)';
        beltColor = '#991b1b';
      }
    } else {
      // Boxe & Muay Thai athletic shading
      skinFront = '#e7b996';
      skinBack = '#bd8d6b';
      torsoColor = art === 'boxe' ? '#1e293b' : '#312e81'; // Athletic tank/singlet
      shortsColor = art === 'boxe' ? '#0f172a' : '#881337'; // Boxing/Thai shorts
      gloveColor = art === 'boxe' ? '#e11d48' : '#f43f5e';
      rimColor = 'rgba(255, 255, 255, 0.24)';
      beltColor = art === 'muaythai' ? '#facc15' : '#38bdf8';
    }

    // Dynamic floor shadow under center of mass
    if (!isGhost) {
      const minX = Math.min(pose.lFt[0], pose.rFt[0], pose.hip[0], pose.chest[0]);
      const maxX = Math.max(pose.lFt[0], pose.rFt[0], pose.hip[0], pose.chest[0]);
      const shadowCx = (minX + maxX) * 0.5;
      const shadowW = clamp((maxX - minX) * 0.58 + 26, 36, 125);
      const shad = ctx.createRadialGradient(shadowCx, FLOOR_Y + 2, 4, shadowCx, FLOOR_Y + 2, shadowW);
      shad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
      shad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shad;
      ctx.beginPath();
      ctx.ellipse(shadowCx, FLOOR_Y + 2, shadowW, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pivot foot ring highlight on floor
    if (!isGhost && pose.pivotFoot) {
      const pf = pose.pivotFoot === 'r' ? pose.rFt : pose.lFt;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pf[0], FLOOR_Y + 1, 14, 5, 0, 0, Math.PI * 1.45);
      ctx.stroke();
    }

    const legColorBack = art === 'jiujitsu' ? shortsColor : skinBack;
    const legColorFront = art === 'jiujitsu' ? torsoColor : skinFront;
    const armColorBack = art === 'jiujitsu' ? shortsColor : skinBack;
    const armColorFront = art === 'jiujitsu' ? torsoColor : skinFront;

    // 1. BACK LEG (Rear)
    drawTaperedSegment(ctx, pose.rHp, pose.rKn, 11.5, 8.2, art === 'jiujitsu' ? shortsColor : shortsColor, rimColor);
    drawTaperedSegment(ctx, pose.rKn, pose.rFt, 7.6, 5.2, legColorBack, rimColor);
    drawFoot(ctx, pose.rKn, pose.rFt, art, role, isGhost, false);

    // 2. BACK ARM (Rear)
    drawTaperedSegment(ctx, pose.rSh, pose.rEl, 8.2, 6.4, armColorBack, rimColor);
    drawTaperedSegment(ctx, pose.rEl, pose.rHa, 6.2, 4.8, armColorBack, rimColor);
    drawHandOrGlove(ctx, pose.rEl, pose.rHa, art, gloveColor, isGhost);

    // 3. TORSO (Anatomical V-taper + Waistband/Belt)
    drawTaperedSegment(ctx, pose.chest, pose.hip, 16.5, 13.2, torsoColor, rimColor);

    // Pelvis / Shorts hip wrap
    ctx.beginPath();
    ctx.arc(pose.hip[0], pose.hip[1], 13.5, 0, Math.PI * 2);
    ctx.fillStyle = shortsColor;
    ctx.fill();

    // Belt / Waist trim
    if (!isGhost && beltColor) {
      const dx = pose.chest[0] - pose.hip[0];
      const dy = pose.chest[1] - pose.hip[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = -dy / len;
      const uy = dx / len;
      const bx = lerp(pose.hip[0], pose.chest[0], 0.16);
      const by = lerp(pose.hip[1], pose.chest[1], 0.16);
      ctx.strokeStyle = beltColor;
      ctx.lineWidth = art === 'jiujitsu' ? 4.5 : 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - ux * 13, by - uy * 13);
      ctx.lineTo(bx + ux * 13, by + uy * 13);
      ctx.stroke();
    }

    // 4. NECK & HEAD
    drawTaperedSegment(ctx, pose.chest, pose.head, 6.2, 5.5, skinFront, null);
    ctx.beginPath();
    ctx.arc(pose.head[0], pose.head[1], 12.2, 0, Math.PI * 2);
    ctx.fillStyle = skinFront;
    ctx.fill();
    if (rimColor) {
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // Hair/head silhouette cap for clear facing direction
    if (!isGhost) {
      ctx.beginPath();
      ctx.arc(pose.head[0] - 1.5, pose.head[1] - 2.5, 11.2, Math.PI * 0.95, Math.PI * 2.02);
      ctx.fillStyle = role === 'opponent' ? '#1e293b' : '#0f172a';
      ctx.fill();
    }

    // 5. FRONT LEG (Lead)
    drawTaperedSegment(ctx, pose.lHp, pose.lKn, 12.2, 8.6, art === 'jiujitsu' ? torsoColor : shortsColor, rimColor);
    drawTaperedSegment(ctx, pose.lKn, pose.lFt, 8.0, 5.4, legColorFront, rimColor);
    drawFoot(ctx, pose.lKn, pose.lFt, art, role, isGhost, true);

    // 6. FRONT ARM (Lead)
    drawTaperedSegment(ctx, pose.lSh, pose.lEl, 8.6, 6.8, armColorFront, rimColor);
    drawTaperedSegment(ctx, pose.lEl, pose.lHa, 6.6, 5.0, armColorFront, rimColor);
    drawHandOrGlove(ctx, pose.lEl, pose.lHa, art, gloveColor, isGhost);

    ctx.restore();
  }

  function drawHandOrGlove(ctx, el, ha, art, gloveColor, isGhost) {
    if (art === 'boxe' || art === 'muaythai') {
      const ang = Math.atan2(ha[1] - el[1], ha[0] - el[0]);
      ctx.save();
      ctx.translate(ha[0], ha[1]);
      ctx.rotate(ang);
      // White wrist wrap
      if (!isGhost) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-7, -5.5, 5.5, 11);
      }
      // Padded boxing/Thai glove oval
      ctx.beginPath();
      ctx.ellipse(4, 0, 10.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = gloveColor;
      ctx.fill();
      if (!isGhost) {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        // Gloss highlight
        ctx.beginPath();
        ctx.ellipse(5, -3.2, 4.5, 2.1, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fill();
      }
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(ha[0], ha[1], 5.6, 0, Math.PI * 2);
      ctx.fillStyle = gloveColor;
      ctx.fill();
    }
  }

  function drawFoot(ctx, kn, ft, art, role, isGhost, isFront) {
    const dir = ft[0] >= kn[0] ? 1 : -1;
    ctx.save();
    ctx.translate(ft[0], ft[1]);
    if (art === 'boxe') {
      ctx.fillStyle = isGhost ? 'rgba(244,63,94,0.2)' : (isFront ? '#1e293b' : '#0f172a');
      ctx.beginPath();
      ctx.ellipse(dir * 5, -2, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (art === 'muaythai') {
      // Barefoot + white ankle wrap
      if (!isGhost) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-4, -9, 8, 6);
      }
      ctx.fillStyle = isGhost ? 'rgba(244,63,94,0.2)' : '#e7b996';
      ctx.beginPath();
      ctx.ellipse(dir * 5, -1.5, 9.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = isGhost ? 'rgba(56,189,248,0.2)' : (role === 'opponent' ? '#d2a182' : '#eab894');
      ctx.beginPath();
      ctx.ellipse(dir * 4, -1.5, 8.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTrail(ctx, anim, progress) {
    if (!anim.trailJoint) return;
    const steps = 14;
    const pts = [];
    for (let s = steps; s >= 0; s--) {
      const sampleT = progress - s * 0.015;
      const st = sampleAnimation(anim, sampleT);
      const pt = st.p1[anim.trailJoint];
      if (pt) pts.push(pt);
    }
    if (pts.length < 3) return;

    ctx.save();
    for (let i = 1; i < pts.length; i++) {
      const frac = i / pts.length;
      ctx.strokeStyle = anim.trailColor || '#f43f5e';
      ctx.globalAlpha = frac * frac * 0.65;
      ctx.lineWidth = frac * 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawImpactAndVectors(ctx, state, showOverlay, isThumb) {
    if (state.impact && state.impact.alpha > 0.05) {
      const { x, y, r, label, alpha } = state.impact;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Outer shockwave ring
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, r * (1.25 - alpha * 0.3), 0, Math.PI * 2);
      ctx.stroke();

      // Inner flash burst
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      g.addColorStop(0.5, 'rgba(244, 63, 94, 0.45)');
      g.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      if (label && !isThumb) {
        ctx.font = '900 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y - r - 5);
      }
      ctx.restore();
    }

    if (showOverlay && !isThumb && state.vectors && state.vectors.length > 0) {
      ctx.save();
      state.vectors.forEach((v) => {
        const [x1, y1] = v.from;
        const [x2, y2] = v.to;
        const ang = Math.atan2(y2 - y1, x2 - x1);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.92)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Arrowhead
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 9 * Math.cos(ang - 0.45), y2 - 9 * Math.sin(ang - 0.45));
        ctx.lineTo(x2 - 9 * Math.cos(ang + 0.45), y2 - 9 * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();

        if (v.label) {
          const mx = (x1 + x2) * 0.5;
          const my = (y1 + y2) * 0.5 - 7;
          ctx.font = '700 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          const tw = ctx.measureText(v.label).width + 10;
          ctx.fillStyle = 'rgba(7, 17, 31, 0.85)';
          ctx.fillRect(mx - tw * 0.5, my - 9, tw, 14);
          ctx.fillStyle = '#7dd3fc';
          ctx.textAlign = 'center';
          ctx.fillText(v.label, mx, my + 1);
        }
      });
      ctx.restore();
    }
  }

  function renderFrameToCanvas(canvas, anim, progress, options = {}) {
    if (!canvas || !anim) return;
    const { showOverlay = true, isThumb = false } = options;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(160, Math.round(rect.width || canvas.width || STAGE_W));
    const cssH = Math.max(120, Math.round(rect.height || canvas.height || STAGE_H));

    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale((cssW * dpr) / STAGE_W, (cssH * dpr) / STAGE_H);

    drawStageBackground(ctx, anim.art);

    // Motion-echo ghost frames (like technical boxing breakdown plates!)
    const ghost2 = sampleAnimation(anim, progress - 0.12);
    const ghost1 = sampleAnimation(anim, progress - 0.06);
    const cur = sampleAnimation(anim, progress);

    drawFighter(ctx, ghost2.p1, { art: anim.art, role: 'primary', alpha: 0.22, isGhost: true });
    drawFighter(ctx, ghost1.p1, { art: anim.art, role: 'primary', alpha: 0.38, isGhost: true });

    // Opponent first if BJJ 2-fighter animation
    if (cur.p2) {
      drawFighter(ctx, cur.p2, { art: anim.art, role: 'opponent', alpha: 0.96, isGhost: false });
    }

    // Motion arc trail
    drawTrail(ctx, anim, progress);

    // Main fighter on top
    drawFighter(ctx, cur.p1, { art: anim.art, role: 'primary', alpha: 1, isGhost: false });

    // Impact shockwave & kinetic chain vectors
    drawImpactAndVectors(ctx, cur, showOverlay, isThumb);

    // Subtle top-left HUD pill inside full studio canvas
    if (!isThumb && cur.activePhase) {
      const txt = cur.activePhase.label.toUpperCase();
      ctx.font = '800 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const w = ctx.measureText(txt).width + 18;
      ctx.fillStyle = 'rgba(7, 17, 31, 0.78)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(12, 12, w, 22, 11) : ctx.rect(12, 12, w, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'left';
      ctx.fillText(txt, 21, 26.5);

      if (cur.p2) {
        // Legend for 2-fighter BJJ
        ctx.fillStyle = 'rgba(7, 17, 31, 0.72)';
        ctx.fillRect(STAGE_W - 148, 12, 136, 20);
        ctx.fillStyle = '#60a5fa';
        ctx.fillText('● Você (Azul)', STAGE_W - 142, 25);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('● Adv.', STAGE_W - 64, 25);
      }
    }

    ctx.restore();
    return cur;
  }

  // ===== Live 60 FPS Studio Player Controller =====
  class StudioPlayer {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.anim = null;
      this.running = false;
      this.speed = opts.speed || 1.0;
      this.showOverlay = opts.showOverlay !== undefined ? opts.showOverlay : true;
      this.progress = 0;
      this.lastTs = 0;
      this.rafId = null;
      this.onFrame = opts.onFrame || null;
      this._tick = this._tick.bind(this);
    }

    load(animId, autoPlay = true) {
      const a = ANIMATIONS_BY_ID[animId] || ANIMATIONS_LIST[0];
      this.anim = a;
      this.progress = 0;
      this.lastTs = 0;
      this.drawNow();
      if (autoPlay) this.play();
      else this.pause();
    }

    play() {
      if (this.running || !this.anim) return;
      this.running = true;
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this._tick);
    }

    pause() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    toggle() {
      if (this.running) this.pause();
      else this.play();
      return this.running;
    }

    setSpeed(mult) {
      this.speed = clamp(Number(mult) || 1, 0.25, 2);
    }

    setOverlay(enabled) {
      this.showOverlay = !!enabled;
      this.drawNow();
    }

    seek(p) {
      this.progress = ((p % 1) + 1) % 1;
      this.drawNow();
    }

    drawNow() {
      if (!this.canvas || !this.anim) return;
      const cur = renderFrameToCanvas(this.canvas, this.anim, this.progress, {
        showOverlay: this.showOverlay,
        isThumb: false
      });
      if (this.onFrame && cur) this.onFrame(this.progress, cur.activePhase);
    }

    _tick(ts) {
      if (!this.running || !this.anim) return;
      const dt = Math.min(0.08, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      const dur = this.anim.duration || 2.0;
      this.progress = (this.progress + (dt * this.speed) / dur) % 1;
      this.drawNow();
      this.rafId = requestAnimationFrame(this._tick);
    }

    destroy() {
      this.pause();
      this.canvas = null;
    }
  }

  function renderThumbnail(canvas, animId) {
    const anim = ANIMATIONS_BY_ID[animId];
    if (!anim || !canvas) return;
    // Pick the most iconic peak-action keyframe (around impact!) for crisp static thumbnail
    let bestT = 0.5;
    for (let i = 0; i < anim.keyframes.length; i++) {
      if (anim.keyframes[i].impact) {
        bestT = anim.keyframes[i].t;
        break;
      }
    }
    renderFrameToCanvas(canvas, anim, bestT, { showOverlay: false, isThumb: true });
  }

  window.COMBAT_ANIMATOR = {
    ANIMATIONS_LIST,
    ANIMATIONS_BY_ID,
    ANIMATIONS_BY_ART,
    StudioPlayer,
    renderThumbnail,
    renderFrameToCanvas
  };
})();
