(() => {
  'use strict';

  /* =========================================================================
     1. MÉDIAS LOCAUX & VERSETS DU TEXTE PERSONNEL CORRIGÉ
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
        whisper: "Assis au bord de l'eau sombre, pendant que les premières ronces rampent sous la mousse."
      }
    ],
    2: [
      {
        nx: 0.24, ny: 0.28,
        imgKey: 'gregRoots',
        whisper: "Les ronces d'Edelwood se referment doucement. Le sommeil appelle au fond des ténèbres."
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
     2. CANVAS HAUTE LISIBILITÉ + GRAIN RETRO (768 x 432)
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

  // Résolution doublée (4x plus fine que la précédente) tout en gardant la patine rétro
  const LOW_W = 768;
  const LOW_H = 432;
  canvas.width = LOW_W;
  canvas.height = LOW_H;

  const BAYER_4X4 = [
    [ 0,  8,  2, 10],
    [12,  4, 14,  6],
    [ 3, 11,  1,  9],
    [15,  7, 13,  5]
  ];

  // Table de bruit précalculée pour maintenir 60 FPS fluides en 768x432
  const NOISE_LUT = new Float32Array(65536);
  for (let i = 0; i < NOISE_LUT.length; i++) {
    NOISE_LUT[i] = (Math.random() - 0.5) * 14;
  }

  const state = {
    stage: 0,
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
    brambles: [],
    anomalies: [],
    petals: [],
    audioReady: false,
    audioCtx: null,
    masterGain: null,
    analyser: null,
    freqData: null,
    bassEnergy: 0,
    mouseOsc: null,
    mouseFilter: null,
    mouseGain: null,
    radioFilter: null
  };

  /* =========================================================================
     3. CHARGEMENT DES IMAGES & ATMOSPHÈRE
     ========================================================================= */
  function preloadImages() {
    for (const [key, src] of Object.entries(MEDIA_FILES)) {
      const img = new Image();
      img.src = src;
      state.images[key] = img;
    }
  }

  function initAtmosphere() {
    state.rainDrops = Array.from({ length: 165 }, () => ({
      x: Math.random() * LOW_W,
      y: Math.random() * LOW_H,
      len: 8 + Math.random() * 14,
      speed: 4.2 + Math.random() * 4.5,
      drift: -0.65 - Math.random() * 0.45
    }));

    state.fogClouds = Array.from({ length: 22 }, (_, i) => ({
      x: Math.random() * LOW_W,
      y: Math.random() * LOW_H,
      r: 105 + Math.random() * 155,
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.26),
      vy: (Math.random() - 0.5) * 0.08,
      alpha: 0.075 + (i % 4) * 0.025
    }));

    state.petals = Array.from({ length: 34 }, () => ({
      x: Math.random() * LOW_W,
      y: Math.random() * LOW_H,
      vx: -0.28 - Math.random() * 0.45,
      vy: 0.32 + Math.random() * 0.55,
      size: 1.8 + Math.random() * 2.4
    }));

    generateBrambles();
  }

  function generateBrambles() {
    state.brambles = [];
    const totalBrambles = 46;

    for (let i = 0; i < totalBrambles; i++) {
      const edge = i % 4;
      let sx, sy, baseAngle;
      if (edge === 0) {
        sx = Math.random() * LOW_W;
        sy = -8;
        baseAngle = Math.PI / 2 + (Math.random() - 0.5) * 0.85;
      } else if (edge === 1) {
        sx = LOW_W + 8;
        sy = Math.random() * LOW_H;
        baseAngle = Math.PI + (Math.random() - 0.5) * 0.85;
      } else if (edge === 2) {
        sx = Math.random() * LOW_W;
        sy = LOW_H + 8;
        baseAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.85;
      } else {
        sx = -8;
        sy = Math.random() * LOW_H;
        baseAngle = (Math.random() - 0.5) * 0.85;
      }

      state.brambles.push({
        sx,
        sy,
        angle: baseAngle,
        maxLen: 155 + Math.random() * 265,
        thickness: 2.5 + Math.random() * 4.2,
        seed: Math.random() * 100,
        twitchPhase: Math.random() * Math.PI * 2,
        curlBias: (Math.random() - 0.5) * 0.06,
        isCrimsonVein: Math.random() < 0.42
      });
    }
  }

  /* =========================================================================
     4. MOTEUR AUDIO WEB AUDIO API (VOLUME GLOBAL RÉDUIT & FEUTRÉ)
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

  function startProceduralRain(audioCtx, destinationNode) {
    const bufferSize = audioCtx.sampleRate * 3;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    }

    const rainSource = audioCtx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    const rainHp = audioCtx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 680;

    const rainLp = audioCtx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 3200;

    const rainGain = audioCtx.createGain();
    rainGain.gain.value = 0.18;

    rainSource.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainGain);
    rainGain.connect(destinationNode);
    rainSource.start();
  }

  function initMouseSonarSynth(audioCtx, destinationNode, reverbNode) {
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
    gain.connect(destinationNode);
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

      // Volume général réduit (~42 %) pour une écoute posée et non saturée
      const masterGain = actx.createGain();
      masterGain.gain.value = 0.42;
      masterGain.connect(actx.destination);
      state.masterGain = masterGain;

      const coldReverb = actx.createConvolver();
      coldReverb.buffer = createColdReverbImpulse(actx, 2.8, 2.5);
      coldReverb.connect(masterGain);

      // 1) Chaîne DSP "Vieille radio glaciale" pour Joji
      const jojiSrc = actx.createMediaElementSource(audioJoji);
      const radioHp = actx.createBiquadFilter();
      radioHp.type = 'highpass';
      radioHp.frequency.value = 340;

      const radioLp = actx.createBiquadFilter();
      radioLp.type = 'lowpass';
      radioLp.frequency.value = 2600;

      const radioPeak = actx.createBiquadFilter();
      radioPeak.type = 'peaking';
      radioPeak.frequency.value = 1150;
      radioPeak.Q.value = 2.2;
      radioPeak.gain.value = 4.5;

      const jojiGain = actx.createGain();
      jojiGain.gain.value = 0.82;

      const jojiWet = actx.createGain();
      jojiWet.gain.value = 0.25;

      const analyser = actx.createAnalyser();
      analyser.fftSize = 128;

      jojiSrc.connect(radioHp);
      radioHp.connect(radioLp);
      radioLp.connect(radioPeak);
      radioPeak.connect(jojiGain);
      jojiGain.connect(analyser);
      analyser.connect(masterGain);
      radioPeak.connect(jojiWet);
      jojiWet.connect(coldReverb);

      state.radioFilter = radioLp;
      state.analyser = analyser;
      state.freqData = new Uint8Array(analyser.frequencyBinCount);

      // 2) Chaîne DSP "Fond sonore lointain" pour Project Zero
      const pzSrc = actx.createMediaElementSource(audioPz);
      const pzLp = actx.createBiquadFilter();
      pzLp.type = 'lowpass';
      pzLp.frequency.value = 1200;

      const pzGain = actx.createGain();
      pzGain.gain.value = 0.30;

      const pzWet = actx.createGain();
      pzWet.gain.value = 0.40;

      pzSrc.connect(pzLp);
      pzLp.connect(pzGain);
      pzGain.connect(masterGain);
      pzLp.connect(pzWet);
      pzWet.connect(coldReverb);

      // 3) Pluie fine continue + sonde de la souris
      startProceduralRain(actx, masterGain);
      initMouseSonarSynth(actx, masterGain, coldReverb);

      if (actx.state === 'suspended') {
        actx.resume().catch(() => {});
      }
    } catch {
      audioJoji.volume = 0.35;
      audioPz.volume = 0.14;
    }

    audioJoji.play().catch(() => {});
    audioPz.play().catch(() => {});
  }

  function triggerClickSound() {
    try {
      audioClick.currentTime = 0;
      audioClick.volume = 0.24;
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

    if (state.radioFilter && state.audioCtx) {
      const wobble = 2450 + Math.sin(time * 0.0017) * 260 - state.stage * 170;
      state.radioFilter.frequency.setTargetAtTime(Math.max(1400, wobble), state.audioCtx.currentTime, 0.15);
    }

    if (state.mouseGain && state.mouseOsc && state.mouseFilter && state.audioCtx && state.stage > 0) {
      const now = state.audioCtx.currentTime;
      const proximityBoost = Math.max(0, 1 - state.nearestAnomalyDist / 0.26);
      const speedNorm = Math.min(1, state.mouseSpeed * 28);

      if (speedNorm > 0.03 || proximityBoost > 0.25) {
        const baseFreq = 190 + (1 - state.smoothMouseY) * 240 + proximityBoost * 180;
        const targetGain = Math.min(0.055, speedNorm * 0.03 + proximityBoost * 0.028);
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
      state.stage = 0;
      state.stageTransition = 0;
      whisperLayer.replaceChildren();
      state.anomalies = [];
      finalArborescence.classList.remove('visible');
      finalArborescence.classList.add('hidden');
      stageControl.classList.remove('docked-bottom');
      vignetteVeil.style.boxShadow = 'inset 0 0 130px 45px rgba(2, 3, 5, 0.94)';
      hudState.textContent = 'SIGNAL : REPRISE DU CYCLE';
      generateBrambles();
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
      hudState.textContent = 'SUBMERSION : RONCES VIVANTES // MÉMOIRE FRAGMENTÉE';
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
     6. RENDU GRAPHIQUE : BRUME, RONCES ÉPINEUSES VIVANTES & ARBORESCENCE
     ========================================================================= */
  function drawBlurredGhostImage(img, x, y, w, h, alpha, glitchShift = 0) {
    if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.filter = 'blur(2.2px) grayscale(42%) contrast(115%)';
    ctx.drawImage(img, x + glitchShift, y, w, h);

    if (Math.random() < 0.22) {
      ctx.globalAlpha = alpha * 0.32;
      ctx.drawImage(img, x - glitchShift * 2 - 5, y + 2, w, h);
    }
    ctx.restore();
  }

  function drawThorn(x, y, angle, side, size, isCrimson) {
    const thornAngle = angle + side * 1.12;
    const hookAngle = angle + side * 1.55;
    const tipX = x + Math.cos(thornAngle) * size;
    const tipY = y + Math.sin(thornAngle) * size;
    const base2X = x + Math.cos(angle) * (size * 0.45);
    const base2Y = y + Math.sin(angle) * (size * 0.45);
    const ctrlX = x + Math.cos(hookAngle) * (size * 0.65);
    const ctrlY = y + Math.sin(hookAngle) * (size * 0.65);

    ctx.fillStyle = isCrimson ? '#2b090e' : '#050507';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.lineTo(base2X, base2Y);
    ctx.closePath();
    ctx.fill();
  }

  function drawLivingBramble(bramble, growthFactor, time, mx, my) {
    const segments = 20;
    const pulseLen = 1 + state.bassEnergy * 0.09;
    const totalLen = bramble.maxLen * growthFactor * pulseLen;
    if (totalLen < 4) return;

    // Spasme nerveux périodique (façon créature organique vivante)
    const spasm = Math.pow(Math.sin(time * 0.0024 + bramble.twitchPhase), 9) * 0.24;

    let x = bramble.sx;
    let y = bramble.sy;
    let angle = bramble.angle;

    const pts = [{ x, y, angle }];

    for (let s = 0; s < segments; s++) {
      const t = s / segments;
      const segLen = totalLen / segments;

      // Ondulation serpentine + torsion + spasme
      const slither = Math.sin(time * 0.0016 + bramble.seed + s * 0.55) * (0.14 + t * 0.14);
      angle += slither * 0.38 + bramble.curlBias + spasm * t;

      // Attraction rampante vers le curseur quand il approche
      const dxm = mx - x;
      const dym = my - y;
      const distMouse = Math.hypot(dxm, dym);
      if (distMouse < 165 && distMouse > 8 && state.stage >= 1) {
        const targetAngle = Math.atan2(dym, dxm);
        const diff = Math.atan2(Math.sin(targetAngle - angle), Math.cos(targetAngle - angle));
        angle += diff * (1 - distMouse / 165) * 0.14;
      }

      x += Math.cos(angle) * segLen;
      y += Math.sin(angle) * segLen;
      pts.push({ x, y, angle });
    }

    // 1) Ombre portée sinistre sur la brume
    ctx.lineCap = 'round';
    for (let s = 0; s < pts.length - 1; s++) {
      const t = s / segments;
      ctx.strokeStyle = 'rgba(14, 3, 5, 0.48)';
      ctx.lineWidth = Math.max(1.5, (bramble.thickness + 3.2) * (1 - t * 0.72));
      ctx.beginPath();
      ctx.moveTo(pts[s].x + 2, pts[s].y + 2);
      ctx.lineTo(pts[s + 1].x + 2, pts[s + 1].y + 2);
      ctx.stroke();
    }

    // 2) Tige principale noire + nervure interne sombre pour un contraste marquant
    for (let s = 0; s < pts.length - 1; s++) {
      const t = s / segments;
      const w = Math.max(0.9, bramble.thickness * (1 - t * 0.78));

      ctx.strokeStyle = '#040406';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(pts[s].x, pts[s].y);
      ctx.lineTo(pts[s + 1].x, pts[s + 1].y);
      ctx.stroke();

      // Nervure interne (rouge sang séché ou gris acier froid)
      if (w > 1.4) {
        ctx.strokeStyle = bramble.isCrimsonVein ? 'rgba(62, 16, 22, 0.75)' : 'rgba(34, 42, 48, 0.7)';
        ctx.lineWidth = w * 0.35;
        ctx.beginPath();
        ctx.moveTo(pts[s].x, pts[s].y);
        ctx.lineTo(pts[s + 1].x, pts[s + 1].y);
        ctx.stroke();
      }

      // 3) Épines acérées le long de la ronce
      if (s >= 2 && s < pts.length - 1 && growthFactor > 0.22) {
        const side = s % 2 === 0 ? 1 : -1;
        const thornSize = (4.5 + bramble.thickness * 1.45) * (1 - t * 0.55);
        drawThorn(pts[s].x, pts[s].y, pts[s].angle, side, thornSize, bramble.isCrimsonVein);
      }

      // 4) Vrilles crochues secondaires qui s'enroulent
      if (s > 4 && s % 4 === 0 && growthFactor > 0.38) {
        const side = s % 8 === 0 ? 1 : -1;
        let tx = pts[s].x;
        let ty = pts[s].y;
        let ta = pts[s].angle + side * 0.65;
        const tendrilLen = (totalLen / segments) * 1.6 * (1 - t * 0.5);

        for (let k = 0; k < 5; k++) {
          ta += side * (0.28 + Math.sin(time * 0.003 + k) * 0.08);
          const ntx = tx + Math.cos(ta) * tendrilLen;
          const nty = ty + Math.sin(ta) * tendrilLen;
          ctx.strokeStyle = '#060608';
          ctx.lineWidth = Math.max(0.7, w * (0.52 - k * 0.08));
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(ntx, nty);
          ctx.stroke();

          if (k === 2) {
            drawThorn(ntx, nty, ta, -side, 4.2, true);
          }
          tx = ntx;
          ty = nty;
        }
      }
    }
  }

  function drawFinalArborescenceTree(time) {
    const trunkBaseX = LOW_W * 0.5;
    const trunkBaseY = LOW_H + 10;

    function branch(x, y, len, angle, depth) {
      if (depth <= 0 || len < 7) return;
      const sway = Math.sin(time * 0.0009 + depth * 1.3) * 0.04;
      const nx = x + Math.cos(angle + sway) * len;
      const ny = y + Math.sin(angle + sway) * len;

      ctx.strokeStyle = depth > 4 ? '#07080b' : 'rgba(28, 36, 42, 0.92)';
      ctx.lineWidth = depth * 1.45;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      if (depth <= 2) {
        ctx.fillStyle = `rgba(182, 198, 204, ${0.22 + state.bassEnergy * 0.35})`;
        ctx.fillRect(nx - 1.5, ny - 1.5, 3, 3);
      }

      branch(nx, ny, len * 0.76, angle - 0.38, depth - 1);
      branch(nx, ny, len * 0.76, angle + 0.36, depth - 1);
    }

    branch(trunkBaseX, trunkBaseY, 88 + state.bassEnergy * 8, -Math.PI / 2, 7);

    ctx.strokeStyle = 'rgba(145, 162, 170, 0.18)';
    ctx.lineWidth = 1.1;
    for (const node of FINAL_VERSE_NODES) {
      const tx = ((node.x + 14) / 100) * LOW_W;
      const ty = ((node.y + 6) / 100) * LOW_H;
      ctx.beginPath();
      ctx.moveTo(trunkBaseX, LOW_H * 0.58);
      ctx.quadraticCurveTo(LOW_W * 0.5, ty, tx, ty);
      ctx.stroke();
    }
  }

  function applyPixelDitherAndStatic() {
    const imgData = ctx.getImageData(0, 0, LOW_W, LOW_H);
    const data = imgData.data;
    let noisePtr = (Math.random() * 65535) | 0;

    for (let y = 0; y < LOW_H; y++) {
      const scanGlitch = Math.random() < 0.012 ? (Math.random() < 0.5 ? -6 : 6) : 0;
      const rowOffset = y * LOW_W;
      const bayerRow = BAYER_4X4[y & 3];

      for (let x = 0; x < LOW_W; x++) {
        const idx = (rowOffset + x) * 4;
        const bayer = (bayerRow[x & 3] - 7.5) * 1.65;
        const grain = NOISE_LUT[noisePtr++ & 65535];

        let r = data[idx] + bayer + grain;
        let g = data[idx + 1] + bayer + grain;
        let b = data[idx + 2] + bayer + grain + 2.5;

        if (scanGlitch !== 0 && x + scanGlitch >= 0 && x + scanGlitch < LOW_W) {
          const gIdx = (rowOffset + x + scanGlitch) * 4;
          r = data[gIdx];
        }

        data[idx]     = r < 0 ? 0 : r > 255 ? 255 : (r >> 2) << 2;
        data[idx + 1] = g < 0 ? 0 : g > 255 ? 255 : (g >> 2) << 2;
        data[idx + 2] = b < 0 ? 0 : b > 255 ? 255 : (b >> 2) << 2;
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

    ctx.fillStyle = '#080b0e';
    ctx.fillRect(0, 0, LOW_W, LOW_H);

    const mx = state.smoothMouseX * LOW_W;
    const my = state.smoothMouseY * LOW_H;
    const pulse = 0.04 + state.bassEnergy * 0.08;

    // 1) FUSION DES MONDES DANS LA BRUME
    if (state.stage === 0) {
      drawBlurredGhostImage(state.images.silentCart, 0, 0, LOW_W, LOW_H, 0.12);
      drawBlurredGhostImage(state.images.womanFountain, LOW_W * 0.48, LOW_H * 0.08, LOW_W * 0.45, LOW_H * 0.85, 0.08);
    } else if (state.stage === 1) {
      drawBlurredGhostImage(state.images.silentCart, -18, 0, LOW_W * 0.62, LOW_H, 0.23);
      drawBlurredGhostImage(state.images.eliot, LOW_W * 0.38, -14, LOW_W * 0.65, LOW_H * 1.05, 0.21);
      drawBlurredGhostImage(state.images.finnRain, LOW_W * 0.12, LOW_H * 0.1, LOW_W * 0.76, LOW_H * 0.9, 0.17);
      drawBlurredGhostImage(
        state.images.womanFountain,
        LOW_W * 0.52 + Math.sin(time * 0.0007) * 12,
        LOW_H * 0.06,
        LOW_W * 0.42,
        LOW_H * 0.88,
        0.18 + pulse
      );
    } else if (state.stage === 2) {
      drawBlurredGhostImage(state.images.will, -14, -10, LOW_W * 0.58, LOW_H * 1.08, 0.25);
      drawBlurredGhostImage(state.images.lifeStrange, LOW_W * 0.34, 0, LOW_W * 0.68, LOW_H, 0.23);
      drawBlurredGhostImage(state.images.gregRoots, 0, LOW_H * 0.08, LOW_W * 0.55, LOW_H * 0.92, 0.27);
      drawBlurredGhostImage(
        state.images.womanForest,
        LOW_W * 0.44 + Math.cos(time * 0.0009) * 10,
        LOW_H * 0.04,
        LOW_W * 0.48,
        LOW_H * 0.92,
        0.25 + pulse
      );
      drawBlurredGhostImage(state.images.womanFountain, LOW_W * 0.28, LOW_H * 0.12, LOW_W * 0.44, LOW_H * 0.82, 0.15);
    } else if (state.stage === 3) {
      drawBlurredGhostImage(state.images.womanFountain, LOW_W * 0.08, 0, LOW_W * 0.42, LOW_H, 0.15);
      drawBlurredGhostImage(state.images.womanForest, LOW_W * 0.52, 0, LOW_W * 0.42, LOW_H, 0.15);
      drawBlurredGhostImage(state.images.gregRoots, LOW_W * 0.22, LOW_H * 0.1, LOW_W * 0.56, LOW_H * 0.85, 0.16);
    }

    // 2) RÉVÉLATION PAR LE HALO DE LA SOURIS
    let minAnomalyDist = 1;
    for (const anom of state.anomalies) {
      const dist = Math.hypot(state.smoothMouseX - anom.nx, state.smoothMouseY - anom.ny);
      if (dist < minAnomalyDist) minAnomalyDist = dist;

      const targetVis = dist < 0.18 ? 1 - dist / 0.18 : 0;
      anom.visibility += (targetVis - anom.visibility) * 0.08;

      if (anom.visibility > 0.04) {
        drawBlurredGhostImage(
          state.images[anom.imgKey],
          anom.nx * LOW_W - 92,
          anom.ny * LOW_H - 72,
          184,
          144,
          anom.visibility * 0.58,
          Math.sin(time * 0.02) * 3
        );
      }

      if (anom.visibility > 0.42) {
        anom.el.classList.add('revealed');
      } else {
        anom.el.classList.remove('revealed');
      }
    }
    state.nearestAnomalyDist = minAnomalyDist;

    // 3) BRUME VOLUMÉTRIQUE DENSE
    for (const cloud of state.fogClouds) {
      cloud.x += cloud.vx;
      cloud.y += cloud.vy;
      if (cloud.x < -cloud.r) cloud.x = LOW_W + cloud.r;
      if (cloud.x > LOW_W + cloud.r) cloud.x = -cloud.r;

      const grad = ctx.createRadialGradient(cloud.x, cloud.y, 8, cloud.x, cloud.y, cloud.r);
      grad.addColorStop(0, `rgba(42, 52, 58, ${cloud.alpha})`);
      grad.addColorStop(1, 'rgba(8, 11, 14, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, cloud.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Halo de perception autour du curseur
    const lantern = ctx.createRadialGradient(mx, my, 4, mx, my, 120 + state.bassEnergy * 30);
    lantern.addColorStop(0, 'rgba(170, 190, 196, 0.15)');
    lantern.addColorStop(0.55, 'rgba(70, 86, 94, 0.06)');
    lantern.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lantern;
    ctx.beginPath();
    ctx.arc(mx, my, 150, 0, Math.PI * 2);
    ctx.fill();

    // 4) PÉTALES FANÉS & PLUIE FINE
    if (state.stage >= 1) {
      ctx.fillStyle = 'rgba(122, 34, 44, 0.58)';
      for (const p of state.petals) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > LOW_H) { p.y = -6; p.x = Math.random() * LOW_W; }
        if (p.x < 0) p.x = LOW_W;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
      }
    }

    ctx.strokeStyle = 'rgba(155, 172, 180, 0.24)';
    ctx.lineWidth = 0.95;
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

    // 5) RONCES VIVANTES ÉPINEUSES QUI SUBMERGENT L'ÉCRAN
    const targetGrowth = [0.22, 0.52, 0.88, 1.15][state.stage];
    const currentGrowth = targetGrowth * (0.45 + 0.55 * state.stageTransition);
    for (const bramble of state.brambles) {
      drawLivingBramble(bramble, currentGrowth, time, mx, my);
    }

    // 6) ARBORESCENCE FINALE AU CLIC 3
    if (state.stage === 3) {
      drawFinalArborescenceTree(time);
    }

    // 7) TRAMAGE FIN & GRÉSILLEMENT
    applyPixelDitherAndStatic();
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
