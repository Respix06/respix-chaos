(() => {
  'use strict';

  /* =========================================================================
     1. MÉDIAS LOCAUX (PRÉ-TRAITÉS EN PLAQUES D'AMBIANCE UNIFIÉES)
     ========================================================================= */
  const MEDIA_CONFIG = {
    // Figures féminines (seules silhouettes suggérées de loin dans la brume)
    womanFountain: { src: './assets/silent-hill-fountain.jpg', role: 'figure',  w: 170, h: 170, blurPasses: 2 },
    womanForest:   { src: './assets/project-zero-2.jpg',       role: 'figure',  w: 170, h: 170, blurPasses: 2 },
    // Sources d'ambiance abstraites (textures d'ombre, brume, relief — jamais brutes)
    silentCart:    { src: './assets/silent-hill-cart.jpg',     role: 'ambient', w: 120, h: 90,  blurPasses: 3 },
    eliot:         { src: './assets/eliot-mr-robot.jpg',       role: 'ambient', w: 110, h: 90,  blurPasses: 4 },
    will:          { src: './assets/will-hannibal.jpg',        role: 'ambient', w: 110, h: 90,  blurPasses: 4 },
    gregRoots:     { src: './assets/greg-over-the-garden-wall.jpg', role: 'ambient', w: 110, h: 90, blurPasses: 4 },
    finnRain:      { src: './assets/finn-and-jake.jpg',        role: 'ambient', w: 110, h: 90,  blurPasses: 4 },
    lifeStrange:   { src: './assets/life-is-strange.jpg',      role: 'ambient', w: 120, h: 90,  blurPasses: 3 }
  };

  // Texte personnel corrigé disposé dans l'arborescence finale (3e clic)
  const FINAL_VERSE_NODES = [
    {
      tag: 'RACINE I // SOMMEIL',
      text: "« S'il te plaît, allons dormir pour une fois, ne me réveille pas, ce n'est plus possible,",
      x: 5, y: 8
    },
    {
      tag: 'BRANCHE II // SOUFFLE',
      text: "il faut que je puisse fredonner plutôt que marmonner, rythmer le désordre à défaut de cultiver le chaos,",
      x: 54, y: 12
    },
    {
      tag: 'BRANCHE III // INTROSPECTION',
      text: "j'apprends à comprendre l'amour de soi un peu plus chaque jour,",
      x: 9, y: 41
    },
    {
      tag: 'NŒUD IV // ACCORD',
      text: "joins l'accord, sans les mouvements et les battements de ton instrument, il manquera toujours quelque chose,",
      x: 52, y: 45
    },
    {
      tag: 'CIME V // RÉSONANCE',
      text: "les sensations et les émotions se relient, alors simplement chantons ensemble pour une fois. »",
      x: 24, y: 74
    }
  ];

  // Points de résonance dans la brume (sondés au curseur)
  const STAGE_ANOMALIES = {
    1: [
      {
        nx: 0.22, ny: 0.33,
        imgKey: 'silentCart',
        whisper: "La route s'efface dans la cendre. Seul le brouillard se souvient encore de ce lieu."
      },
      {
        nx: 0.76, ny: 0.30,
        imgKey: 'womanFountain',
        whisper: "Près de la fontaine, une silhouette de dos. Le regard glisse avant de pouvoir la retenir."
      },
      {
        nx: 0.28, ny: 0.70,
        imgKey: 'eliot',
        whisper: "Dans le silence fermé, la radio décroche entre deux pensées qu'on n'ose plus nommer."
      },
      {
        nx: 0.72, ny: 0.69,
        imgKey: 'finnRain',
        whisper: "La pluie froide tombe sans fin au bord de l'eau pendant que les racines rampent sous l'ombre."
      }
    ],
    2: [
      {
        nx: 0.23, ny: 0.28,
        imgKey: 'gregRoots',
        whisper: "Les ronces se faufilent sans bruit. Le poids du sommeil finit par tout recouvrir."
      },
      {
        nx: 0.75, ny: 0.34,
        imgKey: 'womanForest',
        whisper: "Entre les arbres sombres, elle s'éloigne encore, presque dissoute dans la brume."
      },
      {
        nx: 0.26, ny: 0.68,
        imgKey: 'will',
        whisper: "L'ombre et la fièvre se confondent sous une lueur rouge à peine perceptible."
      },
      {
        nx: 0.74, ny: 0.70,
        imgKey: 'lifeStrange',
        whisper: "Une présence translucide traverse la nuit, trop fragile pour survivre au réveil."
      }
    ]
  };

  const STAGE_BUTTON_LABELS = [
    { step: 'ÉTAPE 0 / 3', title: 'ENTRER DANS LA BRUME' },
    { step: 'ÉTAPE 1 / 3', title: 'SONDER LE SOUVENIR' },
    { step: 'ÉTAPE 2 / 3', title: 'LAISSER L’OMBRE SE REFERMER' },
    { step: 'ÉTAPE 3 / 3 // ARBORESCENCE', title: 'RECOMMENCER LE CYCLE' }
  ];

  /* =========================================================================
     2. CANVAS RÉTRO OPTIMISÉ (480x270 — PIXEL ART PS1/PS2 SANS LAG)
     ========================================================================= */
  const canvas = document.getElementById('world-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const whisperLayer = document.getElementById('whisper-layer');
  const finalArborescence = document.getElementById('final-arborescence');
  const treeTextContainer = document.getElementById('tree-text-container');
  const stageControl = document.getElementById('stage-control');
  const advanceBtn = document.getElementById('advance-btn');
  const btnStep = advanceBtn.querySelector('.btn-step');
  const btnTitle = advanceBtn.querySelector('.btn-title');
  const hudState = document.getElementById('hud-state');

  const audioJoji = document.getElementById('audio-joji');
  const audioPz = document.getElementById('audio-pz');
  const audioClick = document.getElementById('audio-click');

  const W = 480;
  const H = 270;
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = true;

  const state = {
    stage: 0,
    stageProgress: 0,
    creepTimer: 0,
    mouseX: 0.5,
    mouseY: 0.5,
    smoothMouseX: 0.5,
    smoothMouseY: 0.5,
    mouseSpeed: 0,
    nearestAnomalyDist: 1,
    plates: {},
    fogSprites: [],
    grainPatterns: [],
    grainFrame: 0,
    grainAccum: 0,
    rainDrops: [],
    fogClouds: [],
    petals: [],
    brambles: [],
    anomalies: [],
    // Audio
    audioReady: false,
    audioCtx: null,
    analyser: null,
    freqData: null,
    bassEnergy: 0,
    radioDropoutGain: null,
    radioLpFilter: null,
    staticBurstGain: null,
    mouseOsc: null,
    mouseFilter: null,
    mouseGain: null,
    nextDropoutAt: 6.5,
    dropoutEndAt: 0,
    inDropout: false
  };

  /* =========================================================================
     3. PRÉ-CALCUL UNIQUE DES PLAQUES D'AMBIANCE, DE LA BRUME ET DU GRAIN
        (EXÉCUTÉ 1 SEULE FOIS -> 0 LAG PENDANT LE RENDU)
     ========================================================================= */
  function bakeAtmosphericPlate(img, cfg) {
    // 1) Adoucissement organique par sous-échantillonnage progressif (sans ctx.filter)
    let curW = Math.max(24, Math.floor(cfg.w / (cfg.role === 'figure' ? 1.5 : 3.2)));
    let curH = Math.max(24, Math.floor(cfg.h / (cfg.role === 'figure' ? 1.5 : 3.2)));

    const tiny = document.createElement('canvas');
    tiny.width = curW;
    tiny.height = curH;
    const tctx = tiny.getContext('2d');
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(img, 0, 0, curW, curH);

    // Deuxième passe très douce pour les fonds d'ambiance afin d'effacer tout trait brut
    if (cfg.role === 'ambient') {
      const micro = document.createElement('canvas');
      micro.width = Math.max(18, Math.floor(curW * 0.55));
      micro.height = Math.max(18, Math.floor(curH * 0.55));
      const mctx = micro.getContext('2d');
      mctx.imageSmoothingEnabled = true;
      mctx.drawImage(tiny, 0, 0, micro.width, micro.height);
      tctx.clearRect(0, 0, curW, curH);
      tctx.drawImage(micro, 0, 0, curW, curH);
    }

    const plate = document.createElement('canvas');
    plate.width = cfg.w;
    plate.height = cfg.h;
    const pctx = plate.getContext('2d');
    pctx.imageSmoothingEnabled = true;
    pctx.drawImage(tiny, 0, 0, cfg.w, cfg.h);

    // 2) Unification chromatique (ombres noires, cendre froide, soupçon de rouge sombre)
    //    + fondu radial absolu pour supprimer tout bord rectangulaire
    try {
      const id = pctx.getImageData(0, 0, cfg.w, cfg.h);
      const d = id.data;
      const cx = cfg.w * 0.5;
      const cy = cfg.h * 0.5;
      const rx = cfg.w * 0.48;
      const ry = cfg.h * 0.48;
      const contrastPow = cfg.role === 'figure' ? 1.32 : 1.55;

      for (let y = 0; y < cfg.h; y++) {
        const dy = (y - cy) / ry;
        const dy2 = dy * dy;
        for (let x = 0; x < cfg.w; x++) {
          const dx = (x - cx) / rx;
          const dist = Math.sqrt(dx * dx + dy2);
          const idx = (y * cfg.w + x) * 4;

          if (dist >= 1) {
            d[idx + 3] = 0;
            continue;
          }

          // Smoothstep radial doux (zéro cassure géométrique)
          const edge = 1 - dist;
          const radialAlpha = edge * edge * (3 - 2 * edge);

          const lum = (0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2]) / 255;
          const curved = Math.pow(lum, contrastPow);

          // Palette unifiée : cendre nocturne + micro-teinte rouge profond dans les ombres
          d[idx]     = Math.min(255, Math.floor(14 + curved * 136));
          d[idx + 1] = Math.min(255, Math.floor(6  + curved * 116));
          d[idx + 2] = Math.min(255, Math.floor(8  + curved * 120));
          d[idx + 3] = Math.floor(radialAlpha * (cfg.role === 'figure' ? 235 : 195));
        }
      }
      pctx.putImageData(id, 0, 0);
    } catch {
      // Repli sans getImageData si ouvert directement en file:// local
      pctx.globalCompositeOperation = 'source-atop';
      pctx.fillStyle = 'rgba(22, 10, 12, 0.72)';
      pctx.fillRect(0, 0, cfg.w, cfg.h);

      pctx.globalCompositeOperation = 'destination-in';
      const grad = pctx.createRadialGradient(cfg.w / 2, cfg.h / 2, cfg.w * 0.08, cfg.w / 2, cfg.h / 2, cfg.w * 0.48);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.65, 'rgba(255,255,255,0.45)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      pctx.fillStyle = grad;
      pctx.fillRect(0, 0, cfg.w, cfg.h);
      pctx.globalCompositeOperation = 'source-over';
    }

    return plate;
  }

  function preloadPlates() {
    for (const [key, cfg] of Object.entries(MEDIA_CONFIG)) {
      const img = new Image();
      img.onload = () => {
        state.plates[key] = bakeAtmosphericPlate(img, cfg);
      };
      img.src = cfg.src;
    }
  }

  function createFogSprite(r, g, b, peakAlpha) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const fctx = c.getContext('2d');
    const grad = fctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${peakAlpha})`);
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${peakAlpha * 0.4})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    fctx.fillStyle = grad;
    fctx.fillRect(0, 0, size, size);
    return c;
  }

  function buildGrainAndDitherPatterns() {
    const BAYER = [
      [ 0,  8,  2, 10],
      [12,  4, 14,  6],
      [ 3, 11,  1,  9],
      [15,  7, 13,  5]
    ];

    // 4 tuiles de grain/tramage PS1 pré-calculées -> coût quasi nul à l'exécution
    for (let f = 0; f < 4; f++) {
      const tile = document.createElement('canvas');
      tile.width = 96;
      tile.height = 96;
      const gctx = tile.getContext('2d');
      const id = gctx.createImageData(96, 96);
      const d = id.data;

      for (let y = 0; y < 96; y++) {
        for (let x = 0; x < 96; x++) {
          const idx = (y * 96 + x) * 4;
          const bayer = (BAYER[y & 3][x & 3] / 15) - 0.5;
          const rnd = Math.random() - 0.5;
          const v = bayer * 0.55 + rnd * 0.85;

          if (v > 0) {
            d[idx]     = 170;
            d[idx + 1] = 158;
            d[idx + 2] = 160;
            d[idx + 3] = Math.min(44, Math.floor(v * 52));
          } else {
            d[idx]     = 8;
            d[idx + 1] = 3;
            d[idx + 2] = 4;
            d[idx + 3] = Math.min(54, Math.floor(-v * 68));
          }
        }
      }
      gctx.putImageData(id, 0, 0);
      state.grainPatterns.push(ctx.createPattern(tile, 'repeat'));
    }
  }

  function initAtmosphere() {
    // 2 nappes de brume pré-calculées : cendre froide + ombre rouge très basse
    state.fogSprites = [
      createFogSprite(40, 46, 50, 0.22),
      createFogSprite(68, 16, 22, 0.14)
    ];

    buildGrainAndDitherPatterns();

    state.rainDrops = Array.from({ length: 95 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 5 + Math.random() * 9,
      speed: 95 + Math.random() * 110,
      drift: -16 - Math.random() * 12
    }));

    state.fogClouds = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      size: 130 + Math.random() * 150,
      vx: (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 7),
      vy: (Math.random() - 0.5) * 2.5,
      spriteIdx: i % 4 === 0 ? 1 : 0, // 25% teinte ombre rouge très discrète
      alpha: 0.35 + (i % 3) * 0.14
    }));

    state.petals = Array.from({ length: 16 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -6 - Math.random() * 8,
      vy: 8 + Math.random() * 12,
      size: 1.2 + Math.random() * 1.1
    }));

    generateNaturalBrambles();
  }

  /* =========================================================================
     4. RONCES NATURELLES, SIMPLES ET SINISTRES QUI SE FAUFILENT DOUCEMENT
     ========================================================================= */
  function generateNaturalBrambles() {
    state.brambles = [];
    const total = 26;

    for (let i = 0; i < total; i++) {
      // Répartition naturelle autour des 4 bords + coins
      const edge = i % 4;
      let sx, sy, baseAngle;
      if (edge === 0) {
        sx = (i / total) * W + (Math.random() - 0.5) * 40;
        sy = -4;
        baseAngle = Math.PI / 2 + (Math.random() - 0.5) * 0.55;
      } else if (edge === 1) {
        sx = W + 4;
        sy = Math.random() * H;
        baseAngle = Math.PI + (Math.random() - 0.5) * 0.55;
      } else if (edge === 2) {
        sx = Math.random() * W;
        sy = H + 4;
        baseAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.55;
      } else {
        sx = -4;
        sy = Math.random() * H;
        baseAngle = (Math.random() - 0.5) * 0.55;
      }

      // Pré-génération de la courbure organique (tige simple, effilée, sinistre)
      const segments = 18;
      const totalLen = 95 + Math.random() * 145;
      const stepLen = totalLen / segments;
      const nodes = [];
      let ang = baseAngle;
      const driftA = (Math.random() - 0.5) * 0.18;
      const freq = 0.35 + Math.random() * 0.3;
      const phase = Math.random() * Math.PI * 2;

      for (let s = 0; s <= segments; s++) {
        const t = s / segments;
        ang += Math.sin(phase + s * freq) * 0.14 + driftA * 0.25;
        nodes.push({
          angle: ang,
          stepLen,
          hasThorn: s >= 3 && s <= segments - 2 && s % 3 === 0,
          thornSide: (s + i) % 2 === 0 ? 1 : -1,
          hasFork: s === 6 || s === 11,
          forkSide: (s + i) % 2 === 0 ? -1 : 1,
          forkLen: 18 + Math.random() * 24 * (1 - t * 0.4)
        });
      }

      state.brambles.push({
        sx,
        sy,
        nodes,
        baseWidth: 1.6 + Math.random() * 1.9,
        swaySpeed: 0.22 + Math.random() * 0.22,
        swayPhase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.28 // Décalage naturel d'apparition
      });
    }
  }

  function drawCreepingBrambles(timeSec, globalGrowth, mx, my) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < state.brambles.length; i++) {
      const b = state.brambles[i];
      const localGrowth = Math.max(0, Math.min(1, (globalGrowth - b.delay) / (1 - b.delay)));
      if (localGrowth <= 0.01) continue;

      const maxSegFloat = localGrowth * (b.nodes.length - 1);
      const fullSegs = Math.floor(maxSegFloat);
      const frac = maxSegFloat - fullSegs;

      let x = b.sx;
      let y = b.sy;

      // Mouvement extrêmement lent et rampant
      const slowBreath = Math.sin(timeSec * b.swaySpeed + b.swayPhase) * 0.055;

      // Calcul des points actifs de la ronce
      const ptsX = [x];
      const ptsY = [y];
      const ptsA = [b.nodes[0].angle];

      for (let s = 0; s <= fullSegs && s < b.nodes.length - 1; s++) {
        const node = b.nodes[s];
        const segScale = s === fullSegs ? frac : 1;
        let a = node.angle + slowBreath * (s / 8);

        // Légère attirance organique très douce vers la présence du curseur
        if (state.stage >= 1) {
          const dx = mx - x;
          const dy = my - y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 7500 && dist2 > 64) {
            const targetA = Math.atan2(dy, dx);
            const diff = Math.atan2(Math.sin(targetA - a), Math.cos(targetA - a));
            a += diff * 0.06;
          }
        }

        x += Math.cos(a) * node.stepLen * segScale;
        y += Math.sin(a) * node.stepLen * segScale;
        ptsX.push(x);
        ptsY.push(y);
        ptsA.push(a);
      }

      const count = ptsX.length;
      if (count < 2) continue;

      // Halo d'ombre rouge-noir à peine perceptible sous la ronce
      ctx.strokeStyle = 'rgba(32, 6, 10, 0.34)';
      ctx.lineWidth = b.baseWidth + 1.4;
      ctx.beginPath();
      ctx.moveTo(ptsX[0], ptsY[0]);
      for (let k = 1; k < count; k++) ctx.lineTo(ptsX[k], ptsY[k]);
      ctx.stroke();

      // Corps principal noir simple et effilé
      for (let k = 0; k < count - 1; k++) {
        const t = k / (b.nodes.length - 1);
        const w = Math.max(0.55, b.baseWidth * (1 - t * 0.82));

        ctx.strokeStyle = '#040203';
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(ptsX[k], ptsY[k]);
        ctx.lineTo(ptsX[k + 1], ptsY[k + 1]);
        ctx.stroke();

        const node = b.nodes[k];

        // Fines épines discrètes et acérées
        if (node.hasThorn && k < count - 1) {
          const ta = ptsA[k] + node.thornSide * 1.15;
          const tLen = 2.6 + w * 0.85;
          ctx.lineWidth = 0.65;
          ctx.strokeStyle = '#090304';
          ctx.beginPath();
          ctx.moveTo(ptsX[k], ptsY[k]);
          ctx.lineTo(ptsX[k] + Math.cos(ta) * tLen, ptsY[k] + Math.sin(ta) * tLen);
          ctx.stroke();
        }

        // Ramification secondaire fine qui se déploie doucement
        if (node.hasFork && k < count - 2) {
          const forkGrow = Math.min(1, (maxSegFloat - k) / 4);
          if (forkGrow > 0.05) {
            const fa1 = ptsA[k] + node.forkSide * 0.52 + slowBreath;
            const fa2 = fa1 + node.forkSide * 0.28;
            const len1 = node.forkLen * 0.55 * forkGrow;
            const len2 = node.forkLen * 0.45 * forkGrow;
            const mx1 = ptsX[k] + Math.cos(fa1) * len1;
            const my1 = ptsY[k] + Math.sin(fa1) * len1;
            const ex = mx1 + Math.cos(fa2) * len2;
            const ey = my1 + Math.sin(fa2) * len2;

            ctx.strokeStyle = '#050203';
            ctx.lineWidth = Math.max(0.45, w * 0.5);
            ctx.beginPath();
            ctx.moveTo(ptsX[k], ptsY[k]);
            ctx.quadraticCurveTo(mx1, my1, ex, ey);
            ctx.stroke();
          }
        }
      }
    }
  }

  /* =========================================================================
     5. MOTEUR AUDIO UNIFIÉ : AMBIANCE RADIO IMPERCEPTIBLE + COUPURES RADIO
     ========================================================================= */
  function createRadioSaturationCurve(amount = 14) {
    const samples = 256;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  function createColdReverbImpulse(actx, duration = 2.4, decay = 2.9) {
    const rate = actx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = actx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  function startRainAndRadioStatic(actx, masterOut) {
    // Bruit rose doux pour pluie fine lointaine + souffle radio imperceptible
    const bufLen = actx.sampleRate * 3;
    const buf = actx.createBuffer(1, bufLen, actx.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.1;
    }

    // 1) Pluie glaciale très discrète
    const rainSrc = actx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;

    const rainHp = actx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 780;

    const rainLp = actx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 2800;

    const rainGain = actx.createGain();
    rainGain.gain.value = 0.14;

    rainSrc.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(masterOut);
    rainSrc.start();

    // 2) Souffle AM continu + pics légers lors des coupures radio
    const staticSrc = actx.createBufferSource();
    staticSrc.buffer = buf;
    staticSrc.loop = true;

    const staticBp = actx.createBiquadFilter();
    staticBp.type = 'bandpass';
    staticBp.frequency.value = 1450;
    staticBp.Q.value = 1.6;

    const staticGain = actx.createGain();
    staticGain.gain.value = 0.025;

    staticSrc.connect(staticBp);
    staticBp.connect(staticGain);
    staticGain.connect(masterOut);
    staticSrc.start();

    state.staticBurstGain = staticGain;
  }

  function initMouseResonance(actx, masterOut, reverbNode) {
    const osc = actx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 210;

    const filter = actx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 5.5;

    const gain = actx.createGain();
    gain.gain.value = 0.0001;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterOut);
    gain.connect(reverbNode);
    osc.start();

    state.mouseOsc = osc;
    state.mouseFilter = filter;
    state.mouseGain = gain;
  }

  function setupAudioEngine() {
    if (state.audioReady) {
      if (state.audioCtx && state.audioCtx.state === 'suspended') {
        state.audioCtx.resume().catch(() => {});
      }
      if (audioJoji.paused) audioJoji.play().catch(() => {});
      if (audioPz.paused) audioPz.play().catch(() => {});
      return;
    }

    state.audioReady = true;
    audioJoji.loop = true;
    audioPz.loop = true;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const actx = new AudioContextClass();
      state.audioCtx = actx;

      // Volume global très posé, en fond sonore imperceptible
      const masterGain = actx.createGain();
      masterGain.gain.value = 0.26;
      masterGain.connect(actx.destination);

      const coldReverb = actx.createConvolver();
      coldReverb.buffer = createColdReverbImpulse(actx, 2.5, 2.9);
      const reverbReturn = actx.createGain();
      reverbReturn.gain.value = 0.34;
      coldReverb.connect(reverbReturn);
      reverbReturn.connect(masterGain);

      // Bus radio partagé : soude Joji, Project Zero et le clic dans le même espace acoustique
      const radioBus = actx.createGain();
      radioBus.gain.value = 1.0;

      const radioShaper = actx.createWaveShaper();
      radioShaper.curve = createRadioSaturationCurve(12);

      const radioHp = actx.createBiquadFilter();
      radioHp.type = 'highpass';
      radioHp.frequency.value = 380;

      const radioLp = actx.createBiquadFilter();
      radioLp.type = 'lowpass';
      radioLp.frequency.value = 2100;

      const radioMid = actx.createBiquadFilter();
      radioMid.type = 'peaking';
      radioMid.frequency.value = 1080;
      radioMid.Q.value = 1.9;
      radioMid.gain.value = 3.2;

      const radioDropoutGain = actx.createGain();
      radioDropoutGain.gain.value = 1.0;

      const analyser = actx.createAnalyser();
      analyser.fftSize = 64;

      radioBus.connect(radioShaper);
      radioShaper.connect(radioHp);
      radioHp.connect(radioLp);
      radioLp.connect(radioMid);
      radioMid.connect(radioDropoutGain);
      radioDropoutGain.connect(analyser);
      analyser.connect(masterGain);
      radioDropoutGain.connect(coldReverb);

      state.radioLpFilter = radioLp;
      state.radioDropoutGain = radioDropoutGain;
      state.analyser = analyser;
      state.freqData = new Uint8Array(analyser.frequencyBinCount);

      // 1) Joji — plan principal dégradé vieille radio
      const jojiSrc = actx.createMediaElementSource(audioJoji);
      const jojiGain = actx.createGain();
      jojiGain.gain.value = 0.62;
      jojiSrc.connect(jojiGain);
      jojiGain.connect(radioBus);

      // 2) Project Zero — fond lointain encore plus étouffé et fondu dans la brume
      const pzSrc = actx.createMediaElementSource(audioPz);
      const pzLp = actx.createBiquadFilter();
      pzLp.type = 'lowpass';
      pzLp.frequency.value = 1050;
      const pzGain = actx.createGain();
      pzGain.gain.value = 0.36;
      pzSrc.connect(pzLp);
      pzLp.connect(pzGain);
      pzGain.connect(radioBus);

      // 3) Son de clic fondu dans la même réverbération/radio (jamais agressif)
      const clickSrc = actx.createMediaElementSource(audioClick);
      const clickLp = actx.createBiquadFilter();
      clickLp.type = 'lowpass';
      clickLp.frequency.value = 1550;
      const clickGain = actx.createGain();
      clickGain.gain.value = 0.34;
      clickSrc.connect(clickLp);
      clickLp.connect(clickGain);
      clickGain.connect(masterGain);
      clickGain.connect(coldReverb);

      startRainAndRadioStatic(actx, masterGain);
      initMouseResonance(actx, masterGain, coldReverb);

      if (actx.state === 'suspended') {
        actx.resume().catch(() => {});
      }
    } catch {
      audioJoji.volume = 0.22;
      audioPz.volume = 0.11;
      audioClick.volume = 0.14;
    }

    audioJoji.play().catch(() => {});
    audioPz.play().catch(() => {});
  }

  function triggerClickSound() {
    try {
      audioClick.currentTime = 0;
      audioClick.play().catch(() => {});
    } catch {
      // Ignorer
    }
  }

  function updateAudioAndRadioCutouts(timeSec) {
    if (state.analyser && state.freqData) {
      state.analyser.getByteFrequencyData(state.freqData);
      let sum = 0;
      for (let i = 0; i < 10; i++) sum += state.freqData[i];
      state.bassEnergy = (sum / 10) / 255;
    } else {
      state.bassEnergy = 0.12 + 0.08 * Math.sin(timeSec * 2.1);
    }

    if (!state.audioCtx || state.stage === 0) return;
    const now = state.audioCtx.currentTime;

    // Gestion organique des coupures et pertes de fréquence radio
    if (!state.inDropout && timeSec >= state.nextDropoutAt) {
      state.inDropout = true;
      const isDeepCut = Math.random() < 0.45;
      const dur = isDeepCut ? (0.16 + Math.random() * 0.32) : (0.55 + Math.random() * 0.9);
      state.dropoutEndAt = timeSec + dur;

      if (state.radioDropoutGain) {
        state.radioDropoutGain.gain.setTargetAtTime(isDeepCut ? 0.06 : 0.28, now, 0.03);
      }
      if (state.radioLpFilter) {
        state.radioLpFilter.frequency.setTargetAtTime(isDeepCut ? 720 : 1100, now, 0.05);
      }
      if (state.staticBurstGain) {
        state.staticBurstGain.gain.setTargetAtTime(isDeepCut ? 0.075 : 0.048, now, 0.03);
      }
    } else if (state.inDropout && timeSec >= state.dropoutEndAt) {
      state.inDropout = false;
      state.nextDropoutAt = timeSec + 5.5 + Math.random() * 9.5;

      if (state.radioDropoutGain) {
        state.radioDropoutGain.gain.setTargetAtTime(1.0, now, 0.16);
      }
      if (state.staticBurstGain) {
        state.staticBurstGain.gain.setTargetAtTime(0.025, now, 0.18);
      }
    }

    // Dérive lente de réception radio quand il n'y a pas de coupure franche
    if (!state.inDropout && state.radioLpFilter) {
      const drift = 1950 + Math.sin(timeSec * 0.65) * 260 - state.stage * 140;
      state.radioLpFilter.frequency.setTargetAtTime(Math.max(1150, drift), now, 0.25);
    }

    // Sonde sonore très discrète liée au mouvement du curseur
    if (state.mouseGain && state.mouseOsc && state.mouseFilter) {
      const prox = Math.max(0, 1 - state.nearestAnomalyDist / 0.24);
      const speedNorm = Math.min(1, state.mouseSpeed * 22);

      if (speedNorm > 0.04 || prox > 0.25) {
        const freq = 175 + (1 - state.smoothMouseY) * 195 + prox * 130;
        const targetG = Math.min(0.032, speedNorm * 0.018 + prox * 0.018);
        state.mouseOsc.frequency.setTargetAtTime(freq, now, 0.1);
        state.mouseFilter.frequency.setTargetAtTime(freq * 1.6, now, 0.1);
        state.mouseGain.gain.setTargetAtTime(targetG, now, 0.12);
      } else {
        state.mouseGain.gain.setTargetAtTime(0.0001, now, 0.28);
      }
    }
  }

  /* =========================================================================
     6. PROGRESSION EN 3 CLICS & ARBORESCENCE FINALE
     ========================================================================= */
  function buildStageWhispers(stageNum) {
    whisperLayer.replaceChildren();
    state.anomalies = [];

    const list = STAGE_ANOMALIES[stageNum];
    if (!list) return;

    for (const item of list) {
      const el = document.createElement('div');
      el.className = 'memory-whisper';
      el.style.left = `${item.nx * 100}%`;
      el.style.top = `${item.ny * 100}%`;
      el.textContent = item.whisper;
      whisperLayer.appendChild(el);

      state.anomalies.push({
        ...item,
        el,
        visibility: 0
      });
    }
  }

  function buildFinalArborescence() {
    treeTextContainer.replaceChildren();
    finalArborescence.classList.remove('hidden');

    FINAL_VERSE_NODES.forEach((node, idx) => {
      const verse = document.createElement('article');
      verse.className = 'branch-verse';
      verse.style.left = `${node.x}%`;
      verse.style.top = `${node.y}%`;

      const tag = document.createElement('span');
      tag.className = 'node-tag';
      tag.textContent = node.tag;

      const body = document.createElement('p');
      body.textContent = node.text;

      verse.append(tag, body);
      treeTextContainer.appendChild(verse);

      setTimeout(() => {
        verse.classList.add('bloomed');
      }, 600 + idx * 720);
    });

    requestAnimationFrame(() => {
      finalArborescence.classList.add('visible');
    });
  }

  function advanceStage() {
    setupAudioEngine();
    triggerClickSound();

    if (state.stage >= 3) {
      state.stage = 0;
      state.stageProgress = 0;
      state.creepTimer = 0;
      whisperLayer.replaceChildren();
      state.anomalies = [];
      finalArborescence.classList.remove('visible');
      finalArborescence.classList.add('hidden');
      stageControl.classList.remove('docked-bottom');
      hudState.textContent = 'ONDE : REPRISE DU CYCLE';
      generateNaturalBrambles();
    } else {
      state.stage += 1;
      state.stageProgress = 0;
    }

    const label = STAGE_BUTTON_LABELS[state.stage];
    btnStep.textContent = label.step;
    btnTitle.textContent = label.title;

    if (state.stage === 1) {
      hudState.textContent = 'FRÉQUENCE INSTABLE // BRUME NOCTURNE';
      stageControl.classList.add('docked-bottom');
      buildStageWhispers(1);
    } else if (state.stage === 2) {
      hudState.textContent = 'SUBMERSION LENTE // RONCES ET MÉMOIRE';
      buildStageWhispers(2);
    } else if (state.stage === 3) {
      hudState.textContent = 'ARBORESCENCE // DERNIER ACCORD';
      whisperLayer.replaceChildren();
      state.anomalies = [];
      buildFinalArborescence();
    }
  }

  /* =========================================================================
     7. RENDU FLUIDE 60 FPS (PLAQUES FUSIONNÉES, BRUME, RONCES, ARBORESCENCE)
     ========================================================================= */
  function drawPlate(key, x, y, w, h, alpha) {
    const plate = state.plates[key];
    if (!plate || alpha <= 0.005) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(plate, x, y, w, h);
    ctx.globalAlpha = 1;
  }

  function drawFinalArborescenceTree(timeSec) {
    const baseX = W * 0.5;
    const baseY = H + 8;

    function branch(x, y, len, angle, depth) {
      if (depth <= 0 || len < 5) return;
      const sway = Math.sin(timeSec * 0.45 + depth * 1.1) * 0.028;
      const nx = x + Math.cos(angle + sway) * len;
      const ny = y + Math.sin(angle + sway) * len;

      ctx.strokeStyle = depth > 4 ? '#060304' : 'rgba(42, 22, 26, 0.85)';
      ctx.lineWidth = depth * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      if (depth <= 2) {
        ctx.fillStyle = `rgba(176, 152, 156, ${0.14 + state.bassEnergy * 0.25})`;
        ctx.fillRect(nx - 1, ny - 1, 2, 2);
      }

      branch(nx, ny, len * 0.77, angle - 0.37, depth - 1);
      branch(nx, ny, len * 0.77, angle + 0.35, depth - 1);
    }

    branch(baseX, baseY, 52 + state.bassEnergy * 4, -Math.PI / 2, 7);

    // Filaments discrets reliant les 5 versets à l'arbre
    ctx.strokeStyle = 'rgba(116, 46, 54, 0.16)';
    ctx.lineWidth = 0.7;
    for (const node of FINAL_VERSE_NODES) {
      const tx = ((node.x + 14) / 100) * W;
      const ty = ((node.y + 6) / 100) * H;
      ctx.beginPath();
      ctx.moveTo(baseX, H * 0.6);
      ctx.quadraticCurveTo(W * 0.5, ty, tx, ty);
      ctx.stroke();
    }
  }

  let lastFrameTime = performance.now();

  function renderFrame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameTime) / 1000));
    lastFrameTime = nowMs;
    const timeSec = nowMs * 0.001;

    state.stageProgress = Math.min(1, state.stageProgress + dt * 0.28);
    if (state.stage > 0) {
      // Fermeture passive très lente des ronces tant qu'on reste dans la scène
      state.creepTimer = Math.min(1, state.creepTimer + dt * 0.0065);
    }

    const lerp = 1 - Math.exp(-6.5 * dt);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * lerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * lerp;
    state.mouseSpeed *= Math.exp(-7 * dt);

    updateAudioAndRadioCutouts(timeSec);

    // Fond nuit profonde avec soupçon de rouge sombre imperceptible
    ctx.fillStyle = '#070405';
    ctx.fillRect(0, 0, W, H);

    // Légère respiration d'ombre rouge très basse en fond
    const redGlow = ctx.createRadialGradient(W * 0.5, H * 0.52, 10, W * 0.5, H * 0.52, W * 0.62);
    redGlow.addColorStop(0, `rgba(48, 10, 16, ${0.14 + state.bassEnergy * 0.08})`);
    redGlow.addColorStop(1, 'rgba(6, 3, 4, 0)');
    ctx.fillStyle = redGlow;
    ctx.fillRect(0, 0, W, H);

    const mx = state.smoothMouseX * W;
    const my = state.smoothMouseY * H;
    const radioPulse = (state.inDropout ? 0.01 : 0.03) + state.bassEnergy * 0.05;

    // 1) ATMOSPHÈRES FUSIONNÉES (TOUTES LES 8 SOURCES, AUCUN VISUEL BRUT)
    if (state.stage === 0) {
      drawPlate('silentCart', -20, -10, W + 40, H + 20, 0.26);
      drawPlate('womanFountain', W * 0.44, H * 0.04, W * 0.44, H * 0.92, 0.14);
    } else if (state.stage === 1) {
      drawPlate('silentCart', -24, -10, W * 0.8, H + 20, 0.34);
      drawPlate('eliot', W * 0.26, -16, W * 0.78, H + 30, 0.28);
      drawPlate('finnRain', W * 0.06, H * 0.05, W * 0.88, H * 0.95, 0.26);
      // Silhouette lointaine de la femme, flottante et insaisissable
      drawPlate(
        'womanFountain',
        W * 0.48 + Math.sin(timeSec * 0.35) * 8,
        H * 0.04,
        W * 0.42,
        H * 0.92,
        0.24 + radioPulse
      );
    } else if (state.stage === 2) {
      drawPlate('will', -18, -14, W * 0.72, H + 28, 0.34);
      drawPlate('lifeStrange', W * 0.24, -12, W * 0.8, H + 24, 0.32);
      drawPlate('gregRoots', -12, H * 0.04, W * 0.7, H * 0.96, 0.32);
      drawPlate(
        'womanForest',
        W * 0.38 + Math.cos(timeSec * 0.4) * 7,
        H * 0.02,
        W * 0.46,
        H * 0.96,
        0.30 + radioPulse
      );
      drawPlate('womanFountain', W * 0.18, H * 0.1, W * 0.42, H * 0.82, 0.14);
    } else if (state.stage === 3) {
      drawPlate('gregRoots', W * 0.12, 0, W * 0.76, H, 0.24);
      drawPlate('womanFountain', W * 0.04, 0, W * 0.46, H, 0.17);
      drawPlate('womanForest', W * 0.50, 0, W * 0.46, H, 0.17);
    }

    // 2) SONDE DE LA SOURIS : RÉVÉLATION DOUCE DES ANOMALIES SANS BORDS BRUTS
    let minDist = 1;
    for (const anom of state.anomalies) {
      const dist = Math.hypot(state.smoothMouseX - anom.nx, state.smoothMouseY - anom.ny);
      if (dist < minDist) minDist = dist;

      const targetVis = dist < 0.19 ? 1 - dist / 0.19 : 0;
      anom.visibility += (targetVis - anom.visibility) * (1 - Math.exp(-5 * dt));

      if (anom.visibility > 0.03) {
        drawPlate(
          anom.imgKey,
          anom.nx * W - 68,
          anom.ny * H - 54,
          136,
          108,
          anom.visibility * 0.48
        );
      }

      if (anom.visibility > 0.42) {
        anom.el.classList.add('revealed');
      } else {
        anom.el.classList.remove('revealed');
      }
    }
    state.nearestAnomalyDist = minDist;

    // 3) BRUME VOLUMÉTRIQUE PRÉ-CALCULÉE (CENDRE + OMBRE ROUGE TRÈS BASSE)
    for (const cloud of state.fogClouds) {
      cloud.x += cloud.vx * dt;
      cloud.y += cloud.vy * dt;
      const half = cloud.size * 0.5;
      if (cloud.x < -half) cloud.x = W + half;
      if (cloud.x > W + half) cloud.x = -half;
      if (cloud.y < -half) cloud.y = H + half;
      if (cloud.y > H + half) cloud.y = -half;

      ctx.globalAlpha = cloud.alpha;
      ctx.drawImage(
        state.fogSprites[cloud.spriteIdx],
        cloud.x - half,
        cloud.y - half,
        cloud.size,
        cloud.size
      );
    }
    ctx.globalAlpha = 1;

    // Halo de perception discret autour du curseur
    const haloR = 64 + state.bassEnergy * 14;
    const lantern = ctx.createRadialGradient(mx, my, 2, mx, my, haloR);
    lantern.addColorStop(0, 'rgba(176, 178, 182, 0.11)');
    lantern.addColorStop(0.55, 'rgba(84, 34, 42, 0.05)');
    lantern.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lantern;
    ctx.beginPath();
    ctx.arc(mx, my, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 4) PLUIE FINE & QUELQUES PÉTALES SOMBRES
    if (state.stage >= 1) {
      ctx.fillStyle = 'rgba(98, 22, 30, 0.45)';
      for (const p of state.petals) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
        if (p.x < 0) p.x = W;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
    }

    ctx.strokeStyle = 'rgba(154, 162, 168, 0.2)';
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    for (const drop of state.rainDrops) {
      drop.x += drop.drift * dt;
      drop.y += drop.speed * dt;
      if (drop.y > H) {
        drop.y = -drop.len;
        drop.x = Math.random() * W;
      }
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x + drop.drift * 0.08, drop.y + drop.len);
    }
    ctx.stroke();

    // 5) RONCES QUI SE FAUFILENT ET SE REFERMENT PETIT À PETIT
    const stageBaseGrowth = [0.16, 0.42, 0.74, 0.96][state.stage];
    const smoothGrowth = stageBaseGrowth * (0.55 + 0.45 * state.stageProgress) + state.creepTimer * 0.14;
    drawCreepingBrambles(timeSec, Math.min(1, smoothGrowth), mx, my);

    // 6) ARBORESCENCE FINALE AU 3E CLIC
    if (state.stage === 3) {
      drawFinalArborescenceTree(timeSec);
    }

    // 7) GRAIN & TRAMAGE RÉTRO PRÉ-CALCULÉ (CADENCE PELLICULE 18 FPS, ZÉRO LAG)
    state.grainAccum += dt;
    if (state.grainAccum >= 0.055) {
      state.grainAccum = 0;
      state.grainFrame = (state.grainFrame + 1) & 3;
    }

    const pat = state.grainPatterns[state.grainFrame];
    if (pat) {
      ctx.save();
      const ox = (state.grainFrame * 23) % 96;
      const oy = (state.grainFrame * 37) % 96;
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pat;
      ctx.globalAlpha = state.inDropout ? 0.55 : 0.34;
      ctx.fillRect(ox, oy, W, H);
      ctx.restore();
    }
  }

  /* =========================================================================
     8. ÉVÉNEMENTS & BOUCLE PRINCIPALE
     ========================================================================= */
  window.addEventListener('pointermove', (e) => {
    const nx = e.clientX / window.innerWidth;
    const ny = e.clientY / window.innerHeight;
    state.mouseSpeed = Math.hypot(nx - state.mouseX, ny - state.mouseY);
    state.mouseX = nx;
    state.mouseY = ny;
  }, { passive: true });

  advanceBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    advanceStage();
  });

  preloadPlates();
  initAtmosphere();

  function loop(nowMs) {
    if (!document.hidden) {
      renderFrame(nowMs);
    } else {
      lastFrameTime = nowMs;
    }
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
