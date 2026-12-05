(() => {
  'use strict';

  /* =========================================================================
     1. TON TEXTE PERSONNEL CORRIGÉ & TEXTES DES DEUX FINS ULTIMES
     ========================================================================= */
  const PERSONAL_TEXT_LINES = [
    "« S'il te plaît, allons dormir pour une fois, ne me réveille pas, ce n'est plus possible,",
    "il faut que je puisse fredonner plutôt que marmonner, rythmer le désordre à défaut de cultiver le chaos,",
    "j'apprends à comprendre l'amour de soi un peu plus chaque jour,",
    "joins l'accord, sans les mouvements et les battements de ton instrument, il manquera toujours quelque chose,",
    "les sensations et les émotions se relient, alors simplement chantons ensemble pour une fois. »"
  ];

  const REPRISE_LINES = [
    "Tu baisses les yeux sur tes propres mains tremblantes de froid.",
    "La douleur ne disparaît pas. Son absence pèse encore tout son poids dans ta poitrine.",
    "Mais les ronces finissent par lâcher prise dès que tu cesses de te laisser dissoudre dedans.",
    "Il fait à peine jour. L'air est glacé, mais il est réel — et tu respires encore."
  ];

  const NEANT_SEQUENCE = [
    { delay: 1400,  fadeOut: 6400,  text: "Tu avances encore vers elle, comme si le passé pouvait s'ouvrir une dernière fois." },
    { delay: 6800,  fadeOut: 12200, text: "À portée de main, il n'y a que de l'air mouillé. Son ombre s'effondre en poussière froide." },
    { delay: 12600, fadeOut: 18400, text: "Les ronces se referment sans douleur. Des lucioles pâles détachent lentement ton corps du sol." },
    { delay: 19000, fadeOut: 24800, text: "Même le chagrin finit par te quitter. Plus aucun son, plus aucun bord, plus personne à attendre." },
    { delay: 25600, fadeOut: null,  text: "Il existe un endroit plus vide que le désespoir : celui où même la souffrance ne te reconnaît plus.", final: true }
  ];

  /* =========================================================================
     2. ARBORESCENCE NARRATIVE : 3 UNIVERS ANCRÉS DANS LE RÉEL + CONVERGENCE
        biome : 0=Seuil, 1=Ville Éteinte, 2=Forêt Noyée, 3=Campagne Brisée, 4=Abîme
     ========================================================================= */
  const STORY_NODES = {
    threshold: {
      index: '00',
      name: 'LE SEUIL D’EAU NOIRE',
      biome: 0,
      sub: 0,
      depth: 0.15,
      brambleTarget: 0.15,
      girlZ: 11.8,
      ghostDensity: 0.35,
      radioCutoff: 1960,
      thought: "Tes chaussures sont déjà trempées. Sous la pluie fine, une vieille radio grésille au loin, et sa silhouette se tient juste assez loin pour que ton esprit comble ce que tes yeux ne voient pas.",
      whispers: [
        { nx: 0.24, ny: 0.44, text: "Le froid s'accroche aux vêtements comme un mauvais rêve qui refuse la fin." },
        { nx: 0.74, ny: 0.42, text: "Tu reconnaîtrais la courbe de ses épaules parmi mille ombres, même sans visage." }
      ],
      choices: [
        { label: "Longer la ville éteinte", next: 'town_street' },
        { label: "Entrer dans la forêt noyée", next: 'forest_woods' },
        { label: "Suivre la campagne brisée", next: 'country_road' }
      ]
    },

    /* ---------------- BRANCHE A : LA VILLE ÉTEINTE ---------------- */
    town_street: {
      index: 'A1',
      name: 'LA VILLE ÉTEINTE // RUE NORD',
      biome: 1,
      sub: 0,
      depth: 1.0,
      brambleTarget: 0.36,
      girlZ: 9.6,
      ghostDensity: 0.74,
      radioCutoff: 1840,
      thought: "Un banc vide luit sous un lampadaire mourant. Le feu rouge d'une voiture abandonnée agonise sur le bitume, et une seule fenêtre reste pâle au troisième étage.",
      whispers: [
        { nx: 0.21, ny: 0.48, text: "Le banc est encore humide. Combien d'heures peut-on attendre quelqu'un qui ne reviendra plus ?" },
        { nx: 0.78, ny: 0.38, text: "Quelqu'un te regarde depuis le trottoir d'en face, puis s'efface dès que la lumière l'atteint." },
        { nx: 0.50, ny: 0.48, text: "Au fond de la rue, elle s'arrête une seconde sans jamais se retourner." }
      ],
      choices: [
        { label: "Marcher jusqu'au muret du lac", next: 'town_overlook' },
        { label: "Pousser vers la cour de béton", next: 'town_courtyard' },
        { label: "Couper par la forêt à l'est", next: 'forest_woods' }
      ]
    },

    town_overlook: {
      index: 'A2',
      name: 'LE MURET DU LAC // TOLUCA',
      biome: 1,
      sub: 1,
      depth: 2.0,
      brambleTarget: 0.62,
      girlZ: 7.4,
      ghostDensity: 0.86,
      radioCutoff: 1680,
      thought: "La ville s'arrête net contre un parapet de pierre froide. Un banc solitaire fait face au brouillard blanc, pendant que les ronces montent silencieusement autour de tes chevilles.",
      whispers: [
        { nx: 0.26, ny: 0.46, text: "Deux ombres figées fixent l'eau morte avant de se dissoudre dans le grain." },
        { nx: 0.72, ny: 0.45, text: "Elle est si proche maintenant que tu crois presque entendre son souffle sous la pluie." }
      ],
      choices: [
        { label: "Avancer vers elle malgré les ronces", next: 'deep_reach', style: 'deep-reach' },
        { label: "Longer la berge vers la fontaine noyée", next: 'forest_shrine' },
        { label: "Revenir vers les pylônes de campagne", next: 'country_pylons' }
      ]
    },

    town_courtyard: {
      index: 'A3',
      name: 'LA COUR FERMÉE // ISOLEMENT',
      biome: 1,
      sub: 2,
      depth: 2.1,
      brambleTarget: 0.70,
      girlZ: 7.1,
      ghostDensity: 0.96,
      radioCutoff: 1580,
      thought: "Les murs de béton suintent l'humidité et la rouille. On dirait une pièce fermée de l'intérieur où l'on repasse en boucle les mêmes mots qu'on aurait dû dire avant qu'il soit trop tard.",
      whispers: [
        { nx: 0.22, ny: 0.35, text: "Derrière la vitre noire du premier étage, une silhouette reste immobile." },
        { nx: 0.76, ny: 0.50, text: "Plus tu cherches à comprendre ce qui s'est brisé, plus les murs se rapprochent." }
      ],
      choices: [
        { label: "Laisser les ronces refermer la cour", next: 'deep_reach', style: 'deep-reach' },
        { label: "Sortir vers le muret du lac", next: 'town_overlook' },
        { label: "Partir vers la maison isolée", next: 'country_house' }
      ]
    },

    /* ---------------- BRANCHE B : LA FORÊT NOYÉE ---------------- */
    forest_woods: {
      index: 'B1',
      name: 'LA FORÊT NOYÉE // LISIÈRE',
      biome: 2,
      sub: 0,
      depth: 1.0,
      brambleTarget: 0.40,
      girlZ: 9.5,
      ghostDensity: 0.78,
      radioCutoff: 1760,
      thought: "Des planches de ponton à moitié englouties s'enfoncent sous l'eau noire. Une vieille lanterne de pierre garde une braise pâle pendant que les troncs tordus referment le ciel.",
      whispers: [
        { nx: 0.22, ny: 0.42, text: "Une forme droite derrière un cèdre s'efface aussitôt sous le faisceau." },
        { nx: 0.78, ny: 0.42, text: "L'odeur de mousse froide et de pluie rappelle un soir que tu n'arrives plus à quitter." },
        { nx: 0.50, ny: 0.48, text: "Sa silhouette glisse entre les arbres, toujours à la même distance." }
      ],
      choices: [
        { label: "Approcher de la fontaine enfouie", next: 'forest_shrine' },
        { label: "Descendre vers le gouffre des racines", next: 'forest_roots' },
        { label: "Rejoindre la départementale inondée", next: 'country_road' }
      ]
    },

    forest_shrine: {
      index: 'B2',
      name: 'LA FONTAINE ENFOUIE // ROSEWATER',
      biome: 2,
      sub: 1,
      depth: 2.0,
      brambleTarget: 0.65,
      girlZ: 7.2,
      ghostDensity: 0.88,
      radioCutoff: 1640,
      thought: "La pierre fêlée retient une eau sombre où flottent des pétales fanés. Elle se tient juste au-delà du bassin, tête légèrement baissée, comme un souvenir qu'on abîme dès qu'on le regarde trop fort.",
      whispers: [
        { nx: 0.28, ny: 0.52, text: "Une ombre agenouillée près du rebord disparaît dans le brouillard." },
        { nx: 0.70, ny: 0.42, text: "Quelques mètres seulement, et pourtant toute une vie de distance." }
      ],
      choices: [
        { label: "Tendre la main vers elle dans la brume", next: 'deep_reach', style: 'deep-reach' },
        { label: "Glisser sous les racines profondes", next: 'forest_roots' },
        { label: "Remonter vers le muret de la ville", next: 'town_overlook' }
      ]
    },

    forest_roots: {
      index: 'B3',
      name: 'LE GOUFFRE DES RACINES // EDELWOOD',
      biome: 2,
      sub: 2,
      depth: 2.2,
      brambleTarget: 0.76,
      girlZ: 6.8,
      ghostDensity: 0.98,
      radioCutoff: 1520,
      thought: "Les ronces ne viennent plus des arbres : elles sortent de la fatigue accumulée depuis trop longtemps, lentes et serrées, comme une envie de dormir sans jamais revoir le matin.",
      whispers: [
        { nx: 0.24, ny: 0.36, text: "L'obscurité devient presque douce quand on cesse de se débattre." },
        { nx: 0.76, ny: 0.52, text: "Plus tu t'enfonces en toi-même, plus son contour brille faiblement hors d'atteinte." }
      ],
      choices: [
        { label: "Sombrer au plus profond de soi", next: 'deep_reach', style: 'deep-reach' },
        { label: "Chercher la fenêtre rouge dans le champ", next: 'country_house' },
        { label: "Regagner la cour de béton", next: 'town_courtyard' }
      ]
    },

    /* ---------------- BRANCHE C : LA CAMPAGNE BRISÉE ---------------- */
    country_road: {
      index: 'C1',
      name: 'LA CAMPAGNE BRISÉE // DÉPARTEMENTALE',
      biome: 3,
      sub: 0,
      depth: 1.0,
      brambleTarget: 0.35,
      girlZ: 9.8,
      ghostDensity: 0.68,
      radioCutoff: 1880,
      thought: "Un abribus vide au bord d'une route inondée. Aucun phare ne viendra. Les poteaux en bois penchent dans la boue et des silhouettes veillent derrière les piquets brisés.",
      whispers: [
        { nx: 0.20, ny: 0.48, text: "Un horaire trempé collé sur la vitre fendue. Plus aucun départ n'est prévu." },
        { nx: 0.78, ny: 0.42, text: "Les câbles mouillés vibrent dans le vent froid comme une plainte continue." }
      ],
      choices: [
        { label: "Marcher sous les lignes haute tension", next: 'country_pylons' },
        { label: "Approcher de la maison à la fenêtre rouge", next: 'country_house' },
        { label: "Quitter la route vers la ville éteinte", next: 'town_street' }
      ]
    },

    country_pylons: {
      index: 'C2',
      name: 'LES LIGNES HAUTE TENSION // BRUME',
      biome: 3,
      sub: 1,
      depth: 2.0,
      brambleTarget: 0.60,
      girlZ: 7.4,
      ghostDensity: 0.84,
      radioCutoff: 1690,
      thought: "Le grésillement électrique se mêle à la pluie sur le bitume noir. Elle marche quelques pas devant, sans jamais se presser, sans jamais te laisser la rattraper.",
      whispers: [
        { nx: 0.26, ny: 0.42, text: "Une silhouette mince adossée au pylône s'évanouit dès que tu tournes la tête." },
        { nx: 0.74, ny: 0.48, text: "Chaque pas te coûte plus lourd, mais le vide entre vous reste intact." }
      ],
      choices: [
        { label: "Continuer vers elle dans l'averse", next: 'deep_reach', style: 'deep-reach' },
        { label: "Bifurquer vers la maison isolée", next: 'country_house' },
        { label: "Descendre vers la fontaine noyée", next: 'forest_shrine' }
      ]
    },

    country_house: {
      index: 'C3',
      name: 'LA MAISON VIDE // FENÊTRE ROUGE',
      biome: 3,
      sub: 2,
      depth: 2.15,
      brambleTarget: 0.72,
      girlZ: 6.9,
      ghostDensity: 0.94,
      radioCutoff: 1560,
      thought: "Une vieille façade détrempée au milieu de rien, avec une seule pièce allumée d'une lueur rouge sourde à l'étage. Le genre d'endroit où les souvenirs restent enfermés longtemps après le départ.",
      whispers: [
        { nx: 0.30, ny: 0.38, text: "Le rideau bouge à peine derrière la vitre rouge, puis tout redevient mort." },
        { nx: 0.74, ny: 0.50, text: "Ne plus jamais la revoir fait moins de bruit qu'un cri : ça ronge en silence." }
      ],
      choices: [
        { label: "Entrer dans le silence intérieur", next: 'deep_reach', style: 'deep-reach' },
        { label: "Revenir vers le gouffre des racines", next: 'forest_roots' },
        { label: "Rejoindre la cour de béton", next: 'town_courtyard' }
      ]
    },

    /* ---------------- APPROCHE ASYMPTOTIQUE & CONVERGENCE ---------------- */
    deep_reach: {
      index: '09',
      name: 'À DISTANCE DE VOIX // LES RONCES',
      biome: 4,
      sub: 0,
      depth: 2.75,
      brambleTarget: 0.86,
      girlZ: 5.3,
      ghostDensity: 0.90,
      radioCutoff: 1500,
      thought: "Tu n'as jamais été aussi près d'elle. Et pourtant, dès que le faisceau effleure son manteau, son contour recule dans la brume. Les ronces achèvent de t'encercler.",
      whispers: [
        { nx: 0.50, ny: 0.42, text: "Aimer quelqu'un qu'on ne peut plus atteindre finit par devenir une prison sans murs." },
        { nx: 0.24, ny: 0.56, text: "Il n'y a plus de ville ni de forêt : seulement ce qui reste au fond de toi." }
      ],
      choices: [
        { label: "Fermer les yeux // Rejoindre l'accord", next: 'final_accord', style: 'deep-reach' },
        { label: "Refuser le sommeil et revenir au seuil", next: 'threshold' }
      ]
    },

    final_accord: {
      index: '∞',
      name: 'AU PLUS PROFOND DE SOI',
      biome: 4,
      sub: 1,
      depth: 3.0,
      brambleTarget: 0.94,
      girlZ: 5.8,
      ghostDensity: 0.50,
      radioCutoff: 1580,
      isFinal: true,
      thought: "",
      whispers: [],
      choices: []
    }
  };

  /* =========================================================================
     3. INITIALISATION CANVAS RÉTRO OPTIMISÉ (384x216 — 60 FPS CONSTANTS)
     ========================================================================= */
  const glCanvas = document.getElementById('gl-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const crtVeil = document.getElementById('crt-veil');

  const topBar = document.getElementById('top-bar');
  const locationIndex = document.getElementById('location-index');
  const locationName = document.getElementById('location-name');
  const memoryCount = document.getElementById('memory-count');
  const btnMute = document.getElementById('btn-mute');
  const btnHideUi = document.getElementById('btn-hide-ui');
  const btnRestoreUi = document.getElementById('btn-restore-ui');

  const entryScreen = document.getElementById('entry-screen');
  const enterBtn = document.getElementById('enter-btn');
  const whisperLayer = document.getElementById('whisper-layer');
  const narrativeDock = document.getElementById('narrative-dock');
  const sceneThought = document.getElementById('scene-thought');
  const choiceList = document.getElementById('choice-list');

  const finalSanctuary = document.getElementById('final-sanctuary');
  const finalTextFlow = document.getElementById('final-text-flow');
  const finalActions = document.getElementById('final-actions');
  const btnOtherPath = document.getElementById('btn-other-path');
  const btnStay = document.getElementById('btn-stay');

  const mistCrossroads = document.getElementById('mist-crossroads');
  const btnRecover = document.getElementById('btn-recover');
  const btnFollowAffection = document.getElementById('btn-follow-affection');

  const endingOverlay = document.getElementById('ending-overlay');
  const endingTextBox = document.getElementById('ending-text-box');
  const btnEndingRestart = document.getElementById('btn-ending-restart');

  const audioJoji = document.getElementById('audio-joji');
  const audioPz = document.getElementById('audio-pz');
  const audioClick = document.getElementById('audio-click');

  const W = 384;
  const H = 216;
  glCanvas.width = W;
  glCanvas.height = H;
  fxCanvas.width = W;
  fxCanvas.height = H;
  fxCtx.imageSmoothingEnabled = false;

  const state = {
    started: false,
    uiHidden: false,
    currentId: 'threshold',
    visited: new Set(['threshold']),
    // Transition rapide via rideau de brume (1 seul biome évalué -> zéro lag)
    activeBiome: 0,
    activeSub: 0,
    pendingNodeId: null,
    fogCurtain: 0.0,
    fogPhase: 'idle', // 'idle' | 'in' | 'out'
    depthSmooth: 0.15,
    girlZSmooth: 11.8,
    ghostSmooth: 0.35,
    brambleSmooth: 0.15,
    brambleOverride: null,
    creepTimer: 0,
    // Temporisation 15s dans la brume + modes de fin
    mistStayActive: false,
    mistStayElapsed: 0,
    crossroadsShown: false,
    endingMode: null, // null | 'reprise' | 'neant'
    endingElapsed: 0,
    dawnSmooth: 0,
    voidFadeSmooth: 0,
    liftSmooth: 0,
    // Souris
    mouseX: 0.5,
    mouseY: 0.5,
    smoothMouseX: 0.5,
    smoothMouseY: 0.5,
    mouseSpeed: 0,
    nearestWhisperDist: 1,
    activeWhispers: [],
    timers: [],
    // Particules, ronces & lucioles
    rainDrops: [],
    petals: [],
    ashSpecks: [],
    ripples: [],
    brambles: [],
    fireflies: [],
    fireflySprites: [],
    // WebGL
    gl: null,
    program: null,
    uniforms: {},
    fallback2d: null,
    // Audio continu
    audioReady: false,
    muted: false,
    audioCtx: null,
    masterGain: null,
    rainGain: null,
    voidDroneGain: null,
    analyser: null,
    freqData: null,
    bassEnergy: 0,
    radioLpFilter: null,
    targetRadioCutoff: 1960,
    mouseOsc: null,
    mouseFilter: null,
    mouseGain: null,
    mousePan: null,
    coldReverb: null
  };

  /* =========================================================================
     4. MOTEUR WEBGL 3D ULTRA-FLUIDE (1 SEUL BIOME ACTIF, 26 PAS, RÉALISME PS2)
     ========================================================================= */
  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif

    varying vec2 vUv;

    uniform vec2 uRes;
    uniform vec2 uMouse;
    uniform float uTime;
    uniform float uAspect;
    uniform float uBiome;
    uniform float uSub;
    uniform float uDepth;
    uniform float uGirlZ;
    uniform float uGhostAmt;
    uniform float uBass;
    uniform float uFogCurtain;
    uniform float uDawn;
    uniform float uVoidFade;
    uniform float uLift;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float noise2(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
        mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }

    // Bruit de brume 2D rapide (2 octaves = 3x plus rapide que fbm3)
    float fastMist(vec2 p) {
      return noise2(p) * 0.65 + noise2(p * 2.13 + vec2(3.7, -1.9)) * 0.35;
    }

    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdBox(vec3 p, vec3 b) {
      vec3 q = abs(p) - b;
      return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
    }

    float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
      vec3 pa = p - a;
      vec3 ba = b - a;
      float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      return length(pa - ba * h) - r;
    }

    float bayer4x4(vec2 pix) {
      vec2 p2 = mod(floor(pix), 2.0);
      vec2 p4 = mod(floor(pix * 0.5), 2.0);
      float b2 = mod(p2.x * 2.0 + p2.y * 3.0, 4.0);
      float b4 = mod(p4.x * 2.0 + p4.y * 3.0, 4.0);
      return (b2 * 4.0 + b4) / 16.0 - 0.5;
    }

    // --- LA FILLE : posture humaine, tête légèrement baissée, disparaît dans le néant ---
    float sdGirl(vec3 p, float elusivePush) {
      if (uVoidFade > 0.42 || uDawn > 0.72) return 99.0;
      vec3 center = vec3(0.22 + sin(uTime * 0.25) * 0.10, 0.0, uGirlZ + elusivePush);
      vec3 q = p - center;
      float bound = length(q - vec3(0.0, 0.90, 0.0)) - 1.45;
      if (bound > 0.4) return bound;

      float sway = sin(uTime * 0.68 + q.y * 2.0) * 0.028 * (1.0 - smoothstep(0.0, 1.1, q.y));
      q.x -= sway;

      // Long manteau / robe droite tombant vers le sol humide
      float yNorm = clamp(q.y / 1.14, 0.0, 1.0);
      float coatR = mix(0.29, 0.13, yNorm);
      float dCoat = max(length(q.xz) - coatR, abs(q.y - 0.57) - 0.57);
      float dTorso = sdCapsule(q, vec3(0.0, 0.98, 0.0), vec3(0.0, 1.43, 0.0), 0.125);
      float dShoulders = sdCapsule(q, vec3(-0.18, 1.38, 0.0), vec3(0.18, 1.38, 0.0), 0.075);
      float dArms = min(
        sdCapsule(q, vec3(-0.19, 1.35, 0.0), vec3(-0.22, 0.88, 0.03), 0.042),
        sdCapsule(q, vec3(0.19, 1.35, 0.0), vec3(0.22, 0.88, 0.03), 0.042)
      );
      // Tête légèrement inclinée vers le bas (attitude mélancolique)
      float dHead = length(q - vec3(0.0, 1.61, 0.03)) - 0.118;
      float dHair = sdCapsule(q, vec3(0.0, 1.60, 0.06), vec3(0.0, 1.22, 0.12), 0.12);

      float d = smin(dCoat, dTorso, 0.06);
      d = smin(d, dShoulders, 0.05);
      d = min(d, dArms);
      d = smin(d, dHead, 0.05);
      return smin(d, dHair, 0.05);
    }

    // --- FANTÔMES PÉRIPHÉRIQUES ---
    float sdGhost(vec3 p, vec3 pos, float hScale) {
      vec3 q = p - pos;
      float bound = length(q - vec3(0.0, 0.92 * hScale, 0.0)) - 1.3 * hScale;
      if (bound > 0.45) return bound;
      float body = sdCapsule(q, vec3(0.0, 0.05, 0.0), vec3(0.0, 1.46 * hScale, 0.0), 0.145);
      float head = length(q - vec3(0.0, 1.66 * hScale, 0.0)) - 0.125;
      return smin(body, head, 0.07);
    }

    float sdPhantoms(vec3 p) {
      if (uGhostAmt < 0.06 || uVoidFade > 0.35 || uDawn > 0.4) return 99.0;
      if (uBiome > 0.5 && uBiome < 1.5) {
        return min(sdGhost(p, vec3(-2.65, 0.0, 5.2), 1.05), sdGhost(p, vec3(2.85, 0.0, 8.2), 1.10));
      }
      if (uBiome >= 1.5 && uBiome < 2.5) {
        return min(sdGhost(p, vec3(-2.35, 0.0, 5.4), 1.18), sdGhost(p, vec3(2.55, 0.0, 7.6), 1.08));
      }
      if (uBiome >= 2.5 && uBiome < 3.5) {
        return min(sdGhost(p, vec3(-3.05, 0.0, 5.8), 1.05), sdGhost(p, vec3(2.85, 0.0, 7.8), 0.98));
      }
      return sdGhost(p, vec3(-3.3, 0.0, 7.4), 1.12);
    }

    // --- BIOME 0 : LE SEUIL (Pieux de ponton noyés & vieille fontaine) ---
    vec2 mapThreshold(vec3 p) {
      vec2 pz = vec2(abs(p.x) - 2.4, mod(p.z, 3.6) - 1.8);
      float post = max(length(pz) - 0.11, p.y - 1.15 - 0.2 * sin(floor(p.z / 3.6) * 3.1));
      vec2 res = vec2(post, 2.0);

      vec3 fq = p - vec3(-2.25, 0.0, 6.8);
      float rim = max(abs(length(fq.xz) - 1.08) - 0.12, abs(fq.y - 0.25) - 0.25);
      if (rim < res.x) res = vec2(rim, 4.0);
      return res;
    }

    // --- BIOME 1 : LA VILLE ÉTEINTE (Banc vide, lampadaire, voiture au feu rouge, façades) ---
    vec2 mapTown(vec3 p) {
      vec2 res = vec2(99.0, 1.0);

      if (uSub < 0.5 || uSub > 1.5) {
        float halfW = uSub > 1.5 ? 3.2 : 4.1;
        float wallX = halfW - abs(p.x);
        float zRep = mod(p.z, 3.8) - 1.9;
        float winY = mod(p.y - 1.4, 2.4) - 1.2;
        float winRecess = sdBox(vec3(abs(p.x) - halfW, winY, zRep), vec3(0.26, 0.62, 0.62));
        float building = max(wallX, -winRecess);
        float curb = sdBox(vec3(abs(p.x) - (halfW - 0.45), p.y - 0.09, 0.0), vec3(0.65, 0.11, 40.0));
        res = vec2(min(building, curb), 1.0);

        // Lampadaire à droite
        vec3 lp = p - vec3(2.95, 0.0, 5.5);
        float lamp = min(
          sdCapsule(lp, vec3(0.0), vec3(0.0, 4.15, 0.0), 0.055),
          sdCapsule(lp, vec3(0.0, 4.10, 0.0), vec3(-0.92, 4.20, 0.0), 0.042)
        );
        if (lamp < res.x) res = vec2(lamp, 5.0);

        if (uSub < 0.5) {
          // Banc vide en bois sous le lampadaire (détail de solitude)
          vec3 bp = p - vec3(2.70, 0.0, 4.65);
          float seat = sdBox(bp - vec3(0.0, 0.42, 0.0), vec3(0.24, 0.04, 0.72));
          float back = sdBox(bp - vec3(0.20, 0.72, 0.0), vec3(0.04, 0.24, 0.72));
          float legs = sdBox(vec3(bp.x, bp.y - 0.21, abs(bp.z) - 0.58), vec3(0.20, 0.21, 0.05));
          float bench = min(min(seat, back), legs);
          if (bench < res.x) res = vec2(bench, 2.0);

          // Voiture abandonnée à gauche
          vec3 cp = p - vec3(-2.35, 0.36, 3.4);
          float car = smin(
            sdBox(cp, vec3(0.74, 0.33, 1.42)),
            sdBox(cp - vec3(0.0, 0.37, -0.08), vec3(0.60, 0.23, 0.76)),
            0.08
          );
          if (car < res.x) res = vec2(car, 5.0);
        } else {
          // Cour fermée : mur du fond avec passage sombre
          float backArch = sdBox(p - vec3(0.0, 2.2, 9.2), vec3(4.2, 3.4, 0.35));
          float archHole = sdBox(p - vec3(0.25, 1.35, 9.2), vec3(1.45, 1.65, 0.8));
          float archWall = max(backArch, -archHole);
          if (archWall < res.x) res = vec2(archWall, 1.0);
        }
      } else {
        // Muret du lac + banc solitaire tourné vers le brouillard
        float parapet = sdBox(p - vec3(0.0, 0.45, 4.4), vec3(12.0, 0.48, 0.25));
        float gap = sdBox(p - vec3(0.24, 0.55, 4.4), vec3(1.1, 0.6, 0.6));
        res = vec2(max(parapet, -gap), 1.0);

        // Banc face au lac (à droite)
        vec3 bp = p - vec3(1.85, 0.0, 3.45);
        float bench = min(
          sdBox(bp - vec3(0.0, 0.40, 0.0), vec3(0.68, 0.04, 0.22)),
          sdBox(bp - vec3(0.0, 0.68, -0.18), vec3(0.68, 0.22, 0.04))
        );
        if (bench < res.x) res = vec2(bench, 2.0);

        float post = sdBox(p - vec3(-1.45, 0.68, 4.15), vec3(0.22, 0.68, 0.15));
        if (post < res.x) res = vec2(post, 5.0);
      }

      return res;
    }

    // --- BIOME 2 : LA FORÊT NOYÉE (Ponton noyé, lanterne de pierre, torii, fontaine, racines) ---
    vec2 mapForest(vec3 p) {
      float clearHalf = uSub > 1.5 ? 1.55 : 2.05;
      float dTrees = 99.0;

      if (abs(p.x) > clearHalf - 0.45 || p.y > 2.6 || p.z > 12.0) {
        vec2 cell = vec2(3.5, 4.0);
        vec2 cid = floor(p.xz / cell);
        vec2 qxz = mod(p.xz, cell) - cell * 0.5;
        float r1 = hash12(cid);
        float r2 = hash12(cid + vec2(13.7, 7.9));
        qxz.x += (r1 - 0.5) * 1.3;
        qxz.y += (r2 - 0.5) * 1.5;

        float side = p.x >= 0.0 ? 1.0 : -1.0;
        qxz.x += sin(p.y * 0.64 + r1 * 6.28) * 0.24 + side * p.y * p.y * 0.034;

        float rootFlare = (uSub > 1.5 ? 0.38 : 0.25) * exp(-max(p.y, 0.0) * 2.0);
        float trunk = length(qxz) - (0.14 + r2 * 0.19 + rootFlare);
        float canopy = length(vec2(qxz.y, p.y - (uSub > 1.5 ? 3.2 : 3.9) - r1 * 0.6 + abs(p.x) * 0.13)) - 0.28;
        dTrees = smin(trunk, canopy, 0.34) * 0.76;
      }

      vec2 res = vec2(dTrees, 2.0);

      if (uSub < 0.5) {
        // Portail Torii + lanterne de pierre japonaise moussue à gauche (Project Zero)
        vec3 tq = p - vec3(0.15, 0.0, 5.4);
        float torii = min(
          min(sdCapsule(tq, vec3(-1.55, 0.0, 0.0), vec3(-1.45, 3.15, 0.0), 0.11),
              sdCapsule(tq, vec3(1.55, 0.0, 0.0), vec3(1.45, 3.15, 0.0), 0.11)),
          min(sdBox(tq - vec3(0.0, 3.10, 0.0), vec3(2.05, 0.11, 0.14)),
              sdBox(tq - vec3(0.0, 2.62, 0.0), vec3(1.62, 0.07, 0.10)))
        );
        if (torii < res.x) res = vec2(torii, 2.0);

        // Lanterne de pierre à gauche
        vec3 lq = p - vec3(-1.85, 0.0, 3.5);
        float lantern = min(
          sdBox(lq - vec3(0.0, 0.45, 0.0), vec3(0.14, 0.45, 0.14)),
          sdBox(lq - vec3(0.0, 1.05, 0.0), vec3(0.26, 0.12, 0.26))
        );
        if (lantern < res.x) res = vec2(lantern, 4.0);
      } else if (uSub < 1.5) {
        // Fontaine enfouie
        vec3 fq = p - vec3(-1.85, 0.0, 5.5);
        float rim = max(abs(length(fq.xz) - 1.05) - 0.12, abs(fq.y - 0.26) - 0.26);
        float col = sdCapsule(fq, vec3(0.0), vec3(0.0, 1.40, 0.0), 0.15);
        float bowl = max(length(fq.xz) - 0.46, abs(fq.y - 0.88) - 0.09);
        float fount = min(rim, smin(col, bowl, 0.09));
        if (fount < res.x) res = vec2(fount, 4.0);
      } else {
        // Racines arquées basses
        float rootZ = mod(p.z, 3.5) - 1.75;
        float archRoot = length(vec2(rootZ, p.y - 0.24 - 0.52 * sin(p.x * 0.9 + floor(p.z / 3.5)))) - 0.14;
        if (archRoot < res.x) res = vec2(archRoot, 2.0);
      }

      return res;
    }

    // --- BIOME 3 : LA CAMPAGNE BRISÉE (Abribus vide, poteaux, pylône, ferme fenêtre rouge) ---
    vec2 mapCountry(vec3 p) {
      float zCell = mod(p.z, 4.8) - 2.4;
      float tilt = (hash12(vec2(floor(p.z / 4.8), 4.2)) - 0.5) * 0.20;

      vec3 poleP = vec3(p.x - 2.65 - p.y * tilt, p.y, zCell);
      float dPole = min(
        sdCapsule(poleP, vec3(0.0), vec3(0.0, 4.5, 0.0), 0.085),
        sdBox(poleP - vec3(0.0, 4.10, 0.0), vec3(0.76, 0.06, 0.06))
      );

      float fz = mod(p.z, 2.1) - 1.05;
      float dFence = min(
        sdCapsule(vec3(p.x + 2.45, p.y, fz), vec3(0.0), vec3(0.05, 0.92, 0.0), 0.052),
        sdBox(vec3(p.x + 2.45, p.y - 0.62, 0.0), vec3(0.04, 0.04, 40.0))
      );

      vec2 res = vec2(min(dPole, dFence), 2.0);

      // Fil électrique en chaînette
      float sag = 4.05 - 0.26 * (1.0 - (zCell * zCell) / 5.76);
      float dWire = length(vec2(p.x - 2.15, p.y - sag)) - 0.018;
      if (dWire < res.x) res = vec2(dWire, 5.0);

      if (uSub < 0.5) {
        // Abribus vide délabré à droite (détail mélancolique fort)
        vec3 sp = p - vec3(2.35, 0.0, 4.4);
        float roof = sdBox(sp - vec3(0.0, 2.15, 0.0), vec3(0.62, 0.06, 1.15));
        float backW = sdBox(sp - vec3(0.54, 1.08, 0.0), vec3(0.05, 1.08, 1.10));
        float sideW = sdBox(sp - vec3(0.0, 1.08, 1.08), vec3(0.55, 1.08, 0.05));
        float shelter = min(min(roof, backW), sideW);
        if (shelter < res.x) res = vec2(shelter, 5.0);
      } else if (uSub < 1.5) {
        // Pylône métallique lointain
        vec3 py = p - vec3(-3.2, 0.0, 8.6);
        float pyl = min(
          min(sdCapsule(py, vec3(-0.92, 0.0, 0.0), vec3(-0.18, 6.0, 0.0), 0.07),
              sdCapsule(py, vec3(0.92, 0.0, 0.0), vec3(0.18, 6.0, 0.0), 0.07)),
          sdBox(py - vec3(0.0, 4.8, 0.0), vec3(1.6, 0.07, 0.07))
        );
        if (pyl < res.x) res = vec2(pyl, 5.0);
      } else {
        // Maison isolée à la fenêtre rouge
        vec3 hp = p - vec3(-3.7, 0.0, 7.5);
        float houseBody = sdBox(hp - vec3(0.0, 1.5, 0.0), vec3(1.85, 1.55, 1.65));
        float roof = max(abs(hp.x) * 0.72 + (hp.y - 3.05) * 0.72 - 1.25, abs(hp.z) - 1.75);
        float dHouse = min(houseBody, max(roof, 2.95 - hp.y));
        if (dHouse < res.x) res = vec2(dHouse, 6.0);
      }

      return res;
    }

    // --- BIOME 4 : AU PLUS PROFOND DE SOI ---
    vec2 mapAbyss(vec3 p) {
      vec2 pz = vec2(abs(p.x) - 3.4, mod(p.z, 4.6) - 2.3);
      float sway = sin(p.y * 0.5 + floor(p.z / 4.6)) * 0.24;
      float monolith = length(pz + vec2(sway, 0.0)) - (0.14 + 0.16 * exp(-max(p.y, 0.0) * 1.4));
      return vec2(monolith, 2.0);
    }

    vec2 mapScene(vec3 p, float elusivePush, float phantomFade) {
      vec2 env;
      if (uBiome < 0.5) env = mapThreshold(p);
      else if (uBiome < 1.5) env = mapTown(p);
      else if (uBiome < 2.5) env = mapForest(p);
      else if (uBiome < 3.5) env = mapCountry(p);
      else env = mapAbyss(p);

      float dGirl = sdGirl(p, elusivePush);
      if (dGirl < env.x) env = vec2(dGirl, 3.0);

      if (phantomFade > 0.10) {
        float dGhost = sdPhantoms(p);
        if (dGhost < env.x) env = vec2(dGhost, 7.0);
      }
      return env;
    }

    // Normale tétraédrique rapide (4 évaluations au lieu de 6)
    vec3 calcNormalFast(vec3 p, float elusivePush, float phantomFade) {
      vec2 e = vec2(1.0, -1.0) * 0.018;
      return normalize(
        e.xyy * mapScene(p + e.xyy, elusivePush, phantomFade).x +
        e.yyx * mapScene(p + e.yyx, elusivePush, phantomFade).x +
        e.yxy * mapScene(p + e.yxy, elusivePush, phantomFade).x +
        e.xxx * mapScene(p + e.xxx, elusivePush, phantomFade).x
      );
    }

    vec3 surfaceAlbedo(vec3 pos, float mat, float crimsonMix) {
      float texN = noise2(pos.xz * 4.2 + pos.y * 2.0);
      if (mat < 1.5) {
        float seams = smoothstep(0.04, 0.09, abs(fract(pos.y * 0.85) - 0.5));
        vec3 concrete = vec3(0.095, 0.10, 0.105) * (0.55 + 0.52 * texN) * (0.72 + 0.28 * seams);
        // Une seule fenêtre pâle allumée dans la nuit (solitude urbaine)
        if (uBiome > 0.5 && uBiome < 1.5 && uSub < 0.5) {
          float litWin = step(abs(pos.x + 3.95), 0.35) * step(abs(pos.y - 3.65), 0.42) * step(abs(pos.z - 7.6), 0.48);
          concrete = mix(concrete, vec3(0.42, 0.46, 0.50), litWin);
        }
        return mix(concrete, vec3(0.11, 0.028, 0.036), exp(-max(pos.y, 0.0) * 1.4) * 0.42 * crimsonMix);
      }
      if (mat < 2.5) {
        return vec3(0.048, 0.044, 0.048) * (0.62 + 0.68 * texN);
      }
      if (mat < 3.5) {
        return vec3(0.06, 0.034, 0.044);
      }
      if (mat < 4.5) {
        vec3 stone = mix(vec3(0.11, 0.12, 0.13), vec3(0.06, 0.085, 0.065), texN * 0.65);
        // Faible braise pâle dans la lanterne de pierre
        if (uBiome >= 1.5 && uBiome < 2.5 && uSub < 0.5) {
          float ember = step(length(pos - vec3(-1.85, 0.92, 3.5)), 0.22);
          stone = mix(stone, vec3(0.45, 0.24, 0.16), ember);
        }
        return stone;
      }
      if (mat < 5.5) {
        vec3 metal = mix(vec3(0.07, 0.075, 0.085), vec3(0.14, 0.045, 0.038), texN * 0.65);
        // Feu arrière rouge mourant sur la voiture abandonnée
        if (uBiome > 0.5 && uBiome < 1.5 && uSub < 0.5) {
          float tail = step(length(pos - vec3(-1.85, 0.42, 2.02)), 0.18);
          metal = mix(metal, vec3(0.65, 0.08, 0.10), tail);
        }
        return metal;
      }
      if (mat < 6.5) {
        vec3 hp = pos - vec3(-3.7, 0.0, 7.5);
        float inWin = step(abs(hp.y - 1.95), 0.36) * step(abs(hp.z + 1.65), 0.45) * step(abs(hp.x - 0.45), 0.32);
        return mix(vec3(0.055, 0.048, 0.052) * (0.65 + 0.5 * texN), vec3(0.60, 0.11, 0.15), inWin);
      }
      return vec3(0.015, 0.010, 0.015);
    }

    vec3 skyFogColor(vec3 rd, float crimsonMix) {
      float horizon = exp(-abs(rd.y - 0.05) * 4.8);
      vec3 moonDir = normalize(vec3(0.04, 0.15, 1.0));
      float moonGlow = pow(max(dot(rd, moonDir), 0.0), 7.5);
      float wideHalo = pow(max(dot(rd, moonDir), 0.0), 2.1);

      vec3 fogTone = vec3(0.145, 0.165, 0.185);
      if (uBiome > 0.5 && uBiome < 1.5) fogTone = vec3(0.155, 0.158, 0.168);
      else if (uBiome >= 1.5 && uBiome < 2.5) fogTone = vec3(0.125, 0.158, 0.188);
      else if (uBiome >= 2.5 && uBiome < 3.5) fogTone = vec3(0.165, 0.168, 0.178);
      else if (uBiome >= 3.5) fogTone = vec3(0.132, 0.128, 0.146);

      // Si fin "Se reprendre en main", aube grise d'hiver réaliste
      vec3 dawnSky = vec3(0.30, 0.34, 0.38);
      vec3 nightTop = mix(vec3(0.028, 0.030, 0.040), vec3(0.13, 0.16, 0.20), uDawn);
      fogTone = mix(fogTone, dawnSky, uDawn * 0.85);

      vec3 col = mix(nightTop, fogTone, horizon * 0.8 + wideHalo * 0.34);
      col += vec3(0.26, 0.31, 0.37) * moonGlow * (0.52 + 0.12 * sin(uTime * 0.42)) * (1.0 - uVoidFade);
      col = mix(col, col + vec3(0.17, 0.022, 0.036) * 0.8, crimsonMix * (1.0 - uDawn) * (0.34 + horizon * 0.45));
      return col;
    }

    void main() {
      vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
      vec2 p = (vUv - 0.5) * 2.0;
      p.x *= uAspect;

      // Si le néant est total, court-circuit immédiat vers le noir absolu (0 coût GPU)
      if (uVoidFade > 0.985) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
      }

      float mx = (uMouse.x - 0.5) * 2.0;
      float my = (0.5 - uMouse.y) * 2.0;
      float crimsonMix = clamp((0.18 + uDepth * 0.24 + uBass * 0.14) * (1.0 - uDawn), 0.0, 0.92);

      // Élévation lente vers le néant lors de la fin aux lucioles (uLift)
      float breath = sin(uTime * 0.62) * 0.030 * (1.0 - uVoidFade);
      vec3 ro = vec3(mx * 0.40, 1.32 + breath + uLift * 3.8, -2.5 + uDepth * 0.45 + uLift * 1.4);
      vec3 ta = vec3(0.15 + mx * 0.62, 1.18 + my * 0.32 + uLift * 8.2, 8.2);

      vec3 fwd = normalize(ta - ro);
      vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
      vec3 up = cross(fwd, right);
      vec3 rd = normalize(fwd * 1.44 + right * p.x + up * p.y);
      vec3 beamDir = normalize(fwd * 1.44 + right * (mx * uAspect * 0.85) + up * (my * 0.85));

      float aimCenter = exp(-length((uMouse - vec2(0.52, 0.48)) * vec2(1.4, 1.2)) * 4.5);
      float elusivePush = aimCenter * (0.72 + uDepth * 0.32);

      float beamAlign = max(dot(rd, beamDir), 0.0);
      float beamCone = pow(beamAlign, 22.0);
      float beamWide = pow(beamAlign, 4.8);
      float phantomFade = clamp(1.0 - pow(beamAlign, 12.0) * 1.45, 0.0, 1.0) * uGhostAmt;

      // Raymarching optimisé : 26 pas adaptatifs
      float t = 0.06;
      float maxT = 20.0;
      float hitMat = 0.0;

      for (int i = 0; i < 26; i++) {
        vec3 pos = ro + rd * t;
        if (pos.y < -0.04) break;
        vec2 h = mapScene(pos, elusivePush, phantomFade);
        if (h.x < 0.016 + t * 0.002) {
          hitMat = h.y;
          break;
        }
        t += max(h.x * 0.94, 0.045 + t * 0.016);
        if (t > maxT) break;
      }

      float tGround = rd.y < -0.002 ? (-ro.y / rd.y) : 999.0;
      bool hitGround = (tGround > 0.05 && tGround < t && tGround < maxT);

      vec3 baseFog = skyFogColor(rd, crimsonMix);
      vec3 col = baseFog;
      float finalT = hitGround ? tGround : t;

      if (hitGround) {
        vec3 gPos = ro + rd * tGround;
        float puddle = noise2(gPos.xz * 0.65);
        float isRoad = step(0.5, uBiome) * step(uBiome, 3.5) * step(abs(gPos.x), 2.5);
        float rip = sin(length(gPos.xz - vec2(-0.6, 3.3)) * 8.5 - uTime * 3.0) * 0.018 * exp(-length(gPos.xz - vec2(-0.6, 3.3)) * 0.42);
        vec3 gNor = normalize(vec3(rip, 1.0, -rip));

        vec3 rDir = reflect(rd, gNor);
        vec3 reflCol = skyFogColor(rDir, crimsonMix);

        // Réflexion rapide (4 pas) + traînées lumineuses réalistes sur le bitume mouillé
        float tr = 0.35;
        for (int j = 0; j < 4; j++) {
          vec2 hr = mapScene(gPos + rDir * tr, elusivePush, 0.0);
          if (hr.x < 0.08) {
            vec3 darkRefl = (hr.y > 2.5 && hr.y < 3.5) ? vec3(0.20, 0.11, 0.15) : vec3(0.02, 0.02, 0.028);
            reflCol = mix(darkRefl, reflCol, 1.0 - exp(-tr * 0.16));
            break;
          }
          tr += max(hr.x, 0.45);
        }

        // Reflet du lampadaire & du feu arrière rouge dans les flaques en ville
        if (uBiome > 0.5 && uBiome < 1.5 && uSub < 0.5) {
          float lampStreak = exp(-abs(gPos.x - 2.0) * 1.8) * exp(-abs(gPos.z - 5.5) * 0.25);
          float tailStreak = exp(-abs(gPos.x + 1.85) * 3.2) * exp(-abs(gPos.z - 2.0) * 0.65);
          reflCol += vec3(0.45, 0.22, 0.12) * lampStreak * 0.48 + vec3(0.55, 0.06, 0.08) * tailStreak * 0.55;
        }
        // Reflet de la fenêtre rouge en campagne
        if (uBiome >= 2.5 && uBiome < 3.5 && uSub > 1.5) {
          float winStreak = exp(-abs(gPos.x + 3.2) * 1.4) * exp(-abs(gPos.z - 5.8) * 0.28);
          reflCol += vec3(0.48, 0.07, 0.10) * winStreak * 0.45;
        }

        float fresnel = pow(1.0 - max(dot(-rd, gNor), 0.0), 3.0);
        float wetMask = mix(0.88, smoothstep(0.32, 0.68, puddle), isRoad * 0.72);
        vec3 groundDark = mix(vec3(0.018, 0.020, 0.026), vec3(0.048, 0.010, 0.016), crimsonMix);
        float roadDash = isRoad * step(abs(gPos.x), 0.055) * step(0.46, fract(gPos.z * 0.35)) * 0.065;
        groundDark += vec3(roadDash);

        col = mix(groundDark, reflCol, (0.24 + fresnel * 0.72) * wetMask);
        col += vec3(0.18, 0.16, 0.19) * beamCone * exp(-tGround * 0.11);
      } else if (hitMat > 0.5) {
        vec3 pos = ro + rd * t;
        vec3 nor = t < 15.0 ? calcNormalFast(pos, elusivePush, phantomFade) : vec3(0.0, 1.0, 0.0);
        vec3 moonDir = normalize(vec3(0.06, 0.38, 0.92));
        float diff = max(dot(nor, moonDir), 0.0);
        float rim = pow(clamp(1.0 - max(dot(-rd, nor), 0.0), 0.0, 1.0), 2.8);

        vec3 albedo = surfaceAlbedo(pos, hitMat, crimsonMix);
        col = albedo * (0.36 + diff * 0.90);

        if (uBiome > 0.5 && uBiome < 1.5 && uSub < 0.5) {
          float dL = length(pos - vec3(2.05, 4.05, 5.5));
          float flick = 0.78 + 0.22 * sin(uTime * 11.0) * sin(uTime * 2.7);
          col += vec3(0.48, 0.22, 0.14) * flick * exp(-dL * 0.46) * 0.62;
        }

        if (hitMat > 2.5 && hitMat < 3.5) {
          vec3 girlRim = mix(vec3(0.54, 0.60, 0.68), vec3(0.58, 0.18, 0.26), crimsonMix * 0.52);
          col += girlRim * rim * (1.05 - aimCenter * 0.35);
        } else if (hitMat > 6.5) {
          col = mix(col, baseFog, 1.0 - phantomFade);
          col += vec3(0.14, 0.025, 0.04) * rim * phantomFade;
        } else {
          col += vec3(0.20, 0.24, 0.28) * rim * 0.28;
        }

        float flashHit = beamCone * exp(-t * 0.095);
        col += vec3(0.28, 0.25, 0.28) * flashHit * (0.35 + max(dot(nor, -beamDir), 0.0) * 0.65);
      }

      // Brouillard 2D rapide en profondeur
      float mist = fastMist(uv * vec2(3.4, 2.2) + vec2(uTime * 0.045, -uTime * 0.018));
      float fogDensity = (0.115 + mist * 0.062) * (1.0 - uDawn * 0.35);
      float fogAmt = 1.0 - exp(-finalT * fogDensity);

      if (hitMat > 2.5 && hitMat < 3.5) {
        fogAmt = clamp(fogAmt * 0.78 + 0.16 + aimCenter * 0.24 + uDawn * 0.45 + uVoidFade * 0.9, 0.20, 0.96);
      }

      vec3 layeredFog = mix(baseFog, baseFog * 0.72 + vec3(0.15, 0.020, 0.034), mist * crimsonMix * 0.66);
      col = mix(col, layeredFog, clamp(fogAmt, 0.0, 0.96));

      // Halo du lampadaire dans le brouillard (Ville Rue Nord)
      if (uBiome > 0.5 && uBiome < 1.5 && uSub < 0.5) {
        vec3 toLamp = normalize(vec3(2.05, 4.05, 5.5) - ro);
        float lg = pow(max(dot(rd, toLamp), 0.0), 38.0);
        float flick = 0.78 + 0.22 * sin(uTime * 11.0) * sin(uTime * 2.7);
        col += vec3(0.48, 0.22, 0.14) * lg * flick * 0.46;
      }

      // Cône lumineux du curseur
      float shaft = (beamCone * 0.15 + beamWide * 0.04) * (0.65 + mist * 0.55) * (1.0 - uVoidFade);
      col += mix(vec3(0.42, 0.48, 0.54), vec3(0.48, 0.16, 0.22), crimsonMix * 0.45) * shaft;

      // Rideau de brouillard de transition entre scènes
      col = mix(col, layeredFog * 0.55, uFogCurtain);

      // Vignettage profond
      float rad = length((uv - 0.5) * vec2(1.22, 1.08));
      col *= smoothstep(1.24, 0.18, rad);

      // Extinction progressive vers le néant absolu (fin aux lucioles)
      col *= (1.0 - uVoidFade);

      // Grain & tramage PS1/PS2 (s'effacent aussi avec le néant)
      vec2 pix = uv * uRes;
      float grainScale = 1.0 - uVoidFade * 0.85;
      float grain = (hash12(floor(pix) + fract(uTime * 19.73)) - 0.5) * 0.054 * grainScale;
      float dither = bayer4x4(pix) * 0.046 * grainScale;

      col += grain + dither;
      col = floor(clamp(col, 0.0, 1.0) * 28.0 + 0.5) / 28.0;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initWebGL() {
    const gl = glCanvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    });
    if (!gl) {
      state.fallback2d = glCanvas.getContext('2d');
      return false;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      state.fallback2d = glCanvas.getContext('2d');
      return false;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      state.fallback2d = glCanvas.getContext('2d');
      return false;
    }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1,  -1, 1,
      -1,  1,  1, -1,   1, 1
    ]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const names = [
      'uRes', 'uMouse', 'uTime', 'uAspect',
      'uBiome', 'uSub', 'uDepth', 'uGirlZ', 'uGhostAmt',
      'uBass', 'uFogCurtain', 'uDawn', 'uVoidFade', 'uLift'
    ];
    for (const n of names) {
      state.uniforms[n] = gl.getUniformLocation(prog, n);
    }
    gl.uniform2f(state.uniforms.uRes, W, H);

    state.gl = gl;
    state.program = prog;
    return true;
  }

  function renderWebGL(timeSec) {
    const gl = state.gl;
    if (!gl) {
      if (state.fallback2d) {
        const g = state.fallback2d.createRadialGradient(W * 0.5, H * 0.45, 8, W * 0.5, H * 0.5, W * 0.65);
        g.addColorStop(0, `rgba(34, 20, 26, ${1 - state.voidFadeSmooth})`);
        g.addColorStop(1, '#000000');
        state.fallback2d.fillStyle = '#000000';
        state.fallback2d.fillRect(0, 0, W, H);
        state.fallback2d.fillStyle = g;
        state.fallback2d.fillRect(0, 0, W, H);
      }
      return;
    }

    const u = state.uniforms;
    gl.viewport(0, 0, W, H);
    gl.useProgram(state.program);

    gl.uniform2f(u.uMouse, state.smoothMouseX, state.smoothMouseY);
    gl.uniform1f(u.uTime, timeSec);
    gl.uniform1f(u.uAspect, window.innerWidth / Math.max(1, window.innerHeight));
    gl.uniform1f(u.uBiome, state.activeBiome);
    gl.uniform1f(u.uSub, state.activeSub);
    gl.uniform1f(u.uDepth, state.depthSmooth);
    gl.uniform1f(u.uGirlZ, state.girlZSmooth);
    gl.uniform1f(u.uGhostAmt, state.ghostSmooth);
    gl.uniform1f(u.uBass, state.bassEnergy);
    gl.uniform1f(u.uFogCurtain, state.fogCurtain);
    gl.uniform1f(u.uDawn, state.dawnSmooth);
    gl.uniform1f(u.uVoidFade, state.voidFadeSmooth);
    gl.uniform1f(u.uLift, state.liftSmooth);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  /* =========================================================================
     5. FX ULTRA-OPTIMISÉ : RONCES GROUPÉES (5 DRAW CALLS) & LUCIOLES DU NÉANT
     ========================================================================= */
  function bakeFireflySprite(coreRgb, glowRgb) {
    const size = 18;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d');
    const g = gctx.createRadialGradient(9, 9, 0.5, 9, 9, 9);
    g.addColorStop(0.0, `rgba(${coreRgb}, 1.0)`);
    g.addColorStop(0.28, `rgba(${glowRgb}, 0.55)`);
    g.addColorStop(1.0, `rgba(${glowRgb}, 0.0)`);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  function initAtmosphere() {
    // 2 teintes de lucioles dans le thème global : pâle lunaire/cendrée et braise rouge-or mourante
    state.fireflySprites = [
      bakeFireflySprite('232, 224, 210', '186, 178, 168'),
      bakeFireflySprite('226, 168, 152', '152, 42, 54')
    ];

    state.rainDrops = Array.from({ length: 82 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 4 + Math.random() * 8,
      speed: 92 + Math.random() * 94,
      drift: -15 - Math.random() * 10
    }));

    state.petals = Array.from({ length: 16 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -6 - Math.random() * 8,
      vy: 7 + Math.random() * 10,
      size: 1.1 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2
    }));

    state.ashSpecks = Array.from({ length: 24 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -3 + Math.random() * 6,
      vy: 5 + Math.random() * 8,
      size: 0.9 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2
    }));

    state.ripples = Array.from({ length: 8 }, () => ({
      x: Math.random() * W,
      y: H * (0.64 + Math.random() * 0.32),
      r: Math.random() * 7,
      maxR: 6 + Math.random() * 9,
      speed: 5 + Math.random() * 5
    }));

    state.fireflies = Array.from({ length: 78 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      radius: 14 + Math.random() * 175,
      y: Math.random() * (H + 40) - 20,
      riseSpeed: 7 + Math.random() * 17,
      orbitSpeed: (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.42),
      pulseSpeed: 1.2 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      size: 5 + Math.random() * 9,
      spriteIdx: i % 3 === 0 ? 1 : 0,
      // Instant auquel cette luciole finit par s'éteindre dans le néant (étalé de 16s à 30s)
      fadeOutAt: 16 + Math.random() * 14
    }));

    generateNaturalBrambles();
  }

  function generateNaturalBrambles() {
    state.brambles = [];
    const total = 22;

    for (let i = 0; i < total; i++) {
      const edge = i % 4;
      let sx, sy, baseAngle;
      if (edge === 0) {
        sx = (i / total) * W + (Math.random() - 0.5) * 28;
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

      const segments = 12;
      const totalLen = 78 + Math.random() * 112;
      const stepLen = totalLen / segments;
      const nodes = [];
      let ang = baseAngle;
      const driftA = (Math.random() - 0.5) * 0.16;
      const freq = 0.42 + Math.random() * 0.34;
      const phase = Math.random() * Math.PI * 2;

      for (let s = 0; s <= segments; s++) {
        ang += Math.sin(phase + s * freq) * 0.15 + driftA * 0.25;
        nodes.push({
          angle: ang,
          stepLen,
          hasThorn: s >= 2 && s <= segments - 2 && s % 2 === 0,
          thornSide: (s + i) % 2 === 0 ? 1 : -1,
          hasFork: s === 5 || s === 9,
          forkSide: (s + i) % 2 === 0 ? -1 : 1,
          forkLen: 13 + Math.random() * 15
        });
      }

      state.brambles.push({
        sx,
        sy,
        nodes,
        swaySpeed: 0.16 + Math.random() * 0.15,
        swayPhase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.24
      });
    }
  }

  // Rendu groupé en 5 passes uniques (élimine 98% du coût CPU des ronces)
  function drawBatchedBrambles(timeSec, globalGrowth, mx, my, opacityMul) {
    if (globalGrowth <= 0.02 || opacityMul <= 0.02) return;

    const shadowSegs = [];
    const thickSegs = [];
    const midSegs = [];
    const thinSegs = [];
    const thornSegs = [];

    for (let i = 0; i < state.brambles.length; i++) {
      const b = state.brambles[i];
      const localG = Math.max(0, Math.min(1, (globalGrowth - b.delay) / (1 - b.delay)));
      if (localG <= 0.01) continue;

      const maxSegF = localG * (b.nodes.length - 1);
      const fullSegs = Math.floor(maxSegF);
      const frac = maxSegF - fullSegs;

      let x = b.sx;
      let y = b.sy;
      const slowBreath = Math.sin(timeSec * b.swaySpeed + b.swayPhase) * 0.04;

      for (let s = 0; s <= fullSegs && s < b.nodes.length - 1; s++) {
        const node = b.nodes[s];
        const segScale = s === fullSegs ? frac : 1;
        let a = node.angle + slowBreath * (s / 6);

        if (state.started) {
          const dx = mx - x;
          const dy = my - y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 4200 && dist2 > 48) {
            const targetA = Math.atan2(dy, dx);
            const diff = Math.atan2(Math.sin(targetA - a), Math.cos(targetA - a));
            a += diff * 0.045;
          }
        }

        const nx = x + Math.cos(a) * node.stepLen * segScale;
        const ny = y + Math.sin(a) * node.stepLen * segScale;

        shadowSegs.push(x, y, nx, ny);
        if (s < 4) thickSegs.push(x, y, nx, ny);
        else if (s < 8) midSegs.push(x, y, nx, ny);
        else thinSegs.push(x, y, nx, ny);

        if (node.hasThorn && s < fullSegs) {
          const ta = a + node.thornSide * 1.15;
          const tLen = s < 5 ? 4.2 : 2.8;
          thornSegs.push(nx, ny, nx + Math.cos(ta) * tLen, ny + Math.sin(ta) * tLen);
        }

        if (node.hasFork && s < fullSegs - 1) {
          const fg = Math.min(1, (maxSegF - s) / 3.5);
          if (fg > 0.08) {
            const fa = a + node.forkSide * 0.56 + slowBreath;
            const fx = nx + Math.cos(fa) * node.forkLen * fg;
            const fy = ny + Math.sin(fa) * node.forkLen * fg;
            thinSegs.push(nx, ny, fx, fy);
          }
        }

        x = nx;
        y = ny;
      }
    }

    const strokeBatch = (arr, color, width) => {
      if (arr.length === 0) return;
      fxCtx.strokeStyle = color;
      fxCtx.lineWidth = width;
      fxCtx.beginPath();
      for (let i = 0; i < arr.length; i += 4) {
        fxCtx.moveTo(arr[i], arr[i + 1]);
        fxCtx.lineTo(arr[i + 2], arr[i + 3]);
      }
      fxCtx.stroke();
    };

    fxCtx.save();
    fxCtx.globalAlpha = opacityMul;
    fxCtx.lineCap = 'round';
    strokeBatch(shadowSegs, 'rgba(42, 7, 13, 0.34)', 3.1);
    strokeBatch(thickSegs, '#040203', 2.2);
    strokeBatch(midSegs, '#050203', 1.35);
    strokeBatch(thinSegs, '#060304', 0.72);
    strokeBatch(thornSegs, '#140307', 0.72);
    fxCtx.restore();
  }

  // Animation des lucioles (annonciatrices dans la brume -> essaim qui emporte le corps vers le néant)
  function drawFireflies(dt, timeSec) {
    let activeCount = 0;
    let intensity = 0;
    let neantT = 0;

    if (state.endingMode === 'neant') {
      neantT = state.endingElapsed;
      // Montée progressive de l'essaim entre 2s et 12s
      const wake = Math.min(1, Math.max(0, (neantT - 1.5) / 8.5));
      activeCount = Math.floor(8 + wake * (state.fireflies.length - 8));
      intensity = Math.min(1, 0.25 + wake * 0.75);
    } else if (state.mistStayActive && state.mistStayElapsed > 8.5) {
      // Avant-coureur silencieux entre 8.5s et 15s dans la brume
      const pre = Math.min(1, (state.mistStayElapsed - 8.5) / 6.5);
      activeCount = Math.floor(2 + pre * 7);
      intensity = pre * 0.65;
    } else {
      return;
    }

    fxCtx.save();
    fxCtx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < activeCount; i++) {
      const f = state.fireflies[i];

      // Mouvement ascendant en spirale vers le vide infini
      const liftBoost = state.endingMode === 'neant' ? (1 + state.liftSmooth * 1.65) : 0.45;
      f.angle += f.orbitSpeed * dt;
      f.y -= f.riseSpeed * liftBoost * dt;

      if (f.y < -18) {
        if (state.endingMode === 'neant' && neantT > f.fadeOutAt) {
          continue; // Ne réapparaît plus : s'efface dans l'infini néant
        }
        f.y = H + 14;
      }

      // Effet d'aspiration / dispersion vers le centre infini à la fin du néant
      const collapse = state.endingMode === 'neant'
        ? Math.max(0.12, 1.0 - Math.max(0, (neantT - 10) / 22))
        : 1.0;

      const px = W * 0.5 + Math.cos(f.angle) * f.radius * collapse + Math.sin(timeSec * 0.7 + f.phase) * 6;
      const py = f.y + Math.sin(f.angle * 1.4) * 5;

      // Extinction lente une par une dans le néant absolu
      let lifeFade = 1.0;
      if (state.endingMode === 'neant' && neantT > f.fadeOutAt - 5.0) {
        lifeFade = Math.max(0, (f.fadeOutAt - neantT) / 5.0);
      }

      const flicker = 0.45 + 0.55 * Math.sin(timeSec * f.pulseSpeed + f.phase);
      const alpha = intensity * lifeFade * flicker * 0.85;
      if (alpha <= 0.01) continue;

      const s = f.size * (0.65 + 0.35 * collapse);
      fxCtx.globalAlpha = alpha;
      fxCtx.drawImage(state.fireflySprites[f.spriteIdx], px - s * 0.5, py - s * 0.5, s, s);
    }

    fxCtx.restore();
  }

  /* =========================================================================
     6. MOTEUR AUDIO RADIO CONTINU (DOUX, ZÉRO COUPURE, DESCENTE DANS LE NÉANT)
     ========================================================================= */
  function createRadioSaturationCurve(amount = 9) {
    const samples = 256;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  function createColdReverbImpulse(actx, duration = 2.6, decay = 2.9) {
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

  function startAmbientLayers(actx, masterOut) {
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

    // 1) Pluie glaciale continue
    const rainSrc = actx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;

    const rainHp = actx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 780;

    const rainLp = actx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 2650;

    const rainGain = actx.createGain();
    rainGain.gain.value = 0.14;

    rainSrc.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(masterOut);
    rainSrc.start();
    state.rainGain = rainGain;

    // 2) Souffle radio très léger
    const hissSrc = actx.createBufferSource();
    hissSrc.buffer = buf;
    hissSrc.loop = true;

    const hissBp = actx.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.value = 1350;
    hissBp.Q.value = 1.4;

    const hissGain = actx.createGain();
    hissGain.gain.value = 0.015;

    hissSrc.connect(hissBp);
    hissBp.connect(hissGain);
    hissGain.connect(masterOut);
    hissSrc.start();

    // 3) Drone sub-basse creux qui n'émerge que durant la descente dans le néant
    const droneOsc = actx.createOscillator();
    droneOsc.type = 'sine';
    droneOsc.frequency.value = 52;
    const droneGain = actx.createGain();
    droneGain.gain.value = 0.0001;
    droneOsc.connect(droneGain);
    droneGain.connect(masterOut);
    droneOsc.start();
    state.voidDroneGain = droneGain;
  }

  function initMouseSpatialSound(actx, masterOut, reverbNode) {
    const osc = actx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 196;

    const filter = actx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 360;
    filter.Q.value = 5.0;

    const gain = actx.createGain();
    gain.gain.value = 0.0001;

    osc.connect(filter);
    filter.connect(gain);

    if (typeof actx.createStereoPanner === 'function') {
      const panner = actx.createStereoPanner();
      panner.pan.value = 0;
      gain.connect(panner);
      panner.connect(masterOut);
      panner.connect(reverbNode);
      state.mousePan = panner;
    } else {
      gain.connect(masterOut);
      gain.connect(reverbNode);
    }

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

      const masterGain = actx.createGain();
      masterGain.gain.setValueAtTime(0.0001, actx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.24, actx.currentTime + 2.2);
      masterGain.connect(actx.destination);
      state.masterGain = masterGain;

      const coldReverb = actx.createConvolver();
      coldReverb.buffer = createColdReverbImpulse(actx, 2.6, 2.9);
      const reverbReturn = actx.createGain();
      reverbReturn.gain.value = 0.36;
      coldReverb.connect(reverbReturn);
      reverbReturn.connect(masterGain);
      state.coldReverb = coldReverb;

      const radioBus = actx.createGain();
      radioBus.gain.value = 1.0;

      const radioShaper = actx.createWaveShaper();
      radioShaper.curve = createRadioSaturationCurve(9);

      const radioHp = actx.createBiquadFilter();
      radioHp.type = 'highpass';
      radioHp.frequency.value = 360;

      const radioLp = actx.createBiquadFilter();
      radioLp.type = 'lowpass';
      radioLp.frequency.value = 1960;

      const radioMid = actx.createBiquadFilter();
      radioMid.type = 'peaking';
      radioMid.frequency.value = 1060;
      radioMid.Q.value = 1.7;
      radioMid.gain.value = 2.8;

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

      const jojiSrc = actx.createMediaElementSource(audioJoji);
      const jojiGain = actx.createGain();
      jojiGain.gain.value = 0.62;
      jojiSrc.connect(jojiGain);
      jojiGain.connect(radioBus);

      const pzSrc = actx.createMediaElementSource(audioPz);
      const pzLp = actx.createBiquadFilter();
      pzLp.type = 'lowpass';
      pzLp.frequency.value = 980;
      const pzGain = actx.createGain();
      pzGain.gain.value = 0.34;
      pzSrc.connect(pzLp);
      pzLp.connect(pzGain);
      pzGain.connect(radioBus);

      const clickSrc = actx.createMediaElementSource(audioClick);
      const clickLp = actx.createBiquadFilter();
      clickLp.type = 'lowpass';
      clickLp.frequency.value = 1480;
      const clickGain = actx.createGain();
      clickGain.gain.value = 0.28;
      clickSrc.connect(clickLp);
      clickLp.connect(clickGain);
      clickGain.connect(masterGain);
      clickGain.connect(coldReverb);

      startAmbientLayers(actx, masterGain);
      initMouseSpatialSound(actx, masterGain, coldReverb);

      if (actx.state === 'suspended') {
        actx.resume().catch(() => {});
      }
    } catch {
      audioJoji.volume = 0.20;
      audioPz.volume = 0.10;
      audioClick.volume = 0.12;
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

  function toggleMute() {
    state.muted = !state.muted;
    btnMute.textContent = state.muted ? 'SON : OFF' : 'SON : ON';
    if (state.masterGain && state.audioCtx) {
      const targetVol = state.muted ? 0.0001 : (state.endingMode === 'neant' ? Math.max(0.05, 0.24 * (1 - state.voidFadeSmooth * 0.78)) : 0.24);
      state.masterGain.gain.setTargetAtTime(targetVol, state.audioCtx.currentTime, 0.14);
    } else {
      audioJoji.muted = state.muted;
      audioPz.muted = state.muted;
      audioClick.muted = state.muted;
    }
  }

  function updateAudioSmoothly(timeSec) {
    if (state.analyser && state.freqData) {
      state.analyser.getByteFrequencyData(state.freqData);
      let sum = 0;
      for (let i = 0; i < 10; i++) sum += state.freqData[i];
      state.bassEnergy = (sum / 10) / 255;
    } else {
      state.bassEnergy = 0.12 + 0.07 * Math.sin(timeSec * 1.8);
    }

    if (!state.audioCtx || !state.started) return;
    const now = state.audioCtx.currentTime;

    // Évolution acoustique douce selon le mode de fin (jamais de coupure brutale)
    if (state.radioLpFilter) {
      let cutoff = state.targetRadioCutoff + Math.sin(timeSec * 0.36) * 120;
      if (state.endingMode === 'neant') {
        cutoff = Math.max(260, 1580 * (1 - state.voidFadeSmooth * 0.84));
      } else if (state.endingMode === 'reprise') {
        cutoff = 1580 + state.dawnSmooth * 1350;
      }
      state.radioLpFilter.frequency.setTargetAtTime(cutoff, now, 0.45);
    }

    if (state.rainGain) {
      const rainLvl = state.endingMode === 'neant'
        ? Math.max(0.001, 0.14 * (1 - state.voidFadeSmooth))
        : (state.endingMode === 'reprise' ? 0.14 * (1 - state.dawnSmooth * 0.45) : 0.14);
      state.rainGain.gain.setTargetAtTime(rainLvl, now, 0.5);
    }

    if (state.voidDroneGain) {
      const droneLvl = state.endingMode === 'neant'
        ? Math.sin(Math.min(1, state.endingElapsed / 26) * Math.PI) * 0.16
        : 0.0001;
      state.voidDroneGain.gain.setTargetAtTime(Math.max(0.0001, droneLvl), now, 0.6);
    }

    if (state.masterGain && !state.muted) {
      const targetMaster = state.endingMode === 'neant'
        ? Math.max(0.045, 0.24 * (1 - state.voidFadeSmooth * 0.82))
        : 0.24;
      state.masterGain.gain.setTargetAtTime(targetMaster, now, 0.5);
    }

    if (state.mouseGain && state.mouseOsc && state.mouseFilter) {
      const prox = Math.max(0, 1 - state.nearestWhisperDist / 0.24);
      const speedNorm = Math.min(1, state.mouseSpeed * 20);
      const allowMouse = state.endingMode !== 'neant';

      if (state.mousePan) {
        state.mousePan.pan.setTargetAtTime((state.smoothMouseX - 0.5) * 1.4, now, 0.12);
      }

      if (allowMouse && (speedNorm > 0.04 || prox > 0.24)) {
        const freq = 166 + (1 - state.smoothMouseY) * 175 + prox * 115;
        const targetG = Math.min(0.026, speedNorm * 0.013 + prox * 0.016);
        state.mouseOsc.frequency.setTargetAtTime(freq, now, 0.14);
        state.mouseFilter.frequency.setTargetAtTime(freq * 1.55, now, 0.14);
        state.mouseGain.gain.setTargetAtTime(targetG, now, 0.16);
      } else {
        state.mouseGain.gain.setTargetAtTime(0.0001, now, 0.32);
      }
    }
  }

  /* =========================================================================
     7. NAVIGATION, TEMPORISATION 15s DANS LA BRUME & DEUX FINS ULTIMES
     ========================================================================= */
  function clearTimers() {
    for (const id of state.timers) clearTimeout(id);
    state.timers = [];
  }

  function renderWhispers(list) {
    whisperLayer.replaceChildren();
    state.activeWhispers = [];
    if (!list) return;

    for (const item of list) {
      const el = document.createElement('div');
      el.className = 'scene-whisper';
      el.style.left = `${item.nx * 100}%`;
      el.style.top = `${item.ny * 100}%`;
      el.textContent = item.text;
      whisperLayer.appendChild(el);
      state.activeWhispers.push({ ...item, el });
    }
  }

  function showFinalSanctuary() {
    clearTimers();
    narrativeDock.classList.add('hidden');
    whisperLayer.replaceChildren();
    state.activeWhispers = [];

    finalTextFlow.replaceChildren();
    finalActions.classList.remove('shown');
    finalSanctuary.classList.remove('hidden');

    PERSONAL_TEXT_LINES.forEach((lineText, idx) => {
      const p = document.createElement('p');
      p.className = 'final-line';
      p.textContent = lineText;
      finalTextFlow.appendChild(p);

      state.timers.push(setTimeout(() => {
        p.classList.add('shown');
      }, 850 + idx * 1100));
    });

    state.timers.push(setTimeout(() => {
      finalActions.classList.add('shown');
    }, 850 + PERSONAL_TEXT_LINES.length * 1100 + 550));

    requestAnimationFrame(() => {
      finalSanctuary.classList.add('visible');
    });
  }

  function applyNodeContent(nodeId, silent) {
    const node = STORY_NODES[nodeId];
    if (!node) return;

    clearTimers();
    state.currentId = nodeId;
    state.visited.add(nodeId);
    state.activeBiome = node.biome;
    state.activeSub = node.sub;
    state.targetRadioCutoff = node.radioCutoff;

    // Réinitialisation des états de fin si on revient en arrière
    state.endingMode = null;
    state.endingElapsed = 0;
    state.brambleOverride = null;
    state.mistStayActive = false;
    state.mistStayElapsed = 0;
    state.crossroadsShown = false;
    crtVeil.style.opacity = '1';

    mistCrossroads.classList.remove('visible');
    mistCrossroads.classList.add('hidden');
    endingOverlay.classList.add('hidden');
    endingOverlay.classList.remove('interactive');
    btnEndingRestart.classList.add('hidden');
    btnEndingRestart.classList.remove('shown');

    locationIndex.textContent = node.index;
    locationName.textContent = node.name;
    memoryCount.textContent = `${state.visited.size} / ${Object.keys(STORY_NODES).length}`;

    if (node.isFinal) {
      showFinalSanctuary();
      return;
    }

    finalSanctuary.classList.remove('visible');
    finalSanctuary.classList.add('hidden');
    narrativeDock.classList.remove('hidden');

    sceneThought.textContent = node.thought;
    choiceList.replaceChildren();

    for (const ch of node.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'path-choice';
      if (ch.style) btn.classList.add(ch.style);
      if (state.visited.has(ch.next)) btn.classList.add('visited');
      btn.textContent = ch.label;
      btn.addEventListener('click', () => navigateToNode(ch.next));
      choiceList.appendChild(btn);
    }

    renderWhispers(node.whispers);
    narrativeDock.classList.remove('fading');

    if (silent) {
      topBar.classList.remove('hidden');
    }
  }

  function navigateToNode(nodeId, silent = false) {
    const node = STORY_NODES[nodeId];
    if (!node) return;

    if (!silent) {
      triggerClickSound();
    }

    if (silent || (node.biome === state.activeBiome && node.sub === state.activeSub)) {
      applyNodeContent(nodeId, silent);
      return;
    }

    // Transition fluide par rideau de brouillard (évite de calculer 2 décors 3D en même temps)
    narrativeDock.classList.add('fading');
    state.pendingNodeId = nodeId;
    state.fogPhase = 'in';
  }

  function enterMistStayMode() {
    triggerClickSound();
    state.uiHidden = true;
    state.mistStayActive = true;
    state.mistStayElapsed = 0;
    state.crossroadsShown = false;

    topBar.classList.add('hidden');
    narrativeDock.classList.add('hidden');
    finalSanctuary.classList.add('hidden');
    btnRestoreUi.classList.remove('hidden');
  }

  function triggerMistCrossroads() {
    state.crossroadsShown = true;
    btnRestoreUi.classList.add('hidden');
    mistCrossroads.classList.remove('hidden');
    requestAnimationFrame(() => {
      mistCrossroads.classList.add('visible');
    });
  }

  function startRepriseEnding() {
    triggerClickSound();
    clearTimers();
    state.mistStayActive = false;
    state.endingMode = 'reprise';
    state.endingElapsed = 0;
    state.brambleOverride = 0.04; // Les ronces se retirent lentement

    mistCrossroads.classList.remove('visible');
    mistCrossroads.classList.add('hidden');

    endingTextBox.replaceChildren();
    endingOverlay.classList.remove('hidden');
    endingOverlay.classList.add('interactive');
    btnEndingRestart.classList.add('hidden');
    btnEndingRestart.classList.remove('shown');

    REPRISE_LINES.forEach((line, idx) => {
      const p = document.createElement('p');
      p.className = 'ending-phrase';
      p.textContent = line;
      endingTextBox.appendChild(p);

      state.timers.push(setTimeout(() => {
        p.classList.add('in');
      }, 1200 + idx * 2400));
    });

    state.timers.push(setTimeout(() => {
      btnEndingRestart.classList.remove('hidden');
      requestAnimationFrame(() => btnEndingRestart.classList.add('shown'));
    }, 1200 + REPRISE_LINES.length * 2400 + 1400));
  }

  function startNeantEnding() {
    triggerClickSound();
    clearTimers();
    state.mistStayActive = false;
    state.endingMode = 'neant';
    state.endingElapsed = 0;
    state.brambleOverride = 1.0; // Les ronces se referment complètement

    // Réinitialisation des lucioles pour la montée vers l'infini néant
    for (const f of state.fireflies) {
      f.y = H + Math.random() * 140;
      f.fadeOutAt = 17 + Math.random() * 13;
    }

    mistCrossroads.classList.remove('visible');
    mistCrossroads.classList.add('hidden');

    endingTextBox.replaceChildren();
    endingOverlay.classList.remove('hidden');
    endingOverlay.classList.remove('interactive');
    btnEndingRestart.classList.add('hidden');
    btnEndingRestart.classList.remove('shown');

    NEANT_SEQUENCE.forEach((step) => {
      const p = document.createElement('p');
      p.className = 'ending-phrase';
      if (step.final) p.classList.add('void-final');
      p.textContent = step.text;
      p.style.position = 'absolute';
      p.style.left = '50%';
      p.style.top = '50%';
      p.style.transform = 'translate(-50%, -44%)';
      p.style.width = 'min(580px, 88vw)';
      endingTextBox.appendChild(p);

      state.timers.push(setTimeout(() => {
        p.style.transform = 'translate(-50%, -50%)';
        p.classList.add('in');
      }, step.delay));

      if (step.fadeOut !== null) {
        state.timers.push(setTimeout(() => {
          p.classList.remove('in');
          p.classList.add('out');
        }, step.fadeOut));
      }
    });

    // Disparition du voile CRT dans le noir complet
    state.timers.push(setTimeout(() => {
      crtVeil.style.opacity = '0';
    }, 14000));

    // Apparition très discrète d'un lien de retour une fois le néant installé
    state.timers.push(setTimeout(() => {
      endingOverlay.classList.add('interactive');
      btnEndingRestart.classList.remove('hidden');
      btnEndingRestart.style.marginTop = '170px';
      requestAnimationFrame(() => btnEndingRestart.classList.add('shown'));
    }, 29500));
  }

  function setUiHidden(hidden) {
    state.uiHidden = hidden;
    if (hidden) {
      topBar.classList.add('hidden');
      narrativeDock.classList.add('hidden');
      finalSanctuary.classList.add('hidden');
      btnRestoreUi.classList.remove('hidden');
    } else {
      state.mistStayActive = false;
      state.mistStayElapsed = 0;
      topBar.classList.remove('hidden');
      btnRestoreUi.classList.add('hidden');
      const node = STORY_NODES[state.currentId];
      if (node && node.isFinal) {
        finalSanctuary.classList.remove('hidden');
      } else {
        narrativeDock.classList.remove('hidden');
      }
    }
  }

  function startExperience() {
    if (state.started) return;
    state.started = true;
    setupAudioEngine();
    triggerClickSound();

    entryScreen.classList.add('hidden');
    topBar.classList.remove('hidden');
    applyNodeContent('threshold', true);
  }

  /* =========================================================================
     8. BOUCLE DE RENDU PRINCIPAL (60 FPS FLUIDES)
     ========================================================================= */
  let lastTime = performance.now();

  function renderFrame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTime) / 1000));
    lastTime = nowMs;
    const timeSec = nowMs * 0.001;

    // Gestion du rideau de brouillard de transition entre scènes
    if (state.fogPhase === 'in') {
      state.fogCurtain = Math.min(1.0, state.fogCurtain + dt * 2.4);
      if (state.fogCurtain >= 0.99 && state.pendingNodeId) {
        const nextId = state.pendingNodeId;
        state.pendingNodeId = null;
        applyNodeContent(nextId, false);
        state.fogPhase = 'out';
      }
    } else if (state.fogPhase === 'out') {
      state.fogCurtain = Math.max(0.0, state.fogCurtain - dt * 1.6);
      if (state.fogCurtain <= 0.005) {
        state.fogCurtain = 0.0;
        state.fogPhase = 'idle';
      }
    }

    // Temporisation de 15 secondes dans la brume -> choix ultime
    if (state.mistStayActive && !state.crossroadsShown) {
      state.mistStayElapsed += dt;
      if (state.mistStayElapsed >= 15.0) {
        triggerMistCrossroads();
      }
    }

    // Avancement chorégraphié des deux fins
    if (state.endingMode === 'reprise') {
      state.endingElapsed += dt;
      state.dawnSmooth = Math.min(1.0, state.dawnSmooth + dt * 0.09);
      state.voidFadeSmooth = Math.max(0.0, state.voidFadeSmooth - dt * 0.4);
      state.liftSmooth = Math.max(0.0, state.liftSmooth - dt * 0.3);
    } else if (state.endingMode === 'neant') {
      state.endingElapsed += dt;
      state.dawnSmooth = Math.max(0.0, state.dawnSmooth - dt * 0.4);
      // Élévation du corps par les lucioles dès 4s, assombrissement progressif jusqu'à 25s
      state.liftSmooth = Math.min(1.0, Math.max(0.0, (state.endingElapsed - 3.5) / 19.0));
      state.voidFadeSmooth = Math.min(1.0, Math.max(0.0, (state.endingElapsed - 2.0) / 22.5));
    } else {
      state.dawnSmooth = Math.max(0.0, state.dawnSmooth - dt * 0.4);
      state.voidFadeSmooth = Math.max(0.0, state.voidFadeSmooth - dt * 0.5);
      state.liftSmooth = Math.max(0.0, state.liftSmooth - dt * 0.5);
    }

    const node = STORY_NODES[state.currentId];
    const smoothK = 1 - Math.exp(-1.6 * dt);
    const targetBramble = state.brambleOverride !== null ? state.brambleOverride : node.brambleTarget;

    state.depthSmooth += (node.depth - state.depthSmooth) * smoothK;
    state.girlZSmooth += (node.girlZ - state.girlZSmooth) * smoothK;
    state.ghostSmooth += (node.ghostDensity - state.ghostSmooth) * smoothK;
    state.brambleSmooth += (targetBramble - state.brambleSmooth) * (1 - Math.exp(-0.55 * dt));

    if (state.started && !state.endingMode) {
      state.creepTimer = Math.min(1, state.creepTimer + dt * 0.0035);
    }

    const mouseLerp = 1 - Math.exp(-5.5 * dt);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mouseLerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mouseLerp;
    state.mouseSpeed *= Math.exp(-6.5 * dt);

    // Murmures cachés
    let minW = 1;
    for (const w of state.activeWhispers) {
      const d = Math.hypot(state.smoothMouseX - w.nx, state.smoothMouseY - w.ny);
      if (d < minW) minW = d;
      if (d < 0.19 && !state.uiHidden && !state.endingMode) {
        w.el.classList.add('revealed');
      } else {
        w.el.classList.remove('revealed');
      }
    }
    state.nearestWhisperDist = minW;

    updateAudioSmoothly(timeSec);

    // 1) Rendu WebGL 3D
    renderWebGL(timeSec);

    // 2) Surcouche FX (ondulations, cendres/pétales, pluie, ronces groupées & lucioles)
    fxCtx.clearRect(0, 0, W, H);
    const mx = state.smoothMouseX * W;
    const my = state.smoothMouseY * H;
    const worldVis = 1.0 - state.voidFadeSmooth;

    if (worldVis > 0.02) {
      // Cercles d'impact sur l'eau noire
      fxCtx.lineWidth = 0.6;
      for (const rp of state.ripples) {
        rp.r += rp.speed * dt;
        if (rp.r > rp.maxR) {
          rp.r = 0.5;
          rp.x = Math.random() * W;
          rp.y = H * (0.64 + Math.random() * 0.32);
        }
        const alpha = (1 - rp.r / rp.maxR) * 0.15 * worldVis;
        fxCtx.strokeStyle = `rgba(170, 178, 186, ${alpha})`;
        fxCtx.beginPath();
        fxCtx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
        fxCtx.stroke();
      }

      // Cendres ou pétales fanés
      if (state.activeBiome === 1 || state.activeBiome === 3) {
        fxCtx.fillStyle = `rgba(182, 186, 190, ${0.34 * worldVis})`;
        for (const a of state.ashSpecks) {
          a.x += (a.vx + Math.sin(timeSec * 0.9 + a.phase) * 5) * dt;
          a.y += a.vy * dt;
          if (a.y > H) { a.y = -3; a.x = Math.random() * W; }
          if (a.x < 0) a.x = W;
          if (a.x > W) a.x = 0;
          fxCtx.fillRect(a.x, a.y, a.size, a.size);
        }
      } else if (state.started) {
        fxCtx.fillStyle = `rgba(118, 22, 36, ${0.50 * worldVis * (1 - state.dawnSmooth * 0.7)})`;
        for (const p of state.petals) {
          p.x += (p.vx + Math.sin(timeSec + p.phase) * 3) * dt;
          p.y += p.vy * dt;
          if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
          if (p.x < 0) p.x = W;
          fxCtx.fillRect(p.x, p.y, p.size, p.size * 0.7);
        }
      }

      // Pluie fine (ralentit et s'éteint dans le néant)
      const rainSpeedScale = 1.0 - state.voidFadeSmooth * 0.75;
      fxCtx.strokeStyle = `rgba(166, 174, 182, ${0.20 * worldVis * (1 - state.dawnSmooth * 0.45)})`;
      fxCtx.lineWidth = 0.6;
      fxCtx.beginPath();
      for (const drop of state.rainDrops) {
        drop.x += drop.drift * rainSpeedScale * dt;
        drop.y += drop.speed * rainSpeedScale * dt;
        if (drop.y > H) {
          drop.y = -drop.len;
          drop.x = Math.random() * W;
        }
        fxCtx.moveTo(drop.x, drop.y);
        fxCtx.lineTo(drop.x + drop.drift * 0.075, drop.y + drop.len);
      }
      fxCtx.stroke();
    }

    // Ronces intérieures (disparaissent lentement en reprise en main ou se noient dans le noir absolu)
    const brambleTotal = Math.min(1, state.brambleSmooth + (state.endingMode ? 0 : state.creepTimer * 0.08));
    drawBatchedBrambles(timeSec, brambleTotal, mx, my, Math.max(0, 1 - state.voidFadeSmooth * 1.15));

    // Lucioles (annonciatrices après 8.5s dans la brume -> essaim complet dans le néant)
    drawFireflies(dt, timeSec);
  }

  /* =========================================================================
     9. ÉVÉNEMENTS & DÉMARRAGE
     ========================================================================= */
  window.addEventListener('pointermove', (e) => {
    const nx = e.clientX / window.innerWidth;
    const ny = e.clientY / window.innerHeight;
    state.mouseSpeed = Math.hypot(nx - state.mouseX, ny - state.mouseY);
    state.mouseX = nx;
    state.mouseY = ny;
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') toggleMute();
    if (e.key === 'Escape' && state.uiHidden && !state.crossroadsShown && !state.endingMode) {
      setUiHidden(false);
    }
  });

  enterBtn.addEventListener('click', startExperience);
  btnMute.addEventListener('click', toggleMute);
  btnHideUi.addEventListener('click', () => setUiHidden(true));
  btnRestoreUi.addEventListener('click', () => setUiHidden(false));
  btnOtherPath.addEventListener('click', () => navigateToNode('threshold'));
  btnStay.addEventListener('click', enterMistStayMode);
  btnRecover.addEventListener('click', startRepriseEnding);
  btnFollowAffection.addEventListener('click', startNeantEnding);
  btnEndingRestart.addEventListener('click', () => {
    btnEndingRestart.style.marginTop = '0px';
    setUiHidden(false);
    navigateToNode('threshold');
  });

  initWebGL();
  initAtmosphere();

  function loop(nowMs) {
    if (!document.hidden) {
      renderFrame(nowMs);
    } else {
      lastTime = nowMs;
    }
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
