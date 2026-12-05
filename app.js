(() => {
  'use strict';

  /* =========================================================================
     1. SOURCES PHOTOGRAPHIQUES RÉELLES, CADRAGES & LORE DES UNIVERS
     ========================================================================= */
  const IMAGE_DEFS = {
    silentCart: {
      src: './assets/silent-hill-cart.jpg',
      focus: [0.50, 0.62],
      zoom: 1.05,
      rotate90CCW: false
    },
    womanFountain: {
      src: './assets/silent-hill-fountain.jpg',
      focus: [0.48, 0.50],
      zoom: 1.04,
      rotate90CCW: false
    },
    eliot: {
      src: './assets/eliot-mr-robot.jpg',
      focus: [0.50, 0.46],
      zoom: 1.12,
      rotate90CCW: false
    },
    finnRain: {
      src: './assets/finn-and-jake.jpg',
      focus: [0.50, 0.68],
      zoom: 1.05,
      rotate90CCW: false
    },
    gregRoots: {
      src: './assets/greg-over-the-garden-wall.jpg',
      focus: [0.36, 0.52],
      zoom: 1.06,
      rotate90CCW: false
    },
    womanForest: {
      // Redressement automatique -90° pour que la femme soit debout dans la clairière
      src: './assets/project-zero-2.jpg',
      focus: [0.50, 0.50],
      zoom: 1.04,
      rotate90CCW: true
    },
    will: {
      src: './assets/will-hannibal.jpg',
      focus: [0.50, 0.44],
      zoom: 1.06,
      rotate90CCW: false
    },
    lifeStrange: {
      src: './assets/life-is-strange.jpg',
      focus: [0.52, 0.50],
      zoom: 1.04,
      rotate90CCW: false
    }
  };

  // Répartition des 4 couches photographiques fusionnées par étape
  const STAGE_SETS = {
    0: {
      keys: ['silentCart', 'womanFountain', 'eliot', 'finnRain'],
      weights: [0.72, 0.64, 0.14, 0.12],
      anomalies: []
    },
    1: {
      keys: ['silentCart', 'womanFountain', 'eliot', 'finnRain'],
      weights: [0.68, 0.78, 0.34, 0.36],
      anomalies: [
        {
          slot: 0, nx: 0.20, ny: 0.32,
          tag: 'TOLUCA OVERLOOK // SILENT HILL 2',
          whisper: "La portière est restée ouverte sur la brume. Dans mes rêves agités, je vois encore cette ville."
        },
        {
          slot: 1, nx: 0.76, ny: 0.34,
          tag: 'ROSEWATER FOUNTAIN // SOUVENIR',
          whisper: "Assise près des fleurs sombres, elle tourne le dos. Impossible de savoir si elle attend ou si elle s'efface."
        },
        {
          slot: 2, nx: 0.24, ny: 0.71,
          tag: 'RAME DE NUIT // MR. ROBOT',
          whisper: "Sous la capuche, tout vire au noir et gris. Parler au silence reste la seule manière de ne pas sombrer."
        },
        {
          slot: 3, nx: 0.74, ny: 0.70,
          tag: 'SOUS LES RACINES // PLUIE FROIDE',
          whisper: "Assis au bord de l'eau grise pendant que l'averse efface le temps et que les racines s'épaississent."
        }
      ]
    },
    2: {
      keys: ['gregRoots', 'womanForest', 'will', 'lifeStrange'],
      weights: [0.56, 0.84, 0.44, 0.54],
      anomalies: [
        {
          slot: 0, nx: 0.22, ny: 0.30,
          tag: 'BOIS D’EDELWOOD // OVER THE GARDEN WALL',
          whisper: "Les ronces et les feuilles mortes enserrent doucement le visage. Le sommeil promet la paix au fond du noir."
        },
        {
          slot: 1, nx: 0.74, ny: 0.34,
          tag: 'CLAIRIÈRE DE MINUIT // PROJECT ZERO II',
          whisper: "Entre les arbres noirs, l'objectif capte sa robe pâle un instant avant qu'elle ne se dissolve plus loin."
        },
        {
          slot: 2, nx: 0.24, ny: 0.70,
          tag: 'HORLOGE BRISÉE // HANNIBAL',
          whisper: "La fièvre efface les heures et les visages. Tout se mélange entre empathie, vertige et obscurité."
        },
        {
          slot: 3, nx: 0.75, ny: 0.71,
          tag: 'LA BICHE DE L’ORAGE // LIFE IS STRANGE',
          whisper: "Une présence translucide dans la tempête. Tendre la main suffit à la voir disparaître."
        }
      ]
    },
    3: {
      keys: ['womanFountain', 'womanForest', 'gregRoots', 'silentCart'],
      weights: [0.54, 0.56, 0.48, 0.34],
      anomalies: []
    }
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

  const STAGE_BUTTON_LABELS = [
    { step: 'ÉTAPE 0 / 3', title: 'ENTRER DANS LA BRUME' },
    { step: 'ÉTAPE 1 / 3', title: 'SONDER LE SOUVENIR' },
    { step: 'ÉTAPE 2 / 3', title: 'LAISSER L’OMBRE SE REFERMER' },
    { step: 'ÉTAPE 3 / 3 // ARBORESCENCE', title: 'RECOMMENCER LE CYCLE' }
  ];

  /* =========================================================================
     2. INITIALISATION DOUBLE CANVAS (416x234 — ESTHÉTIQUE PS1/PS2 FLUIDE)
     ========================================================================= */
  const glCanvas = document.getElementById('gl-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');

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

  const W = 416;
  const H = 234;
  glCanvas.width = W;
  glCanvas.height = H;
  fxCanvas.width = W;
  fxCanvas.height = H;
  fxCtx.imageSmoothingEnabled = false;

  const state = {
    stage: 0,
    stageProgress: 0,
    creepTimer: 0,
    shutterFlash: 0,
    mouseX: 0.5,
    mouseY: 0.5,
    smoothMouseX: 0.5,
    smoothMouseY: 0.5,
    mouseSpeed: 0,
    nearestAnomalyDist: 1,
    nearestAnomaly: null,
    hoveredVerseIdx: -1,
    anomalies: [],
    rainDrops: [],
    petals: [],
    brambles: [],
    // WebGL & Textures
    gl: null,
    program: null,
    uniforms: {},
    textures: {},
    fallbackImages: {},
    // Audio
    audioReady: false,
    muted: false,
    audioCtx: null,
    masterGain: null,
    analyser: null,
    freqData: null,
    bassEnergy: 0,
    radioLpFilter: null,
    mouseOsc: null,
    mouseFilter: null,
    mouseGain: null
  };

  /* =========================================================================
     3. MOTEUR WEBGL : FUSION PHOTOGRAPHIQUE, BRUME FBM, ROUGE SOMBRE & BAYER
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

    uniform sampler2D uTex0;
    uniform sampler2D uTex1;
    uniform sampler2D uTex2;
    uniform sampler2D uTex3;

    uniform vec4 uTexAspect;
    uniform vec2 uFocus0;
    uniform vec2 uFocus1;
    uniform vec2 uFocus2;
    uniform vec2 uFocus3;
    uniform vec4 uZoom;

    uniform vec4 uBaseW;
    uniform vec2 uAnom0;
    uniform vec2 uAnom1;
    uniform vec2 uAnom2;
    uniform vec2 uAnom3;
    uniform vec4 uAnomVis;

    uniform vec2 uMouse;
    uniform vec2 uRes;
    uniform float uScreenAspect;
    uniform float uTime;
    uniform float uBass;
    uniform float uStage;
    uniform float uFlash;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.03 + vec2(1.7, 9.2);
        a *= 0.5;
      }
      return v;
    }

    // Matrice de tramage Bayer 4x4 sans tableau (100% compatible WebGL1)
    float bayer4x4(vec2 pix) {
      vec2 p2 = mod(floor(pix), 2.0);
      vec2 p4 = mod(floor(pix * 0.5), 2.0);
      float b2 = mod(p2.x * 2.0 + p2.y * 3.0, 4.0);
      float b4 = mod(p4.x * 2.0 + p4.y * 3.0, 4.0);
      return (b2 * 4.0 + b4) / 16.0 - 0.5;
    }

    // Recadrage 1:1 sans déformation + micro-dérive onirique
    vec2 coverUv(vec2 uv, float texAspect, vec2 focus, float zoom, vec2 drift) {
      vec2 c = (uv - 0.5) / zoom;
      if (uScreenAspect > texAspect) {
        c.y *= texAspect / uScreenAspect;
      } else {
        c.x *= uScreenAspect / texAspect;
      }
      return clamp(c + focus + drift, 0.004, 0.996);
    }

    // Échantillonnage avec légère aberration chromatique (Project Zero / VHS)
    vec3 sampleGhost(sampler2D tex, vec2 uv, float shift) {
      float r = texture2D(tex, clamp(uv + vec2(shift, 0.0), 0.004, 0.996)).r;
      float g = texture2D(tex, uv).g;
      float b = texture2D(tex, clamp(uv - vec2(shift, 0.0), 0.004, 0.996)).b;
      return vec3(r, g, b);
    }

    // Unification de toutes les photos dans une pellicule sombre (cendre froide + ombre rouge basse)
    vec3 unifyMood(vec3 col, float crimsonAmt) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      float contrastLum = pow(clamp(lum * 1.12, 0.0, 1.0), 1.18);

      // Conserve ~30% des teintes réelles (fleurs pourpres, forêt bleue, feuilles rouille)
      vec3 mutedReal = mix(vec3(contrastLum), col * 1.05, 0.30);

      // Duotone nocturne : ombre rouge-noir très sourde -> cendre -> lueur lunaire froide
      vec3 shadowTint = mix(vec3(0.05, 0.025, 0.032), vec3(0.15, 0.024, 0.036), crimsonAmt);
      vec3 midTint    = vec3(0.32, 0.30, 0.34);
      vec3 highTint   = vec3(0.76, 0.81, 0.86);

      vec3 graded = mix(shadowTint, midTint, smoothstep(0.04, 0.48, contrastLum));
      graded = mix(graded, highTint, smoothstep(0.45, 0.96, contrastLum));

      return mix(graded, mutedReal, 0.38);
    }

    void main() {
      // Coordonnées (0,0) haut-gauche -> (1,1) bas-droite alignées sur la souris et le DOM
      vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
      vec2 aspectVec = vec2(uScreenAspect, 1.0);

      // Brouillard FBM multicouche animé lentement
      float fogA = fbm(uv * vec2(3.1, 2.2) + vec2(uTime * 0.026, -uTime * 0.012));
      float fogB = fbm(uv * vec2(5.4, 4.0) - vec2(uTime * 0.035, uTime * 0.018));
      float fogField = fogA * 0.65 + fogB * 0.35;

      // Halo de perception autour du curseur (Camera Obscura / lampe dans la brume)
      float mouseDist = length((uv - uMouse) * aspectVec);
      float lantern = exp(-mouseDist * mouseDist * 10.5);
      float wideGlow = exp(-mouseDist * mouseDist * 2.8);

      // Distorsion optique très subtile liée à la brume et aux basses
      float chroma = 0.0022 + uBass * 0.0025 + uFlash * 0.012;
      vec2 drift0 = vec2(sin(uTime * 0.16) * 0.008, cos(uTime * 0.12) * 0.005);
      vec2 drift1 = vec2(cos(uTime * 0.19) * 0.010, sin(uTime * 0.14) * 0.006);
      vec2 drift2 = vec2(sin(uTime * 0.13 + 1.4) * 0.008, cos(uTime * 0.17) * 0.006);
      vec2 drift3 = vec2(cos(uTime * 0.15 + 2.6) * 0.009, sin(uTime * 0.11) * 0.005);

      // Échantillonnage des 4 vraies photos actives
      vec3 c0 = sampleGhost(uTex0, coverUv(uv, uTexAspect.x, uFocus0, uZoom.x, drift0), chroma);
      vec3 c1 = sampleGhost(uTex1, coverUv(uv, uTexAspect.y, uFocus1, uZoom.y, drift1), chroma * 1.2);
      vec3 c2 = sampleGhost(uTex2, coverUv(uv, uTexAspect.z, uFocus2, uZoom.z, drift2), chroma);
      vec3 c3 = sampleGhost(uTex3, coverUv(uv, uTexAspect.w, uFocus3, uZoom.w, drift3), chroma);

      float crimsonLevel = 0.36 + uStage * 0.16 + uBass * 0.12;
      c0 = unifyMood(c0, crimsonLevel);
      c1 = unifyMood(c1, crimsonLevel + 0.08);
      c2 = unifyMood(c2, crimsonLevel);
      c3 = unifyMood(c3, crimsonLevel);

      // Masques spatiaux organiques (fusion continue sans aucune bordure rectangulaire)
      float m0 = smoothstep(0.95, 0.12, length((uv - vec2(0.28, 0.42)) * vec2(1.1, 1.25)) + (fogA - 0.5) * 0.45);
      float m1 = smoothstep(0.92, 0.08, length((uv - vec2(0.66, 0.46)) * vec2(1.15, 1.15)) + (fogB - 0.5) * 0.42);
      float m2 = smoothstep(0.85, 0.10, length((uv - vec2(0.26, 0.72)) * vec2(1.2, 1.3)) + (fogB - 0.5) * 0.45);
      float m3 = smoothstep(0.85, 0.10, length((uv - vec2(0.72, 0.70)) * vec2(1.2, 1.3)) + (fogA - 0.5) * 0.45);

      // En étape 3 (Arborescence), séparation douce gauche/droite des deux femmes derrière l'arbre
      if (uStage > 2.5) {
        m0 = smoothstep(0.85, 0.10, length((uv - vec2(0.24, 0.52)) * vec2(1.3, 1.1)) + (fogA - 0.5) * 0.35);
        m1 = smoothstep(0.85, 0.10, length((uv - vec2(0.76, 0.52)) * vec2(1.3, 1.1)) + (fogB - 0.5) * 0.35);
        m2 = smoothstep(0.95, 0.18, length((uv - vec2(0.50, 0.62)) * vec2(1.0, 1.1)));
        m3 = 0.42 * (1.0 - fogA * 0.5);
      }

      float w0 = m0 * uBaseW.x;
      float w1 = m1 * uBaseW.y * (0.90 + 0.16 * sin(uTime * 0.55) + uBass * 0.15);
      float w2 = m2 * uBaseW.z;
      float w3 = m3 * uBaseW.w;

      float wSum = max(0.001, w0 + w1 + w2 + w3 + 0.45);
      vec3 baseWorld = (c0 * w0 + c1 * w1 + c2 * w2 + c3 * w3) / wSum;

      // Révélation Camera Obscura des 4 mémoires cachées à l'approche du curseur
      float d0 = length((uv - uAnom0) * aspectVec);
      float d1 = length((uv - uAnom1) * aspectVec);
      float d2 = length((uv - uAnom2) * aspectVec);
      float d3 = length((uv - uAnom3) * aspectVec);

      float r0 = smoothstep(0.30, 0.04, d0 + (fogB - 0.5) * 0.12) * uAnomVis.x;
      float r1 = smoothstep(0.30, 0.04, d1 + (fogA - 0.5) * 0.12) * uAnomVis.y;
      float r2 = smoothstep(0.30, 0.04, d2 + (fogB - 0.5) * 0.12) * uAnomVis.z;
      float r3 = smoothstep(0.30, 0.04, d3 + (fogA - 0.5) * 0.12) * uAnomVis.w;

      // Recadrage centré sur l'anomalie lors de la révélation au curseur
      vec3 scene = baseWorld;
      if (r0 > 0.01) {
        vec3 p0 = unifyMood(sampleGhost(uTex0, coverUv(uv - (uAnom0 - 0.5) * 0.55, uTexAspect.x, uFocus0, uZoom.x * 1.15, vec2(0.0)), chroma * 1.8), crimsonLevel - 0.08);
        scene = mix(scene, p0 * 1.28, clamp(r0 * 0.92, 0.0, 0.92));
      }
      if (r1 > 0.01) {
        vec3 p1 = unifyMood(sampleGhost(uTex1, coverUv(uv - (uAnom1 - 0.5) * 0.55, uTexAspect.y, uFocus1, uZoom.y * 1.15, vec2(0.0)), chroma * 1.8), crimsonLevel - 0.05);
        scene = mix(scene, p1 * 1.32, clamp(r1 * 0.92, 0.0, 0.92));
      }
      if (r2 > 0.01) {
        vec3 p2 = unifyMood(sampleGhost(uTex2, coverUv(uv - (uAnom2 - 0.5) * 0.55, uTexAspect.z, uFocus2, uZoom.z * 1.15, vec2(0.0)), chroma * 1.8), crimsonLevel - 0.08);
        scene = mix(scene, p2 * 1.28, clamp(r2 * 0.92, 0.0, 0.92));
      }
      if (r3 > 0.01) {
        vec3 p3 = unifyMood(sampleGhost(uTex3, coverUv(uv - (uAnom3 - 0.5) * 0.55, uTexAspect.w, uFocus3, uZoom.w * 1.15, vec2(0.0)), chroma * 1.8), crimsonLevel - 0.08);
        scene = mix(scene, p3 * 1.28, clamp(r3 * 0.92, 0.0, 0.92));
      }

      // Éclaircissement sélectif sous la lampe du curseur (perce la brume)
      scene *= (0.76 + wideGlow * 0.28 + lantern * 0.34);

      // Nappe de brume froide + soupçon de rouge sombre enfoui dans les ombres
      vec3 coldMist = vec3(0.16, 0.18, 0.20);
      vec3 crimsonMist = vec3(0.15, 0.028, 0.042);
      vec3 mistCol = mix(coldMist, crimsonMist, smoothstep(0.32, 0.78, fogB) * (0.45 + uStage * 0.12));

      float fogDensity = (0.34 + fogField * 0.30) * (1.0 - lantern * 0.55) * (1.0 - max(max(r0, r1), max(r2, r3)) * 0.65);
      scene = mix(scene, mistCol, clamp(fogDensity, 0.08, 0.64));

      // Ambiance rougeâtre très basse en respiration centrale
      float centerGlow = exp(-length((uv - vec2(0.5, 0.52)) * aspectVec) * 2.1);
      scene += vec3(0.075, 0.010, 0.016) * centerGlow * (0.75 + uBass * 0.6 + uStage * 0.15);

      // Flash d'obturateur Camera Obscura au clic d'avancement
      if (uFlash > 0.005) {
        scene = mix(scene, vec3(0.42, 0.14, 0.18), uFlash * 0.55);
      }

      // Assombrissement périphérique
      float vig = smoothstep(1.18, 0.22, length((uv - 0.5) * vec2(1.15, 1.05)));
      scene *= (0.28 + 0.72 * vig);

      // Grain analogique fin + tramage Bayer 4x4 + quantification PS1/PS2
      vec2 pix = uv * uRes;
      float grain = (hash(floor(pix) + fract(uTime * 19.37)) - 0.5) * 0.062;
      float dither = bayer4x4(pix) * 0.052;

      scene += grain + dither;
      scene = floor(clamp(scene, 0.0, 1.0) * 26.0 + 0.5) / 26.0;

      gl_FragColor = vec4(scene, 1.0);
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
    if (!gl) return false;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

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
      'uTex0', 'uTex1', 'uTex2', 'uTex3',
      'uTexAspect', 'uFocus0', 'uFocus1', 'uFocus2', 'uFocus3', 'uZoom',
      'uBaseW', 'uAnom0', 'uAnom1', 'uAnom2', 'uAnom3', 'uAnomVis',
      'uMouse', 'uRes', 'uScreenAspect', 'uTime', 'uBass', 'uStage', 'uFlash'
    ];
    for (const n of names) {
      state.uniforms[n] = gl.getUniformLocation(prog, n);
    }

    gl.uniform1i(state.uniforms.uTex0, 0);
    gl.uniform1i(state.uniforms.uTex1, 1);
    gl.uniform1i(state.uniforms.uTex2, 2);
    gl.uniform1i(state.uniforms.uTex3, 3);
    gl.uniform2f(state.uniforms.uRes, W, H);

    state.gl = gl;
    state.program = prog;
    return true;
  }

  function createPlaceholderTexture(gl) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
      new Uint8Array([10, 5, 7, 255])
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  function loadAllTextures() {
    const gl = state.gl;
    for (const [key, def] of Object.entries(IMAGE_DEFS)) {
      const entry = {
        tex: gl ? createPlaceholderTexture(gl) : null,
        aspect: 1.0,
        ready: false
      };
      state.textures[key] = entry;

      const img = new Image();
      img.onload = () => {
        let source = img;
        let w = img.naturalWidth;
        let h = img.naturalHeight;

        // Redressement automatique pour project-zero-2.jpg (-90° anti-horaire)
        if (def.rotate90CCW) {
          const rotCanvas = document.createElement('canvas');
          rotCanvas.width = h;
          rotCanvas.height = w;
          const rctx = rotCanvas.getContext('2d');
          rctx.translate(rotCanvas.width * 0.5, rotCanvas.height * 0.5);
          rctx.rotate(-Math.PI / 2);
          rctx.drawImage(img, -w * 0.5, -h * 0.5);
          source = rotCanvas;
          const tmp = w;
          w = h;
          h = tmp;
        }

        entry.aspect = w / Math.max(1, h);
        entry.ready = true;
        state.fallbackImages[key] = source;

        if (gl && entry.tex) {
          gl.bindTexture(gl.TEXTURE_2D, entry.tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        }
      };
      img.src = def.src;
    }
  }

  function renderWebGL(timeSec) {
    const gl = state.gl;
    if (!gl) return;

    const set = STAGE_SETS[state.stage];
    const keys = set.keys;
    const u = state.uniforms;

    gl.viewport(0, 0, W, H);
    gl.useProgram(state.program);

    const aspects = [1, 1, 1, 1];
    const zooms = [1, 1, 1, 1];
    for (let i = 0; i < 4; i++) {
      const key = keys[i];
      const texEntry = state.textures[key];
      const def = IMAGE_DEFS[key];
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texEntry.tex);
      aspects[i] = texEntry.aspect;
      zooms[i] = def.zoom;
    }

    gl.uniform4f(u.uTexAspect, aspects[0], aspects[1], aspects[2], aspects[3]);
    gl.uniform2f(u.uFocus0, IMAGE_DEFS[keys[0]].focus[0], IMAGE_DEFS[keys[0]].focus[1]);
    gl.uniform2f(u.uFocus1, IMAGE_DEFS[keys[1]].focus[0], IMAGE_DEFS[keys[1]].focus[1]);
    gl.uniform2f(u.uFocus2, IMAGE_DEFS[keys[2]].focus[0], IMAGE_DEFS[keys[2]].focus[1]);
    gl.uniform2f(u.uFocus3, IMAGE_DEFS[keys[3]].focus[0], IMAGE_DEFS[keys[3]].focus[1]);
    gl.uniform4f(u.uZoom, zooms[0], zooms[1], zooms[2], zooms[3]);

    gl.uniform4f(u.uBaseW, set.weights[0], set.weights[1], set.weights[2], set.weights[3]);

    const aPos = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]];
    const aVis = [0, 0, 0, 0];
    for (let i = 0; i < state.anomalies.length && i < 4; i++) {
      const an = state.anomalies[i];
      aPos[an.slot] = [an.nx, an.ny];
      aVis[an.slot] = an.visibility;
    }

    gl.uniform2f(u.uAnom0, aPos[0][0], aPos[0][1]);
    gl.uniform2f(u.uAnom1, aPos[1][0], aPos[1][1]);
    gl.uniform2f(u.uAnom2, aPos[2][0], aPos[2][1]);
    gl.uniform2f(u.uAnom3, aPos[3][0], aPos[3][1]);
    gl.uniform4f(u.uAnomVis, aVis[0], aVis[1], aVis[2], aVis[3]);

    gl.uniform2f(u.uMouse, state.smoothMouseX, state.smoothMouseY);
    gl.uniform1f(u.uScreenAspect, window.innerWidth / Math.max(1, window.innerHeight));
    gl.uniform1f(u.uTime, timeSec);
    gl.uniform1f(u.uBass, state.bassEnergy);
    gl.uniform1f(u.uStage, state.stage);
    gl.uniform1f(u.uFlash, state.shutterFlash);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  /* =========================================================================
     4. SURCOUCHE FX (RONCES NATURELLES LENTES, PLUIE, VISEUR & ARBRE FINAL)
     ========================================================================= */
  function initAtmosphere() {
    state.rainDrops = Array.from({ length: 85 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 4 + Math.random() * 8,
      speed: 88 + Math.random() * 96,
      drift: -15 - Math.random() * 10
    }));

    state.petals = Array.from({ length: 18 }, () => ({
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
    const total = 26;

    for (let i = 0; i < total; i++) {
      const edge = i % 4;
      let sx, sy, baseAngle;
      if (edge === 0) {
        sx = (i / total) * W + (Math.random() - 0.5) * 32;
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
      const totalLen = 84 + Math.random() * 124;
      const stepLen = totalLen / segments;
      const nodes = [];
      let ang = baseAngle;
      const driftA = (Math.random() - 0.5) * 0.16;
      const freq = 0.34 + Math.random() * 0.32;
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
        baseWidth: 1.45 + Math.random() * 1.65,
        swaySpeed: 0.18 + Math.random() * 0.18,
        swayPhase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.28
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
      const slowBreath = Math.sin(timeSec * b.swaySpeed + b.swayPhase) * 0.048;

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
          if (dist2 < 4800 && dist2 > 48) {
            const targetA = Math.atan2(dy, dx);
            const diff = Math.atan2(Math.sin(targetA - a), Math.cos(targetA - a));
            a += diff * 0.05;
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

      // Halo d'ombre rouge-noir très bas sous la ronce
      fxCtx.strokeStyle = 'rgba(42, 7, 13, 0.36)';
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

  function drawCameraObscuraReticle(mx, my, timeSec) {
    if (state.stage !== 1 && state.stage !== 2) return;

    const lockStrength = Math.max(0, 1 - state.nearestAnomalyDist / 0.24);
    const radius = 14 - lockStrength * 3 + Math.sin(timeSec * 3.0) * 0.6;

    fxCtx.save();
    fxCtx.translate(mx, my);

    // Cercle optique très discret (passe de cendre pâle à rouge sourd au verrouillage)
    fxCtx.strokeStyle = lockStrength > 0.35
      ? `rgba(176, 48, 66, ${0.22 + lockStrength * 0.48})`
      : 'rgba(175, 182, 188, 0.20)';
    fxCtx.lineWidth = 0.8;
    fxCtx.beginPath();
    fxCtx.arc(0, 0, radius, 0, Math.PI * 2);
    fxCtx.stroke();

    // Repères fins façon objectif ancien
    const tick = 3.5;
    fxCtx.beginPath();
    fxCtx.moveTo(-radius - tick, 0); fxCtx.lineTo(-radius + 1, 0);
    fxCtx.moveTo(radius - 1, 0);     fxCtx.lineTo(radius + tick, 0);
    fxCtx.moveTo(0, -radius - tick); fxCtx.lineTo(0, -radius + 1);
    fxCtx.moveTo(0, radius - 1);     fxCtx.lineTo(0, radius + tick);
    fxCtx.stroke();

    // Filament directionnel léger vers le souvenir le plus proche (Project Zero)
    if (state.nearestAnomaly && state.nearestAnomalyDist > 0.08 && state.nearestAnomalyDist < 0.48) {
      const ang = Math.atan2(
        state.nearestAnomaly.ny * H - my,
        state.nearestAnomaly.nx * W - mx
      );
      fxCtx.strokeStyle = `rgba(190, 62, 78, ${0.18 + lockStrength * 0.5})`;
      fxCtx.lineWidth = 1.1;
      fxCtx.beginPath();
      fxCtx.arc(0, 0, radius + 3.5, ang - 0.38, ang + 0.38);
      fxCtx.stroke();
    }

    fxCtx.restore();
  }

  function drawFinalArborescenceTree(timeSec) {
    const baseX = W * 0.5;
    const baseY = H + 6;

    function branch(x, y, len, angle, depth) {
      if (depth <= 0 || len < 4) return;
      const sway = Math.sin(timeSec * 0.45 + depth * 1.1) * 0.025;
      const nx = x + Math.cos(angle + sway) * len;
      const ny = y + Math.sin(angle + sway) * len;

      fxCtx.strokeStyle = depth > 4 ? '#050203' : 'rgba(64, 24, 32, 0.88)';
      fxCtx.lineWidth = depth * 0.85;
      fxCtx.beginPath();
      fxCtx.moveTo(x, y);
      fxCtx.lineTo(nx, ny);
      fxCtx.stroke();

      if (depth <= 2) {
        fxCtx.fillStyle = `rgba(196, 162, 168, ${0.18 + state.bassEnergy * 0.30})`;
        fxCtx.fillRect(nx - 1, ny - 1, 2, 2);
      }

      branch(nx, ny, len * 0.77, angle - 0.37, depth - 1);
      branch(nx, ny, len * 0.77, angle + 0.35, depth - 1);
    }

    branch(baseX, baseY, 48 + state.bassEnergy * 3.5, -Math.PI / 2, 7);

    // Filaments reliant l'arbre aux 5 versets (s'illuminent au survol du texte)
    FINAL_VERSE_NODES.forEach((node, idx) => {
      const tx = ((node.x + 14) / 100) * W;
      const ty = ((node.y + 7) / 100) * H;
      const isActive = state.hoveredVerseIdx === idx;

      fxCtx.strokeStyle = isActive
        ? 'rgba(192, 64, 80, 0.62)'
        : 'rgba(128, 44, 56, 0.20)';
      fxCtx.lineWidth = isActive ? 1.2 : 0.7;
      fxCtx.beginPath();
      fxCtx.moveTo(baseX, H * 0.58);
      fxCtx.quadraticCurveTo(W * 0.5, ty, tx, ty);
      fxCtx.stroke();
    });
  }

  /* =========================================================================
     5. MOTEUR AUDIO RADIO DOUX & CONTINU (ZÉRO COUPURE SOUDAINE)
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

  function createColdReverbImpulse(actx, duration = 2.5, decay = 2.9) {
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

    const hissSrc = actx.createBufferSource();
    hissSrc.buffer = buf;
    hissSrc.loop = true;

    const hissBp = actx.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.value = 1400;
    hissBp.Q.value = 1.5;

    const hissGain = actx.createGain();
    hissGain.gain.value = 0.02;

    hissSrc.connect(hissBp);
    hissBp.connect(hissGain);
    hissGain.connect(masterOut);
    hissSrc.start();
  }

  function initMouseResonance(actx, masterOut, reverbNode) {
    const osc = actx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 205;

    const filter = actx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 370;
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

      // Volume global doux (0.26) — jamais agressif
      const masterGain = actx.createGain();
      masterGain.gain.value = 0.26;
      masterGain.connect(actx.destination);
      state.masterGain = masterGain;

      const coldReverb = actx.createConvolver();
      coldReverb.buffer = createColdReverbImpulse(actx, 2.5, 2.9);
      const reverbReturn = actx.createGain();
      reverbReturn.gain.value = 0.34;
      coldReverb.connect(reverbReturn);
      reverbReturn.connect(masterGain);

      // Bus radio continu et unifié (zéro coupure)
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

      // 1) Joji — voix/mélodie principale en vieille radio glaciale
      const jojiSrc = actx.createMediaElementSource(audioJoji);
      const jojiGain = actx.createGain();
      jojiGain.gain.value = 0.62;
      jojiSrc.connect(jojiGain);
      jojiGain.connect(radioBus);

      // 2) Project Zero — écho secondaire plus lointain et sourd
      const pzSrc = actx.createMediaElementSource(audioPz);
      const pzLp = actx.createBiquadFilter();
      pzLp.type = 'lowpass';
      pzLp.frequency.value = 1050;
      const pzGain = actx.createGain();
      pzGain.gain.value = 0.35;
      pzSrc.connect(pzLp);
      pzLp.connect(pzGain);
      pzGain.connect(radioBus);

      // 3) Clic adouci et fondu dans la même réverbération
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

  function toggleMute() {
    state.muted = !state.muted;
    if (state.masterGain && state.audioCtx) {
      state.masterGain.gain.setTargetAtTime(state.muted ? 0.0 : 0.26, state.audioCtx.currentTime, 0.12);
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
      state.bassEnergy = 0.12 + 0.08 * Math.sin(timeSec * 2.0);
    }

    if (!state.audioCtx || state.stage === 0) return;
    const now = state.audioCtx.currentTime;

    if (state.radioLpFilter) {
      const gentleDrift = 1980 + Math.sin(timeSec * 0.4) * 165 - state.stage * 85;
      state.radioLpFilter.frequency.setTargetAtTime(Math.max(1480, gentleDrift), now, 0.35);
    }

    if (state.mouseGain && state.mouseOsc && state.mouseFilter) {
      const prox = Math.max(0, 1 - state.nearestAnomalyDist / 0.25);
      const speedNorm = Math.min(1, state.mouseSpeed * 22);

      if (speedNorm > 0.04 || prox > 0.24) {
        const freq = 175 + (1 - state.smoothMouseY) * 185 + prox * 135;
        const targetG = Math.min(0.032, speedNorm * 0.016 + prox * 0.019);
        state.mouseOsc.frequency.setTargetAtTime(freq, now, 0.12);
        state.mouseFilter.frequency.setTargetAtTime(freq * 1.6, now, 0.12);
        state.mouseGain.gain.setTargetAtTime(targetG, now, 0.14);
      } else {
        state.mouseGain.gain.setTargetAtTime(0.0001, now, 0.3);
      }
    }
  }

  /* =========================================================================
     6. PROGRESSION EN 3 CLICS, MURMURES & ARBORESCENCE FINALE
     ========================================================================= */
  function buildStageWhispers(stageNum) {
    whisperLayer.replaceChildren();
    state.anomalies = [];

    const list = STAGE_SETS[stageNum].anomalies;
    if (!list || list.length === 0) return;

    for (const item of list) {
      const el = document.createElement('div');
      el.className = 'memory-whisper';
      el.style.left = `${item.nx * 100}%`;
      el.style.top = `${item.ny * 100}%`;

      const tag = document.createElement('span');
      tag.className = 'whisper-tag';
      tag.textContent = item.tag;

      const body = document.createElement('span');
      body.textContent = item.whisper;

      el.append(tag, body);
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

      verse.addEventListener('pointerenter', () => { state.hoveredVerseIdx = idx; });
      verse.addEventListener('pointerleave', () => { state.hoveredVerseIdx = -1; });

      const tag = document.createElement('span');
      tag.className = 'node-tag';
      tag.textContent = node.tag;

      const body = document.createElement('p');
      body.textContent = node.text;

      verse.append(tag, body);
      treeTextContainer.appendChild(verse);

      setTimeout(() => {
        verse.classList.add('bloomed');
      }, 550 + idx * 700);
    });

    requestAnimationFrame(() => {
      finalArborescence.classList.add('visible');
    });
  }

  function advanceStage() {
    setupAudioEngine();
    triggerClickSound();
    state.shutterFlash = 0.85;

    if (state.stage >= 3) {
      state.stage = 0;
      state.stageProgress = 0;
      state.creepTimer = 0;
      state.hoveredVerseIdx = -1;
      whisperLayer.replaceChildren();
      state.anomalies = [];
      finalArborescence.classList.remove('visible');
      finalArborescence.classList.add('hidden');
      stageControl.classList.remove('docked-bottom');
      hudState.textContent = '03:47 // REPRISE DU CYCLE';
      generateNaturalBrambles();
    } else {
      state.stage += 1;
      state.stageProgress = 0;
    }

    const label = STAGE_BUTTON_LABELS[state.stage];
    btnStep.textContent = label.step;
    btnTitle.textContent = label.title;

    if (state.stage === 1) {
      hudState.textContent = '88.4 MHZ // TOLUCA & ROSEWATER';
      stageControl.classList.add('docked-bottom');
      buildStageWhispers(1);
    } else if (state.stage === 2) {
      hudState.textContent = '03:61 // EDELWOOD & CLAIRIÈRE NOIRE';
      buildStageWhispers(2);
    } else if (state.stage === 3) {
      hudState.textContent = 'ARBORESCENCE // CHANTONS ENSEMBLE';
      whisperLayer.replaceChildren();
      state.anomalies = [];
      buildFinalArborescence();
    }
  }

  /* =========================================================================
     7. BOUCLE PRINCIPALE 60 FPS
     ========================================================================= */
  let lastFrameTime = performance.now();

  function renderFrame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameTime) / 1000));
    lastFrameTime = nowMs;
    const timeSec = nowMs * 0.001;

    state.stageProgress = Math.min(1, state.stageProgress + dt * 0.28);
    state.shutterFlash = Math.max(0, state.shutterFlash - dt * 1.9);
    if (state.stage > 0) {
      state.creepTimer = Math.min(1, state.creepTimer + dt * 0.006);
    }

    const lerp = 1 - Math.exp(-6.5 * dt);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * lerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * lerp;
    state.mouseSpeed *= Math.exp(-7 * dt);

    // Mise à jour de la proximité des 4 souvenirs de l'étape
    let minDist = 1;
    let nearest = null;
    for (const anom of state.anomalies) {
      const dist = Math.hypot(state.smoothMouseX - anom.nx, state.smoothMouseY - anom.ny);
      if (dist < minDist) {
        minDist = dist;
        nearest = anom;
      }

      const targetVis = dist < 0.22 ? 1 - dist / 0.22 : 0;
      anom.visibility += (targetVis - anom.visibility) * (1 - Math.exp(-6 * dt));

      if (anom.visibility > 0.38) {
        anom.el.classList.add('revealed');
      } else {
        anom.el.classList.remove('revealed');
      }
    }
    state.nearestAnomalyDist = minDist;
    state.nearestAnomaly = nearest;

    updateAudioSmoothly(timeSec);

    // 1) Rendu GPU des vraies photos fusionnées, brume FBM, rouge sombre & tramage Bayer
    renderWebGL(timeSec);

    // 2) Rendu surcouche FX pixel-art (pluie, pétales, ronces, viseur, arbre final)
    fxCtx.clearRect(0, 0, W, H);
    const mx = state.smoothMouseX * W;
    const my = state.smoothMouseY * H;

    if (state.stage >= 1) {
      fxCtx.fillStyle = 'rgba(132, 26, 42, 0.56)';
      for (const p of state.petals) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
        if (p.x < 0) p.x = W;
        fxCtx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
    }

    fxCtx.strokeStyle = 'rgba(168, 174, 180, 0.22)';
    fxCtx.lineWidth = 0.65;
    fxCtx.beginPath();
    for (const drop of state.rainDrops) {
      drop.x += drop.drift * dt;
      drop.y += drop.speed * dt;
      if (drop.y > H) {
        drop.y = -drop.len;
        drop.x = Math.random() * W;
      }
      fxCtx.moveTo(drop.x, drop.y);
      fxCtx.lineTo(drop.x + drop.drift * 0.08, drop.y + drop.len);
    }
    fxCtx.stroke();

    const stageBaseGrowth = [0.16, 0.42, 0.74, 0.96][state.stage];
    const smoothGrowth = stageBaseGrowth * (0.55 + 0.45 * state.stageProgress) + state.creepTimer * 0.14;
    drawCreepingBrambles(timeSec, Math.min(1, smoothGrowth), mx, my);

    if (state.stage === 3) {
      drawFinalArborescenceTree(timeSec);
    }

    drawCameraObscuraReticle(mx, my, timeSec);
  }

  /* =========================================================================
     8. ÉVÉNEMENTS & DÉMARRAGE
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
  });

  advanceBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    advanceStage();
  });

  initWebGL();
  loadAllTextures();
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
