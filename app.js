(() => {
  'use strict';

  /* =========================================================================
     1. TON TEXTE PERSONNEL CORRIGÉ (CŒUR DE LA CONVERGENCE FINALE)
     ========================================================================= */
  const PERSONAL_TEXT_LINES = [
    "« S'il te plaît, allons dormir pour une fois, ne me réveille pas, ce n'est plus possible,",
    "il faut que je puisse fredonner plutôt que marmonner, rythmer le désordre à défaut de cultiver le chaos,",
    "j'apprends à comprendre l'amour de soi un peu plus chaque jour,",
    "joins l'accord, sans les mouvements et les battements de ton instrument, il manquera toujours quelque chose,",
    "les sensations et les émotions se relient, alors simplement chantons ensemble pour une fois. »"
  ];

  /* =========================================================================
     2. ARBORESCENCE NARRATIVE : 3 UNIVERS + 6 ZONES PROFONDES + CONVERGENCE
        biome : 0 = Seuil / Eau noire, 1 = Ville Éteinte, 2 = Forêt Noyée,
                3 = Campagne Brisée, 4 = Abîme Intérieur (Convergence)
     ========================================================================= */
  const STORY_NODES = {
    threshold: {
      index: '00',
      name: 'LE SEUIL D’EAU NOIRE',
      biome: 0,
      sub: 0,
      depth: 0.15,
      brambleTarget: 0.16,
      girlZ: 12.2,
      ghostDensity: 0.35,
      radioCutoff: 1960,
      thought: "Sous la pluie froide, l'eau garde l'empreinte d'une silhouette trop lointaine pour être nommée. Trois routes s'effacent déjà dans le brouillard.",
      whispers: [
        { nx: 0.24, ny: 0.42, text: "Quelqu'un reste immobile dans le noir, juste hors du faisceau." },
        { nx: 0.74, ny: 0.40, text: "Même en avançant, la distance qui nous sépare ne cède jamais." }
      ],
      choices: [
        { label: "Longer la ville éteinte", next: 'town_street' },
        { label: "Entrer dans la forêt noyée", next: 'forest_woods' },
        { label: "Suivre la campagne brisée", next: 'country_road' }
      ]
    },

    /* ---------------- BRANCHE A : LA VILLE ÉTEINTE (Silent Hill 2 / Mr. Robot) ---------------- */
    town_street: {
      index: 'A1',
      name: 'LA VILLE ÉTEINTE // RUE NORD',
      biome: 1,
      sub: 0,
      depth: 1.0,
      brambleTarget: 0.38,
      girlZ: 9.8,
      ghostDensity: 0.72,
      radioCutoff: 1840,
      thought: "Le bitume détrempé reflète un lampadaire mourant. Des ombres se tiennent contre les façades, puis disparaissent dès qu'on les fixe.",
      whispers: [
        { nx: 0.20, ny: 0.46, text: "Une silhouette figée contre le béton humide se dissout sous la lumière." },
        { nx: 0.78, ny: 0.38, text: "La portière d'une voiture abandonnée bat doucement dans l'air mort." },
        { nx: 0.50, ny: 0.48, text: "Au bout de l'avenue, elle traverse la brume sans se retourner." }
      ],
      choices: [
        { label: "Passer le grillage vers le muret du lac", next: 'town_overlook' },
        { label: "S'enfoncer dans la cour de béton", next: 'town_courtyard' },
        { label: "Couper par les arbres à l'est", next: 'forest_woods' }
      ]
    },

    town_overlook: {
      index: 'A2',
      name: 'LE MURET DU LAC // TOLUCA',
      biome: 1,
      sub: 1,
      depth: 2.0,
      brambleTarget: 0.64,
      girlZ: 7.4,
      ghostDensity: 0.85,
      radioCutoff: 1680,
      thought: "La rue s'arrête contre un parapet rongé par l'humidité. L'eau avale la ville, et les ronces commencent à grimper sur tes propres pas.",
      whispers: [
        { nx: 0.26, ny: 0.44, text: "Deux formes sombres regardent l'horizon immobile depuis le muret." },
        { nx: 0.72, ny: 0.46, text: "Elle est plus proche maintenant, mais la brume mange son visage." }
      ],
      choices: [
        { label: "Avancer vers elle malgré les ronces", next: 'deep_reach', style: 'deep-reach' },
        { label: "Suivre la berge vers la forêt noyée", next: 'forest_shrine' },
        { label: "Revenir sur la route de campagne", next: 'country_pylons' }
      ]
    },

    town_courtyard: {
      index: 'A3',
      name: 'LA COUR FERMÉE // ISOLEMENT',
      biome: 1,
      sub: 2,
      depth: 2.1,
      brambleTarget: 0.72,
      girlZ: 7.1,
      ghostDensity: 0.96,
      radioCutoff: 1580,
      thought: "Des fenêtres noires observent en silence. Plus l'intérieur se resserre, plus le souvenir de sa voix résonne comme une vieille radio au fond d'une pièce vide.",
      whispers: [
        { nx: 0.22, ny: 0.34, text: "Quelqu'un se tient derrière la vitre du premier étage, immobile." },
        { nx: 0.76, ny: 0.50, text: "Les murs suintent une ombre rougeâtre que la pluie ne lave plus." }
      ],
      choices: [
        { label: "Laisser les ronces refermer la cour", next: 'deep_reach', style: 'deep-reach' },
        { label: "Forcer le passage vers le muret", next: 'town_overlook' },
        { label: "Fuir vers la maison isolée", next: 'country_house' }
      ]
    },

    /* ---------------- BRANCHE B : LA FORÊT NOYÉE (Project Zero 2 / OTGW / Hannibal) ---------------- */
    forest_woods: {
      index: 'B1',
      name: 'LA FORÊT NOYÉE // LISIÈRE',
      biome: 2,
      sub: 0,
      depth: 1.0,
      brambleTarget: 0.42,
      girlZ: 9.6,
      ghostDensity: 0.78,
      radioCutoff: 1760,
      thought: "Les troncs noirs penchent au-dessus de l'eau stagnante. Entre deux arbres, des formes pâles glissent sans bruit dès que ton regard s'y pose.",
      whispers: [
        { nx: 0.22, ny: 0.40, text: "Une silhouette drapée s'efface derrière un cèdre humide." },
        { nx: 0.78, ny: 0.42, text: "Des bois de cerf sombres se découpent un instant dans le brouillard." },
        { nx: 0.50, ny: 0.48, text: "Sa robe pâle flotte au fond de la clairière glaciale." }
      ],
      choices: [
        { label: "Approcher de la fontaine enfouie", next: 'forest_shrine' },
        { label: "Descendre vers le gouffre des racines", next: 'forest_roots' },
        { label: "Rejoindre les poteaux dans le champ", next: 'country_road' }
      ]
    },

    forest_shrine: {
      index: 'B2',
      name: 'LA FONTAINE ENFOUIE // ROSEWATER',
      biome: 2,
      sub: 1,
      depth: 2.0,
      brambleTarget: 0.66,
      girlZ: 7.2,
      ghostDensity: 0.88,
      radioCutoff: 1640,
      thought: "La pierre couverte de mousse retient une eau morte où dérivent des pétales sombres. Elle semble t'attendre là, toujours de dos, juste au-delà du cercle de lumière.",
      whispers: [
        { nx: 0.28, ny: 0.52, text: "Une ombre agenouillée disparaît dès que le faisceau effleure la pierre." },
        { nx: 0.70, ny: 0.42, text: "À quelques pas seulement, et pourtant hors du monde." }
      ],
      choices: [
        { label: "Tendre la main vers la clairière", next: 'deep_reach', style: 'deep-reach' },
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
      brambleTarget: 0.78,
      girlZ: 6.9,
      ghostDensity: 1.0,
      radioCutoff: 1520,
      thought: "Les ronces ne viennent plus du dehors : elles poussent depuis la poitrine, lourdes et lentes, comme un sommeil glacé dont on n'essaie même plus de sortir.",
      whispers: [
        { nx: 0.24, ny: 0.36, text: "Les branches murmurent le poids de tout ce qu'on n'a pas su retenir." },
        { nx: 0.76, ny: 0.52, text: "Plus l'ombre s'épaissit, plus sa silhouette brille faiblement au loin." }
      ],
      choices: [
        { label: "Sombrer au plus profond de soi", next: 'deep_reach', style: 'deep-reach' },
        { label: "Chercher la fenêtre dans la campagne", next: 'country_house' },
        { label: "Regagner la cour de la ville", next: 'town_courtyard' }
      ]
    },

    /* ---------------- BRANCHE C : LA CAMPAGNE BRISÉE (Life is Strange / Rural PS2) ---------------- */
    country_road: {
      index: 'C1',
      name: 'LA CAMPAGNE BRISÉE // DÉPARTEMENTALE',
      biome: 3,
      sub: 0,
      depth: 1.0,
      brambleTarget: 0.36,
      girlZ: 10.0,
      ghostDensity: 0.68,
      radioCutoff: 1880,
      thought: "Une route inondée coupe les champs morts. Les poteaux en bois penchent sous la pluie, et des silhouettes immobiles veillent derrière les piquets de clôture.",
      whispers: [
        { nx: 0.20, ny: 0.48, text: "Une forme pâle traverse le champ trempé sans laisser d'empreinte." },
        { nx: 0.78, ny: 0.42, text: "Le vent fait vibrer les fils électriques comme une plainte lointaine." }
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
      brambleTarget: 0.62,
      girlZ: 7.5,
      ghostDensity: 0.84,
      radioCutoff: 1690,
      thought: "Sous le bourdonnement sourd des câbles mouillés, la route se noie dans la cendre. Elle marche quelques mètres devant, intouchable dans l'averse.",
      whispers: [
        { nx: 0.26, ny: 0.42, text: "Un guetteur sombre près du pylône s'évapore au passage de la lumière." },
        { nx: 0.74, ny: 0.48, text: "Chaque pas rapproche son ombre sans jamais réduire le vide." }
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
      brambleTarget: 0.74,
      girlZ: 7.0,
      ghostDensity: 0.94,
      radioCutoff: 1560,
      thought: "Au bout du champ détrempé, une vieille façade garde une seule lueur rougeâtre derrière le verre. Les ronces s'enroulent autour de la mémoire du passé.",
      whispers: [
        { nx: 0.30, ny: 0.38, text: "Une ombre se détache de la fenêtre dès que tu lèves les yeux." },
        { nx: 0.74, ny: 0.50, text: "La douleur de ne plus la revoir tient encore les murs debout." }
      ],
      choices: [
        { label: "Entrer dans le silence intérieur", next: 'deep_reach', style: 'deep-reach' },
        { label: "Revenir vers les racines de la forêt", next: 'forest_roots' },
        { label: "Rejoindre la cour de béton", next: 'town_courtyard' }
      ]
    },

    /* ---------------- APPROCHE ASYMPTOTIQUE & CONVERGENCE FINALE ---------------- */
    deep_reach: {
      index: '09',
      name: 'À DISTANCE DE VOIX // LES RONCES',
      biome: 4,
      sub: 0,
      depth: 2.75,
      brambleTarget: 0.88,
      girlZ: 5.2,
      ghostDensity: 0.92,
      radioCutoff: 1490,
      thought: "Tu n'as jamais été aussi près d'elle — et pourtant, dès que la lumière l'effleure, son contour recule dans la brume. Les ronces achèvent de se refermer autour de toi.",
      whispers: [
        { nx: 0.50, ny: 0.42, text: "Si proche, et déjà effacée dès qu'on essaie de la retenir." },
        { nx: 0.24, ny: 0.56, text: "Il n'y a plus de murs ni de routes : seulement ce qui reste en soi." }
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
      brambleTarget: 0.96,
      girlZ: 5.8,
      ghostDensity: 0.55,
      radioCutoff: 1580,
      isFinal: true,
      thought: "",
      whispers: [],
      choices: []
    }
  };

  /* =========================================================================
     3. INITIALISATION CANVAS RÉTRO PS1/PS2 (426x240 — 60 FPS FLUIDES)
     ========================================================================= */
  const glCanvas = document.getElementById('gl-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');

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

  const audioJoji = document.getElementById('audio-joji');
  const audioPz = document.getElementById('audio-pz');
  const audioClick = document.getElementById('audio-click');

  const W = 426;
  const H = 240;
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
    // Transitions fluides entre mondes (blend 0->1 entre biome précédent et nouveau)
    prevBiome: 0,
    prevSub: 0,
    currBiome: 0,
    currSub: 0,
    biomeMix: 1.0,
    depthSmooth: 0.15,
    girlZSmooth: 12.2,
    ghostSmooth: 0.35,
    brambleSmooth: 0.16,
    creepTimer: 0,
    transitionPulse: 0,
    // Souris & exploration
    mouseX: 0.5,
    mouseY: 0.5,
    smoothMouseX: 0.5,
    smoothMouseY: 0.5,
    mouseSpeed: 0,
    nearestWhisperDist: 1,
    activeWhispers: [],
    finalTimers: [],
    // Particules & ronces
    rainDrops: [],
    petals: [],
    ashSpecks: [],
    ripples: [],
    brambles: [],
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
     4. MOTEUR WEBGL 3D : 5 BIOMES TEXTURÉS, FANTÔMES PÉRIPHÉRIQUES & LA FILLE
        (VILLE ÉTEINTE, FORÊT NOYÉE, CAMPAGNE BRISÉE, SEUIL & ABÎME)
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
    uniform float uBiomeA;
    uniform float uSubA;
    uniform float uBiomeB;
    uniform float uSubB;
    uniform float uMix;
    uniform float uDepth;
    uniform float uGirlZ;
    uniform float uGhostAmt;
    uniform float uBass;
    uniform float uPulse;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float hash13(vec3 p3) {
      p3 = fract(p3 * 0.1031);
      p3 += dot(p3, p3.zyx + 31.32);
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

    float noise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = hash13(i);
      float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
      float nx00 = mix(n000, n100, f.x);
      float nx10 = mix(n010, n110, f.x);
      float nx01 = mix(n001, n101, f.x);
      float nx11 = mix(n011, n111, f.x);
      return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
    }

    float fbm3(vec3 p) {
      float v = 0.0;
      float a = 0.55;
      for (int i = 0; i < 3; i++) {
        v += a * noise3(p);
        p = p * 2.05 + vec3(0.17, -0.08, 0.13);
        a *= 0.48;
      }
      return v;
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

    // --- LA FILLE : toujours présente, fuyant imperceptiblement dès qu'on l'éclaire ---
    float sdGirl(vec3 p, float elusivePush) {
      vec3 center = vec3(0.24 + sin(uTime * 0.28) * 0.12, 0.0, uGirlZ + elusivePush);
      vec3 q = p - center;
      float bound = length(q - vec3(0.0, 0.92, 0.0)) - 1.55;
      if (bound > 0.35) return bound;

      float sway = sin(uTime * 0.72 + q.y * 2.0) * 0.032 * (1.0 - smoothstep(0.0, 1.1, q.y));
      q.x -= sway;

      float yNorm = clamp(q.y / 1.12, 0.0, 1.0);
      float skirtR = mix(0.32, 0.13, yNorm) + 0.016 * sin(atan(q.z, q.x) * 5.0 + uTime * 0.4);
      float dSkirt = max(length(q.xz) - skirtR, abs(q.y - 0.56) - 0.56);
      float dTorso = sdCapsule(q, vec3(0.0, 0.98, 0.0), vec3(0.0, 1.44, 0.0), 0.125);
      float dShoulders = sdCapsule(q, vec3(-0.18, 1.39, 0.0), vec3(0.18, 1.39, 0.0), 0.078);
      float dArmL = sdCapsule(q, vec3(-0.20, 1.36, 0.0), vec3(-0.23, 0.88, 0.03), 0.044);
      float dArmR = sdCapsule(q, vec3(0.20, 1.36, 0.0), vec3(0.23, 0.88, 0.03), 0.044);
      float dHead = length(q - vec3(0.0, 1.64, 0.0)) - 0.12;
      float dHair = sdCapsule(q, vec3(0.0, 1.62, 0.04), vec3(0.0, 1.24, 0.11), 0.122);

      float d = smin(dSkirt, dTorso, 0.07);
      d = smin(d, dShoulders, 0.06);
      d = smin(d, dArmL, 0.05);
      d = smin(d, dArmR, 0.05);
      d = smin(d, dHead, 0.05);
      d = smin(d, dHair, 0.06);
      return d;
    }

    // --- SILHOUETTES FANTÔMES PÉRIPHÉRIQUES (s'effacent si le faisceau les fixe) ---
    float sdSingleGhost(vec3 p, vec3 pos, float heightScale, float twitch) {
      vec3 q = p - pos;
      float bound = length(q - vec3(0.0, 0.95 * heightScale, 0.0)) - 1.35 * heightScale;
      if (bound > 0.4) return bound;

      q.x += sin(q.y * 4.0 + uTime * 2.5 + twitch) * 0.03;
      float body = sdCapsule(q, vec3(0.0, 0.05, 0.0), vec3(0.0, 1.48 * heightScale, 0.0), 0.15);
      float shoulders = sdCapsule(q, vec3(-0.23, 1.35 * heightScale, 0.0), vec3(0.23, 1.35 * heightScale, 0.0), 0.08);
      float head = length(q - vec3(0.0, 1.68 * heightScale, 0.0)) - 0.13;
      return smin(smin(body, shoulders, 0.08), head, 0.06);
    }

    float sdBiomePhantoms(vec3 p, float biome, float sub) {
      if (uGhostAmt < 0.05) return 99.0;
      float d = 99.0;

      if (biome > 0.5 && biome < 1.5) {
        // Ville : silhouette figée contre le mur gauche + ombre près du lampadaire droit
        d = min(d, sdSingleGhost(p, vec3(-2.65, 0.0, 4.9), 1.05, 1.2));
        d = min(d, sdSingleGhost(p, vec3(2.85, 0.0, 8.2), 1.12, 3.7));
        if (sub > 1.5) {
          // Cour fermée : guetteur dans l'embrasure haute
          d = min(d, sdSingleGhost(p, vec3(-2.95, 2.05, 6.2), 0.92, 5.1));
        }
      } else if (biome >= 1.5 && biome < 2.5) {
        // Forêt : grand spectre entre les cèdres + silhouette courbée près des racines
        d = min(d, sdSingleGhost(p, vec3(-2.35, 0.0, 5.4), 1.22, 2.3));
        d = min(d, sdSingleGhost(p, vec3(2.55, 0.0, 7.6), 1.08, 4.9));
      } else if (biome >= 2.5 && biome < 3.5) {
        // Campagne : guetteur immobile derrière la clôture + forme pâle dans le champ
        d = min(d, sdSingleGhost(p, vec3(-3.1, 0.0, 5.8), 1.06, 0.8));
        d = min(d, sdSingleGhost(p, vec3(2.9, 0.0, 7.9), 0.98, 6.1));
      } else {
        // Seuil / Abîme : présences très lointaines dans les marges
        d = min(d, sdSingleGhost(p, vec3(-3.4, 0.0, 7.2), 1.15, 1.9));
        d = min(d, sdSingleGhost(p, vec3(3.6, 0.0, 8.8), 1.12, 4.2));
      }
      return d;
    }

    // --- BIOME 0 : LE SEUIL (Eau noire, vieux pieux de ponton, fontaine lointaine) ---
    vec2 mapThreshold(vec3 p) {
      // Pieux en bois pourris émergeant de l'eau à gauche et à droite
      vec2 pz = vec2(abs(p.x) - 2.4, mod(p.z, 3.6) - 1.8);
      float post = max(length(pz) - 0.11, p.y - 1.15 - 0.25 * sin(floor(p.z / 3.6) * 3.1));
      vec2 res = vec2(post, 2.0);

      // Rebords d'une vieille fontaine noyée à gauche
      vec3 fq = p - vec3(-2.3, 0.0, 7.0);
      float rim = max(abs(length(fq.xz) - 1.1) - 0.12, abs(fq.y - 0.26) - 0.26);
      if (rim < res.x) res = vec2(rim, 4.0);
      return res;
    }

    // --- BIOME 1 : LA VILLE ÉTEINTE (Silent Hill 2 / Mr. Robot — béton, grilles, lampadaire, voiture) ---
    vec2 mapTown(vec3 p, float sub) {
      vec2 res = vec2(99.0, 1.0);

      if (sub < 0.5 || sub > 1.5) {
        // Façades d'immeubles en béton sombre le long de la rue (plus resserrées dans la cour)
        float streetHalfW = sub > 1.5 ? 3.2 : 4.1;
        float wallX = streetHalfW - abs(p.x);
        float zRep = mod(p.z, 3.8) - 1.9;
        // Renfoncements de fenêtres sombres sur les façades
        float winY = mod(p.y - 1.4, 2.4) - 1.2;
        float winRecess = sdBox(vec3(abs(p.x) - streetHalfW, winY, zRep), vec3(0.28, 0.62, 0.65));
        float building = max(wallX, -winRecess);

        // Trottoir fissuré
        float curb = sdBox(vec3(abs(p.x) - (streetHalfW - 0.45), p.y - 0.09, 0.0), vec3(0.65, 0.11, 40.0));
        res = vec2(min(building, curb), 1.0);

        // Lampadaire métallique isolé à droite
        vec3 lp = p - vec3(2.95, 0.0, 5.6);
        float pole = sdCapsule(lp, vec3(0.0, 0.0, 0.0), vec3(0.0, 4.2, 0.0), 0.06);
        float arm  = sdCapsule(lp, vec3(0.0, 4.15, 0.0), vec3(-0.95, 4.25, 0.0), 0.045);
        float lampD = min(pole, arm);
        if (lampD < res.x) res = vec2(lampD, 5.0);

        // Carcasse de voiture garée à gauche (rue nord) ou grille métallique (cour)
        if (sub < 0.5) {
          vec3 cp = p - vec3(-2.35, 0.36, 3.4);
          float carBase = sdBox(cp, vec3(0.75, 0.34, 1.45));
          float carTop  = sdBox(cp - vec3(0.0, 0.38, -0.08), vec3(0.62, 0.24, 0.78));
          float carD = smin(carBase, carTop, 0.08);
          if (carD < res.x) res = vec2(carD, 5.0);
        } else {
          // Cour fermée : mur du fond ouvert par une arche sombre
          float backArch = sdBox(p - vec3(0.0, 2.2, 9.2), vec3(4.2, 3.4, 0.35));
          float archHole = sdBox(p - vec3(0.25, 1.35, 9.2), vec3(1.45, 1.65, 0.8));
          float archWall = max(backArch, -archHole);
          if (archWall < res.x) res = vec2(archWall, 1.0);
        }
      } else {
        // Sub 1 : Le Muret du Lac (parapet Silent Hill 2 + sapins sombres + borne)
        float parapet = sdBox(p - vec3(0.0, 0.45, 4.4), vec3(12.0, 0.48, 0.26));
        float gap = sdBox(p - vec3(0.25, 0.55, 4.4), vec3(1.1, 0.6, 0.6));
        res = vec2(max(parapet, -gap), 1.0);

        // Borne / panneau sombre sur le muret
        float post = sdBox(p - vec3(-1.4, 0.68, 4.15), vec3(0.22, 0.68, 0.16));
        if (post < res.x) res = vec2(post, 5.0);

        // Piliers de quai dans l'eau au-delà du muret
        vec2 qz = vec2(abs(p.x) - 2.6, mod(p.z, 4.2) - 2.1);
        float piling = max(length(qz) - 0.12, p.y - 1.25);
        if (p.z > 4.6 && piling < res.x) res = vec2(piling, 2.0);
      }

      return res;
    }

    // --- BIOME 2 : LA FORÊT NOYÉE (Project Zero 2 / Over the Garden Wall / Hannibal) ---
    vec2 mapForest(vec3 p, float sub) {
      float clearHalf = sub > 1.5 ? 1.55 : 2.05;
      float dTrees = 99.0;

      if (abs(p.x) > clearHalf - 0.5 || p.y > 2.6 || p.z > 12.0) {
        vec2 cell = vec2(3.4, 3.9);
        vec2 cid = floor(p.xz / cell);
        vec2 qxz = mod(p.xz, cell) - cell * 0.5;
        float r1 = hash12(cid);
        float r2 = hash12(cid + vec2(13.7, 7.9));
        qxz.x += (r1 - 0.5) * 1.35;
        qxz.y += (r2 - 0.5) * 1.55;

        float side = p.x >= 0.0 ? 1.0 : -1.0;
        qxz.x += sin(p.y * 0.66 + r1 * 6.28) * 0.26 + side * p.y * p.y * 0.036;
        qxz.y += cos(p.y * 0.52 + r2 * 6.28) * 0.22;

        float ang = atan(qxz.y, qxz.x);
        float rootFlare = (sub > 1.5 ? 0.42 : 0.28) * exp(-max(p.y, 0.0) * 1.9) * (0.65 + 0.35 * sin(ang * 4.0 + r1 * 6.28));
        float trunkR = (0.14 + r2 * 0.20) + rootFlare;
        float trunk = length(qxz) - trunkR;
        float canopy = length(vec2(qxz.y, p.y - (sub > 1.5 ? 3.2 : 3.9) - r1 * 0.7 + abs(p.x) * 0.14)) - 0.28;
        dTrees = smin(trunk, canopy, 0.36) * 0.72;
      }

      vec2 res = vec2(dTrees, 2.0);

      if (sub > 0.5 && sub < 1.5) {
        // Sub 1 : La Fontaine enfouie + torii / arche de pierre moussue
        vec3 fq = p - vec3(-1.85, 0.0, 5.5);
        float rim = max(abs(length(fq.xz) - 1.05) - 0.12, abs(fq.y - 0.26) - 0.26);
        float col = sdCapsule(fq, vec3(0.0, 0.0, 0.0), vec3(0.0, 1.42, 0.0), 0.15);
        float bowl = max(length(fq.xz) - 0.46, abs(fq.y - 0.90) - 0.09);
        float fountD = min(rim, smin(col, bowl, 0.09));
        if (fountD < res.x) res = vec2(fountD, 4.0);
      } else if (sub < 0.5) {
        // Sub 0 : Portail Torii en bois noir dans la brume (Project Zero 2)
        vec3 tq = p - vec3(0.15, 0.0, 5.2);
        float pL = sdCapsule(tq, vec3(-1.55, 0.0, 0.0), vec3(-1.45, 3.2, 0.0), 0.11);
        float pR = sdCapsule(tq, vec3(1.55, 0.0, 0.0), vec3(1.45, 3.2, 0.0), 0.11);
        float beamTop = sdBox(tq - vec3(0.0, 3.15, 0.0), vec3(2.05, 0.11, 0.14));
        float beamMid = sdBox(tq - vec3(0.0, 2.65, 0.0), vec3(1.65, 0.07, 0.10));
        float torii = min(min(pL, pR), min(beamTop, beamMid));
        if (torii < res.x) res = vec2(torii, 2.0);
      } else {
        // Sub 2 : Racines basses arquées au-dessus de l'eau (Edelwood)
        float rootZ = mod(p.z, 3.4) - 1.7;
        float archRoot = length(vec2(rootZ, p.y - 0.25 - 0.55 * sin(p.x * 0.9 + floor(p.z / 3.4)))) - 0.14;
        if (archRoot < res.x) res = vec2(archRoot, 2.0);
      }

      return res;
    }

    // --- BIOME 3 : LA CAMPAGNE BRISÉE (Poteaux électriques, clôtures, maison isolée) ---
    vec2 mapCountry(vec3 p, float sub) {
      vec2 res = vec2(99.0, 2.0);

      // Poteaux télégraphiques penchés à droite & piquets de clôture à gauche
      float zCell = mod(p.z, 4.6) - 2.3;
      float zId = floor(p.z / 4.6);
      float tilt = (hash12(vec2(zId, 4.2)) - 0.5) * 0.22;

      vec3 poleP = vec3(p.x - 2.65 - p.y * tilt, p.y, zCell);
      float pole = sdCapsule(poleP, vec3(0.0, 0.0, 0.0), vec3(0.0, 4.6, 0.0), 0.085);
      float crossBar = sdBox(poleP - vec3(0.0, 4.15, 0.0), vec3(0.78, 0.06, 0.06));
      float dPole = min(pole, crossBar);
      if (dPole < res.x) res = vec2(dPole, 2.0);

      // Fil électrique tombant en chaînette entre les poteaux
      float sag = 4.10 - 0.28 * (1.0 - (zCell * zCell) / 5.29);
      float wire1 = length(vec2(p.x - 2.05, p.y - sag)) - 0.018;
      float wire2 = length(vec2(p.x - 3.25, p.y - sag + 0.06)) - 0.018;
      float dWire = min(wire1, wire2);
      if (dWire < res.x) res = vec2(dWire, 5.0);

      // Clôture de bois brisée à gauche de la route
      float fz = mod(p.z, 2.0) - 1.0;
      float fencePost = sdCapsule(vec3(p.x + 2.45, p.y, fz), vec3(0.0, 0.0, 0.0), vec3(0.06, 0.95, 0.0), 0.055);
      float fenceRail = sdBox(vec3(p.x + 2.45, p.y - 0.65, 0.0), vec3(0.04, 0.04, 40.0));
      float dFence = min(fencePost, fenceRail);
      if (dFence < res.x) res = vec2(dFence, 2.0);

      if (sub > 1.5) {
        // Sub 2 : Maison de campagne sombre isolée à gauche avec toit pentu
        vec3 hp = p - vec3(-3.8, 0.0, 7.6);
        float houseBody = sdBox(hp - vec3(0.0, 1.5, 0.0), vec3(1.85, 1.55, 1.65));
        float roof = max(abs(hp.x) * 0.72 + (hp.y - 3.05) * 0.72 - 1.25, abs(hp.z) - 1.75);
        float dHouse = min(houseBody, max(roof, 2.95 - hp.y));
        if (dHouse < res.x) res = vec2(dHouse, 6.0);
      } else if (sub > 0.5) {
        // Sub 1 : Pylône métallique lointain en A-frame
        vec3 py = p - vec3(-3.2, 0.0, 8.8);
        float legL = sdCapsule(py, vec3(-0.95, 0.0, 0.0), vec3(-0.18, 6.2, 0.0), 0.07);
        float legR = sdCapsule(py, vec3(0.95, 0.0, 0.0), vec3(0.18, 6.2, 0.0), 0.07);
        float armH = sdBox(py - vec3(0.0, 4.9, 0.0), vec3(1.65, 0.07, 0.07));
        float dPyl = min(min(legL, legR), armH);
        if (dPyl < res.x) res = vec2(dPyl, 5.0);
      }

      return res;
    }

    // --- BIOME 4 : AU PLUS PROFOND DE SOI (Piliers et branches dissous dans le vide) ---
    vec2 mapAbyss(vec3 p) {
      vec2 pz = vec2(abs(p.x) - 3.3, mod(p.z, 4.5) - 2.25);
      float sway = sin(p.y * 0.5 + floor(p.z / 4.5)) * 0.25;
      float monolith = length(pz + vec2(sway, 0.0)) - (0.14 + 0.18 * exp(-max(p.y, 0.0) * 1.4));
      return vec2(monolith, 2.0);
    }

    vec2 evalBiome(vec3 p, float biome, float sub) {
      if (biome < 0.5) return mapThreshold(p);
      if (biome < 1.5) return mapTown(p, sub);
      if (biome < 2.5) return mapForest(p, sub);
      if (biome < 3.5) return mapCountry(p, sub);
      return mapAbyss(p);
    }

    // Matériaux : 1=béton, 2=bois/forêt, 3=la fille, 4=pierre moussue, 5=métal rouillé, 6=maison, 7=fantôme
    vec2 mapScene(vec3 p, float elusivePush, float phantomFade) {
      vec2 env = evalBiome(p, uBiomeB, uSubB);
      if (uMix < 0.99) {
        vec2 envA = evalBiome(p, uBiomeA, uSubA);
        env.x = mix(envA.x, env.x, uMix);
        if (uMix < 0.5) env.y = envA.y;
      }

      float dGirl = sdGirl(p, elusivePush);
      if (dGirl < env.x) env = vec2(dGirl, 3.0);

      if (phantomFade > 0.08) {
        float dGhost = sdBiomePhantoms(p, uBiomeB, uSubB);
        if (dGhost < env.x) env = vec2(dGhost, 7.0);
      }

      return env;
    }

    vec3 calcNormal(vec3 p, float elusivePush, float phantomFade) {
      vec2 e = vec2(0.018, 0.0);
      return normalize(vec3(
        mapScene(p + e.xyy, elusivePush, phantomFade).x - mapScene(p - e.xyy, elusivePush, phantomFade).x,
        mapScene(p + e.yxy, elusivePush, phantomFade).x - mapScene(p - e.yxy, elusivePush, phantomFade).x,
        mapScene(p + e.yyx, elusivePush, phantomFade).x - mapScene(p - e.yyx, elusivePush, phantomFade).x
      ));
    }

    // Textures procédurales PS1/PS2 (béton fissuré, écorce humide, rouille, fenêtre rouge)
    vec3 surfaceAlbedo(vec3 pos, float mat, float crimsonMix) {
      float texN = noise2(pos.xz * 4.5 + pos.y * 2.2);
      float grime = noise2(pos.xy * 7.5 + pos.z * 3.1);

      if (mat < 1.5) {
        // Béton fissuré et humide (Silent Hill 2 / Mr. Robot)
        float seams = smoothstep(0.04, 0.09, abs(fract(pos.y * 0.85) - 0.5));
        vec3 concrete = vec3(0.09, 0.095, 0.10) * (0.55 + 0.55 * texN) * (0.7 + 0.3 * seams);
        // Légères taches d'humidité rouge-rouille en bas des murs
        float damp = exp(-max(pos.y, 0.0) * 1.4);
        return mix(concrete, vec3(0.11, 0.03, 0.035), damp * 0.45 * crimsonMix);
      }
      if (mat < 2.5) {
        // Bois noirci / écorce humide
        float bark = noise2(vec2(pos.x * 11.0 + pos.z * 11.0, pos.y * 2.2));
        return vec3(0.045, 0.042, 0.046) * (0.6 + 0.75 * bark);
      }
      if (mat < 3.5) {
        // La fille : silhouette sombre veloutée aux nuances bordeaux/pâles très faibles
        return vec3(0.06, 0.032, 0.042);
      }
      if (mat < 4.5) {
        // Pierre moussue de la fontaine
        return mix(vec3(0.11, 0.12, 0.13), vec3(0.06, 0.085, 0.065), grime * 0.65) * (0.65 + 0.45 * texN);
      }
      if (mat < 5.5) {
        // Métal rouillé / lampadaire / carcasse de voiture
        return mix(vec3(0.07, 0.075, 0.085), vec3(0.14, 0.045, 0.038), grime * 0.7);
      }
      if (mat < 6.5) {
        // Maison isolée avec une seule fenêtre rougeâtre faiblement allumée
        vec3 hp = pos - vec3(-3.8, 0.0, 7.6);
        float inWin = step(abs(hp.y - 1.95), 0.36) * step(abs(hp.z + 1.65), 0.45) * step(abs(hp.x - 0.45), 0.32);
        vec3 woodWall = vec3(0.055, 0.048, 0.052) * (0.65 + 0.55 * texN);
        return mix(woodWall, vec3(0.58, 0.11, 0.15), inWin);
      }
      // Mat 7 : silhouette fantôme noire charbon
      return vec3(0.015, 0.01, 0.015);
    }

    vec3 skyFogColor(vec3 rd, float crimsonMix) {
      float horizon = exp(-abs(rd.y - 0.05) * 4.8);
      vec3 moonDir = normalize(vec3(0.04, 0.15, 1.0));
      float moonGlow = pow(max(dot(rd, moonDir), 0.0), 7.5);
      float wideHalo = pow(max(dot(rd, moonDir), 0.0), 2.1);

      // Palette adaptée au lieu (ville=ardoise froide, forêt=bleu nocturne, campagne=gris pluvieux)
      vec3 fogTone = vec3(0.14, 0.16, 0.18);
      if (uBiomeB > 0.5 && uBiomeB < 1.5) fogTone = vec3(0.15, 0.155, 0.165);
      else if (uBiomeB >= 1.5 && uBiomeB < 2.5) fogTone = vec3(0.12, 0.155, 0.185);
      else if (uBiomeB >= 2.5 && uBiomeB < 3.5) fogTone = vec3(0.16, 0.165, 0.175);
      else if (uBiomeB >= 3.5) fogTone = vec3(0.13, 0.125, 0.145);

      vec3 nightTop = vec3(0.028, 0.030, 0.040);
      vec3 crimsonShadow = vec3(0.175, 0.022, 0.036);

      vec3 col = mix(nightTop, fogTone, horizon * 0.8 + wideHalo * 0.34);
      col += vec3(0.26, 0.31, 0.37) * moonGlow * (0.52 + 0.14 * sin(uTime * 0.42));
      col = mix(col, col + crimsonShadow * 0.82, crimsonMix * (0.34 + horizon * 0.46));
      return col;
    }

    void main() {
      vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
      vec2 p = (vUv - 0.5) * 2.0;
      p.x *= uAspect;

      float mx = (uMouse.x - 0.5) * 2.0;
      float my = (0.5 - uMouse.y) * 2.0;
      float crimsonMix = clamp(0.18 + uDepth * 0.24 + uBass * 0.14, 0.0, 0.92);

      // Caméra lente au ras de l'eau / route détrempée
      float breath = sin(uTime * 0.62) * 0.032;
      vec3 ro = vec3(mx * 0.44, 1.32 + breath, -2.5 + uDepth * 0.45);
      vec3 ta = vec3(0.15 + mx * 0.68, 1.18 + my * 0.34, 8.2);

      vec3 fwd = normalize(ta - ro);
      vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
      vec3 up = cross(fwd, right);
      vec3 rd = normalize(fwd * 1.44 + right * p.x + up * p.y);
      vec3 beamDir = normalize(fwd * 1.44 + right * (mx * uAspect * 0.86) + up * (my * 0.86));

      // Mécanique d'éloignement subtil de la fille : quand on pointe vers elle, elle recule dans la brume
      float aimCenter = exp(-length((uMouse - vec2(0.52, 0.48)) * vec2(1.4, 1.2)) * 4.5);
      float elusivePush = aimCenter * (0.75 + uDepth * 0.35);

      // Les fantômes périphériques s'évanouissent dès que le faisceau de la lampe les approche
      float beamAlign = max(dot(rd, beamDir), 0.0);
      float beamCone = pow(beamAlign, 22.0);
      float beamWide = pow(beamAlign, 4.8);
      float phantomFade = clamp(1.0 - pow(beamAlign, 12.0) * 1.45, 0.0, 1.0) * uGhostAmt;

      // Raymarching principal
      float t = 0.06;
      float maxT = 22.0;
      float hitMat = 0.0;

      for (int i = 0; i < 40; i++) {
        vec3 pos = ro + rd * t;
        if (pos.y < -0.04) break;
        vec2 h = mapScene(pos, elusivePush, phantomFade);
        if (h.x < 0.015) {
          hitMat = h.y;
          break;
        }
        t += max(h.x, 0.04);
        if (t > maxT) break;
      }

      // Sol détrempé / eau noire (y = 0)
      float tGround = rd.y < -0.002 ? (-ro.y / rd.y) : 999.0;
      bool hitGround = (tGround > 0.05 && tGround < t && tGround < maxT);

      vec3 baseFog = skyFogColor(rd, crimsonMix);
      vec3 col = baseFog;
      float finalT = hitGround ? tGround : t;

      if (hitGround) {
        vec3 gPos = ro + rd * tGround;
        float puddle = noise2(gPos.xz * 0.65);
        float isRoad = step(0.5, uBiomeB) * step(uBiomeB, 3.5) * step(abs(gPos.x), 2.5);
        float rip1 = sin(length(gPos.xz - vec2(-0.7, 3.2)) * 9.0 - uTime * 3.1) * exp(-length(gPos.xz - vec2(-0.7, 3.2)) * 0.45);
        float rip2 = sin(length(gPos.xz - vec2(1.3, 5.4)) * 8.0 - uTime * 2.7 + 1.8) * exp(-length(gPos.xz - vec2(1.3, 5.4)) * 0.45);
        float grainRough = (noise2(gPos.xz * 7.0) - 0.5) * (isRoad * 0.08 * (1.0 - smoothstep(0.42, 0.62, puddle)));

        vec3 gNor = normalize(vec3(
          (rip1 - rip2) * 0.022 + grainRough,
          1.0,
          (rip1 + rip2) * 0.022 - grainRough
        ));

        vec3 rDir = reflect(rd, gNor);
        vec3 reflCol = skyFogColor(rDir, crimsonMix);

        // Réflexion rapide des décors et de la fille dans les flaques / l'eau noire
        float tr = 0.25;
        for (int j = 0; j < 11; j++) {
          vec2 hr = mapScene(gPos + rDir * tr, elusivePush, 0.0);
          if (hr.x < 0.035) {
            float fogR = 1.0 - exp(-tr * 0.14);
            vec3 darkRefl = hr.y > 2.5 && hr.y < 3.5 ? vec3(0.18, 0.10, 0.14) : vec3(0.02, 0.02, 0.028);
            reflCol = mix(darkRefl, reflCol, fogR);
            break;
          }
          tr += max(hr.x, 0.18);
          if (tr > 13.0) break;
        }

        float fresnel = pow(1.0 - max(dot(-rd, gNor), 0.0), 3.0);
        float wetMask = mix(0.88, smoothstep(0.35, 0.68, puddle), isRoad * 0.72);
        vec3 groundDark = mix(vec3(0.018, 0.020, 0.026), vec3(0.05, 0.010, 0.016), crimsonMix);
        // Ligne médiane effacée sur les routes (Ville & Campagne)
        float roadDash = isRoad * step(abs(gPos.x), 0.06) * step(0.45, fract(gPos.z * 0.35)) * 0.07;
        groundDark += vec3(roadDash);

        col = mix(groundDark, reflCol, (0.22 + fresnel * 0.74) * wetMask);
        col += vec3(0.18, 0.16, 0.19) * beamCone * exp(-tGround * 0.11);
      } else if (hitMat > 0.5) {
        vec3 pos = ro + rd * t;
        vec3 nor = calcNormal(pos, elusivePush, phantomFade);
        vec3 moonDir = normalize(vec3(0.06, 0.38, 0.92));
        float diff = max(dot(nor, moonDir), 0.0);
        float rim = pow(clamp(1.0 - max(dot(-rd, nor), 0.0), 0.0, 1.0), 2.8);

        vec3 albedo = surfaceAlbedo(pos, hitMat, crimsonMix);
        col = albedo * (0.34 + diff * 0.92);

        // Lampadaire vacillant en ville (éclaire faiblement le béton proche)
        if (uBiomeB > 0.5 && uBiomeB < 1.5 && uSubB < 0.5) {
          vec3 lampPos = vec3(2.05, 4.05, 5.6);
          float dL = length(pos - lampPos);
          float flicker = 0.75 + 0.25 * sin(uTime * 11.0) * sin(uTime * 2.7);
          col += vec3(0.45, 0.18, 0.14) * flicker * exp(-dL * 0.48) * 0.55;
        }

        // Contre-jour spectral sur la fille (toujours visible mais insaisissable)
        if (hitMat > 2.5 && hitMat < 3.5) {
          vec3 girlRim = mix(vec3(0.52, 0.58, 0.66), vec3(0.58, 0.18, 0.26), crimsonMix * 0.55);
          col += girlRim * rim * (1.05 - aimCenter * 0.35);
        } else if (hitMat > 6.5) {
          // Silhouette fantôme : bord très sombre + frisson rougeâtre imperceptible
          col = mix(col, baseFog, 1.0 - phantomFade);
          col += vec3(0.14, 0.025, 0.04) * rim * phantomFade;
        } else {
          col += vec3(0.20, 0.24, 0.28) * rim * 0.30;
        }

        // Faisceau de la lampe sur les surfaces texturées
        float flashHit = beamCone * exp(-t * 0.095);
        float flashDiff = max(dot(nor, -beamDir), 0.0);
        col += vec3(0.28, 0.25, 0.28) * flashHit * (0.32 + flashDiff * 0.68);
      }

      // Brouillard 3D volumétrique en couches
      vec3 midPos = ro + rd * min(finalT, 11.5);
      float mist = fbm3(midPos * vec3(0.25, 0.36, 0.21) + vec3(uTime * 0.075, -uTime * 0.02, -uTime * 0.048));
      float fogDensity = 0.118 + mist * 0.068 + (uDepth > 2.4 ? 0.025 : 0.0);
      float fogAmt = 1.0 - exp(-finalT * fogDensity);

      // La fille reste volontairement voilée — encore plus si on la fixe directement
      if (hitMat > 2.5 && hitMat < 3.5) {
        fogAmt = clamp(fogAmt * 0.80 + 0.16 + aimCenter * 0.24, 0.20, 0.90);
      }

      vec3 layeredFog = mix(baseFog, baseFog * 0.72 + vec3(0.15, 0.020, 0.034), mist * crimsonMix * 0.68);
      col = mix(col, layeredFog, clamp(fogAmt, 0.0, 0.96));

      // Halo lumineux du lampadaire dans le brouillard (Ville Rue Nord)
      if (uBiomeB > 0.5 && uBiomeB < 1.5 && uSubB < 0.5) {
        vec3 toLamp = normalize(vec3(2.05, 4.05, 5.6) - ro);
        float lg = pow(max(dot(rd, toLamp), 0.0), 42.0);
        float flicker = 0.78 + 0.22 * sin(uTime * 11.0) * sin(uTime * 2.7);
        col += vec3(0.45, 0.19, 0.15) * lg * flicker * 0.42;
      }

      // Cône volumétrique du faisceau du curseur dans la brume
      float shaft = (beamCone * 0.15 + beamWide * 0.042) * (0.65 + mist * 0.6);
      col += mix(vec3(0.42, 0.48, 0.54), vec3(0.48, 0.16, 0.22), crimsonMix * 0.48) * shaft;

      // Douce impulsion de transition entre lieux
      col += vec3(0.14, 0.03, 0.05) * uPulse;

      // Vignettage profond
      float rad = length((uv - 0.5) * vec2(1.22, 1.08));
      col *= smoothstep(1.24, 0.18, rad);

      // Grain pellicule + tramage ordonné Bayer 4x4 + quantification PS1/PS2
      vec2 pix = uv * uRes;
      float grain = (hash12(floor(pix) + fract(uTime * 20.41)) - 0.5) * 0.058;
      float dither = bayer4x4(pix) * 0.048;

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
      preserveDrawingBuffer: false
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
      'uBiomeA', 'uSubA', 'uBiomeB', 'uSubB', 'uMix',
      'uDepth', 'uGirlZ', 'uGhostAmt', 'uBass', 'uPulse'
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
        g.addColorStop(0, '#22151b');
        g.addColorStop(1, '#050203');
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
    gl.uniform1f(u.uBiomeA, state.prevBiome);
    gl.uniform1f(u.uSubA, state.prevSub);
    gl.uniform1f(u.uBiomeB, state.currBiome);
    gl.uniform1f(u.uSubB, state.currSub);
    gl.uniform1f(u.uMix, state.biomeMix);
    gl.uniform1f(u.uDepth, state.depthSmooth);
    gl.uniform1f(u.uGirlZ, state.girlZSmooth);
    gl.uniform1f(u.uGhostAmt, state.ghostSmooth);
    gl.uniform1f(u.uBass, state.bassEnergy);
    gl.uniform1f(u.uPulse, state.transitionPulse);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  /* =========================================================================
     5. SURCOUCHE FX : PLUIE, CENDRES, PÉTALES & RONCES INTÉRIEURES NATURELLES
        (AUCUN ARBRE FINAL — SEULEMENT LES RONCES QUI SE REFERMENT SUR SOI)
     ========================================================================= */
  function initAtmosphere() {
    state.rainDrops = Array.from({ length: 94 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 4 + Math.random() * 8,
      speed: 92 + Math.random() * 96,
      drift: -15 - Math.random() * 11
    }));

    state.petals = Array.from({ length: 18 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -6 - Math.random() * 8,
      vy: 7 + Math.random() * 11,
      size: 1.1 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2
    }));

    state.ashSpecks = Array.from({ length: 28 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -3 + Math.random() * 6,
      vy: 5 + Math.random() * 9,
      size: 0.9 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2
    }));

    state.ripples = Array.from({ length: 10 }, () => ({
      x: Math.random() * W,
      y: H * (0.64 + Math.random() * 0.33),
      r: Math.random() * 8,
      maxR: 6 + Math.random() * 10,
      speed: 5 + Math.random() * 6
    }));

    generateNaturalBrambles();
  }

  function generateNaturalBrambles() {
    state.brambles = [];
    const total = 28;

    for (let i = 0; i < total; i++) {
      const edge = i % 4;
      let sx, sy, baseAngle;
      if (edge === 0) {
        sx = (i / total) * W + (Math.random() - 0.5) * 30;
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
      const totalLen = 80 + Math.random() * 116;
      const stepLen = totalLen / segments;
      const nodes = [];
      let ang = baseAngle;
      const driftA = (Math.random() - 0.5) * 0.16;
      const freq = 0.34 + Math.random() * 0.3;
      const phase = Math.random() * Math.PI * 2;

      for (let s = 0; s <= segments; s++) {
        const t = s / segments;
        ang += Math.sin(phase + s * freq) * 0.13 + driftA * 0.24;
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
        baseWidth: 1.45 + Math.random() * 1.65,
        swaySpeed: 0.16 + Math.random() * 0.16,
        swayPhase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.26
      });
    }
  }

  function drawCreepingBrambles(timeSec, globalGrowth, mx, my) {
    fxCtx.lineCap = 'round';
    fxCtx.lineJoin = 'round';

    for (let i = 0; i < state.brambles.length; i++) {
      const b = state.brambles[i];
      const localGrowth = Math.max(0, Math.min(1, (globalGrowth - b.delay) / (1 - b.delay)));
      if (localGrowth <= 0.01) continue;

      const maxSegFloat = localGrowth * (b.nodes.length - 1);
      const fullSegs = Math.floor(maxSegFloat);
      const frac = maxSegFloat - fullSegs;

      let x = b.sx;
      let y = b.sy;
      const slowBreath = Math.sin(timeSec * b.swaySpeed + b.swayPhase) * 0.04;

      const ptsX = [x];
      const ptsY = [y];
      const ptsA = [b.nodes[0].angle];

      for (let s = 0; s <= fullSegs && s < b.nodes.length - 1; s++) {
        const node = b.nodes[s];
        const segScale = s === fullSegs ? frac : 1;
        let a = node.angle + slowBreath * (s / 8);

        if (state.started) {
          const dx = mx - x;
          const dy = my - y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 4600 && dist2 > 48) {
            const targetA = Math.atan2(dy, dx);
            const diff = Math.atan2(Math.sin(targetA - a), Math.cos(targetA - a));
            a += diff * 0.045;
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

      // Halo d'ombre rouge très bas sous les ronces
      fxCtx.strokeStyle = 'rgba(42, 7, 13, 0.34)';
      fxCtx.lineWidth = b.baseWidth + 1.2;
      fxCtx.beginPath();
      fxCtx.moveTo(ptsX[0], ptsY[0]);
      for (let k = 1; k < count; k++) fxCtx.lineTo(ptsX[k], ptsY[k]);
      fxCtx.stroke();

      for (let k = 0; k < count - 1; k++) {
        const t = k / (b.nodes.length - 1);
        const w = Math.max(0.55, b.baseWidth * (1 - t * 0.8));

        fxCtx.strokeStyle = '#040203';
        fxCtx.lineWidth = w;
        fxCtx.beginPath();
        fxCtx.moveTo(ptsX[k], ptsY[k]);
        fxCtx.lineTo(ptsX[k + 1], ptsY[k + 1]);
        fxCtx.stroke();

        const node = b.nodes[k];

        if (node.hasThorn && k < count - 1) {
          const ta = ptsA[k] + node.thornSide * 1.15;
          const tLen = 2.4 + w * 0.8;
          fxCtx.lineWidth = 0.65;
          fxCtx.strokeStyle = '#120306';
          fxCtx.beginPath();
          fxCtx.moveTo(ptsX[k], ptsY[k]);
          fxCtx.lineTo(ptsX[k] + Math.cos(ta) * tLen, ptsY[k] + Math.sin(ta) * tLen);
          fxCtx.stroke();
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

            fxCtx.strokeStyle = '#050203';
            fxCtx.lineWidth = Math.max(0.45, w * 0.5);
            fxCtx.beginPath();
            fxCtx.moveTo(ptsX[k], ptsY[k]);
            fxCtx.quadraticCurveTo(mx1, my1, ex, ey);
            fxCtx.stroke();
          }
        }
      }
    }
  }

  /* =========================================================================
     6. MOTEUR AUDIO RADIO CONTINU ET DOUX (VOLUME BAS 0.24, ZÉRO COUPURE)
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

  function startRainAndSubtleRadioFloor(actx, masterOut) {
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

    const hissSrc = actx.createBufferSource();
    hissSrc.buffer = buf;
    hissSrc.loop = true;

    const hissBp = actx.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.value = 1350;
    hissBp.Q.value = 1.4;

    const hissGain = actx.createGain();
    hissGain.gain.value = 0.016;

    hissSrc.connect(hissBp);
    hissBp.connect(hissGain);
    hissGain.connect(masterOut);
    hissSrc.start();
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

      startRainAndSubtleRadioFloor(actx, masterGain);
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
      state.masterGain.gain.setTargetAtTime(state.muted ? 0.0001 : 0.24, state.audioCtx.currentTime, 0.14);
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

    if (state.radioLpFilter) {
      const drift = state.targetRadioCutoff + Math.sin(timeSec * 0.36) * 130;
      state.radioLpFilter.frequency.setTargetAtTime(Math.max(1380, drift), now, 0.45);
    }

    if (state.mouseGain && state.mouseOsc && state.mouseFilter) {
      const prox = Math.max(0, 1 - state.nearestWhisperDist / 0.24);
      const speedNorm = Math.min(1, state.mouseSpeed * 20);

      if (state.mousePan) {
        state.mousePan.pan.setTargetAtTime((state.smoothMouseX - 0.5) * 1.4, now, 0.12);
      }

      if (speedNorm > 0.04 || prox > 0.24) {
        const freq = 166 + (1 - state.smoothMouseY) * 175 + prox * 115;
        const targetG = Math.min(0.028, speedNorm * 0.014 + prox * 0.017);
        state.mouseOsc.frequency.setTargetAtTime(freq, now, 0.14);
        state.mouseFilter.frequency.setTargetAtTime(freq * 1.55, now, 0.14);
        state.mouseGain.gain.setTargetAtTime(targetG, now, 0.16);
      } else {
        state.mouseGain.gain.setTargetAtTime(0.0001, now, 0.32);
      }
    }
  }

  /* =========================================================================
     7. NAVIGATION DANS L'ARBORESCENCE DE CHEMINS & CONVERGENCE FINALE
     ========================================================================= */
  function clearFinalTimers() {
    for (const id of state.finalTimers) clearTimeout(id);
    state.finalTimers = [];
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
    clearFinalTimers();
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

      const tid = setTimeout(() => {
        p.classList.add('shown');
      }, 900 + idx * 1150);
      state.finalTimers.push(tid);
    });

    const endTid = setTimeout(() => {
      finalActions.classList.add('shown');
    }, 900 + PERSONAL_TEXT_LINES.length * 1150 + 600);
    state.finalTimers.push(endTid);

    requestAnimationFrame(() => {
      finalSanctuary.classList.add('visible');
    });
  }

  function navigateToNode(nodeId, silent = false) {
    const node = STORY_NODES[nodeId];
    if (!node) return;

    if (!silent) {
      triggerClickSound();
      state.transitionPulse = 0.52;
    }

    clearFinalTimers();
    state.currentId = nodeId;
    state.visited.add(nodeId);

    // Transition fluide de géométrie WebGL entre l'ancien lieu et le nouveau
    if (node.biome !== state.currBiome || node.sub !== state.currSub) {
      state.prevBiome = state.currBiome;
      state.prevSub = state.currSub;
      state.currBiome = node.biome;
      state.currSub = node.sub;
      state.biomeMix = 0.0;
    }

    state.targetRadioCutoff = node.radioCutoff;

    // Mise à jour de la barre supérieure
    locationIndex.textContent = node.index;
    locationName.textContent = node.name;
    memoryCount.textContent = `${state.visited.size} / ${Object.keys(STORY_NODES).length}`;

    if (node.isFinal) {
      showFinalSanctuary();
      return;
    }

    // Retour d'un écran final vers un chemin
    finalSanctuary.classList.remove('visible');
    finalSanctuary.classList.add('hidden');
    narrativeDock.classList.remove('hidden');

    narrativeDock.classList.add('fading');
    setTimeout(() => {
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
    }, silent ? 0 : 240);
  }

  function setUiHidden(hidden) {
    state.uiHidden = hidden;
    if (hidden) {
      topBar.classList.add('hidden');
      narrativeDock.classList.add('hidden');
      finalSanctuary.classList.add('hidden');
      btnRestoreUi.classList.remove('hidden');
    } else {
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
    state.transitionPulse = 0.6;

    entryScreen.classList.add('hidden');
    topBar.classList.remove('hidden');
    navigateToNode('threshold', true);
  }

  /* =========================================================================
     8. BOUCLE DE RENDU PRINCIPAL (60 FPS FLUIDES)
     ========================================================================= */
  let lastTime = performance.now();

  function renderFrame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTime) / 1000));
    lastTime = nowMs;
    const timeSec = nowMs * 0.001;

    const node = STORY_NODES[state.currentId];
    const smoothK = 1 - Math.exp(-1.5 * dt);

    state.biomeMix = Math.min(1.0, state.biomeMix + dt * 0.85);
    state.depthSmooth += (node.depth - state.depthSmooth) * smoothK;
    state.girlZSmooth += (node.girlZ - state.girlZSmooth) * smoothK;
    state.ghostSmooth += (node.ghostDensity - state.ghostSmooth) * smoothK;
    state.brambleSmooth += (node.brambleTarget - state.brambleSmooth) * (1 - Math.exp(-0.9 * dt));
    state.transitionPulse = Math.max(0, state.transitionPulse - dt * 1.35);

    if (state.started) {
      state.creepTimer = Math.min(1, state.creepTimer + dt * 0.004);
    }

    const mouseLerp = 1 - Math.exp(-5.5 * dt);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mouseLerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mouseLerp;
    state.mouseSpeed *= Math.exp(-6.5 * dt);

    // Révélation des murmures cachés dans la scène courante
    let minW = 1;
    for (const w of state.activeWhispers) {
      const d = Math.hypot(state.smoothMouseX - w.nx, state.smoothMouseY - w.ny);
      if (d < minW) minW = d;
      if (d < 0.19 && !state.uiHidden) {
        w.el.classList.add('revealed');
      } else {
        w.el.classList.remove('revealed');
      }
    }
    state.nearestWhisperDist = minW;

    updateAudioSmoothly(timeSec);

    // 1) Rendu 3D WebGL (environnements, fantômes, la fille, eau, brume & tramage Bayer)
    renderWebGL(timeSec);

    // 2) Surcouche FX : ondulations, cendre/pétales, pluie & ronces naturelles lentes
    fxCtx.clearRect(0, 0, W, H);
    const mx = state.smoothMouseX * W;
    const my = state.smoothMouseY * H;

    // Cercles d'impact de la pluie sur le sol détrempé / eau noire
    fxCtx.lineWidth = 0.6;
    for (const rp of state.ripples) {
      rp.r += rp.speed * dt;
      if (rp.r > rp.maxR) {
        rp.r = 0.5;
        rp.x = Math.random() * W;
        rp.y = H * (0.64 + Math.random() * 0.33);
      }
      const alpha = (1 - rp.r / rp.maxR) * 0.15;
      fxCtx.strokeStyle = `rgba(170, 178, 186, ${alpha})`;
      fxCtx.beginPath();
      fxCtx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
      fxCtx.stroke();
    }

    // Cendre flottante en Ville (Silent Hill 2) ou pétales sombres en Forêt / Convergence
    if (state.currBiome === 1 || state.currBiome === 3) {
      fxCtx.fillStyle = 'rgba(182, 186, 190, 0.36)';
      for (const a of state.ashSpecks) {
        a.x += (a.vx + Math.sin(timeSec * 0.9 + a.phase) * 5) * dt;
        a.y += a.vy * dt;
        if (a.y > H) { a.y = -3; a.x = Math.random() * W; }
        if (a.x < 0) a.x = W;
        if (a.x > W) a.x = 0;
        fxCtx.fillRect(a.x, a.y, a.size, a.size);
      }
    } else if (state.started) {
      fxCtx.fillStyle = 'rgba(118, 22, 36, 0.52)';
      for (const p of state.petals) {
        p.x += (p.vx + Math.sin(timeSec + p.phase) * 3) * dt;
        p.y += p.vy * dt;
        if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
        if (p.x < 0) p.x = W;
        fxCtx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
    }

    // Pluie fine glaciale
    fxCtx.strokeStyle = 'rgba(166, 174, 182, 0.20)';
    fxCtx.lineWidth = 0.6;
    fxCtx.beginPath();
    for (const drop of state.rainDrops) {
      drop.x += drop.drift * dt;
      drop.y += drop.speed * dt;
      if (drop.y > H) {
        drop.y = -drop.len;
        drop.x = Math.random() * W;
      }
      fxCtx.moveTo(drop.x, drop.y);
      fxCtx.lineTo(drop.x + drop.drift * 0.075, drop.y + drop.len);
    }
    fxCtx.stroke();

    // Ronces intérieures qui rampent lentement à mesure qu'on s'enfonce vers elle
    const totalGrowth = Math.min(1, state.brambleSmooth + state.creepTimer * 0.08);
    drawCreepingBrambles(timeSec, totalGrowth, mx, my);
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
    if (e.key === 'Escape' && state.uiHidden) setUiHidden(false);
  });

  enterBtn.addEventListener('click', startExperience);
  btnMute.addEventListener('click', toggleMute);
  btnHideUi.addEventListener('click', () => setUiHidden(true));
  btnRestoreUi.addEventListener('click', () => setUiHidden(false));
  btnOtherPath.addEventListener('click', () => navigateToNode('threshold'));
  btnStay.addEventListener('click', () => setUiHidden(true));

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
