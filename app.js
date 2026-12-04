(() => {
  'use strict';

  /* =========================================================================
     1. LEXIQUE BILINGUE (FR + EN) & MÉDIAS LOCAUX
     ========================================================================= */
  const CONCEPT_BANK = [
    { fr: 'Couleurs',        en: ['colors', 'chromatic', 'rainbow prism', 'psychedelic'] },
    { fr: 'Noirceurs',       en: ['darkness', 'abyss', 'shadow', 'noir void'] },
    { fr: 'Souffrance',      en: ['suffering', 'agony', 'pain art'] },
    { fr: 'Schizophrénie',   en: ['schizophrenia art', 'hallucination', 'fragmented mind'] },
    { fr: 'TSA',             en: ['autism spectrum', 'neurodivergent', 'sensory'] },
    { fr: 'Autisme',         en: ['autism', 'hyperfocus', 'geometric pattern'] },
    { fr: 'TDAH',            en: ['adhd', 'static noise', 'hyperactive chaos'] },
    { fr: 'Chaos',           en: ['chaos theory', 'entropy', 'anarchy', 'glitch'] },
    { fr: 'Nostalgie',       en: ['nostalgia', 'retro 1995', 'vhs', 'liminal space'] },
    { fr: 'Core',            en: ['weirdcore', 'dreamcore', 'cybercore', 'webcore'] },
    { fr: 'Amitié',          en: ['friendship', 'companionship', 'bond'] },
    { fr: 'Amour',           en: ['love', 'heart', 'affection', 'embrace'] },
    { fr: 'Handicap',        en: ['disability', 'prosthesis', 'accessibility'] },
    { fr: 'Maladie',         en: ['illness', 'pathology', 'microscope virus', 'medical'] },
    { fr: 'Souvenir',        en: ['memory', 'flashback', 'old photograph', 'archive'] },
    { fr: 'Musique',         en: ['music', 'piano', 'synthesizer', 'vinyl soundwave'] },
    { fr: 'Souvenir',        en: ['reminiscence', 'childhood memory', 'polaroid'] },
    { fr: 'Arborescence',    en: ['fractal tree', 'dendrite', 'network graph', 'branches'] },
    { fr: 'Art',             en: ['surrealism', 'abstract painting', 'dadaism', 'sculpture'] },
    { fr: 'Digital',         en: ['digital art', 'pixel', 'circuit board', 'binary'] },
    { fr: 'Science',         en: ['science', 'quantum physics', 'nebula', 'anatomy'] },
    { fr: 'Jeux vidéo',      en: ['video game', 'arcade cabinet', 'crt monitor', '8-bit'] },
    { fr: 'Horreur',         en: ['horror', 'macabre', 'gothic', 'uncanny'] },
    { fr: 'Tristesse',       en: ['sadness', 'melancholy', 'solitary rain', 'tears'] },
    { fr: 'Conscience',      en: ['consciousness', 'human brain', 'eye perception'] },
    { fr: 'Logique',         en: ['logic gate', 'mathematics', 'paradox', 'labyrinth'] },
    { fr: 'Autodestruction', en: ['decay', 'ruins', 'explosion', 'corrosion'] },
    { fr: 'Solitude',        en: ['solitude', 'isolation', 'empty room', 'loneliness'] },
    { fr: 'Mort',            en: ['death', 'memento mori', 'skull', 'cemetery'] },
    { fr: 'Vie',             en: ['life', 'botanical bloom', 'cells', 'forest'] },
    { fr: 'Agréable',        en: ['pleasant', 'sunlight', 'serene meadow', 'warmth'] },
    { fr: 'Femme',           en: ['woman portrait', 'muse', 'silhouette'] },
    { fr: 'Sensibilité',     en: ['sensitivity', 'fragile glass', 'butterflies', 'nerve'] },
    { fr: 'Confort',         en: ['comfort', 'cozy lamp', 'soft clouds', 'sanctuary'] },
    { fr: 'Jolie',           en: ['pretty flower', 'beauty', 'stained glass', 'aesthetic'] },
    { fr: 'Chien',           en: ['dog', 'puppy', 'funny dog', 'canine'] },
    { fr: 'Rêves',           en: ['dream', 'clouds sky', 'surreal dream', 'ethereal'] },
    { fr: 'Meme',            en: ['internet meme', 'absurd collage', 'funny cat dog'] },
    { fr: 'Cauchemard',      en: ['nightmare', 'dark surrealism', 'monster', 'distortion'] }
  ];

  // Ajoute ici d'autres fichiers locaux placés dans ./assets/ si besoin
  const LOCAL_MEDIA = [
    {
      url: './assets/16187.png',
      type: 'image',
      label: 'CHIEN // MEME // CORE [16187.png]',
      isLocal: true
    }
  ];

  const ALLOWED_HOSTS = new Set([
    'upload.wikimedia.org',
    'www.artic.edu'
  ]);

  const BLEND_MODES = [
    'normal', 'difference', 'exclusion', 'screen', 'hard-light',
    'color-dodge', 'luminosity', 'multiply', 'overlay', 'lighten'
  ];

  const FONTS = [
    'ui-monospace, monospace',
    'Georgia, "Times New Roman", serif',
    'Impact, "Arial Black", sans-serif',
    'system-ui, -apple-system, sans-serif',
    '"Courier New", monospace',
    'cursive'
  ];

  const ZALGO_UP = ['\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0306', '\u0310', '\u0352', '\u0357'];
  const ZALGO_DOWN = ['\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u031e', '\u0323', '\u0324', '\u0331'];

  /* =========================================================================
     2. ÉTAT GLOBAL & RÉFÉRENCES DOM
     ========================================================================= */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const stage = document.getElementById('chaos-stage');
  const fxOverlay = document.getElementById('fx-overlay');
  const coreBtn = document.getElementById('chaos-core-btn');
  const btnLabel = coreBtn.querySelector('.btn-label');
  const btnSub = coreBtn.querySelector('.btn-sub');
  const hudClicks = document.getElementById('hud-clicks');
  const hudPool = document.getElementById('hud-pool');
  const audioEl = document.getElementById('bg-music');

  const state = {
    clicks: 0,
    musicStarted: false,
    audioCtx: null,
    analyser: null,
    freqData: null,
    bass: 0,
    mids: 0,
    highs: 0,
    width: window.innerWidth,
    height: window.innerHeight,
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight / 2,
    mouseVX: 0,
    mouseVY: 0,
    lastTrailTime: 0,
    canvasMode: 0,
    hueShift: 0,
    entities: [],
    particles: [],
    graphNodes: [],
    mediaPool: [...LOCAL_MEDIA],
    seenUrls: new Set(LOCAL_MEDIA.map((m) => m.url)),
    activeAbort: null,
    draggingEntity: null,
    dragOffsetX: 0,
    dragOffsetY: 0,
    maxDomEntities: 85
  };

  /* =========================================================================
     3. UTILITAIRES MATHÉMATIQUES, COULEURS & SÉCURITÉ
     ========================================================================= */
  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function randomHSL(alpha = 1) {
    const h = randInt(0, 360);
    const s = randInt(25, 100);
    const l = randInt(12, 88);
    return alpha < 1 ? `hsla(${h}, ${s}%, ${l}%, ${alpha})` : `hsl(${h}, ${s}%, ${l}%)`;
  }

  function randomGradient() {
    const type = pick(['linear', 'radial', 'conic']);
    const stops = Array.from({ length: randInt(2, 5) }, () => randomHSL(rand(0.45, 1))).join(', ');
    if (type === 'linear') return `linear-gradient(${randInt(0, 360)}deg, ${stops})`;
    if (type === 'radial') return `radial-gradient(circle at ${randInt(0, 100)}% ${randInt(0, 100)}%, ${stops})`;
    return `conic-gradient(from ${randInt(0, 360)}deg at ${randInt(0, 100)}% ${randInt(0, 100)}%, ${stops})`;
  }

  function getRandomTerm(bilingual = true) {
    const item = pick(CONCEPT_BANK);
    if (!bilingual) return item.fr;
    return Math.random() < 0.52 ? item.fr : pick(item.en);
  }

  function zalgoify(text, intensity = 2) {
    let out = '';
    for (const ch of text) {
      out += ch;
      if (ch.trim() && Math.random() < 0.65) {
        for (let i = 0; i < intensity; i++) {
          out += pick(ZALGO_UP) + pick(ZALGO_DOWN);
        }
      }
    }
    return out;
  }

  function isSafeMediaUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return false;
    if (rawUrl.startsWith('./assets/')) return true;
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:' && ALLOWED_HOSTS.has(parsed.hostname);
    } catch {
      return false;
    }
  }

  /* =========================================================================
     4. MOTEUR AUDIO PERSISTANT + ANALYSE SPECTRALE FFT
     ========================================================================= */
  function startPersistentMusic() {
    if (state.musicStarted) {
      if (state.audioCtx && state.audioCtx.state === 'suspended') {
        state.audioCtx.resume().catch(() => {});
      }
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
      }
      return;
    }

    state.musicStarted = true;
    audioEl.loop = true;
    audioEl.volume = 0.85;

    // Tentative de branchement Web Audio API pour réactivité FFT temps réel
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass && !state.audioCtx) {
        state.audioCtx = new AudioContextClass();
        const source = state.audioCtx.createMediaElementSource(audioEl);
        state.analyser = state.audioCtx.createAnalyser();
        state.analyser.fftSize = 256;
        state.analyser.smoothingTimeConstant = 0.78;
        source.connect(state.analyser);
        state.analyser.connect(state.audioCtx.destination);
        state.freqData = new Uint8Array(state.analyser.frequencyBinCount);
      }
      if (state.audioCtx && state.audioCtx.state === 'suspended') {
        state.audioCtx.resume().catch(() => {});
      }
    } catch {
      // Fallback silencieux si politique locale file:// : la balise <audio> joue quand même
      state.analyser = null;
    }

    audioEl.play().catch(() => {
      // En cas de rejet navigateur ponctuel, réessaie au clic suivant
      state.musicStarted = false;
    });
  }

  function sampleAudioSpectrum(time) {
    if (state.analyser && state.freqData && !audioEl.paused) {
      state.analyser.getByteFrequencyData(state.freqData);
      let b = 0, m = 0, h = 0;
      for (let i = 0; i < 12; i++) b += state.freqData[i];
      for (let i = 12; i < 50; i++) m += state.freqData[i];
      for (let i = 50; i < 110; i++) h += state.freqData[i];
      state.bass = (b / 12) / 255;
      state.mids = (m / 38) / 255;
      state.highs = (h / 60) / 255;
    } else if (state.musicStarted) {
      // Modulation synthétique si FFT indisponible
      state.bass = 0.25 + 0.2 * Math.sin(time * 0.004);
      state.mids = 0.25 + 0.2 * Math.cos(time * 0.0027);
      state.highs = 0.2 + 0.15 * Math.sin(time * 0.007);
    }

    const btnPulse = 1 + state.bass * 0.26;
    document.documentElement.style.setProperty('--bass-scale', btnPulse.toFixed(3));
  }

  /* =========================================================================
     5. COLLECTEUR ASYNCHRONE DE MÉDIAS (PHOTOS, ART, GIFS, VIDÉOS)
     ========================================================================= */
  async function fetchWikimediaBatch(query, preferVideoOrGif = false) {
    const searchStr = preferVideoOrGif ? `${query} filetype:video|bitmap` : query;
    const endpoint =
      'https://commons.wikimedia.org/w/api.php?' +
      new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrnamespace: '6',
        gsrsearch: searchStr,
        gsrlimit: '10',
        prop: 'imageinfo',
        iiprop: 'url|mime|size|thumburl',
        iiurlwidth: '560',
        format: 'json',
        origin: '*'
      }).toString();

    try {
      const res = await fetch(endpoint, { mode: 'cors' });
      if (!res.ok) return;
      const data = await res.json();
      const pages = data?.query?.pages;
      if (!pages) return;

      for (const page of Object.values(pages)) {
        const info = page?.imageinfo?.[0];
        if (!info || !info.mime) continue;

        let chosenUrl = null;
        let mediaType = 'image';

        if (info.mime === 'video/webm' && info.size && info.size < 12_000_000) {
          chosenUrl = info.url;
          mediaType = 'video';
        } else if (info.mime === 'image/gif' && info.size && info.size < 6_000_000) {
          chosenUrl = info.url;
          mediaType = 'image';
        } else if (info.mime.startsWith('image/') && !info.mime.includes('tiff') && !info.mime.includes('svg')) {
          chosenUrl = info.thumburl || info.url;
          mediaType = 'image';
        }

        if (chosenUrl && isSafeMediaUrl(chosenUrl) && !state.seenUrls.has(chosenUrl)) {
          state.seenUrls.add(chosenUrl);
          state.mediaPool.push({
            url: chosenUrl,
            type: mediaType,
            label: `${query.toUpperCase()} // ${page.title.replace(/^File:/i, '').slice(0, 32)}`,
            isLocal: false
          });
        }
      }
      hudPool.textContent = `MÉDIAS: ${state.mediaPool.length}`;
    } catch {
      // Échec réseau silencieux, les autres sources + local continuent
    }
  }

  async function fetchArticBatch(query) {
    const endpoint =
      'https://api.artic.edu/api/v1/artworks/search?' +
      new URLSearchParams({
        q: query,
        limit: '8',
        fields: 'id,title,image_id'
      }).toString();

    try {
      const res = await fetch(endpoint, { mode: 'cors' });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data?.data)) return;

      for (const art of data.data) {
        if (!art.image_id) continue;
        const imgUrl = `https://www.artic.edu/iiif/2/${encodeURIComponent(art.image_id)}/full/540,/0/default.jpg`;
        if (isSafeMediaUrl(imgUrl) && !state.seenUrls.has(imgUrl)) {
          state.seenUrls.add(imgUrl);
          state.mediaPool.push({
            url: imgUrl,
            type: 'image',
            label: `${query.toUpperCase()} // ${(art.title || 'ART').slice(0, 32)}`,
            isLocal: false
          });
        }
      }
      hudPool.textContent = `MÉDIAS: ${state.mediaPool.length}`;
    } catch {
      // Échec réseau silencieux
    }
  }

  function replenishMediaPool() {
    // Lance 3 requêtes variées FR/EN en parallèle (Wikimedia + GIF/WebM + Art Institute)
    const c1 = pick(CONCEPT_BANK);
    const c2 = pick(CONCEPT_BANK);
    const c3 = pick(CONCEPT_BANK);
    fetchWikimediaBatch(Math.random() < 0.4 ? c1.fr : pick(c1.en), false);
    fetchWikimediaBatch(pick(c2.en) + (Math.random() < 0.5 ? ' gif' : ' webm'), true);
    fetchArticBatch(pick(c3.en));
  }

  function selectMediaItem() {
    // Pondération élevée pour intégrer régulièrement 16187.png dans le chaos
    if (state.mediaPool.length <= 2 || Math.random() < 0.22) {
      return pick(LOCAL_MEDIA);
    }
    return pick(state.mediaPool);
  }

  /* =========================================================================
     6. MOTEUR CANVAS GÉNÉRATIF (FRACTALES, NEURONES, GLITCH, PARTICULES)
     ========================================================================= */
  function resizeCanvas() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    canvas.width = state.width;
    canvas.height = state.height;
    rebuildGraphNodes();
  }

  function rebuildGraphNodes() {
    const count = randInt(28, 70);
    state.graphNodes = Array.from({ length: count }, () => ({
      x: rand(0, state.width),
      y: rand(0, state.height),
      vx: rand(-1.8, 1.8),
      vy: rand(-1.8, 1.8),
      r: rand(1.5, 5.5),
      hue: rand(0, 360)
    }));
  }

  function spawnExplosion(x, y, baseHue = rand(0, 360), amount = 26) {
    for (let i = 0; i < amount; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(1.5, 9.5);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: rand(0.012, 0.032),
        size: rand(2, 9),
        hue: (baseHue + rand(-60, 60) + 360) % 360,
        shape: pick(['rect', 'circle', 'line'])
      });
    }
  }

  function drawFractalBranch(x, y, len, angle, depth, hue) {
    if (depth <= 0 || len < 6) return;
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;

    ctx.strokeStyle = `hsla(${(hue + depth * 35) % 360}, 90%, 60%, ${0.15 + depth * 0.1})`;
    ctx.lineWidth = depth * 0.85;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const spread = 0.35 + state.bass * 0.7 + ((state.mouseX / state.width) - 0.5) * 0.8;
    drawFractalBranch(x2, y2, len * 0.72, angle - spread, depth - 1, hue);
    drawFractalBranch(x2, y2, len * 0.72, angle + spread, depth - 1, hue);
  }

  function renderCanvas(time) {
    sampleAudioSpectrum(time);
    state.hueShift = (state.hueShift + 0.6 + state.highs * 4) % 360;

    // Effet de persistance/traînée variable selon le mode
    const fadeAlpha = state.canvasMode === 2 ? 0.06 : 0.14;
    ctx.fillStyle = `hsla(${(state.hueShift + state.clicks * 47) % 360}, ${randInt(20, 45)}%, 4%, ${fadeAlpha})`;
    ctx.fillRect(0, 0, state.width, state.height);

    // Mode 0 : Réseau neuronal / Arborescence synaptique
    if (state.canvasMode === 0 || state.canvasMode === 3) {
      const linkDist = 145 + state.bass * 120;
      for (let i = 0; i < state.graphNodes.length; i++) {
        const a = state.graphNodes[i];
        a.x += a.vx * (1 + state.bass * 3);
        a.y += a.vy * (1 + state.bass * 3);
        if (a.x < 0 || a.x > state.width) a.vx *= -1;
        if (a.y < 0 || a.y > state.height) a.vy *= -1;

        // Interaction curseur
        const dxm = state.mouseX - a.x;
        const dym = state.mouseY - a.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < 180 && dm > 1) {
          a.x -= (dxm / dm) * (1.2 + state.mids * 3);
          a.y -= (dym / dm) * (1.2 + state.mids * 3);
        }

        ctx.fillStyle = `hsl(${(a.hue + state.hueShift) % 360}, 95%, 65%)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r * (1 + state.bass * 1.4), 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < state.graphNodes.length; j++) {
          const b = state.graphNodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            ctx.strokeStyle = `hsla(${(a.hue + state.hueShift) % 360}, 90%, 60%, ${(1 - d / linkDist) * 0.55})`;
            ctx.lineWidth = 0.8 + state.highs * 2;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }

    // Mode 1 : Arborescence fractale audio-réactive
    if (state.canvasMode === 1 || state.canvasMode === 3) {
      const baseLen = Math.min(state.width, state.height) * (0.14 + state.bass * 0.08);
      drawFractalBranch(state.width / 2, state.height, baseLen, -Math.PI / 2, 6, state.hueShift);
      drawFractalBranch(state.width / 2, 0, baseLen * 0.85, Math.PI / 2, 5, (state.hueShift + 180) % 360);
    }

    // Mode 2 : Ondes psychédéliques / Glitch VHS / Spectrogramme circulaire
    if (state.canvasMode === 2 || state.canvasMode === 4) {
      const cx = state.width / 2;
      const cy = state.height / 2;
      const rings = 5;
      for (let r = 0; r < rings; r++) {
        ctx.strokeStyle = `hsla(${(state.hueShift + r * 65) % 360}, 100%, 58%, 0.5)`;
        ctx.lineWidth = 1.5 + state.bass * 5;
        ctx.beginPath();
        const baseR = 65 + r * 68 + state.bass * 90;
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.15) {
          const wobble = Math.sin(a * (3 + r) + time * 0.004) * (18 + state.mids * 55);
          const px = cx + Math.cos(a) * (baseR + wobble);
          const py = cy + Math.sin(a) * (baseR + wobble);
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    // Tranches de glitch aléatoires sur les pics de basses
    if (state.bass > 0.55 || Math.random() < 0.08) {
      const slices = randInt(2, 7);
      for (let s = 0; s < slices; s++) {
        ctx.fillStyle = `hsla(${randInt(0, 360)}, 100%, 55%, ${rand(0.08, 0.32)})`;
        ctx.fillRect(0, rand(0, state.height), state.width, rand(2, 24));
      }
    }

    // Particules physiques (explosions, interactions)
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.life -= p.decay;

      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }

      ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${p.life})`;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(p.x, p.y, p.size * p.life * 2, p.size * p.life);
      }
    }
  }

  /* =========================================================================
     7. CONSTRUCTION ANARCHIQUE DES ENTITÉS DOM & PHYSIQUE INTERACTIVE
     ========================================================================= */
  function buildTreeString() {
    const root = getRandomTerm(false).toUpperCase();
    const branches = randInt(3, 7);
    let lines = `[ROOT::/${root}/${randInt(100, 999)}]\n`;
    for (let i = 0; i < branches; i++) {
      const prefix = i === branches - 1 ? '└── ' : '├── ';
      lines += `${prefix}${getRandomTerm(true)}.${pick(['exe', 'mem', 'core', 'dna', 'sys', 'wav'])}\n`;
      if (Math.random() < 0.55) {
        lines += `│   └── 0x${randInt(1000, 65535).toString(16)} :: ${getRandomTerm(true)}\n`;
      }
    }
    return lines;
  }

  function createChaosEntity(typeOverride = null, spawnX = null, spawnY = null) {
    if (state.entities.length >= state.maxDomEntities) {
      const oldest = state.entities.shift();
      if (oldest && oldest.el.parentNode) oldest.el.remove();
    }

    const kind = typeOverride || pick(['media', 'media', 'media', 'word', 'word', 'window', 'shard']);
    const el = document.createElement('div');
    el.className = 'chaos-node';

    const behavior = pick(['flee', 'attract', 'mitosis', 'corrupt', 'orbit', 'audio-reactive', 'drift']);
    const w = randInt(110, 320);
    const h = randInt(90, 290);

    // Positionnement anarchique évitant de recouvrir complètement le bouton central au spawn
    let x = spawnX ?? rand(-30, state.width - 80);
    let y = spawnY ?? rand(-30, state.height - 80);
    const distCenter = Math.hypot(x - state.width / 2, y - state.height / 2);
    if (spawnX === null && distCenter < 135) {
      x = x < state.width / 2 ? x - 180 : x + 180;
    }

    const baseRot = rand(-45, 45);
    const rotX = rand(-32, 32);
    const rotY = rand(-32, 32);
    const scale = rand(0.65, 1.45);
    const fxClass = pick(['', 'fx-glitch', 'fx-jitter', 'fx-pulse', 'fx-flicker', 'fx-warp']);
    if (fxClass) {
      el.classList.add(fxClass);
      el.style.setProperty('--dur', `${rand(0.35, 3.8).toFixed(2)}s`);
    }

    el.style.zIndex = String(randInt(15, 2500));
    el.style.mixBlendMode = Math.random() < 0.55 ? pick(BLEND_MODES) : 'normal';
    el.style.filter =
      `hue-rotate(${randInt(0, 360)}deg) ` +
      `contrast(${randInt(85, 220)}%) ` +
      `saturate(${randInt(70, 320)}%)`;

    if (kind === 'media') {
      const item = selectMediaItem();
      el.classList.add('chaos-media-wrap');
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.borderColor = randomHSL();
      el.style.boxShadow = `${randInt(-14, 14)}px ${randInt(-14, 14)}px ${randInt(0, 35)}px ${randomHSL(0.75)}`;

      if (item.type === 'video') {
        const video = document.createElement('video');
        video.src = item.url;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.addEventListener('error', () => {
          // Repli immédiat vers l'image locale 16187.png si flux vidéo indisponible
          const fallbackImg = document.createElement('img');
          fallbackImg.src = LOCAL_MEDIA[0].url;
          fallbackImg.alt = 'local media';
          video.replaceWith(fallbackImg);
        });
        el.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = item.url;
        img.alt = item.label;
        img.loading = 'eager';
        img.decoding = 'async';
        img.addEventListener('error', () => {
          img.src = LOCAL_MEDIA[0].url;
        });
        el.appendChild(img);
      }

      const cap = document.createElement('div');
      cap.className = 'chaos-caption';
      cap.textContent = `[${behavior.toUpperCase()}] ${item.label}`;
      el.appendChild(cap);
    } else if (kind === 'window') {
      el.classList.add('chaos-window');
      el.style.color = randomHSL();
      el.style.borderColor = randomHSL();

      const bar = document.createElement('div');
      bar.className = 'chaos-win-bar';
      const title = document.createElement('span');
      title.textContent = `SYS::${getRandomTerm(false).toUpperCase()} [PID ${randInt(10, 9999)}]`;
      const dots = document.createElement('span');
      dots.textContent = '× □ _';
      bar.append(title, dots);

      const body = document.createElement('div');
      body.className = 'chaos-win-body';
      body.textContent =
        Math.random() < 0.55
          ? buildTreeString()
          : `ERR_${randInt(400, 999)}: ${getRandomTerm(true)} <-> ${getRandomTerm(true)}\n` +
            `STATUT: ${pick(['INSTABLE', 'SATURE', 'DISSOCIE', 'ONIRIQUE', 'CRITIQUE'])}\n` +
            `SIGNAL: ${zalgoify(getRandomTerm(true), 1)}`;

      el.append(bar, body);
    } else if (kind === 'word') {
      el.classList.add('chaos-word');
      const term = getRandomTerm(true);
      el.textContent = Math.random() < 0.25 ? zalgoify(term, 1) : term;
      el.style.fontFamily = pick(FONTS);
      el.style.fontSize = `${rand(1.1, 4.6).toFixed(2)}rem`;
      el.style.color = randomHSL();
      if (Math.random() < 0.45) {
        el.style.background = randomGradient();
      }
      el.style.textShadow = `${randInt(-6, 6)}px ${randInt(-6, 6)}px 0 ${randomHSL()}, ${randInt(-10, 10)}px 0 18px ${randomHSL()}`;
    } else {
      // Éclat géométrique psychédélique pur CSS
      el.style.width = `${randInt(40, 220)}px`;
      el.style.height = `${randInt(40, 220)}px`;
      el.style.background = randomGradient();
      el.style.border = `${randInt(1, 5)}px ${pick(['solid', 'dashed', 'double'])} ${randomHSL()}`;
      el.style.clipPath = pick([
        'polygon(50% 0%, 0% 100%, 100% 100%)',
        'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)',
        'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
        'circle(50% at 50% 50%)',
        'inset(0% 0% 0% 0%)'
      ]);
    }

    const entity = {
      el,
      kind,
      behavior,
      x,
      y,
      vx: rand(-1.9, 1.9),
      vy: rand(-1.9, 1.9),
      rot: baseRot,
      vRot: rand(-0.7, 0.7),
      rotX,
      rotY,
      scale,
      baseHue: rand(0, 360)
    };

    const signal = state.activeAbort.signal;

    // 1) Drag & Throw physique
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      state.draggingEntity = entity;
      state.dragOffsetX = e.clientX - entity.x;
      state.dragOffsetY = e.clientY - entity.y;
      entity.el.style.zIndex = '4900';
      el.setPointerCapture(e.pointerId);
    }, { signal });

    // 2) Mitose au clic ou mutation locale
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (entity.behavior === 'mitosis' || Math.random() < 0.35) {
        spawnExplosion(e.clientX, e.clientY, entity.baseHue, 14);
        createChaosEntity(entity.kind, entity.x + rand(-40, 40), entity.y + rand(-40, 40));
      } else {
        entity.el.style.filter = `invert(1) hue-rotate(${randInt(0, 360)}deg) contrast(190%)`;
        entity.vx += rand(-5, 5);
        entity.vy += rand(-5, 5);
      }
    }, { signal });

    // 3) Double-clic : fragmentation complète en particules Canvas
    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      spawnExplosion(e.clientX, e.clientY, entity.baseHue, 42);
      const idx = state.entities.indexOf(entity);
      if (idx !== -1) state.entities.splice(idx, 1);
      entity.el.remove();
    }, { signal });

    // 4) Survol : corruption Zalgo / inversion
    el.addEventListener('pointerenter', () => {
      if (entity.behavior === 'corrupt' && (entity.kind === 'word' || entity.kind === 'window')) {
        const target = entity.kind === 'window' ? el.querySelector('.chaos-win-body') : el;
        if (target && target.textContent.length < 180) {
          target.textContent = zalgoify(getRandomTerm(true), 2);
        }
      }
    }, { signal });

    stage.appendChild(el);
    state.entities.push(entity);
    return entity;
  }

  function stepEntitiesPhysics() {
    for (const ent of state.entities) {
      if (ent === state.draggingEntity) {
        ent.el.style.transform = `translate3d(${ent.x}px, ${ent.y}px, 40px) scale(${(ent.scale * 1.12).toFixed(2)}) rotate(${ent.rot.toFixed(1)}deg)`;
        continue;
      }

      const dx = state.mouseX - (ent.x + 80);
      const dy = state.mouseY - (ent.y + 60);
      const dist = Math.hypot(dx, dy) || 1;

      if (ent.behavior === 'flee' && dist < 240) {
        const force = (1 - dist / 240) * 4.5;
        ent.vx -= (dx / dist) * force;
        ent.vy -= (dy / dist) * force;
      } else if (ent.behavior === 'attract' && dist < 340 && dist > 35) {
        const force = (1 - dist / 340) * 1.4;
        ent.vx += (dx / dist) * force;
        ent.vy += (dy / dist) * force;
      } else if (ent.behavior === 'orbit') {
        ent.vx += (-dy / dist) * 0.22;
        ent.vy += (dx / dist) * 0.22;
      }

      // Impulsion audio sur les basses
      const audioBoost = ent.behavior === 'audio-reactive' ? 1 + state.bass * 0.65 : 1 + state.bass * 0.14;

      ent.x += ent.vx * (1 + state.mids * 0.8);
      ent.y += ent.vy * (1 + state.mids * 0.8);
      ent.vx *= 0.992;
      ent.vy *= 0.992;
      ent.rot += ent.vRot + state.highs * 1.4;

      // Rebond anarchique sur les bords de l'écran
      if (ent.x < -120) { ent.x = -120; ent.vx = Math.abs(ent.vx) + 0.5; }
      if (ent.x > state.width - 30) { ent.x = state.width - 30; ent.vx = -Math.abs(ent.vx) - 0.5; }
      if (ent.y < -100) { ent.y = -100; ent.vy = Math.abs(ent.vy) + 0.5; }
      if (ent.y > state.height - 30) { ent.y = state.height - 30; ent.vy = -Math.abs(ent.vy) - 0.5; }

      ent.el.style.transform =
        `translate3d(${ent.x.toFixed(1)}px, ${ent.y.toFixed(1)}px, 0) ` +
        `rotateX(${ent.rotX.toFixed(1)}deg) rotateY(${ent.rotY.toFixed(1)}deg) ` +
        `rotateZ(${ent.rot.toFixed(1)}deg) scale(${(ent.scale * audioBoost).toFixed(2)})`;
    }
  }

  /* =========================================================================
     8. MUTATION COMPLÈTE DE L'INTERFACE À CHAQUE CLIC CENTRAL
     ========================================================================= */
  function mutateCoreButton() {
    const termA = getRandomTerm(true);
    const termB = getRandomTerm(true);
    btnLabel.textContent = termA.toUpperCase();
    btnSub.textContent = `CLIC #${state.clicks} // ${termB.toUpperCase()}`;

    coreBtn.style.background = Math.random() < 0.6 ? randomGradient() : `rgba(${randInt(0, 30)}, ${randInt(0, 30)}, ${randInt(0, 30)}, 0.88)`;
    coreBtn.style.borderColor = randomHSL();
    coreBtn.style.borderWidth = `${randInt(2, 6)}px`;
    coreBtn.style.borderStyle = pick(['solid', 'dashed', 'double', 'ridge']);
    coreBtn.style.borderRadius = pick([
      '0px',
      '999px',
      `${randInt(0, 60)}px ${randInt(0, 60)}px ${randInt(0, 60)}px ${randInt(0, 60)}px`
    ]);
    coreBtn.style.boxShadow =
      `0 0 ${randInt(18, 65)}px ${randomHSL()}, ` +
      `${randInt(-12, 12)}px ${randInt(-12, 12)}px 0 ${randomHSL()}`;
    coreBtn.style.fontFamily = pick(FONTS);
  }

  function mutateOverlay() {
    const mode = randInt(0, 3);
    if (mode === 0) {
      fxOverlay.style.background = `repeating-linear-gradient(0deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 2px, transparent 2px, transparent 5px)`;
      fxOverlay.style.opacity = '0.32';
    } else if (mode === 1) {
      fxOverlay.style.background = `repeating-linear-gradient(90deg, ${randomHSL(0.18)} 0px, transparent 4px, ${randomHSL(0.18)} 8px)`;
      fxOverlay.style.opacity = '0.26';
    } else if (mode === 2) {
      fxOverlay.style.background = randomGradient();
      fxOverlay.style.mixBlendMode = pick(['overlay', 'difference', 'color-dodge']);
      fxOverlay.style.opacity = '0.18';
    } else {
      fxOverlay.style.background = 'none';
      fxOverlay.style.opacity = '0';
    }
  }

  function clearPreviousStage() {
    if (state.activeAbort) {
      state.activeAbort.abort();
    }
    state.activeAbort = new AbortController();
    state.draggingEntity = null;

    // Arrêt propre des flux vidéo avant suppression DOM (évite toute fuite mémoire)
    for (const ent of state.entities) {
      const vid = ent.el.querySelector('video');
      if (vid) {
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
      }
    }
    state.entities.length = 0;
    stage.replaceChildren();
  }

  function mutateInterface() {
    startPersistentMusic();

    state.clicks += 1;
    hudClicks.textContent = `ÉTAT #${state.clicks}`;

    clearPreviousStage();

    // Renouvellement palette globale & mode Canvas
    document.documentElement.style.setProperty('--accent-1', randomHSL());
    document.documentElement.style.setProperty('--accent-2', randomHSL());
    document.documentElement.style.setProperty('--accent-3', randomHSL());
    document.body.style.background = randomGradient();

    state.canvasMode = randInt(0, 4);
    rebuildGraphNodes();
    mutateOverlay();
    mutateCoreButton();

    // Explosion visuelle centrale au clic
    spawnExplosion(state.width / 2, state.height / 2, rand(0, 360), 48);

    // Génération anarchique entre 16 et 34 éléments hétérogènes
    const spawnCount = randInt(16, 34);
    for (let i = 0; i < spawnCount; i++) {
      createChaosEntity();
    }

    // Alimente en continu le pool médias avec de nouvelles recherches FR/EN
    replenishMediaPool();
  }

  /* =========================================================================
     9. INTERACTIONS GLOBALES (SOURIS, CLAVIER, TRAÎNÉES, LOOP 60FPS)
     ========================================================================= */
  window.addEventListener('pointermove', (e) => {
    state.mouseVX = e.clientX - state.mouseX;
    state.mouseVY = e.clientY - state.mouseY;
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;

    if (state.draggingEntity) {
      state.draggingEntity.x = e.clientX - state.dragOffsetX;
      state.draggingEntity.y = e.clientY - state.dragOffsetY;
      state.draggingEntity.vx = clamp(state.mouseVX * 0.45, -18, 18);
      state.draggingEntity.vy = clamp(state.mouseVY * 0.45, -18, 18);
      return;
    }

    // Traînée interactive de mots-clés fantômes si vitesse souris suffisante
    const now = performance.now();
    const speed = Math.hypot(state.mouseVX, state.mouseVY);
    if (state.clicks > 0 && speed > 14 && now - state.lastTrailTime > 95) {
      state.lastTrailTime = now;
      const ghost = document.createElement('span');
      ghost.className = 'trail-ghost';
      ghost.textContent = getRandomTerm(true);
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      ghost.style.color = randomHSL();
      document.body.appendChild(ghost);
      setTimeout(() => ghost.remove(), 860);
    }
  });

  window.addEventListener('pointerup', () => {
    state.draggingEntity = null;
  });

  // Clic dans le vide : onde de choc + spawn local
  stage.addEventListener('click', (e) => {
    if (state.clicks === 0) return;
    spawnExplosion(e.clientX, e.clientY, rand(0, 360), 22);
    createChaosEntity(null, e.clientX - 60, e.clientY - 40);
  });

  // Bouton central : déclencheur principal
  coreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    mutateInterface();
  });

  // Raccourcis clavier (Espace = muter, M = muet/son sans stopper la piste, autre touche = fragment)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      mutateInterface();
    } else if (e.key.toLowerCase() === 'm') {
      audioEl.muted = !audioEl.muted;
    } else if (state.clicks > 0 && e.key.length === 1) {
      const ent = createChaosEntity('word', rand(60, state.width - 140), rand(60, state.height - 100));
      ent.el.textContent = `${e.key.toUpperCase()} :: ${getRandomTerm(true)}`;
    }
  });

  window.addEventListener('resize', resizeCanvas);

  // Boucle de rendu principale
  function loop(time) {
    renderCanvas(time);
    stepEntitiesPhysics();
    requestAnimationFrame(loop);
  }

  // Initialisation au chargement (pré-chargement silencieux du pool médias avant le 1er clic)
  resizeCanvas();
  replenishMediaPool();
  requestAnimationFrame(loop);
})();