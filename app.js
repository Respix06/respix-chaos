(() => {
  'use strict';

  /* =========================================================================
     1. TON TEXTE PERSONNEL UNIQUEMENT (ORTHOGRAPHE CORRIGÉE, ZÉRO AJOUT)
     ========================================================================= */
  const PERSONAL_VERSES = [
    {
      text: "S'il te plaît, allons dormir pour une fois, ne me réveille pas, ce n'est plus possible,",
      x: 4, y: 10
    },
    {
      text: "il faut que je puisse fredonner plutôt que marmonner, rythmer le désordre à défaut de cultiver le chaos,",
      x: 56, y: 14
    },
    {
      text: "j'apprends à comprendre l'amour de soi un peu plus chaque jour,",
      x: 8, y: 44
    },
    {
      text: "joins l'accord, sans les mouvements et les battements de ton instrument, il manquera toujours quelque chose,",
      x: 54, y: 46
    },
    {
      text: "les sensations et les émotions se relient, alors simplement chantons ensemble pour une fois.",
      x: 24, y: 74
    }
  ];

  // Brefs échos tirés exclusivement de ton texte, dissimulés dans la brume (étapes 1 & 2)
  const STAGE_ECHOES = {
    1: [
      { nx: 0.24, ny: 0.36, text: "allons dormir pour une fois" },
      { nx: 0.74, ny: 0.34, text: "ne me réveille pas" },
      { nx: 0.32, ny: 0.68, text: "rythmer le désordre" }
    ],
    2: [
      { nx: 0.25, ny: 0.32, text: "l'amour de soi un peu plus chaque jour" },
      { nx: 0.74, ny: 0.38, text: "il manquera toujours quelque chose" },
      { nx: 0.50, ny: 0.70, text: "chantons ensemble pour une fois" }
    ]
  };

  const STAGE_MARKS = ['·', 'I', 'II', 'III'];

  /* =========================================================================
     2. DOUBLE CANVAS BASSE RÉSOLUTION RÉTRO PS1/PS2 (426x240 — 60 FPS)
     ========================================================================= */
  const glCanvas = document.getElementById('gl-canvas');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');

  const echoLayer = document.getElementById('echo-layer');
  const arborescenceOverlay = document.getElementById('arborescence-overlay');
  const verseField = document.getElementById('verse-field');
  const triggerWrap = document.getElementById('trigger-wrap');
  const stageTrigger = document.getElementById('stage-trigger');
  const triggerMark = stageTrigger.querySelector('.trigger-mark');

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
    stage: 0,
    stageSmooth: 0,
    stageProgress: 0,
    creepTimer: 0,
    treeGrowth: 0,
    shutterPulse: 0,
    mouseX: 0.5,
    mouseY: 0.5,
    smoothMouseX: 0.5,
    smoothMouseY: 0.5,
    mouseSpeed: 0,
    nearestEchoDist: 1,
    hoveredVerse: -1,
    echoes: [],
    rainDrops: [],
    petals: [],
    ripples: [],
    brambles: [],
    treeBranches: [],
    // WebGL
    gl: null,
    program: null,
    uniforms: {},
    fallback2d: null,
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
    mouseGain: null,
    mousePan: null,
    coldReverb: null
  };

  /* =========================================================================
     3. MOTEUR 3D WEBGL (RAYMARCHING VOLUMÉTRIQUE : FORÊT NOIRE, EAU MIROIR,
        FONTAINE DE PIERRE, SILHOUETTE FÉMININE DANS LA BRUME & TRAMAGE BAYER)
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
    uniform float uStage;
    uniform float uBass;
    uniform float uPulse;
    uniform float uAspect;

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

    float noise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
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
      float nxy0 = mix(nx00, nx10, f.y);
      float nxy1 = mix(nx01, nx11, f.y);
      return mix(nxy0, nxy1, f.z);
    }

    float fbmMist(vec3 p) {
      float v = 0.0;
      float a = 0.55;
      for (int i = 0; i < 3; i++) {
        v += a * noise3(p);
        p = p * 2.04 + vec3(0.18, -0.09, 0.14);
        a *= 0.48;
      }
      return v;
    }

    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
      vec3 pa = p - a;
      vec3 ba = b - a;
      float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      return length(pa - ba * h) - r;
    }

    // Tramage Bayer 4x4 sans tableau (WebGL1)
    float bayer4x4(vec2 pix) {
      vec2 p2 = mod(floor(pix), 2.0);
      vec2 p4 = mod(floor(pix * 0.5), 2.0);
      float b2 = mod(p2.x * 2.0 + p2.y * 3.0, 4.0);
      float b4 = mod(p4.x * 2.0 + p4.y * 3.0, 4.0);
      return (b2 * 4.0 + b4) / 16.0 - 0.5;
    }

    // Silhouette féminine lointaine (vague, drapée, à contre-jour dans la clairière)
    float sdDistantFigure(vec3 p) {
      vec3 center = vec3(0.32, 0.0, 9.6);
      vec3 q = p - center;
      float bound = length(q - vec3(0.0, 0.95, 0.0)) - 1.55;
      if (bound > 0.35) return bound;

      // Léger balancement de la robe dans la brume nocturne
      float sway = sin(uTime * 0.7 + q.y * 2.1) * 0.035 * (1.0 - smoothstep(0.0, 1.15, q.y));
      q.x -= sway;

      // Robe / manteau long évasé vers la brume
      float yNorm = clamp(q.y / 1.12, 0.0, 1.0);
      float skirtR = mix(0.34, 0.135, yNorm) + 0.018 * sin(atan(q.z, q.x) * 5.0 + uTime * 0.45);
      float dSkirt = max(length(q.xz) - skirtR, abs(q.y - 0.56) - 0.56);

      // Buste, épaules et bras baissés
      float dTorso = sdCapsule(q, vec3(0.0, 0.98, 0.0), vec3(0.0, 1.44, 0.0), 0.13);
      float dShoulders = sdCapsule(q, vec3(-0.19, 1.40, 0.0), vec3(0.19, 1.40, 0.0), 0.082);
      float dArmL = sdCapsule(q, vec3(-0.21, 1.38, 0.0), vec3(-0.25, 0.90, 0.03), 0.048);
      float dArmR = sdCapsule(q, vec3(0.21, 1.38, 0.0), vec3(0.25, 0.90, 0.03), 0.048);

      // Cou, tête et chevelure sombre tombante
      float dHead = length(q - vec3(0.0, 1.65, 0.0)) - 0.125;
      float dHair = sdCapsule(q, vec3(0.0, 1.64, 0.04), vec3(0.0, 1.30, 0.10), 0.125);

      float d = smin(dSkirt, dTorso, 0.07);
      d = smin(d, dShoulders, 0.06);
      d = smin(d, dArmL, 0.05);
      d = smin(d, dArmR, 0.05);
      d = smin(d, dHead, 0.05);
      d = smin(d, dHair, 0.06);
      return d;
    }

    // Bassin de fontaine en pierre usée émergeant de l'eau sombre (écho Silent Hill 2)
    float sdRuinedFountain(vec3 p) {
      vec3 q = p - vec3(-2.15, 0.0, 6.2);
      float bound = length(q - vec3(0.0, 0.65, 0.0)) - 1.9;
      if (bound > 0.4) return bound;

      float rim = max(abs(length(q.xz) - 1.05) - 0.11, abs(q.y - 0.24) - 0.24);
      float col = sdCapsule(q, vec3(0.0, 0.0, 0.0), vec3(0.0, 1.38, 0.0), 0.16 - 0.04 * clamp(q.y, 0.0, 1.0));
      float bowl = max(length(q.xz) - 0.48, abs(q.y - 0.88) - 0.08);
      return min(rim, smin(col, bowl, 0.09));
    }

    // Forêt nocturne tordue, racines noyées & voûte de branches (Project Zero / Edelwood)
    float sdTwistedForest(vec3 p) {
      // Corridor central dégagé pour la clairière et la silhouette
      float clearDist = 1.95 - abs(p.x);
      if (p.z < 12.5 && clearDist > 0.35 && p.y < 3.1) {
        return clearDist;
      }

      vec2 cellSize = vec2(3.6, 4.2);
      vec2 cid = floor(p.xz / cellSize);
      vec2 qxz = mod(p.xz, cellSize) - cellSize * 0.5;

      float rnd1 = hash12(cid);
      float rnd2 = hash12(cid + vec2(17.3, 9.1));

      // Décalage organique pour casser toute grille régulière
      qxz.x += (rnd1 - 0.5) * 1.45;
      qxz.y += (rnd2 - 0.5) * 1.75;

      // Torsion du tronc + inclinaison légère vers la clairière
      float sideSign = p.x >= 0.0 ? 1.0 : -1.0;
      qxz.x += sin(p.y * 0.62 + rnd1 * 6.28) * 0.24 + sideSign * p.y * p.y * 0.032;
      qxz.y += cos(p.y * 0.48 + rnd2 * 6.28) * 0.20;

      // Évasement en racines noueuses à la surface de l'eau
      float ang = atan(qxz.y, qxz.x);
      float rootFlare = 0.28 * exp(-max(p.y, 0.0) * 2.1) * (0.65 + 0.35 * sin(ang * 4.0 + rnd1 * 6.28));
      float trunkR = (0.14 + rnd2 * 0.19) + rootFlare;

      float dTrunk = length(qxz) - trunkR;

      // Branches hautes arquées au-dessus de la clairière
      float canopy = length(vec2(qxz.y, p.y - 3.95 - rnd1 * 0.9 + abs(p.x) * 0.12)) - 0.26;
      return smin(dTrunk, canopy, 0.35) * 0.72;
    }

    // Distance globale (x = distance, y = matériau: 1 forêt, 2 fontaine, 3 silhouette)
    vec2 mapWorld(vec3 p) {
      float dF = sdTwistedForest(p);
      vec2 res = vec2(dF, 1.0);

      float dS = sdRuinedFountain(p);
      if (dS < res.x) res = vec2(dS, 2.0);

      float dW = sdDistantFigure(p);
      if (dW < res.x) res = vec2(dW, 3.0);

      return res;
    }

    vec3 calcNormal(vec3 p) {
      vec2 e = vec2(0.015, 0.0);
      return normalize(vec3(
        mapWorld(p + e.xyy).x - mapWorld(p - e.xyy).x,
        mapWorld(p + e.yxy).x - mapWorld(p - e.yxy).x,
        mapWorld(p + e.yyx).x - mapWorld(p - e.yyx).x
      ));
    }

    // Couleur de fond brumeuse nocturne (gris-bleu glacial + ombre rouge très basse)
    vec3 skyFogColor(vec3 rd, float crimsonMix) {
      float horizon = exp(-abs(rd.y - 0.06) * 5.2);
      // Lueur lunaire pâle loin derrière la silhouette (clairière Project Zero / Silent Hill)
      vec3 moonDir = normalize(vec3(0.05, 0.14, 1.0));
      float moonGlow = pow(max(dot(rd, moonDir), 0.0), 7.0);
      float wideHalo = pow(max(dot(rd, moonDir), 0.0), 2.2);

      vec3 nightTop = vec3(0.032, 0.036, 0.048);
      vec3 coldFog  = vec3(0.145, 0.168, 0.192);
      vec3 crimsonShadow = vec3(0.165, 0.024, 0.038);

      vec3 col = mix(nightTop, coldFog, horizon * 0.78 + wideHalo * 0.32);
      col += vec3(0.28, 0.33, 0.39) * moonGlow * (0.55 + 0.15 * sin(uTime * 0.45));
      // Ombre rougeâtre basse en accord avec la nuit
      col = mix(col, col + crimsonShadow * 0.85, crimsonMix * (0.35 + horizon * 0.45));
      return col;
    }

    // Éclairage d'une surface solide (forêt, pierre, silhouette)
    vec3 shadeSurface(vec3 pos, vec3 nor, vec3 rd, float mat, vec3 lightDir, float flashBeam, float crimsonMix) {
      vec3 moonDir = normalize(vec3(0.08, 0.36, 0.92));
      float diff = max(dot(nor, moonDir), 0.0);
      float rim = pow(clamp(1.0 - max(dot(-rd, nor), 0.0), 0.0, 1.0), 2.8);

      vec3 baseCol = vec3(0.05, 0.055, 0.06);
      if (mat > 1.5 && mat < 2.5) {
        // Pierre moussue humide de la fontaine
        baseCol = vec3(0.11, 0.12, 0.13);
      } else if (mat > 2.5) {
        // Silhouette lointaine : ombre sombre veloutée + léger contre-jour spectral pâle/pourpre
        baseCol = vec3(0.04, 0.025, 0.035);
      }

      vec3 col = baseCol * (0.35 + diff * 0.9);

      // Contre-jour lunaire sur les bords (rend la silhouette et les troncs saisissants dans la brume)
      vec3 rimCol = mat > 2.5
        ? mix(vec3(0.46, 0.54, 0.62), vec3(0.48, 0.18, 0.24), crimsonMix * 0.55)
        : vec3(0.22, 0.27, 0.32);
      col += rimCol * rim * (mat > 2.5 ? 0.95 : 0.32);

      // Faisceau de la lampe (curseur) caressant les surfaces
      float flashDiff = max(dot(nor, -lightDir), 0.0);
      col += vec3(0.26, 0.24, 0.27) * flashBeam * (0.35 + flashDiff * 0.65);

      return col;
    }

    void main() {
      vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
      vec2 p = (vUv - 0.5) * 2.0;
      p.x *= uAspect;

      // Évolution fluide de la caméra selon les 3 étapes
      float breath = sin(uTime * 0.65) * 0.03;
      float stageApproach = clamp(uStage, 0.0, 2.0) * 0.72;
      float stageTiltUp = smoothstep(2.0, 3.0, uStage) * 0.26;
      float crimsonMix = clamp(0.18 + uStage * 0.24 + uBass * 0.14, 0.0, 0.92);

      float mx = (uMouse.x - 0.5) * 2.0;
      float my = (0.5 - uMouse.y) * 2.0;

      vec3 ro = vec3(mx * 0.42, 1.32 + breath, -2.6 + stageApproach);
      vec3 ta = vec3(0.18 + mx * 0.65, 1.18 + my * 0.32 + stageTiltUp * 2.4, 8.2);

      vec3 fwd = normalize(ta - ro);
      vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
      vec3 up = cross(fwd, right);
      vec3 rd = normalize(fwd * 1.45 + right * p.x + up * p.y);

      // Direction 3D du faisceau lumineux piloté par la souris
      vec3 beamDir = normalize(fwd * 1.45 + right * (mx * uAspect * 0.85) + up * (my * 0.85));

      // Raymarching principal (solides : forêt, fontaine, silhouette)
      float t = 0.05;
      float maxT = 22.0;
      float hitMat = 0.0;

      for (int i = 0; i < 40; i++) {
        vec3 pos = ro + rd * t;
        if (pos.y < -0.05) break;
        vec2 h = mapWorld(pos);
        if (h.x < 0.012) {
          hitMat = h.y;
          break;
        }
        t += max(h.x, 0.035);
        if (t > maxT) break;
      }

      // Vérification d'intersection avec le plan d'eau noire (y = 0)
      float tWater = rd.y < -0.002 ? (-ro.y / rd.y) : 999.0;
      bool hitWater = (tWater > 0.05 && tWater < t && tWater < maxT);

      vec3 baseFog = skyFogColor(rd, crimsonMix);
      vec3 col = baseFog;
      float finalT = hitWater ? tWater : t;

      // Intensité du faisceau volumétrique de la souris dans la brume
      float beamAlign = max(dot(rd, beamDir), 0.0);
      float beamCone = pow(beamAlign, 22.0);
      float beamWide = pow(beamAlign, 5.0);

      if (hitWater) {
        vec3 wPos = ro + rd * tWater;
        // Ondes de pluie concentriques subtiles sur l'eau sombre
        float rip1 = sin(length(wPos.xz - vec2(-0.8, 3.4)) * 9.0 - uTime * 3.2) * exp(-length(wPos.xz - vec2(-0.8, 3.4)) * 0.45);
        float rip2 = sin(length(wPos.xz - vec2(1.4, 5.6)) * 8.0 - uTime * 2.8 + 2.0) * exp(-length(wPos.xz - vec2(1.4, 5.6)) * 0.45);
        float swell = sin(wPos.x * 2.6 + uTime * 0.8) * cos(wPos.z * 2.1 - uTime * 0.6) * 0.018;
        vec3 wNor = normalize(vec3(
          (rip1 - rip2) * 0.025 + swell,
          1.0,
          (rip1 + rip2) * 0.025 - swell
        ));

        vec3 rDir = reflect(rd, wNor);
        vec3 reflCol = skyFogColor(rDir, crimsonMix);

        // Marche rapide de réflexion sur l'eau (reflète les troncs et la silhouette)
        float tr = 0.2;
        for (int j = 0; j < 14; j++) {
          vec2 hr = mapWorld(wPos + rDir * tr);
          if (hr.x < 0.03) {
            float fogR = 1.0 - exp(-tr * 0.14);
            vec3 darkObj = hr.y > 2.5 ? vec3(0.14, 0.09, 0.12) : vec3(0.02, 0.02, 0.03);
            reflCol = mix(darkObj, reflCol, fogR);
            break;
          }
          tr += max(hr.x, 0.15);
          if (tr > 14.0) break;
        }

        float fresnel = pow(1.0 - max(dot(-rd, wNor), 0.0), 3.2);
        vec3 waterAbsorb = mix(vec3(0.015, 0.018, 0.024), vec3(0.045, 0.008, 0.014), crimsonMix);
        col = mix(waterAbsorb, reflCol, 0.25 + fresnel * 0.72);
        col += vec3(0.16, 0.15, 0.18) * beamCone * exp(-tWater * 0.12);
      } else if (hitMat > 0.5) {
        vec3 pos = ro + rd * t;
        vec3 nor = calcNormal(pos);
        float flashAtHit = beamCone * exp(-t * 0.09);
        col = shadeSurface(pos, nor, rd, hitMat, beamDir, flashAtHit, crimsonMix);
      }

      // Brouillard 3D volumétrique en couches (s'épaissit avec la distance et les volutes)
      vec3 midPos = ro + rd * min(finalT, 11.0);
      float mist = fbmMist(midPos * vec3(0.24, 0.36, 0.20) + vec3(uTime * 0.08, -uTime * 0.02, -uTime * 0.05));
      float fogDensity = 0.125 + (1.0 - clamp(uStage * 0.25, 0.0, 0.35)) * 0.035 + mist * 0.065;
      float fogAmt = 1.0 - exp(-finalT * fogDensity);

      // La silhouette reste voilée pour faire travailler l'imagination
      if (hitMat > 2.5) {
        fogAmt = clamp(fogAmt * 0.86 + 0.12, 0.18, 0.86);
      }

      vec3 layeredFog = mix(baseFog, baseFog * 0.72 + vec3(0.14, 0.022, 0.034), mist * crimsonMix * 0.65);
      col = mix(col, layeredFog, clamp(fogAmt, 0.0, 0.96));

      // Cône volumétrique de la lampe dans le brouillard
      float shaft = (beamCone * 0.16 + beamWide * 0.045) * (0.65 + mist * 0.6) * (0.4 + 0.6 * clamp(uStage, 0.0, 1.0));
      col += mix(vec3(0.45, 0.52, 0.58), vec3(0.48, 0.18, 0.24), crimsonMix * 0.45) * shaft;

      // Très faible impulsion lumineuse douce lors d'un clic d'étape
      col += vec3(0.16, 0.04, 0.06) * uPulse;

      // Assombrissement supplémentaire à l'étape 3 pour sublimer l'arborescence et le texte
      float stage3Dim = smoothstep(2.1, 3.0, uStage);
      col *= (1.0 - stage3Dim * 0.34);

      // Vignettage profond + micro-aberration chromatique sur les bords
      float rad = length((uv - 0.5) * vec2(1.22, 1.08));
      col *= smoothstep(1.22, 0.18, rad);

      // Grain pellicule argentique + tramage Bayer 4x4 + quantification PS1/PS2
      vec2 pix = uv * uRes;
      float grain = (hash12(floor(pix) + fract(uTime * 21.73)) - 0.5) * 0.058;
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

    const uNames = ['uRes', 'uMouse', 'uTime', 'uStage', 'uBass', 'uPulse', 'uAspect'];
    for (const n of uNames) {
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
      // Repli 2D minimal si WebGL est désactivé sur un appareil
      if (state.fallback2d) {
        const g = state.fallback2d.createRadialGradient(W * 0.5, H * 0.45, 8, W * 0.5, H * 0.5, W * 0.65);
        g.addColorStop(0, '#24181e');
        g.addColorStop(1, '#060203');
        state.fallback2d.fillStyle = g;
        state.fallback2d.fillRect(0, 0, W, H);
      }
      return;
    }

    gl.viewport(0, 0, W, H);
    gl.useProgram(state.program);
    gl.uniform2f(state.uniforms.uMouse, state.smoothMouseX, state.smoothMouseY);
    gl.uniform1f(state.uniforms.uTime, timeSec);
    gl.uniform1f(state.uniforms.uStage, state.stageSmooth);
    gl.uniform1f(state.uniforms.uBass, state.bassEnergy);
    gl.uniform1f(state.uniforms.uPulse, state.shutterPulse);
    gl.uniform1f(state.uniforms.uAspect, window.innerWidth / Math.max(1, window.innerHeight));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  /* =========================================================================
     4. SURCOUCHE ORGANIQUE : PLUIE, RONCES NATURELLES LENTES & ARBORESCENCE
     ========================================================================= */
  function initAtmosphere() {
    state.rainDrops = Array.from({ length: 92 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 4 + Math.random() * 8,
      speed: 92 + Math.random() * 98,
      drift: -16 - Math.random() * 11
    }));

    state.petals = Array.from({ length: 18 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -6 - Math.random() * 8,
      vy: 7 + Math.random() * 11,
      size: 1.1 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2
    }));

    state.ripples = Array.from({ length: 10 }, () => ({
      x: Math.random() * W,
      y: H * (0.62 + Math.random() * 0.34),
      r: Math.random() * 8,
      maxR: 6 + Math.random() * 10,
      speed: 5 + Math.random() * 6
    }));

    generateNaturalBrambles();
    generateOrganicTree();
  }

  function generateNaturalBrambles() {
    state.brambles = [];
    const total = 26;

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
      const totalLen = 82 + Math.random() * 124;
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
      const slowBreath = Math.sin(timeSec * b.swaySpeed + b.swayPhase) * 0.042;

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

      // Halo d'ombre rouge très bas sous les tiges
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

  // Pré-génération déterministe d'une arborescence organique qui pousse en temps réel au 3e clic
  function generateOrganicTree() {
    state.treeBranches = [];
    const maxDepth = 7;

    function buildBranch(x, y, len, angle, depth, startAt) {
      if (depth <= 0 || len < 4) return;
      const bend = (Math.random() - 0.5) * 0.22;
      const cx = x + Math.cos(angle + bend) * (len * 0.55);
      const cy = y + Math.sin(angle + bend) * (len * 0.55);
      const ex = x + Math.cos(angle) * len;
      const ey = y + Math.sin(angle) * len;
      const dur = 0.12;

      state.treeBranches.push({
        x, y, cx, cy, ex, ey,
        depth,
        width: depth * 0.85,
        startAt,
        endAt: startAt + dur,
        phase: Math.random() * Math.PI * 2,
        isTip: depth <= 2
      });

      const nextStart = startAt + dur * 0.72;
      const spread = 0.30 + Math.random() * 0.16;
      buildBranch(ex, ey, len * (0.74 + Math.random() * 0.08), angle - spread, depth - 1, nextStart);
      buildBranch(ex, ey, len * (0.74 + Math.random() * 0.08), angle + spread, depth - 1, nextStart);
    }

    buildBranch(W * 0.5, H + 6, 48, -Math.PI / 2, maxDepth, 0.0);
  }

  function drawGrowingArborescence(timeSec, growth) {
    fxCtx.lineCap = 'round';

    for (let i = 0; i < state.treeBranches.length; i++) {
      const br = state.treeBranches[i];
      if (growth <= br.startAt) continue;

      const t = Math.min(1, (growth - br.startAt) / (br.endAt - br.startAt));
      const sway = Math.sin(timeSec * 0.45 + br.phase) * (8 - br.depth) * 0.18;

      const curCx = br.x + (br.cx - br.x) * t;
      const curCy = br.y + (br.cy - br.y) * t;
      const curEx = br.x + (br.ex + sway - br.x) * t;
      const curEy = br.y + (br.ey - br.y) * t;

      // Halo sombre rouge-noir discret
      fxCtx.strokeStyle = 'rgba(48, 12, 18, 0.42)';
      fxCtx.lineWidth = br.width + 1.2;
      fxCtx.beginPath();
      fxCtx.moveTo(br.x, br.y);
      fxCtx.quadraticCurveTo(curCx, curCy, curEx, curEy);
      fxCtx.stroke();

      // Branche principale
      fxCtx.strokeStyle = br.depth > 4 ? '#050203' : 'rgba(26, 12, 16, 0.92)';
      fxCtx.lineWidth = Math.max(0.55, br.width);
      fxCtx.beginPath();
      fxCtx.moveTo(br.x, br.y);
      fxCtx.quadraticCurveTo(curCx, curCy, curEx, curEy);
      fxCtx.stroke();

      // Bourgeons pâles / pourpres aux extrémités des rameaux
      if (br.isTip && t > 0.92) {
        const glow = 0.22 + state.bassEnergy * 0.35 + Math.sin(timeSec * 1.4 + br.phase) * 0.08;
        fxCtx.fillStyle = `rgba(184, 146, 152, ${glow})`;
        fxCtx.fillRect(curEx - 1, curEy - 1, 2, 2);
      }
    }

    // Filaments fins reliant l'arborescence aux 5 segments de ton texte personnel
    if (growth > 0.35) {
      const linkAlpha = Math.min(1, (growth - 0.35) / 0.4);
      PERSONAL_VERSES.forEach((v, idx) => {
        const tx = ((v.x + 14) / 100) * W;
        const ty = ((v.y + 7) / 100) * H;
        const active = state.hoveredVerse === idx;

        fxCtx.strokeStyle = active
          ? `rgba(196, 68, 84, ${0.65 * linkAlpha})`
          : `rgba(128, 42, 54, ${0.18 * linkAlpha})`;
        fxCtx.lineWidth = active ? 1.15 : 0.65;
        fxCtx.beginPath();
        fxCtx.moveTo(W * 0.5, H * 0.56);
        fxCtx.quadraticCurveTo(W * 0.5, ty, tx, ty);
        fxCtx.stroke();
      });
    }
  }

  /* =========================================================================
     5. MOTEUR AUDIO RADIO GLACIALE DOUX & CONTINU (ZÉRO COUPURE SOUDAINE)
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

    // Pluie légère glaciale continue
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

    // Souffle radio très doux et stable (aucune coupure)
    const hissSrc = actx.createBufferSource();
    hissSrc.buffer = buf;
    hissSrc.loop = true;

    const hissBp = actx.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.value = 1350;
    hissBp.Q.value = 1.4;

    const hissGain = actx.createGain();
    hissGain.gain.value = 0.018;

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

  // Note harmonique très douce au survol d'un verset dans l'arborescence finale
  function playSoftBranchHarmonic(index) {
    if (!state.audioCtx || !state.masterGain || state.muted) return;
    const notes = [220.0, 261.63, 293.66, 329.63, 392.0]; // La mineur mélancolique
    const freq = notes[index % notes.length];
    const now = state.audioCtx.currentTime;

    const osc = state.audioCtx.createOscillator();
    const g = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(g);
    g.connect(state.masterGain);
    if (state.coldReverb) g.connect(state.coldReverb);

    osc.start(now);
    osc.stop(now + 1.65);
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

      // Montée douce du volume global jusqu'à un niveau bas et enveloppant (0.24)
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

      // Bus vieille radio glaciale continu (sans coupure soudaine)
      const radioBus = actx.createGain();
      radioBus.gain.value = 1.0;

      const radioShaper = actx.createWaveShaper();
      radioShaper.curve = createRadioSaturationCurve(9);

      const radioHp = actx.createBiquadFilter();
      radioHp.type = 'highpass';
      radioHp.frequency.value = 360;

      const radioLp = actx.createBiquadFilter();
      radioLp.type = 'lowpass';
      radioLp.frequency.value = 1980;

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

      // 1) Joji — plan principal dégradé vieille radio
      const jojiSrc = actx.createMediaElementSource(audioJoji);
      const jojiGain = actx.createGain();
      jojiGain.gain.value = 0.62;
      jojiSrc.connect(jojiGain);
      jojiGain.connect(radioBus);

      // 2) Project Zero — fond lointain plus sourd et noyé dans la brume
      const pzSrc = actx.createMediaElementSource(audioPz);
      const pzLp = actx.createBiquadFilter();
      pzLp.type = 'lowpass';
      pzLp.frequency.value = 980;
      const pzGain = actx.createGain();
      pzGain.gain.value = 0.34;
      pzSrc.connect(pzLp);
      pzLp.connect(pzGain);
      pzGain.connect(radioBus);

      // 3) Son de clic fondu dans le même espace acoustique
      const clickSrc = actx.createMediaElementSource(audioClick);
      const clickLp = actx.createBiquadFilter();
      clickLp.type = 'lowpass';
      clickLp.frequency.value = 1480;
      const clickGain = actx.createGain();
      clickGain.gain.value = 0.30;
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

    if (!state.audioCtx || state.stage === 0) return;
    const now = state.audioCtx.currentTime;

    // Respiration analogique continue et lente (aucune coupure)
    if (state.radioLpFilter) {
      const drift = 1940 + Math.sin(timeSec * 0.36) * 145 - state.stage * 75;
      state.radioLpFilter.frequency.setTargetAtTime(Math.max(1480, drift), now, 0.4);
    }

    // Son distinct au mouvement de la souris (spatialisé gauche/droite)
    if (state.mouseGain && state.mouseOsc && state.mouseFilter) {
      const prox = Math.max(0, 1 - state.nearestEchoDist / 0.24);
      const speedNorm = Math.min(1, state.mouseSpeed * 20);

      if (state.mousePan) {
        state.mousePan.pan.setTargetAtTime((state.smoothMouseX - 0.5) * 1.4, now, 0.12);
      }

      if (speedNorm > 0.04 || prox > 0.24) {
        const freq = 168 + (1 - state.smoothMouseY) * 180 + prox * 120;
        const targetG = Math.min(0.03, speedNorm * 0.015 + prox * 0.018);
        state.mouseOsc.frequency.setTargetAtTime(freq, now, 0.14);
        state.mouseFilter.frequency.setTargetAtTime(freq * 1.55, now, 0.14);
        state.mouseGain.gain.setTargetAtTime(targetG, now, 0.16);
      } else {
        state.mouseGain.gain.setTargetAtTime(0.0001, now, 0.32);
      }
    }
  }

  /* =========================================================================
     6. PROGRESSION EN 3 CLICS & DÉPLOIEMENT DE TON TEXTE PERSONNEL
     ========================================================================= */
  function buildStageEchoes(stageNum) {
    echoLayer.replaceChildren();
    state.echoes = [];

    const list = STAGE_ECHOES[stageNum];
    if (!list) return;

    for (const item of list) {
      const el = document.createElement('div');
      el.className = 'mist-echo';
      el.style.left = `${item.nx * 100}%`;
      el.style.top = `${item.ny * 100}%`;
      el.textContent = item.text;
      echoLayer.appendChild(el);

      state.echoes.push({ ...item, el });
    }
  }

  function buildFinalVerses() {
    verseField.replaceChildren();
    arborescenceOverlay.classList.remove('hidden');

    PERSONAL_VERSES.forEach((v, idx) => {
      const block = document.createElement('p');
      block.className = 'tree-verse';
      block.style.left = `${v.x}%`;
      block.style.top = `${v.y}%`;
      block.textContent = v.text;

      block.addEventListener('pointerenter', () => {
        state.hoveredVerse = idx;
        playSoftBranchHarmonic(idx);
      });
      block.addEventListener('pointerleave', () => {
        state.hoveredVerse = -1;
      });

      verseField.appendChild(block);

      setTimeout(() => {
        block.classList.add('bloomed');
      }, 950 + idx * 780);
    });

    requestAnimationFrame(() => {
      arborescenceOverlay.classList.add('visible');
    });
  }

  function advanceStage() {
    setupAudioEngine();
    triggerClickSound();
    state.shutterPulse = 0.55;

    if (state.stage >= 3) {
      state.stage = 0;
      state.stageProgress = 0;
      state.creepTimer = 0;
      state.treeGrowth = 0;
      state.hoveredVerse = -1;
      echoLayer.replaceChildren();
      state.echoes = [];
      arborescenceOverlay.classList.remove('visible');
      arborescenceOverlay.classList.add('hidden');
      triggerWrap.classList.remove('docked');
      generateNaturalBrambles();
      generateOrganicTree();
    } else {
      state.stage += 1;
      state.stageProgress = 0;
    }

    triggerMark.textContent = STAGE_MARKS[state.stage];

    if (state.stage === 1) {
      triggerWrap.classList.add('docked');
      buildStageEchoes(1);
    } else if (state.stage === 2) {
      buildStageEchoes(2);
    } else if (state.stage === 3) {
      echoLayer.replaceChildren();
      state.echoes = [];
      state.treeGrowth = 0;
      buildFinalVerses();
    }
  }

  /* =========================================================================
     7. BOUCLE DE RENDU PRINCIPAL (60 FPS FLUIDES)
     ========================================================================= */
  let lastTime = performance.now();

  function renderFrame(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTime) / 1000));
    lastTime = nowMs;
    const timeSec = nowMs * 0.001;

    state.stageSmooth += (state.stage - state.stageSmooth) * (1 - Math.exp(-1.2 * dt));
    state.stageProgress = Math.min(1, state.stageProgress + dt * 0.25);
    state.shutterPulse = Math.max(0, state.shutterPulse - dt * 1.4);

    if (state.stage > 0) {
      state.creepTimer = Math.min(1, state.creepTimer + dt * 0.006);
    }
    if (state.stage === 3) {
      state.treeGrowth = Math.min(1, state.treeGrowth + dt * 0.22);
    }

    const lerp = 1 - Math.exp(-5.5 * dt);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * lerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * lerp;
    state.mouseSpeed *= Math.exp(-6.5 * dt);

    // Détection de proximité sur les échos dissimulés dans la brume
    let minEcho = 1;
    for (const echo of state.echoes) {
      const d = Math.hypot(state.smoothMouseX - echo.nx, state.smoothMouseY - echo.ny);
      if (d < minEcho) minEcho = d;
      if (d < 0.19) {
        echo.el.classList.add('visible');
      } else {
        echo.el.classList.remove('visible');
      }
    }
    state.nearestEchoDist = minEcho;

    updateAudioSmoothly(timeSec);

    // 1) Rendu 3D volumétrique WebGL
    renderWebGL(timeSec);

    // 2) Surcouche pixel-art : ondulations pluie, pluie fine, pétales, ronces, arborescence
    fxCtx.clearRect(0, 0, W, H);
    const mx = state.smoothMouseX * W;
    const my = state.smoothMouseY * H;

    // Petits cercles d'impact de pluie sur l'eau noire en bas d'écran
    fxCtx.lineWidth = 0.6;
    for (const rp of state.ripples) {
      rp.r += rp.speed * dt;
      if (rp.r > rp.maxR) {
        rp.r = 0.5;
        rp.x = Math.random() * W;
        rp.y = H * (0.64 + Math.random() * 0.33);
      }
      const alpha = (1 - rp.r / rp.maxR) * 0.16;
      fxCtx.strokeStyle = `rgba(170, 178, 186, ${alpha})`;
      fxCtx.beginPath();
      fxCtx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
      fxCtx.stroke();
    }

    // Pétales rouge sombre fanés qui dérivent lentement (étapes 1 à 3)
    if (state.stage >= 1) {
      fxCtx.fillStyle = 'rgba(116, 22, 36, 0.52)';
      for (const p of state.petals) {
        p.x += (p.vx + Math.sin(timeSec + p.phase) * 3) * dt;
        p.y += p.vy * dt;
        if (p.y > H) { p.y = -4; p.x = Math.random() * W; }
        if (p.x < 0) p.x = W;
        fxCtx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
    }

    // Pluie fine inclinée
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

    // Ronces naturelles fines qui se faufilent lentement et referment l'écran
    const stageBase = [0.14, 0.40, 0.76, 0.96][state.stage];
    const smoothGrowth = stageBase * (0.55 + 0.45 * state.stageProgress) + state.creepTimer * 0.14;
    drawCreepingBrambles(timeSec, Math.min(1, smoothGrowth), mx, my);

    // Arborescence vivante qui pousse au 3e clic
    if (state.stage === 3) {
      drawGrowingArborescence(timeSec, state.treeGrowth);
    }
  }

  /* =========================================================================
     8. ÉVÉNEMENTS & LANCEMENT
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

  stageTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    advanceStage();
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
