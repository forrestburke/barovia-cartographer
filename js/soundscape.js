// ============================================================================
// Barovia Procedural Gothic Soundscape (Web Audio API — Zero External Files)
// Muted by default. Generates hushed Barovian wind, storm rain/thunder synced
// to 3D lightning flashes, and delicate parchment/brass UI tactile cues.
// ============================================================================

window.GothicSoundscape = (() => {
  let ctx = null;
  let enabled = false;
  let masterGain = null;
  let windFilter = null;
  let windGain = null;
  let rainGain = null;
  let currentMood = 'moonlit';

  function ensureContext() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);

    // Create 3-second seamless pink/brown noise buffer for atmospheric wind & rain
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const out = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      out[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = out[i];
      out[i] *= 2.8;
    }

    // 1. Hushed howling Barovian wind (bandpass-filtered brown noise + slow LFO sweep)
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 260;
    windFilter.Q.value = 2.6;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(windFilter.frequency);
    lfo.start();

    windGain = ctx.createGain();
    windGain.gain.value = 0.22;

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSrc.start();

    // 2. Soft rain hiss (highpass-filtered white noise, audible in 'storm' mood)
    const rainBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const rData = rainBuf.getChannelData(0);
    for (let i = 0; i < rData.length; i++) rData[i] = (Math.random() * 2 - 1) * 0.45;
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = rainBuf;
    rainSrc.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1650;
    rainFilter.Q.value = 0.7;

    rainGain = ctx.createGain();
    rainGain.gain.value = 0.0;

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);
    rainSrc.start();

    applyMoodLevels();
  }

  function applyMoodLevels() {
    if (!ctx || !windGain || !rainGain) return;
    const now = ctx.currentTime;
    const isStorm = currentMood === 'storm';
    const isRain = currentMood === 'rain';
    const isSnow = currentMood === 'snow';
    const isFog = currentMood === 'heavyfog';
    const isBlood = currentMood === 'bloodmoon';

    const windVol = isStorm ? 0.36 : isSnow ? 0.32 : isBlood ? 0.25 : isFog ? 0.14 : 0.19;
    const rainVol = isStorm ? 0.2 : isRain ? 0.13 : 0.0;
    const windFreq = isStorm ? 360 : isSnow ? 460 : isFog ? 180 : isBlood ? 210 : 250;

    windGain.gain.setTargetAtTime(windVol, now, 0.5);
    rainGain.gain.setTargetAtTime(rainVol, now, 0.5);
    if (windFilter) {
      windFilter.frequency.setTargetAtTime(windFreq, now, 0.6);
    }
  }

  function setEnabled(on) {
    enabled = Boolean(on);
    if (enabled) {
      ensureContext();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(enabled ? 0.55 : 0.0, ctx.currentTime, 0.25);
    }
  }

  function setMood(mood) {
    currentMood = mood || 'moonlit';
    applyMoodLevels();
  }

  // Deep distant rolling thunder rumble triggered in sync with 3D lightning flashes
  function triggerThunder() {
    if (!enabled || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    const dur = 2.8;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.04 * w) / 1.04;
      const env = Math.pow(1 - i / d.length, 1.5);
      d[i] = last * 4.5 * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(140, now);
    lp.frequency.exponentialRampToValueAtTime(48, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.55, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    src.start(now + 0.18); // slight realistic delay after visual flash
  }

  // Subtle parchment card flip / rustle sound
  function playParchmentFlip() {
    if (!enabled || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    const dur = 0.13;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const env = Math.sin((i / d.length) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * 0.25 * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.value = 0.28;
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
  }

  // Subtle antique brass UI click
  function playBrassClick() {
    if (!enabled || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.055);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  return {
    setEnabled,
    isEnabled: () => enabled,
    setMood,
    triggerThunder,
    playParchmentFlip,
    playBrassClick
  };
})();
