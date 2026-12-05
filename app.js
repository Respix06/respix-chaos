(() => {
  'use strict';

  /* =========================================================================
     1. MÉDIAS LOCAUX & VERSES DU TEXTE PERSONNEL CORRIGÉ
     ========================================================================= */
  const MEDIA_FILES = {
    womanFountain: './assets/silent-hill-fountain.jpg',
    womanForest:   './assets/project-zero-2.jpg',
    silentCart:    './assets/silent-hill-cart.jpg',
    eliot:         './assets/eliot-mr-robot.jpg',
    will:          './assets/will-hannibal.jpg',
    gregRoots:     './assets/greg-over-the-garden-wall.jpg',
    finnRain:      './assets/finn-and-jake.jpg',
    lifeStrange:   './assets/life-is-strange.jpg'
  };

  // Texte personnel corrigé découpé en branches d'arborescence
  const FINAL_VERSE_NODES = [
    {
      tag: 'RACINE I // SOMMEIL',
      text: "« S'il te plaît, allons dormir pour une fois, ne me réveille pas, ce n'est plus possible,",
      x: 6, y: 10
    },
    {
      tag: 'BRANCHE II // SOUFFLE',
      text: "il faut que je puisse fredonner plutôt que marmonner, rythmer le désordre à défaut de cultiver le chaos,",
      x: 54, y: 14
    },
    {
      tag: 'BRANCHE III // INTROSPECTION',
      text: "j'apprends à comprendre l'amour de soi un peu plus chaque jour,",
      x: 10, y: 42
    },
    {
      tag: 'NŒUD IV // ACCORD',
      text: "joins l'accord, sans les mouvements et les battements de ton instrument, il manquera toujours quelque chose,",
      x: 52, y: 46
    },
    {
      tag: 'CIME V // RÉSONANCE',
      text: "les sensations et les émotions se relient, alors simplement chantons ensemble pour une fois. »",
      x: 24, y: 74
    }
  ];

  // Indices cachés dans la brume à explorer avec la souris selon l'étape
  const STAGE_ANOMALIES = {
    1: [
      {
        nx: 0.22, ny: 0.34,
        imgKey: 'silentCart',
        whisper: "La route s'arrête dans la cendre. Le brouillard garde l'empreinte de ce qui n'est plus."
      },
      {
        nx: 0.76, ny: 0.30,
        imgKey: 'womanFountain',
        whisper: "Près de la fontaine, une silhouette tourne le dos. Impossible de distinguer son visage."
      },
      {
        nx: 0.30, ny: 0.72,
        imgKey: 'eliot',
        whisper: "Sous la capuche, le bruit blanc couvre les pensées. La pluie glisse sur la vitre froide."
      },
      {
        nx: 0.72, ny: 0.70,
        imgKey: 'finnRain',
        whisper: "Assis au bord de l'eau sombre, pendant que les premières racines rampent sous la mousse."
      }
    ],
    2: [
      {
        nx: 0.24, ny: 0.28,
        imgKey: 'gregRoots',
        whisper: "Les branches d'Edelwood se referment doucement. Le sommeil appelle au fond des ténèbres."
      },
      {
        nx: 0.74, ny: 0.36,
        imgKey: 'womanForest',
        whisper: "Dans l'objectif brumeux, elle s'éloigne encore entre les arbres noirs."
      },
      {
        nx: 0.26, ny: 0.68,
        imgKey: 'will',
        whisper: "La frontière entre le souvenir et la fièvre se dissout dans le grésillement."
      },
      {
        nx: 0.75, ny: 0.72,
        imgKey: 'lifeStrange',
        whisper: "Un spectre pâle traverse l'averse, fragile comme une mémoire qu'on ne peut retenir."
      }
    ]
  };

  const STAGE_BUTTON_LABELS = [
    { step: 'ÉTAPE 0 / 3', title: 'ENTRER DANS LA BRUME' },
    { step: 'ÉTAPE 1 / 3', title: 'SONDER LE SOUVENIR' },
    { step: 'ÉTAPE 2 / 3', title: 'S’ENFONCER DANS L’OMBRE' },
    { step: 'ÉTAPE 3 / 3 // ARBORESCENCE', title: 'RECOMMENCER LE CYCLE' }
  ];

  /* =========================================================================
     2. INITIALISATION DU CANVAS BASSE RÉSOLUTION (PS2 / PROJECT ZERO)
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
  const vignetteVeil = document.getElementById('vignette-veil');

  const audioJoji = document.getElementById('audio-joji');
  const audioPz = document.getElementById('audio-pz');
  const audioClick = document.getElementById('audio-click');

  // Résolution interne volontairement basse (384x216) pour le grain et le tramage authentique
  const LOW_W = 384;
  const LOW_H = 216;
  canvas.width = LOW_W;
  canvas.height = LOW_H;

  // Matrice de tramage Bayer 4x4 (rendu PS1/PS2)
  const BAYER_4X4 = [
    [ 0,  8,  2, 10],
    [12,  4, 14,  6],
    [ 3, 11,  1,  9],
    [15,  7, 13,  5]
  ];

  const state = {
    stage: 0, // 0: attente, 1: brume & écho, 2: submersion & racines, 3: arborescence finale
    stageTransition: 0,
    mouseX: 0.5,
    mouseY: 0.5,
    smoothMouseX: 0.5,
    smoothMouseY: 0.5,
    mouseSpeed: 0,
    nearestAnomalyDist: 1,
    images: {},
    rainDrops: [],
    fogClouds: [],
    roots: [],
    anomalies: [],
    petals: [],
    audioReady: false,
    audioCtx: null,
    analyser: null,
    freqData: null,
    bassEnergy: 0,
    mouseOsc: null,
    mouseFilter: null,
    mouseGain: null,
    radioFilter: null
  };

  /* =========================================================================
     3. CHARGEMENT DES IMAGES & PRÉPARATION DES PARTICULES
     ========================================================================= */
  function preloadImages() {
    for (const [key, src] of Object.entries(MEDIA_FILES)) {
      const img = new Image();
      img.src = src;
      state.images[key] = img;
    }
  }

  function initAtmosphere() {
    state.rainDrops = Array.from({ length: 110 }, () => ({
      x: Math.random() * LOW_W,
      y: Math.random() * LOW_H,
      len: 4 + Math.random() * 8,
      speed: 2.2 + Math.random() * 2.5,
      drift: -0.35 - Math.random() * 0.25
    }));

    state.fogClouds = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * LOW_W,
      y: Math.random() * LOW_H,
      r: 55 + Math.random() * 85,
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.08 + Math.random() * 0.16),
      vy: (Math.random() - 0.5) * 0.05,
      alpha: 0.08 + (i % 4) * 0.03
    }));

    state.petals = Array.from({ length: 24 }, () => ({
      x: Math.random() * LOW_W,
      y: Math.random() * LOW_H,
      vx: -0.15 - Math.random() * 0.25,
      vy: 0.18 + Math.random() * 0.35,
      size: 1 + Math.random() * 1.6
    }));

    generateRoots();
  }

  function generateRoots() {
    state.roots = [];
    const totalRoots = 34;
    for (let i = 0; i < totalRoots; i++) {
      const edge = i % 4; // 0: haut, 1: droite, 2: bas, 3: gauche
      let sx, sy, baseAngle;
      if (edge === 0) {
        sx = Math.random() * LOW_W;
        sy = -4;
        baseAngle = Math.PI / 2 + (Math.random() - 0.5) * 0.7;
      } else if (edge === 1) {
        sx = LOW_W + 4;
        sy = Math.random() * LOW_H;
        baseAngle = Math.PI + (Math.random() - 0.5) * 0.7;
      } else if (edge === 2) {
        sx = Math.random() * LOW_W;
        sy = LOW_H + 4;
        baseAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.7;
      } else {
        sx = -4;
        sy = Math.random() * LOW_H;
        baseAngle = (Math.random() - 0.5) * 0.7;
      }

      state.roots.push({
        sx,
        sy,
        angle: baseAngle,
        maxLen: 75 + Math.random() * 130,
        thickness: 1.6 + Math.random() * 2.4,
        seed: Math.random() * 100
      });
    }
  }

  /* =========================================================================
     4. MOTEUR AUDIO WEB AUDIO API :
        - JOJI FILTRÉ VIEILLE RADIO GLACIALE
        - PROJECT ZERO EN FOND LOINTAIN
        - PLUIE FINE PROCÉDURALE CONTINUE
        - SON DISTINCT D'EXPLORATION À LA SOURIS
        - SON DE CLIC HORREUR/MÉLANCOLIE
     ========================================================================= */
  function createColdReverbImpulse(audioCtx, duration = 2.6, decay = 2.8) {
    const rate = audioCtx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = audioCtx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  function startProceduralRain(audioCtx) {
    const bufferSize = audioCtx.sampleRate * 3;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }

    const rainSource = audioCtx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const rainHp = audioCtx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 650;

    const rainLp = audioCtx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 3400;

    const rainGain = audioCtx.createGain();
    rainGain.gain.value = 0.24;

    rainSource.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(audioCtx.destination);
    rainSource.start();
  }

  function initMouseSonarSynth(audioCtx, reverbNode) {
    // Onde sinusoïdale + légère modulation radio réagissant aux déplacements du curseur
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 220;

    const subOsc = audioCtx.createOscillator();
    subOsc.type = 'triangle';
    subOsc.frequency.value = 110;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 6.5;

    const gain = audioCtx.createGain();
    gain.gain.value = 0.0001;

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    gain.connect(reverbNode);

    osc.start();
    subOsc.start();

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

      const coldReverb = actx.createConvolver();
      coldReverb.buffer = createColdReverbImpulse(actx, 2.8, 2.5);

      // 1) Chaîne DSP "Vieille radio glaciale" pour Joji
      const jojiSrc = actx.createMediaElementSource(audioJoji);
      const radioHp = actx.createBiquadFilter();
      radioHp.type = 'highpass';
      radioHp.frequency.value = 340;

      const radioLp = actx.createBiquadFilter();
      radioLp.type = 'lowpass';
      radioLp.frequency.value = 2650;

      const radioPeak = actx.createBiquadFilter();
      radioPeak.type = 'peaking';
      radioPeak.frequency.value = 1150;
      radioPeak.Q.value = 2.4;
      radioPeak.gain.value = 5.5;

      const jojiGain = actx.createGain();
      jojiGain.gain.value = 0.88;

      const jojiWet = actx.createGain();
      jojiWet.gain.value = 0.28;

      const analyser = actx.createAnalyser();
      analyser.fftSize = 128;

      jojiSrc.connect(radioHp);
      radioHp.connect(radioLp);
      radioLp.connect(radioPeak);
      radioPeak.connect(jojiGain);
      jojiGain.connect(analyser);
      analyser.connect(actx.destination);
      radioPeak.connect(jojiWet);
      jojiWet.connect(coldReverb);
      coldReverb.connect(actx.destination);

      state.radioFilter = radioLp;
      state.analyser = analyser;
      state.freqData = new Uint8Array(analyser.frequencyBinCount);

      // 2) Chaîne DSP "Fond sonore lointain" pour Project Zero
      const pzSrc = actx.createMediaElementSource(audioPz);
      const pzLp = actx.createBiquadFilter();
      pzLp.type = 'lowpass';
      pzLp.frequency.value = 1250;

      const pzGain = actx.createGain();
      pzGain.gain.value = 0.34;

      const pzWet = actx.createGain();
      pzWet.gain.value = 0.45;

      pzSrc.connect(pzLp);
      pzLp.connect(pzGain);
      pzGain.connect(actx.destination);
      pzLp.connect(pzWet);
      pzWet.connect(coldReverb);

      // 3) Pluie fine continue + son distinct de la souris
      startProceduralRain(actx);
      initMouseSonarSynth(actx, coldReverb);

      if (actx.state === 'suspended') {
        actx.resume().catch(() => {});
      }
    } catch {
      // Repli natif si contexte WebAudio restreint en local
      audioJoji.volume = 0.78;
      audioPz.volume = 0.28;
    }

    audioJoji.play().catch(() => {});
    audioPz.play().catch(() => {});
  }

  function triggerClickSound() {
    try {
      audioClick.currentTime = 0;
      audioClick.volume = 0.55;
      audioClick.play().catch(() => {});
    } catch {
      // Ignorer si lecture bloquée
    }
  }

  function updateAudioModulation(time) {
    if (state.analyser && state.freqData) {
      state.analyser.getByteFrequencyData(state.freqData);
      let sum = 0;
      for (let i = 0; i < 16; i++) sum += state.freqData[i];
      state.bassEnergy = (sum / 16) / 255;
    } else {
      state.bassEnergy = 0.18 + 0.12 * Math.sin(time * 0.003);
    }

    // Légère instabilité de fréquence radio selon l'étape
    if (state.radioFilter && state.audioCtx) {
      const wobble = 2500 + Math.sin(time * 0.0017) * 280 - state.stage * 180;
      state.radioFilter.frequency.setTargetAtTime(Math.max(1400, wobble), state.audioCtx.currentTime, 0.15);
    }

    // Son distinct au déplacement de la souris (sonde radio/cristalline)
    if (state.mouseGain && state.mouseOsc && state.mouseFilter && state.audioCtx && state.stage > 0) {
      const now = state.audioCtx.currentTime;
      const proximityBoost = Math.max(0, 1 - state.nearestAnomalyDist / 0.26);
      const speedNorm = Math.min(1, state.mouseSpeed * 28);

      if (speedNorm > 0.03 || proximityBoost > 0.25) {
        const baseFreq = 190 + (1 - state.smoothMouseY) * 240 + proximityBoost * 180;
        const targetGain = Math.min(0.085, speedNorm * 0.045 + proximityBoost * 0.04);
        state.mouseOsc.frequency.setTargetAtTime(baseFreq, now, 0.08);
        state.mouseFilter.frequency.setTargetAtTime(baseFreq * 1.8, now, 0.08);
        state.mouseGain.gain.setTargetAtTime(targetGain, now, 0.09);
      } else {
        state.mouseGain.gain.setTargetAtTime(0.0001, now, 0.22);
      }
    }
  }

  /* =========================================================================
     5. GESTION DES 3 CLICS DE PROGRESSION & DU TEXTE FINAL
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
      }, 650 + idx * 750);
    });

    requestAnimationFrame(() => {
      finalArborescence.classList.add('visible');
    });
  }

  function advanceStage() {
    setupAudioEngine();
    triggerClickSound();

    if (state.stage >= 3) {
      // Réinitialisation douce si l'utilisateur souhaite revivre les 3 étapes
      state.stage = 0;
      state.stageTransition = 0;
      whisperLayer.replaceChildren();
      state.anomalies = [];
      finalArborescence.classList.remove('visible');
      finalArborescence.classList.add('hidden');
      stageControl.classList.remove('docked-bottom');
      vignetteVeil.style.boxShadow = 'inset 0 0 130px 45px rgba(2, 3, 5, 0.94)';
      hudState.textContent = 'SIGNAL : REPRISE DU CYCLE';
    } else {
      state.stage += 1;
      state.stageTransition = 0;
    }

    const label = STAGE_BUTTON_LABELS[state.stage];
    btnStep.textContent = label.step;
    btnTitle.textContent = label.title;

    if (state.stage === 1) {
      hudState.textContent = 'ONDE RADIO : JOJI // ÉCHO : PROJECT ZERO // PLUIE FINE';
      stageControl.classList.add('docked-bottom');
      buildStageWhispers(1);
    } else if (state.stage === 2) {
      hudState.textContent = 'SUBMERSION : RACINES PROFONDES // MÉMOIRE FRAGMENTÉE';
      vignetteVeil.style.boxShadow = 'inset 0 0 165px 72px rgba(1, 2, 4, 0.97)';
      buildStageWhispers(2);
    } else if (state.stage === 3) {
      hudState.textContent = 'ARBORESCENCE FINALE // ACCORD MÉLANCOLIQUE';
      whisperLayer.replaceChildren();
      state.anomalies = [];
      vignetteVeil.style.boxShadow = 'inset 0 0 190px 88px rgba(0, 0, 0, 0.99)';
      buildFinalArborescence();
    }
  }

  /* =========================================================================
     6. RENDU GRAPHIQUE : FUSION DES MONDES, BRUME, RACINES & ARBORESCENCE
     ========================================================================= */
  function drawBlurredGhostImage(img, x, y, w, h, alpha, glitchShift = 0) {
    if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.filter = 'blur(1.6px) grayscale(45%) contrast(115%)';
    ctx.drawImage(img, x + glitchShift, y, w, h);

    // Double exposition spectrale légère (effet souvenir / Project Zero)
    if (Math.random() < 0.25) {
      ctx.globalAlpha = alpha * 0.35;
      ctx.drawImage(img, x - glitchShift * 2 - 3, y + 1, w, h);
    }
    ctx.restore();
  }

  function drawOrganicRoot(root, growthFactor, time) {
    const segments = 16;
    const totalLen = root.maxLen * growthFactor;
    if (totalLen < 2) return;

    let x = root.sx;
    let y = root.sy;
    let angle = root.angle;

    for (let s = 0; s < segments; s++) {
      const t = s / segments;
      const segLen = totalLen / segments;
      const wave = Math.sin(time * 0.0011 + root.seed + s * 0.65) * 0.14;
      angle += wave * 0.35;

      const nx = x + Math.cos(angle) * segLen;
      const ny = y + Math.sin(angle) * segLen;

      ctx.strokeStyle = s % 3 === 0 ? '#0c090b' : '#050608';
      ctx.lineWidth = Math.max(0.6, root.thickness * (1 - t * 0.78));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Ramifications secondaires façon Over the Garden Wall
      if (s > 3 && s % 3 === 0 && growthFactor > 0.35) {
        const subAngle = angle + (s % 2 === 0 ? 0.55 : -0.55);
        const subLen = segLen * 2.4 * (1 - t);
        ctx.lineWidth = Math.max(0.4, root.thickness * 0.45);
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + Math.cos(subAngle) * subLen, ny + Math.sin(subAngle) * subLen);
        ctx.stroke();
      }

      x = nx;
      y = ny;
    }
  }

  function drawFinalArborescenceTree(time) {
    // Arbre central mélancolique reliant les versets du texte final
    const trunkBaseX = LOW_W * 0.5;
    const trunkBaseY = LOW_H + 6;

    function branch(x, y, len, angle, depth) {
      if (depth <= 0 || len < 4) return;
      const sway = Math.sin(time * 0.0009 + depth * 1.3) * 0.04;
      const nx = x + Math.cos(angle + sway) * len;
      const ny = y + Math.sin(angle + sway) * len;

      ctx.strokeStyle = depth > 4 ? '#08090c' : 'rgba(26, 33, 38, 0.92)';
      ctx.lineWidth = depth * 0.85;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Lueur fragile sur les extrémités reliées au texte
      if (depth <= 2) {
        ctx.fillStyle = `rgba(175, 192, 198, ${0.18 + state.bassEnergy * 0.35})`;
        ctx.fillRect(nx - 1, ny - 1, 2, 2);
      }

      branch(nx, ny, len * 0.76, angle - 0.38, depth - 1);
      branch(nx, ny, len * 0.76, angle + 0.36, depth - 1);
    }

    branch(trunkBaseX, trunkBaseY, 44 + state.bassEnergy * 4, -Math.PI / 2, 7);

    // Filaments reliant les 5 nœuds du texte personnel au tronc
    ctx.strokeStyle = 'rgba(140, 155, 162, 0.16)';
    ctx.lineWidth = 0.7;
    for (const node of FINAL_VERSE_NODES) {
      const tx = ((node.x + 14) / 100) * LOW_W;
      const ty = ((node.y + 6) / 100) * LOW_H;
      ctx.beginPath();
      ctx.moveTo(trunkBaseX, LOW_H * 0.58);
      ctx.quadraticCurveTo(LOW_W * 0.5, ty, tx, ty);
      ctx.stroke();
    }
  }

  function applyPixelDitherAndStatic(time) {
    const imgData = ctx.getImageData(0, 0, LOW_W, LOW_H);
    const data = imgData.data;

    for (let y = 0; y < LOW_H; y++) {
      // Léger décrochage horizontal VHS/PS2 occasionnel
      const scanGlitch = Math.random() < 0.015 ? (Math.random() < 0.5 ? -4 : 4) : 0;

      for (let x = 0; x < LOW_W; x++) {
        const idx = (y * LOW_W + x) * 4;
        const bayer = (BAYER_4X4[y & 3][x & 3] - 7.5) * 2.2;
        const grain = (Math.random() - 0.5) * 18;

        let r = data[idx] + bayer + grain;
        let g = data[idx + 1] + bayer + grain;
        let b = data[idx + 2] + bayer + grain + 3; // teinte froide glaciale

        if (scanGlitch !== 0 && x + scanGlitch >= 0 && x + scanGlitch < LOW_W) {
          const gIdx = (y * LOW_W + (x + scanGlitch)) * 4;
          r = data[gIdx];
        }

        // Quantification couleur type console ancienne
        data[idx]     = Math.max(0, Math.min(255, (r >> 3) << 3));
        data[idx + 1] = Math.max(0, Math.min(255, (g >> 3) << 3));
        data[idx + 2] = Math.max(0, Math.min(255, (b >> 3) << 3));
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  function renderFrame(time) {
    state.stageTransition = Math.min(1, state.stageTransition + 0.008);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.08;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.08;
    state.mouseSpeed *= 0.88;

    updateAudioModulation(time);

    // Fond nocturne de cendre froide
    ctx.fillStyle = '#080b0e';
    ctx.fillRect(0, 0, LOW_W, LOW_H);

    const mx = state.smoothMouseX * LOW_W;
    const my = state.smoothMouseY * LOW_H;

    // 1) FUSION DES MONDES EN ARRIÈRE-PLAN BRUMEUX SELON L'ÉTAPE
    const pulse = 0.04 + state.bassEnergy * 0.08;

    if (state.stage === 0) {
      // Avant le 1er clic : silhouette à peine perceptible dans l'obscurité
      drawBlurredGhostImage(state.images.silentCart, 0, 0, LOW_W, LOW_H, 0.11);
      drawBlurredGhostImage(state.images.womanFountain, LOW_W * 0.48, LOW_H * 0.08, LOW_W * 0.45, LOW_H * 0.85, 0.07);
    } else if (state.stage === 1) {
      // Étape 1 : Silent Hill + Mr. Robot + Finn & Jake sous la pluie + aperçu lointain de la femme
      drawBlurredGhostImage(state.images.silentCart, -10, 0, LOW_W * 0.62, LOW_H, 0.22);
      drawBlurredGhostImage(state.images.eliot, LOW_W * 0.38, -8, LOW_W * 0.65, LOW_H * 1.05, 0.20);
      drawBlurredGhostImage(state.images.finnRain, LOW_W * 0.12, LOW_H * 0.1, LOW_W * 0.76, LOW_H * 0.9, 0.16);
      drawBlurredGhostImage(
        state.images.womanFountain,
        LOW_W * 0.52 + Math.sin(time * 0.0007) * 6,
        LOW_H * 0.06,
        LOW_W * 0.42,
        LOW_H * 0.88,
        0.16 + pulse
      );
    } else if (state.stage === 2) {
      // Étape 2 : Hannibal + Life is Strange + Greg noyé + Project Zero 2 (la femme se rapproche dans le flou)
      drawBlurredGhostImage(state.images.will, -8, -6, LOW_W * 0.58, LOW_H * 1.08, 0.24);
      drawBlurredGhostImage(state.images.lifeStrange, LOW_W * 0.34, 0, LOW_W * 0.68, LOW_H, 0.22);
      drawBlurredGhostImage(state.images.gregRoots, 0, LOW_H * 0.08, LOW_W * 0.55, LOW_H * 0.92, 0.26);
      drawBlurredGhostImage(
        state.images.womanForest,
        LOW_W * 0.44 + Math.cos(time * 0.0009) * 5,
        LOW_H * 0.04,
        LOW_W * 0.48,
        LOW_H * 0.92,
        0.24 + pulse
      );
      drawBlurredGhostImage(state.images.womanFountain, LOW_W * 0.28, LOW_H * 0.12, LOW_W * 0.44, LOW_H * 0.82, 0.14);
    } else if (state.stage === 3) {
      // Étape 3 : Fusion totale engloutie dans l'ombre derrière l'arborescence
      drawBlurredGhostImage(state.images.womanFountain, LOW_W * 0.08, 0, LOW_W * 0.42, LOW_H, 0.14);
      drawBlurredGhostImage(state.images.womanForest, LOW_W * 0.52, 0, LOW_W * 0.42, LOW_H, 0.14);
      drawBlurredGhostImage(state.images.gregRoots, LOW_W * 0.22, LOW_H * 0.1, LOW_W * 0.56, LOW_H * 0.85, 0.15);
    }

    // 2) RÉVÉLATION PAR LE HALO DE LA SOURIS (EXPLORATION DES ANOMALIES)
    let minAnomalyDist = 1;
    for (const anom of state.anomalies) {
      const dist = Math.hypot(state.smoothMouseX - anom.nx, state.smoothMouseY - anom.ny);
      if (dist < minAnomalyDist) minAnomalyDist = dist;

      const targetVis = dist < 0.18 ? 1 - dist / 0.18 : 0;
      anom.visibility += (targetVis - anom.visibility) * 0.08;

      if (anom.visibility > 0.04) {
        drawBlurredGhostImage(
          state.images[anom.imgKey],
          anom.nx * LOW_W - 46,
          anom.ny * LOW_H - 36,
          92,
          72,
          anom.visibility * 0.55,
          Math.sin(time * 0.02) * 1.5
        );
      }

      if (anom.visibility > 0.42) {
        anom.el.classList.add('revealed');
      } else {
        anom.el.classList.remove('revealed');
      }
    }
    state.nearestAnomalyDist = minAnomalyDist;

    // 3) BRUME VOLUMÉTRIQUE DENSE SUR TOUT L'ÉCRAN
    for (const cloud of state.fogClouds) {
      cloud.x += cloud.vx;
      cloud.y += cloud.vy;
      if (cloud.x < -cloud.r) cloud.x = LOW_W + cloud.r;
      if (cloud.x > LOW_W + cloud.r) cloud.x = -cloud.r;

      const grad = ctx.createRadialGradient(cloud.x, cloud.y, 4, cloud.x, cloud.y, cloud.r);
      grad.addColorStop(0, `rgba(42, 52, 58, ${cloud.alpha})`);
      grad.addColorStop(1, 'rgba(8, 11, 14, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Halo de perception instable autour du curseur (perce légèrement la brume)
    const lantern = ctx.createRadialGradient(mx, my, 2, mx, my, 58 + state.bassEnergy * 16);
    lantern.addColorStop(0, 'rgba(165, 185, 192, 0.15)');
    lantern.addColorStop(0.55, 'rgba(70, 86, 94, 0.06)');
    lantern.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lantern;
    ctx.beginPath();
    ctx.arc(mx, my, 74, 0, Math.PI * 2);
    ctx.fill();

    // 4) PÉTALES FANÉS (ÉCHO SILENT HILL FOUNTAIN) & PLUIE FINE
    if (state.stage >= 1) {
      ctx.fillStyle = 'rgba(116, 34, 44, 0.55)';
      for (const p of state.petals) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > LOW_H) { p.y = -4; p.x = Math.random() * LOW_W; }
        if (p.x < 0) p.x = LOW_W;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
    }

    ctx.strokeStyle = 'rgba(155, 172, 180, 0.24)';
    ctx.lineWidth = 0.6;
    for (const drop of state.rainDrops) {
      drop.x += drop.drift;
      drop.y += drop.speed;
      if (drop.y > LOW_H) {
        drop.y = -drop.len;
        drop.x = Math.random() * LOW_W;
      }
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x + drop.drift * 2, drop.y + drop.len);
      ctx.stroke();
    }

    // 5) RACINES PROFONDES QUI SUBMERGENT PROGRESSIVEMENT L'ÉCRAN
    const targetGrowth = [0.16, 0.44, 0.78, 1.05][state.stage];
    const currentGrowth = targetGrowth * (0.4 + 0.6 * state.stageTransition);
    for (const root of state.roots) {
      drawOrganicRoot(root, currentGrowth, time);
    }

    // 6) ARBORESCENCE FINALE AU CLIC 3
    if (state.stage === 3) {
      drawFinalArborescenceTree(time);
    }

    // 7) TRAMAGE PIXEL & GRÉSILLEMENT ANCIEN JEU D'HORREUR
    applyPixelDitherAndStatic(time);
  }

  /* =========================================================================
     7. ÉVÉNEMENTS SOURIS & BOUCLE PRINCIPALE
     ========================================================================= */
  window.addEventListener('pointermove', (e) => {
    const nx = e.clientX / window.innerWidth;
    const ny = e.clientY / window.innerHeight;
    state.mouseSpeed = Math.hypot(nx - state.mouseX, ny - state.mouseY);
    state.mouseX = nx;
    state.mouseY = ny;
  });

  advanceBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    advanceStage();
  });

  preloadImages();
  initAtmosphere();

  function loop(time) {
    renderFrame(time);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();