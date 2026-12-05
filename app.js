(() => {
  'use strict';

  /* =========================================================================
     1. TEXTE PERSONNEL CORRIGÉ & POINTS D'EXPLORATION DANS LA BRUME
     ========================================================================= */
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

  // Visions dessinées à révéler en passant le curseur dans la brume
  const STAGE_ANOMALIES = {
    1: [
      {
        nx: 0.22, ny: 0.34,
        scene: 'silentCart',
        whisper: "La portière reste entrouverte devant le muret. Au-delà des sapins, le brouillard efface tout."
      },
      {
        nx: 0.76, ny: 0.30,
        scene: 'womanFountain',
        whisper: "Assise sur la pierre froide près des fleurs sombres. Elle tourne le dos avant qu'on puisse la retenir."
      },
      {
        nx: 0.27, ny: 0.70,
        scene: 'eliot',
        whisper: "Sous la capuche, la vitre du wagon renvoie seulement l'écho vide de la nuit."
      },
      {
        nx: 0.73, ny: 0.69,
        scene: 'finnRain',
        whisper: "Sous les racines géantes au bord de l'eau, la pluie tombe sans jamais s'arrêter."
      }
    ],
    2: [
      {
        nx: 0.23, ny: 0.28,
        scene: 'gregRoots',
        whisper: "Les branches sombres et les feuilles mortes se referment doucement sur le sommeil."
      },
      {
        nx: 0.75, ny: 0.34,
        scene: 'womanForest',
        whisper: "Dans la trouée pâle de la forêt noire, sa silhouette s'éloigne encore dans la brume."
      },
      {
        nx: 0.26, ny: 0.69,
        scene: 'will',
        whisper: "Dans l'encadrement froid, la fièvre et les ombres de bois s'emmêlent en silence."
      },
      {
        nx: 0.74, ny: 0.70,
        scene: 'lifeStrange',
        whisper: "Une biche pâle veille dans la tempête, trop fragile pour résister au matin."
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
     2. CANVAS PIXEL RÉTRO PS1/PS2 (384x216 — FLUIDE SANS LAG)
     ========================================================================= */
  const canvas = document.getElementById('world-canvas');
  // willReadFrequently évite le ralentissement GPU lors du tramage Bayer
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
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

  const W = 384;
  const H = 216;
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;

  // Matrice Bayer 4x4 aplatie + table de grain pré-calculée (ultra rapide)
  const BAYER_LUT = new Int8Array([
    -15,   1, -11,   5,
      9,  -7,  13,  -3,
     -9,   7, -13,   3,
     15,  -1,  11,  -5
  ]);

  const NOISE_LUT = new Int8Array(65536);
  for (let i = 0; i < NOISE_LUT.length; i++) {
    NOISE_LUT[i] = ((Math.random() - 0.5) * 16) | 0;
  }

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
    fogSprites: [],
    rainDrops: [],
    fogClouds: [],
    petals: [],
    brambles: [],
    anomalies: [],
    // Audio continu
    audioReady: false,
    audioCtx: null,
    analyser: null,
    freqData: null,
    bassEnergy: 0,
    radioLpFilter: null,
    mouseOsc: null,
    mouseFilter: null,
    mouseGain: null
  };

  /* =========================================================================
     3. SCÈNES PIXEL-ART INVENTÉES (INSPIRÉES DES 8 IMAGES & COULEURS)
        RENDU VAGUE, ATMOSPHÉRIQUE ET LISIBLE DANS LE BROUILLARD
     ========================================================================= */

  // Utilitaire : dessiner un sapin sombre brumeux (Silent Hill / Life is Strange)
  function drawPineSilhouette(x, baseY, height, width, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 1, baseY - height, 2, height);
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers;
      const ty = baseY - height * (0.22 + t * 0.72);
      const tw = width * (1 - t * 0.65);
      const th = height * 0.19;
      ctx.beginPath();
      ctx.moveTo(x, ty - th);
      ctx.lineTo(x - tw, ty + 3);
      ctx.lineTo(x - tw * 0.45, ty + 1);
      ctx.lineTo(x + tw * 0.45, ty + 1);
      ctx.lineTo(x + tw, ty + 3);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 1) SILENT HILL CART : muret, sapins dans la brume, silhouette de dos & voiture portière ouverte
  function drawSilentHillOverlook(cx, cy, scale, alpha, timeSec) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Ciel brumeux gris-ardoise avec léger voile rouge-cendre
    const sky = ctx.createRadialGradient(0, -18, 8, 0, -8, 120);
    sky.addColorStop(0, 'rgba(92, 102, 108, 0.55)');
    sky.addColorStop(0.55, 'rgba(42, 46, 52, 0.35)');
    sky.addColorStop(1, 'rgba(12, 6, 8, 0)');
    ctx.fillStyle = sky;
    ctx.fillRect(-130, -90, 260, 175);

    // Sapins lointains dans le brouillard
    drawPineSilhouette(-48, 22, 68, 26, 'rgba(16, 22, 24, 0.9)');
    drawPineSilhouette(38, 22, 54, 20, 'rgba(24, 30, 34, 0.58)');
    drawPineSilhouette(64, 22, 62, 22, 'rgba(20, 26, 30, 0.68)');

    // Muret en pierre sombre + parapet
    ctx.fillStyle = '#121518';
    ctx.fillRect(-115, 16, 230, 18);
    ctx.fillStyle = '#252d30';
    ctx.fillRect(-115, 34, 230, 7);

    // Borne/panneau d'observation à gauche de la silhouette
    ctx.fillStyle = '#090b0d';
    ctx.fillRect(-20, 19, 10, 17);
    ctx.fillStyle = '#394246';
    ctx.fillRect(-18, 22, 6, 5);

    // Homme vu de dos regardant la brume
    const sway = Math.sin(timeSec * 0.7) * 0.6;
    ctx.fillStyle = '#07080a';
    ctx.fillRect(28 + sway, 4, 4, 4);   // tête
    ctx.fillRect(25 + sway, 9, 10, 14); // veste
    ctx.fillRect(26 + sway, 23, 3, 13); // jambe G
    ctx.fillRect(31 + sway, 23, 3, 13); // jambe D

    // Voiture rétro gris-vert garée en bas à gauche, portière ouverte
    ctx.fillStyle = '#2d3f42';
    ctx.beginPath();
    ctx.moveTo(-84, 52);
    ctx.lineTo(-42, 45);
    ctx.lineTo(-22, 54);
    ctx.lineTo(-10, 68);
    ctx.lineTo(-62, 74);
    ctx.lineTo(-86, 62);
    ctx.closePath();
    ctx.fill();

    // Toit et pare-brise sombre
    ctx.fillStyle = '#131b1d';
    ctx.beginPath();
    ctx.moveTo(-64, 49);
    ctx.lineTo(-43, 46);
    ctx.lineTo(-28, 55);
    ctx.lineTo(-50, 59);
    ctx.closePath();
    ctx.fill();

    // Portière conducteur ouverte
    ctx.fillStyle = '#1e2c2f';
    ctx.beginPath();
    ctx.moveTo(-68, 56);
    ctx.lineTo(-82, 72);
    ctx.lineTo(-74, 75);
    ctx.lineTo(-60, 62);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 2) SILENT HILL FOUNTAIN : statue moussue, fontaine brumeuse, FEMME DE DOS & fleurs pourpres
  function drawWomanFountain(cx, cy, scale, alpha, timeSec) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Halo brumeux lavande-gris-rouge derrière la fontaine
    const mist = ctx.createRadialGradient(0, -14, 10, 0, -6, 105);
    mist.addColorStop(0, 'rgba(132, 136, 152, 0.56)');
    mist.addColorStop(0.55, 'rgba(66, 56, 70, 0.34)');
    mist.addColorStop(1, 'rgba(10, 4, 6, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(-110, -95, 220, 180);

    // Bassins circulaires de la fontaine en pierre sombre
    ctx.fillStyle = '#22262c';
    ctx.beginPath();
    ctx.ellipse(6, 26, 54, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d6570';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#12161b';
    ctx.beginPath();
    ctx.ellipse(6, 25, 43, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vasque centrale & lierre retombant
    ctx.fillStyle = '#383f47';
    ctx.beginPath();
    ctx.ellipse(14, 10, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
