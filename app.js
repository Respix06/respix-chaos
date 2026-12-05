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
    ctx.fillRect(4, 10, 20, 16);

    // Statue féminine ancienne couverte de mousse
    ctx.fillStyle = '#73797a';
    ctx.fillRect(11, -36, 7, 46);      // corps élancé
    ctx.fillRect(10, -28, 9, 14);      // buste
    ctx.beginPath();
    ctx.arc(14.5, -42, 4.2, 0, Math.PI * 2); // tête statue
    ctx.fill();
    // Touches de mousse terne sur la pierre
    ctx.fillStyle = '#3d4c36';
    ctx.fillRect(12, -32, 5, 5);
    ctx.fillRect(8, 2, 13, 4);

    // LA FEMME assise sur le rebord gauche, vue de dos (veste bordeaux sombre, jupe noire)
    const breath = Math.sin(timeSec * 0.9) * 0.5;
    ctx.fillStyle = '#2d1c19';
    ctx.beginPath();
    ctx.arc(-26, 2 + breath, 4.2, 0, Math.PI * 2); // cheveux au carré
    ctx.fill();

    ctx.fillStyle = '#5c1824'; // veste bordeaux/pourpre fané
    ctx.beginPath();
    ctx.moveTo(-31, 7 + breath);
    ctx.lineTo(-21, 7 + breath);
    ctx.lineTo(-23, 20 + breath);
    ctx.lineTo(-32, 20 + breath);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#17191d'; // jupe & jambes vers la gauche
    ctx.fillRect(-35, 20, 12, 8);
    ctx.fillStyle = '#241414';
    ctx.fillRect(-39, 27, 4, 14);
    ctx.fillRect(-34, 27, 4, 13);

    // Massif de fleurs rouge cramoisi sombre au premier plan
    const flowers = [
      [-64, 50], [-52, 46], [-38, 53], [-20, 56], [-4, 51],
      [14, 55], [32, 49], [48, 54], [-58, 38], [22, 44]
    ];
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy] = flowers[i];
      ctx.fillStyle = '#151c16';
      ctx.fillRect(fx - 4, fy - 2, 9, 6);
      ctx.fillStyle = i % 2 === 0 ? '#781427' : '#520d1a';
      ctx.fillRect(fx - 2, fy - 3, 4, 3);
      ctx.fillStyle = '#a3263d';
      ctx.fillRect(fx - 1, fy - 2, 2, 1.5);
    }

    ctx.restore();
  }

  // 3) PROJECT ZERO 2 : forêt nocturne étouffante + trouée bleutée + FEMME DE DOS en robe pâle
  function drawWomanForest(cx, cy, scale, alpha, timeSec) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Clairière bleutée glaciale entre les arbres noirs
    const clearing = ctx.createRadialGradient(4, -6, 6, 4, -4, 72);
    clearing.addColorStop(0, 'rgba(116, 138, 162, 0.62)');
    clearing.addColorStop(0.55, 'rgba(34, 46, 64, 0.36)');
    clearing.addColorStop(1, 'rgba(5, 6, 12, 0)');
    ctx.fillStyle = clearing;
    ctx.fillRect(-90, -80, 180, 160);

    // Troncs et branches noirs enserrant la clairière
    ctx.fillStyle = '#07080e';
    ctx.fillRect(-72, -78, 18, 156);
    ctx.fillRect(-46, -78, 10, 156);
    ctx.fillRect(42, -78, 12, 156);
    ctx.fillRect(60, -78, 22, 156);
    // Feuillage sombre voûté en haut
    ctx.beginPath();
    ctx.ellipse(-28, -58, 45, 24, 0.25, 0, Math.PI * 2);
    ctx.ellipse(32, -56, 46, 26, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // LA FEMME dans la lumière spectrale (robe pâle + haut sombre + longs cheveux noirs)
    const driftX = Math.sin(timeSec * 0.55) * 2.5;
    const driftY = Math.cos(timeSec * 0.45) * 1.2;

    // Robe pâle vaporeuse
    ctx.fillStyle = '#b4bdc6';
    ctx.beginPath();
    ctx.moveTo(-4 + driftX, 4 + driftY);
    ctx.lineTo(10 + driftX, 4 + driftY);
    ctx.lineTo(14 + driftX, 26 + driftY);
    ctx.lineTo(-8 + driftX, 26 + driftY);
    ctx.closePath();
    ctx.fill();

    // Corsage brun-noir & ruban pâle dans le dos
    ctx.fillStyle = '#24181a';
    ctx.fillRect(-3 + driftX, -11 + driftY, 12, 15);
    ctx.fillStyle = '#c8cfd6';
    ctx.fillRect(1 + driftX, -8 + driftY, 4, 3);

    // Tête & cheveux sombres
    ctx.fillStyle = '#0d0c12';
    ctx.beginPath();
    ctx.arc(3 + driftX, -17 + driftY, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-1 + driftX, -17 + driftY, 8, 9);

    ctx.restore();
  }

  // 4) FINN AND JAKE : arbre massif moussu, grandes racines, eau calme & 2 petites silhouettes sous la pluie
  function drawRootTreeRain(cx, cy, scale, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Fond vert-gris pluvieux désaturé
    const sky = ctx.createRadialGradient(0, -10, 10, 0, 0, 95);
    sky.addColorStop(0, 'rgba(62, 74, 70, 0.52)');
    sky.addColorStop(0.6, 'rgba(28, 34, 33, 0.34)');
    sky.addColorStop(1, 'rgba(8, 5, 6, 0)');
    ctx.fillStyle = sky;
    ctx.fillRect(-95, -80, 190, 155);

    // Masse de feuillage et tronc énorme couvert de mousse
    ctx.fillStyle = '#263327';
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.lineTo(68, -44);
    ctx.lineTo(72, 34);
    ctx.lineTo(-68, 34);
    ctx.lineTo(-22, -14);
    ctx.closePath();
    ctx.fill();

    // Grandes racines sombres plongeant vers la berge
    ctx.strokeStyle = '#141a15';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(22, -4); ctx.quadraticCurveTo(-18, 12, -62, 26);
    ctx.moveTo(32, 4);  ctx.quadraticCurveTo(4, 18, -32, 32);
    ctx.moveTo(42, 10); ctx.quadraticCurveTo(28, 22, 12, 34);
    ctx.stroke();

    // Petites fleurs pâles fanées haut dans l'arbre
    ctx.fillStyle = '#9e6b64';
    ctx.fillRect(0, -40, 3, 2);
    ctx.fillRect(10, -48, 3, 2);
    ctx.fillRect(-6, -32, 2, 2);

    // Eau sombre calme et berge pâle
    ctx.fillStyle = '#403c42';
    ctx.fillRect(-82, 34, 164, 34);
    ctx.fillStyle = '#7c8284';
    ctx.fillRect(-68, 33, 136, 2);

    // Deux petites silhouettes solitaires assises au bord de l'eau (désaturées pour coller au thème)
    ctx.fillStyle = '#9a8458'; // silhouette gauche (cheveux longs ternes)
    ctx.fillRect(-6, 16, 8, 9);
    ctx.fillStyle = '#33455c';
    ctx.fillRect(-5, 25, 6, 8);

    ctx.fillStyle = '#8a723b'; // petite silhouette droite assise
    ctx.fillRect(14, 21, 7, 11);

    ctx.restore();
  }

  // 5) ELIOT MR ROBOT : intérieur de métro froid, vitre arrondie & silhouette à capuche dans l'ombre
  function drawEliotSubway(cx, cy, scale, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Halo blafard verdâtre-gris de rame nocturne
    const glow = ctx.createRadialGradient(0, -8, 6, 0, 0, 82);
    glow.addColorStop(0, 'rgba(84, 92, 86, 0.5)');
    glow.addColorStop(0.65, 'rgba(30, 34, 32, 0.3)');
    glow.addColorStop(1, 'rgba(8, 4, 5, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-85, -75, 170, 150);

    // Cadre de fenêtre de métro + barre verticale métallique
    ctx.strokeStyle = '#4c5450';
    ctx.lineWidth = 4;
    ctx.strokeRect(-44, -44, 88, 56);
    ctx.fillStyle = '#3b423f';
    ctx.fillRect(-56, -68, 4, 136);

    // Silhouette large à capuche noire
    ctx.fillStyle = '#070708';
    ctx.beginPath();
    ctx.moveTo(-42, 62);
    ctx.lineTo(-34, 10);
    ctx.quadraticCurveTo(-18, -2, -16, -24);
    ctx.quadraticCurveTo(0, -48, 18, -24);
    ctx.quadraticCurveTo(22, -2, 38, 12);
    ctx.lineTo(44, 62);
    ctx.closePath();
    ctx.fill();

    // Visage pâle baissé dans l'ombre de la capuche
    ctx.fillStyle = '#5a564f';
    ctx.beginPath();
    ctx.ellipse(1, -14, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cernes et yeux sombres baissés
    ctx.fillStyle = '#141212';
    ctx.fillRect(-6, -18, 5, 3);
    ctx.fillRect(3, -18, 5, 3);
    ctx.fillRect(-3, -6, 7, 1.5);

    ctx.restore();
  }

  // 6) WILL HANNIBAL : porte sombre cyan-gris, silhouette recroquevillée & bois de cerf fantomatiques
  function drawWillAntlers(cx, cy, scale, alpha, timeSec) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Pénombre froide vert-cyan / rouge très sourd
    const room = ctx.createRadialGradient(0, -6, 6, 0, 0, 86);
    room.addColorStop(0, 'rgba(64, 82, 82, 0.52)');
    room.addColorStop(0.6, 'rgba(24, 30, 32, 0.34)');
    room.addColorStop(1, 'rgba(8, 4, 5, 0)');
    ctx.fillStyle = room;
    ctx.fillRect(-85, -75, 170, 150);

    // Encadrement de porte pâle en arrière-plan
    ctx.strokeStyle = 'rgba(110, 124, 120, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(-48, -62, 96, 124);

    // Bois de cerf sombres spectraux s'élevant derrière la tête (écho Hannibal)
    const sway = Math.sin(timeSec * 0.6) * 1.5;
    ctx.strokeStyle = 'rgba(12, 8, 10, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    // Bois gauche
    ctx.moveTo(-8, -22); ctx.quadraticCurveTo(-30, -34, -44 + sway, -58);
    ctx.moveTo(-24, -34); ctx.lineTo(-22, -52);
    ctx.moveTo(-34, -44); ctx.lineTo(-50 + sway, -46);
    // Bois droit
    ctx.moveTo(8, -22); ctx.quadraticCurveTo(30, -34, 44 - sway, -58);
    ctx.moveTo(24, -34); ctx.lineTo(22, -52);
    ctx.moveTo(34, -44); ctx.lineTo(50 - sway, -46);
    ctx.stroke();

    // Silhouette recroquevillée serrant ses bras
    ctx.fillStyle = '#1b2626';
    ctx.beginPath();
    ctx.ellipse(0, 24, 38, 28, 0, Math.PI, Math.PI * 2);
    ctx.fillRect(-38, 24, 76, 36);
    ctx.fill();

    // Tête bouclée sombre et visage fiévreux
    ctx.fillStyle = '#090a0c';
    ctx.beginPath();
    ctx.arc(0, -16, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#584e4a';
    ctx.beginPath();
    ctx.ellipse(1, -12, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#120e10';
    ctx.fillRect(-5, -14, 4, 2.5);
    ctx.fillRect(3, -14, 4, 2.5);

    ctx.restore();
  }

  // 7) LIFE IS STRANGE DEER : tourbillon d'orage, sapin, biche spectrale pâle & main tendue
  function drawSpectralDeer(cx, cy, scale, alpha, timeSec) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Ciel d'orage tourbillonnant froid
    const storm = ctx.createRadialGradient(10, -18, 6, 0, -4, 96);
    storm.addColorStop(0, 'rgba(165, 174, 186, 0.56)');
    storm.addColorStop(0.5, 'rgba(72, 78, 92, 0.36)');
    storm.addColorStop(1, 'rgba(10, 5, 8, 0)');
    ctx.fillStyle = storm;
    ctx.fillRect(-95, -75, 190, 150);

    // Spirales de nuages
    ctx.strokeStyle = 'rgba(205, 212, 224, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-18, -36, 38, 0.2, 2.5);
    ctx.stroke();

    // Sapin noir à droite
    drawPineSilhouette(64, 52, 94, 24, '#08090c');

    // Biche translucide spectrale au centre-droit
    const shimmer = 0.65 + Math.sin(timeSec * 1.4) * 0.15;
    ctx.fillStyle = `rgba(218, 224, 232, ${shimmer})`;
    // Corps
    ctx.beginPath();
    ctx.ellipse(22, 12, 18, 9, -0.08, 0, Math.PI * 2);
    ctx.fill();
    // Cou & tête tournée
    ctx.beginPath();
    ctx.moveTo(8, 10);
    ctx.lineTo(1, -10);
    ctx.lineTo(9, -12);
    ctx.lineTo(16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4, -13, 5, 3.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Oreilles
    ctx.fillRect(0, -21, 2, 7);
    ctx.fillRect(6, -21, 2, 7);
    // Pattes fines
    ctx.fillRect(10, 18, 2.2, 24);
    ctx.fillRect(16, 19, 2.2, 23);
    ctx.fillRect(29, 18, 2.2, 24);
    ctx.fillRect(35, 17, 2.2, 25);

    // Silhouette noire au premier plan à gauche levant la main vers la biche
    ctx.fillStyle = '#070507';
    ctx.beginPath();
    ctx.arc(-36, -12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-64, 62);
    ctx.lineTo(-50, 2);
    ctx.lineTo(-24, 4);
    ctx.lineTo(-14, -4); // main tendue
    ctx.lineTo(-12, 2);
    ctx.lineTo(-24, 18);
    ctx.lineTo(-22, 62);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 8) OVER THE GARDEN WALL : silhouette endormie enserrée par des branches d'Edelwood & feuilles rouille
  function drawEdelwoodSubmersion(cx, cy, scale, alpha, timeSec) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Halo brumeux blafard dans les ténèbres
    const halo = ctx.createRadialGradient(-8, 0, 8, 0, 0, 82);
    halo.addColorStop(0, 'rgba(130, 128, 120, 0.48)');
    halo.addColorStop(0.55, 'rgba(42, 34, 34, 0.3)');
    halo.addColorStop(1, 'rgba(6, 3, 4, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-85, -75, 170, 150);

    // Visage pâle endormi aux yeux clos
    ctx.fillStyle = '#9e9b8b';
    ctx.beginPath();
    ctx.ellipse(-10, 6, 22, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    // Yeux fermés tristes
    ctx.strokeStyle = '#241c1a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-22, 5); ctx.lineTo(-13, 6);
    ctx.moveTo(-5, 6);  ctx.lineTo(4, 5);
    ctx.arc(-10, 17, 4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Branches brun-rouge sombre d'Edelwood s'enroulant devant le visage
    const sway = Math.sin(timeSec * 0.5) * 1.4;
    ctx.strokeStyle = '#3b1c19';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-42, 46); ctx.quadraticCurveTo(-24, 14, -28 + sway, -34);
    ctx.moveTo(-36, 48); ctx.quadraticCurveTo(-6, 18, 6 + sway, -28);
    ctx.moveTo(-26, 48); ctx.quadraticCurveTo(14, 24, 30 + sway, -12);
    ctx.stroke();

    // Feuilles d'automne rouge sombre / rouille
    const leaves = [
      [-28 + sway, -34], [-10 + sway, -28], [8 + sway, -28], [26 + sway, -16], [34 + sway, -6]
    ];
    ctx.fillStyle = '#7c241d';
    for (const [lx, ly] of leaves) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 4.5, 2.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sève noire coulant lentement
    ctx.fillStyle = '#080506';
    ctx.fillRect(-20 + sway, -22, 2, 7);
    ctx.fillRect(14 + sway, -14, 2, 8);

    ctx.restore();
  }

  function drawSceneByKey(key, cx, cy, scale, alpha, timeSec) {
    switch (key) {
      case 'silentCart':    drawSilentHillOverlook(cx, cy, scale, alpha, timeSec); break;
      case 'womanFountain': drawWomanFountain(cx, cy, scale, alpha, timeSec); break;
      case 'womanForest':   drawWomanForest(cx, cy, scale, alpha, timeSec); break;
      case 'finnRain':      drawRootTreeRain(cx, cy, scale, alpha); break;
      case 'eliot':         drawEliotSubway(cx, cy, scale, alpha); break;
      case 'will':          drawWillAntlers(cx, cy, scale, alpha, timeSec); break;
      case 'lifeStrange':   drawSpectralDeer(cx, cy, scale, alpha, timeSec); break;
      case 'gregRoots':     drawEdelwoodSubmersion(cx, cy, scale, alpha, timeSec); break;
      default: break;
    }
  }

  /* =========================================================================
     4. ATMOSPHÈRE, BRUME ROUGEÂTRE BASSE & RONCES NATURELLES LENTES
     ========================================================================= */
  function createFogSprite(r, g, b, peakAlpha) {
    const size = 96;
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

  function initAtmosphere() {
    state.fogSprites = [
      createFogSprite(46, 52, 56, 0.24), // brume froide cendre
      createFogSprite(76, 18, 24, 0.16)  // brume rouge sombre très basse
    ];

    state.rainDrops = Array.from({ length: 85 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 4 + Math.random() * 8,
      speed: 85 + Math.random() * 95,
      drift: -14 - Math.random() * 10
    }));

    state.fogClouds = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      size: 110 + Math.random() * 130,
      vx: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 6),
      vy: (Math.random() - 0.5) * 2,
      spriteIdx: i % 3 === 0 ? 1 : 0,
      alpha: 0.32 + (i % 3) * 0.12
    }));

    state.petals = Array.from({ length: 16 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -5 - Math.random() * 7,
      vy: 7 + Math.random() * 10,
      size: 1.2 + Math.random() * 1.1
    }));

    generateNaturalBrambles();
  }

  function generateNaturalBrambles() {
    state.brambles = [];
    const total = 24;

    for (let i = 0; i < total; i++) {
      const edge = i % 4;
      let sx, sy, baseAngle;
      if (edge === 0) {
        sx = (i / total) * W + (Math.random() - 0.5) * 35;
        sy = -3;
        baseAngle = Math.PI / 2 + (Math.random() - 0.5) * 0.55;
      } else if (edge === 1) {
        sx = W + 3;
        sy = Math.random() * H;
        baseAngle = Math.PI + (Math.random() - 0.5) * 0.55;
      } else if (edge === 2) {
        sx = Math.random() * W;
        sy = H + 3;
        baseAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.55;
      } else {
        sx = -3;
        sy = Math.random() * H;
        baseAngle = (Math.random() - 0.5) * 0.55;
      }

      const segments = 16;
      const totalLen = 78 + Math.random() * 115;
      const stepLen = totalLen / segments;
      const nodes = [];
      let ang = baseAngle;
      const driftA = (Math.random() - 0.5) * 0.16;
      const freq = 0.35 + Math.random() * 0.3;
      const phase = Math.random() * Math.PI * 2;

      for (let s = 0; s <= segments; s++) {
        const t = s / segments;
        ang += Math.sin(phase + s * freq) * 0.14 + driftA * 0.24;
        nodes.push({
          angle: ang,
          stepLen,
          hasThorn: s >= 3 && s <= segments - 2 && s % 3 === 0,
          thornSide: (s + i) % 2 === 0 ? 1 : -1,
          hasFork: s === 6 || s === 11,
          forkSide: (s + i) % 2 === 0 ? -1 : 1,
          forkLen: 14 + Math.random() * 18 * (1 - t * 0.4)
        });
      }

      state.brambles.push({
        sx,
        sy,
        nodes,
        baseWidth: 1.5 + Math.random() * 1.6,
        swaySpeed: 0.2 + Math.random() * 0.2,
        swayPhase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.28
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
      const slowBreath = Math.sin(timeSec * b.swaySpeed + b.swayPhase) * 0.05;

      const ptsX = [x];
      const ptsY = [y];
      const ptsA = [b.nodes[0].angle];

      for (let s = 0; s <= fullSegs && s < b.nodes.length - 1; s++) {
        const node = b.nodes[s];
        const segScale = s === fullSegs ? frac : 1;
        let a = node.angle + slowBreath * (s / 8);

        if (state.stage >= 1) {
          const dx = mx - x;
          const dy = my - y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 5200 && dist2 > 48) {
            const targetA = Math.atan2(dy, dx);
            const diff = Math.atan2(Math.sin(targetA - a), Math.cos(targetA - a));
            a += diff * 0.055;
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

      // Halo d'ombre rouge-noir discret sous chaque ronce
      ctx.strokeStyle = 'rgba(38, 7, 12, 0.38)';
      ctx.lineWidth = b.baseWidth + 1.3;
      ctx.beginPath();
      ctx.moveTo(ptsX[0], ptsY[0]);
      for (let k = 1; k < count; k++) ctx.lineTo(ptsX[k], ptsY[k]);
      ctx.stroke();

      for (let k = 0; k < count - 1; k++) {
        const t = k / (b.nodes.length - 1);
        const w = Math.max(0.55, b.baseWidth * (1 - t * 0.8));

        ctx.strokeStyle = '#040203';
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(ptsX[k], ptsY[k]);
        ctx.lineTo(ptsX[k + 1], ptsY[k + 1]);
        ctx.stroke();

        const node = b.nodes[k];

        if (node.hasThorn && k < count - 1) {
          const ta = ptsA[k] + node.thornSide * 1.15;
          const tLen = 2.4 + w * 0.8;
          ctx.lineWidth = 0.65;
          ctx.strokeStyle = '#0c0305';
          ctx.beginPath();
          ctx.moveTo(ptsX[k], ptsY[k]);
          ctx.lineTo(ptsX[k] + Math.cos(ta) * tLen, ptsY[k] + Math.sin(ta) * tLen);
          ctx.stroke();
        }

        if (node.hasFork && k < count - 2) {
          const forkGrow = Math.min(1, (maxSegFloat - k) / 4);
          if (forkGrow > 0.05) {
            const fa1 = ptsA[k] + node.forkSide * 0.5 + slowBreath;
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
     5. MOTEUR AUDIO RADIO DOUX ET CONTINU (ZÉRO COUPURE SOUDAINE)
     ========================================================================= */
  function createRadioSaturationCurve(amount = 10) {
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

  function startContinuousRainAndHiss(actx, masterOut) {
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

    // Pluie fine continue
    const rainSrc = actx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;

    const rainHp = actx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 780;

    const rainLp = actx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 2750;

    const rainGain = actx.createGain();
    rainGain.gain.value = 0.14;

    rainSrc.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(masterOut);
    rainSrc.start();

    // Souffle radio analogique ultra léger et constant (aucun pic brusque)
    const hissSrc = actx.createBufferSource();
    hissSrc.buffer = buf;
    hissSrc.loop = true;

    const hissBp = actx.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.value = 1400;
    hissBp.Q.value = 1.5;

    const hissGain = actx.createGain();
    hissGain.gain.value = 0.022;

    hissSrc.connect(hissBp);
    hissBp.connect(hissGain);
    hissGain.connect(masterOut);
    hissSrc.start();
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

      // Volume global doux conservé (identique à la version validée)
      const masterGain = actx.createGain();
      masterGain.gain.value = 0.26;
      masterGain.connect(actx.destination);

      const coldReverb = actx.createConvolver();
      coldReverb.buffer = createColdReverbImpulse(actx, 2.5, 2.9);
      const reverbReturn = actx.createGain();
      reverbReturn.gain.value = 0.34;
      coldReverb.connect(reverbReturn);
      reverbReturn.connect(masterGain);

      // Bus radio unifié et continu (sans aucun coupe-son)
      const radioBus = actx.createGain();
      radioBus.gain.value = 1.0;

      const radioShaper = actx.createWaveShaper();
      radioShaper.curve = createRadioSaturationCurve(10);

      const radioHp = actx.createBiquadFilter();
      radioHp.type = 'highpass';
      radioHp.frequency.value = 370;

      const radioLp = actx.createBiquadFilter();
      radioLp.type = 'lowpass';
      radioLp.frequency.value = 2050;

      const radioMid = actx.createBiquadFilter();
      radioMid.type = 'peaking';
      radioMid.frequency.value = 1080;
      radioMid.Q.value = 1.8;
      radioMid.gain.value = 3.0;

      const analyser = actx.createAnalyser();
      analyser.fftSize = 64;

      radioBus.connect(radioShaper);
      radioShaper.connect(radioHp);
      radioHp.connect(radioLp);
      radioLp.connect(radioMid);
      radioMid.connect(analyser);
      analyser.connect(masterGain);
      radioMid.connect(coldReverb);

      state.radioLpFilter = radioLp;
      state.analyser = analyser;
      state.freqData = new Uint8Array(analyser.frequencyBinCount);

      // 1) Joji — plan principal vieille radio glaciale
      const jojiSrc = actx.createMediaElementSource(audioJoji);
      const jojiGain = actx.createGain();
      jojiGain.gain.value = 0.62;
      jojiSrc.connect(jojiGain);
      jojiGain.connect(radioBus);

      // 2) Project Zero — fond lointain dans le même espace radio
      const pzSrc = actx.createMediaElementSource(audioPz);
      const pzLp = actx.createBiquadFilter();
      pzLp.type = 'lowpass';
      pzLp.frequency.value = 1050;
      const pzGain = actx.createGain();
      pzGain.gain.value = 0.35;
      pzSrc.connect(pzLp);
      pzLp.connect(pzGain);
      pzGain.connect(radioBus);

      // 3) Son de clic adouci
      const clickSrc = actx.createMediaElementSource(audioClick);
      const clickLp = actx.createBiquadFilter();
      clickLp.type = 'lowpass';
      clickLp.frequency.value = 1550;
      const clickGain = actx.createGain();
      clickGain.gain.value = 0.32;
      clickSrc.connect(clickLp);
      clickLp.connect(clickGain);
      clickGain.connect(masterGain);
      clickGain.connect(coldReverb);

      startContinuousRainAndHiss(actx, masterGain);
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

  function updateAudioSmoothly(timeSec) {
    if (state.analyser && state.freqData) {
      state.analyser.getByteFrequencyData(state.freqData);
      let sum = 0;
      for (let i = 0; i < 10; i++) sum += state.freqData[i];
      state.bassEnergy = (sum / 10) / 255;
    } else {
      state.bassEnergy = 0.12 + 0.08 * Math.sin(timeSec * 2.0);
    }

    if (!state.audioCtx || state.stage === 0) return;
    const now = state.audioCtx.currentTime;

    // Respiration analogique très lente et imperceptible (zéro coupure)
    if (state.radioLpFilter) {
      const gentleDrift = 1980 + Math.sin(timeSec * 0.42) * 180 - state.stage * 90;
      state.radioLpFilter.frequency.setTargetAtTime(Math.max(1450, gentleDrift), now, 0.35);
    }

    // Sonde sonore douce au mouvement du curseur
    if (state.mouseGain && state.mouseOsc && state.mouseFilter) {
      const prox = Math.max(0, 1 - state.nearestAnomalyDist / 0.25);
      const speedNorm = Math.min(1, state.mouseSpeed * 22);

      if (speedNorm > 0.04 || prox > 0.25) {
        const freq = 175 + (1 - state.smoothMouseY) * 190 + prox * 125;
        const targetG = Math.min(0.03, speedNorm * 0.016 + prox * 0.017);
        state.mouseOsc.frequency.setTargetAtTime(freq, now, 0.12);
        state.mouseFilter.frequency.setTargetAtTime(freq * 1.6, now, 0.12);
        state.mouseGain.gain.setTargetAtTime(targetG, now, 0.14);
      } else {
        state.mouseGain.gain.setTargetAtTime(0.0001, now, 0.3);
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
      hudState.textContent = 'RADIO CONTINUE // BRUME & SOUVENIRS';
      stageControl.classList.add('docked-bottom');
      buildStageWhispers(1);
    } else if (state.stage === 2) {
      hudState.textContent = 'SUBMERSION LENTE // FORÊT NOIRE & RONCES';
      buildStageWhispers(2);
    } else if (state.stage === 3) {
      hudState.textContent = 'ARBORESCENCE // DERNIER ACCORD';
      whisperLayer.replaceChildren();
      state.anomalies = [];
      buildFinalArborescence();
    }
  }

  /* =========================================================================
     7. ARBORESCENCE FINALE & TRAMAGE PIXEL PS1/PS2 RAPIDE
     ========================================================================= */
  function drawFinalArborescenceTree(timeSec) {
    const baseX = W * 0.5;
    const baseY = H + 6;

    function branch(x, y, len, angle, depth) {
      if (depth <= 0 || len < 4) return;
      const sway = Math.sin(timeSec * 0.45 + depth * 1.1) * 0.025;
      const nx = x + Math.cos(angle + sway) * len;
      const ny = y + Math.sin(angle + sway) * len;

      ctx.strokeStyle = depth > 4 ? '#060304' : 'rgba(54, 24, 30, 0.88)';
      ctx.lineWidth = depth * 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      if (depth <= 2) {
        ctx.fillStyle = `rgba(182, 152, 158, ${0.18 + state.bassEnergy * 0.28})`;
        ctx.fillRect(nx - 1, ny - 1, 2, 2);
      }

      branch(nx, ny, len * 0.77, angle - 0.37, depth - 1);
      branch(nx, ny, len * 0.77, angle + 0.35, depth - 1);
    }

    branch(baseX, baseY, 44 + state.bassEnergy * 3.5, -Math.PI / 2, 7);

    ctx.strokeStyle = 'rgba(126, 46, 56, 0.18)';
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

  function applyRetroPixelDither() {
    const imgData = ctx.getImageData(0, 0, W, H);
    const data = imgData.data;
    let nPtr = (Math.random() * 65535) | 0;

    for (let y = 0; y < H; y++) {
      const bRow = (y & 3) << 2;
      const rowStart = y * W;
      for (let x = 0; x < W; x++) {
        const idx = (rowStart + x) << 2;
        const dither = BAYER_LUT[bRow | (x & 3)] + NOISE_LUT[nPtr++ & 65535];

        let r = data[idx]     + dither + 3; // nuance rougeâtre très basse
        let g = data[idx + 1] + dither;
        let b = data[idx + 2] + dither + 1;

        // Quantification couleur PS1/PS2 (32 paliers par canal)
        data[idx]     = r < 0 ? 0 : r > 255 ? 255 : (r & 0xF8);
        data[idx + 1] = g < 0 ? 0 : g > 255 ? 255 : (g & 0xF8);
        data[idx + 2] = b < 0 ? 0 : b > 255 ? 255 : (b & 0xF8);
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  /* =========================================================================
     8. BOUCLE DE RENDU PRINCIPAL (FUSION DES SCÈNES + HALO + BRUME + RONCES)
     ========================================================================= */
  let lastFrameTime = performance.now();

  function renderFrame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameTime) / 1000));
    lastFrameTime = nowMs;
    const timeSec = nowMs * 0.001;

    state.stageProgress = Math.min(1, state.stageProgress + dt * 0.3);
    if (state.stage > 0) {
      state.creepTimer = Math.min(1, state.creepTimer + dt * 0.006);
    }

    const lerp = 1 - Math.exp(-6.5 * dt);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * lerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * lerp;
    state.mouseSpeed *= Math.exp(-7 * dt);

    updateAudioSmoothly(timeSec);

    // 1) Fond nocturne avec respiration rougeâtre très basse dans les ombres
    ctx.fillStyle = '#090406';
    ctx.fillRect(0, 0, W, H);

    const ambRed = ctx.createRadialGradient(W * 0.5, H * 0.52, 8, W * 0.5, H * 0.52, W * 0.65);
    ambRed.addColorStop(0, `rgba(62, 14, 22, ${0.22 + state.bassEnergy * 0.09})`);
    ambRed.addColorStop(0.65, 'rgba(24, 7, 11, 0.14)');
    ambRed.addColorStop(1, 'rgba(6, 3, 4, 0)');
    ctx.fillStyle = ambRed;
    ctx.fillRect(0, 0, W, H);

    const mx = state.smoothMouseX * W;
    const my = state.smoothMouseY * H;
    const pulse = 0.04 + state.bassEnergy * 0.08;

    // 2) PANORAMA FUSIONNÉ DES UNIVERS SELON L'ÉTAPE (VISIBLE ET BRUMEUX)
    if (state.stage === 0) {
      drawSilentHillOverlook(W * 0.32, H * 0.54, 1.05, 0.58, timeSec);
      drawWomanFountain(W * 0.72, H * 0.56, 0.92, 0.48 + pulse, timeSec);
    } else if (state.stage === 1) {
      drawSilentHillOverlook(W * 0.28, H * 0.52, 1.05, 0.52, timeSec);
      drawRootTreeRain(W * 0.76, H * 0.62, 0.9, 0.44);
      drawEliotSubway(W * 0.20, H * 0.64, 0.72, 0.32);
      drawWomanFountain(
        W * 0.62 + Math.sin(timeSec * 0.35) * 5,
        H * 0.52,
        1.02,
        0.58 + pulse,
        timeSec
      );
    } else if (state.stage === 2) {
      drawSpectralDeer(W * 0.72, H * 0.52, 0.96, 0.48, timeSec);
      drawWillAntlers(W * 0.22, H * 0.56, 0.85, 0.40, timeSec);
      drawEdelwoodSubmersion(W * 0.28, H * 0.46, 0.78, 0.36, timeSec);
      drawWomanForest(
        W * 0.54 + Math.cos(timeSec * 0.4) * 4,
        H * 0.50,
        1.12,
        0.66 + pulse,
        timeSec
      );
    } else if (state.stage === 3) {
      drawWomanFountain(W * 0.24, H * 0.56, 0.92, 0.42, timeSec);
      drawWomanForest(W * 0.76, H * 0.54, 0.95, 0.44, timeSec);
      drawEdelwoodSubmersion(W * 0.50, H * 0.58, 0.88, 0.28, timeSec);
    }

    // 3) RÉVÉLATION DES VISIONS AU PASSAGE DU CURSEUR (SONDE DANS LA BRUME)
    let minDist = 1;
    for (const anom of state.anomalies) {
      const dist = Math.hypot(state.smoothMouseX - anom.nx, state.smoothMouseY - anom.ny);
      if (dist < minDist) minDist = dist;

      const targetVis = dist < 0.21 ? 1 - dist / 0.21 : 0;
      anom.visibility += (targetVis - anom.visibility) * (1 - Math.exp(-5.5 * dt));

      if (anom.visibility > 0.04) {
        const ax = anom.nx * W;
        const ay = anom.ny * H;
        ctx.save();
        ctx.beginPath();
        ctx.arc(ax, ay, 58, 0, Math.PI * 2);
        ctx.clip();

        drawSceneByKey(anom.scene, ax, ay, 0.72, anom.visibility * 0.88, timeSec);

        // Fondu circulaire sombre sur les bords du cercle pour éviter toute coupure nette
        const mask = ctx.createRadialGradient(ax, ay, 24, ax, ay, 58);
        mask.addColorStop(0, 'rgba(9, 4, 6, 0)');
        mask.addColorStop(1, 'rgba(9, 4, 6, 0.92)');
        ctx.fillStyle = mask;
        ctx.fillRect(ax - 60, ay - 60, 120, 120);
        ctx.restore();
      }

      if (anom.visibility > 0.42) {
        anom.el.classList.add('revealed');
      } else {
        anom.el.classList.remove('revealed');
      }
    }
    state.nearestAnomalyDist = minDist;

    // 4) BRUME VOLUMÉTRIQUE DENSE (CENDRE + OMBRE ROUGE TRÈS BASSE)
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

    // Halo discret autour du curseur
    const haloR = 56 + state.bassEnergy * 12;
    const lantern = ctx.createRadialGradient(mx, my, 2, mx, my, haloR);
    lantern.addColorStop(0, 'rgba(184, 180, 184, 0.14)');
    lantern.addColorStop(0.55, 'rgba(96, 32, 42, 0.06)');
    lantern.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lantern;
    ctx.beginPath();
    ctx.arc(mx, my, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 5) PÉTALES POURPRES & PLUIE FINE
    if (state.stage >= 1) {
      ctx.fillStyle = 'rgba(128, 26, 40, 0.58)';
      for (const p of state.petals) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
        if (p.x < 0) p.x = W;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
    }

    ctx.strokeStyle = 'rgba(164, 172, 178, 0.22)';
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

    // 6) RONCES NATURELLES QUI SE FAUFILENT ET SE REFERMENT LENTEMENT
    const stageBaseGrowth = [0.16, 0.42, 0.74, 0.96][state.stage];
    const smoothGrowth = stageBaseGrowth * (0.55 + 0.45 * state.stageProgress) + state.creepTimer * 0.14;
    drawCreepingBrambles(timeSec, Math.min(1, smoothGrowth), mx, my);

    // 7) ARBORESCENCE FINALE AU 3E CLIC
    if (state.stage === 3) {
      drawFinalArborescenceTree(timeSec);
    }

    // 8) TRAMAGE PIXEL & GRAIN RÉTRO (STYLE 1ER JET)
    applyRetroPixelDither();
  }

  /* =========================================================================
     9. ÉVÉNEMENTS & LANCEMENT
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
