// RAINY WORLD — 100% Procedural Mongolian Web Audio Soundscape (Morin Khuur Drone, Steppe Wind, Hooves & UI SFX)

const PENTATONIC_HZ = [146.83, 164.81, 185.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0]; // D Major Pentatonic

export function createMongolianSoundscape() {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let windGain = null;
  let windFilter = null;
  let droneOscA = null;
  let droneOscB = null;
  let melodyTimer = null;
  let started = false;
  let muted = true; // Starts unobtrusively muted until toggled or user enables audio
  let volume = 0.42;
  let currentWeather = "clear";
  let hoofAccum = 0;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0.0001 : volume;
      masterGain.connect(ctx.destination);

      // Warm Mongolian Morin Khuur / Overtone drone bed (D2 + A2 open fifth)
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = "lowpass";
      droneFilter.frequency.value = 420;
      droneFilter.Q.value = 2.2;
      musicGain.connect(droneFilter);
      droneFilter.connect(masterGain);

      droneOscA = ctx.createOscillator();
      droneOscA.type = "sawtooth";
      droneOscA.frequency.value = 73.42; // D2
      const gainA = ctx.createGain();
      gainA.gain.value = 0.35;
      droneOscA.connect(gainA);
      gainA.connect(musicGain);
      droneOscA.start();

      droneOscB = ctx.createOscillator();
      droneOscB.type = "triangle";
      droneOscB.frequency.value = 110.0; // A2
      const gainB = ctx.createGain();
      gainB.gain.value = 0.28;
      droneOscB.connect(gainB);
      gainB.connect(musicGain);
      droneOscB.start();

      // Steppe Wind procedural pink-ish noise
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= 2.4;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      windFilter = ctx.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.value = 340;
      windFilter.Q.value = 1.4;

      windGain = ctx.createGain();
      windGain.gain.value = 0.09;

      noiseSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(masterGain);
      noiseSrc.start();

      // Slow generative Morin Khuur pentatonic phrase loop
      let noteIdx = 3;
      melodyTimer = window.setInterval(() => {
        if (!ctx || muted || ctx.state !== "running") return;
        const step = Math.random() < 0.5 ? 1 : -1;
        noteIdx = Math.max(0, Math.min(PENTATONIC_HZ.length - 1, noteIdx + step * (Math.random() < 0.35 ? 2 : 1)));
        playBowedNote(PENTATONIC_HZ[noteIdx], 2.2 + Math.random() * 1.4, 0.085);
      }, 3400);

      started = true;
      updateWeatherMix();
      return true;
    } catch {
      return false;
    }
  }

  function playBowedNote(freq, dur = 2.0, amp = 0.08) {
    if (!ctx || !masterGain || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq * 0.992, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.25);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq * 2.1;
    filter.Q.value = 1.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(amp, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  function updateWeatherMix() {
    if (!ctx || !windGain || !windFilter) return;
    const now = ctx.currentTime;
    const wLevel =
      currentWeather === "thunderstorm"
        ? 0.24
        : currentWeather === "wind" || currentWeather === "rain"
          ? 0.17
          : currentWeather === "snow"
            ? 0.13
            : 0.07;
    const wFreq =
      currentWeather === "rain" || currentWeather === "thunderstorm"
        ? 680
        : currentWeather === "wind"
          ? 440
          : 290;
    windGain.gain.setTargetAtTime(wLevel, now, 0.4);
    windFilter.frequency.setTargetAtTime(wFreq, now, 0.4);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (!muted) ensureContext();
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0.0001 : volume, ctx.currentTime, 0.18);
    }
    return getState();
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v) || 0.42));
    if (ctx && masterGain && !muted) {
      masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.12);
    }
    return getState();
  }

  function setWeather(weatherId) {
    currentWeather = String(weatherId || "clear");
    updateWeatherMix();
  }

  function playSfx(kind = "chime") {
    if (muted || !ensureContext() || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    if (kind === "car_horn") {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = 335;
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      oscillator.connect(gain);
      gain.connect(masterGain);
      oscillator.start(now);
      oscillator.stop(now + 0.25);
      return;
    }
    if (kind === "hoof") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(115 + Math.random() * 25, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.065);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }
    if (kind === "bow") {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.18);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.21);
      return;
    }
    if (kind === "shagai") {
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.055;
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(620 + i * 140, t0);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.06, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.045);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.05);
      }
      return;
    }
    // Warm bronze temple chime (chime / fanfare)
    const freqs = kind === "fanfare" ? [293.66, 369.99, 440.0, 587.33] : [440.0, 587.33];
    freqs.forEach((f, idx) => {
      const t0 = now + idx * 0.08;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t0);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09, t0);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.65);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.7);
    });
  }

  function stepHooves(speed, dt) {
    if (muted || speed < 1.2) {
      hoofAccum = 0;
      return;
    }
    const cadence = speed > 14 ? 0.16 : speed > 7 ? 0.24 : 0.36;
    hoofAccum += dt;
    if (hoofAccum >= cadence) {
      hoofAccum = 0;
      playSfx("hoof");
    }
  }

  function getState() {
    return { started, muted, volume, weather: currentWeather };
  }

  function dispose() {
    if (melodyTimer) window.clearInterval(melodyTimer);
    if (ctx) ctx.close().catch(() => {});
  }

  return {
    setMuted,
    isMuted: () => muted,
    ensureStarted: () => ensureContext(),
    setVolume,
    setWeather,
    playSfx,
    stepHooves,
    getState,
    dispose,
  };
}
