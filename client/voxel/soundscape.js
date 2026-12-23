// One effects bus. There is no score, weather loop or independent audio in games.
export function createCityAudio() {
  let ctx, master, noise, motor, motorGain;
  let muted = false, volume = .42, stride = 0, foot = 1;
  const audible = () => !muted && volume > 0 && !globalThis.document?.hidden;
  function ensureStarted() {
    if (!audible()) return false;
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = volume;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .35), ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i=0; i<data.length; i++) data[i] = Math.random()*2-1;
      }
      if (ctx.state === "suspended") ctx.resume().catch(()=>{});
      return true;
    } catch { return false; }
  }
  function pulse(from, to, seconds, amplitude, delay=0, mode="sine") {
    const time = ctx.currentTime + delay;
    const gain = ctx.createGain();
    const source = mode === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
    let pitch;
    if (mode === "noise") {
      source.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.value = .65;
      source.connect(filter);
      filter.connect(gain);
      pitch = filter.frequency;
    } else {
      source.type = mode;
      pitch = source.frequency;
      source.connect(gain);
    }
    pitch.setValueAtTime(from, time);
    pitch.exponentialRampToValueAtTime(to, time+seconds);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(amplitude, time+.005);
    gain.gain.exponentialRampToValueAtTime(.0001, time+seconds);
    gain.connect(master);
    source.start(time);
    source.stop(time+seconds+.002);
  }
  const effects = new Set(["step","jump","land","car_horn","door","menu"]);
  function playSfx(kind) {
    if (!effects.has(kind) || !audible() || !ensureStarted()) return;
    switch (kind) {
      case "menu": pulse(910,530,.055,.085); break;
      case "door":
        pulse(1850,550,.08,.26,0,"noise");
        pulse(180,74,.17,.2,.045);
        pulse(900,290,.16,.27,.047,"noise");
        break;
      case "jump":
        pulse(430,2900,.22,.28,0,"noise");
        pulse(125,68,.085,.13);
        break;
      case "land":
        pulse(144,54,.18,.24);
        pulse(1300,330,.18,.33,0,"noise");
        break;
      case "step":
        foot *= -1;
        pulse(128+foot*9,61,.115,.15);
        pulse(1300+foot*220,450,.125,.21,.013,"noise");
        break;
      case "car_horn":
        pulse(344,341,.28,.095,0,"triangle");
        pulse(422,416,.26,.075,0,"triangle");
        break;
    }
  }
  function stopMotor() {
    if (!motor) return;
    motorGain.gain.setTargetAtTime(0,ctx.currentTime,.028);
    motor.stop(ctx.currentTime+.15);
    motor = null;
  }
  function motion(speed, dt, driving, airborne) {
    if (!audible() || !ctx || ctx.state !== "running" || speed < .45 || airborne) {
      stride = 0;
      stopMotor();
      return;
    }
    if (!driving) {
      stopMotor();
      stride += Math.min(.1,dt)*Math.min(4.1,1.18+speed*.31);
      if (stride >= 1) { stride -= 1; playSfx("step"); }
      return;
    }
    stride = 0;
    if (!motor) {
      // Four slightly different combustion pulses, low-passed to remove harsh edges.
      const wave = ctx.createBuffer(1,Math.round(ctx.sampleRate*.1),ctx.sampleRate);
      const data = wave.getChannelData(0);
      for (let i=0; i<data.length; i++) {
        const phase = 4*i/data.length;
        const x = phase%1;
        data[i] = Math.exp(-3*x)*(Math.sin(6.283*x)+.4*Math.sin(18.85*x)+.17*Math.random())*[1,.85,.92,.8][Math.floor(phase)];
      }
      motor = ctx.createBufferSource();
      motor.buffer = wave;
      motor.loop = true;
      motorGain = ctx.createGain();
      motorGain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.frequency.value = 430;
      motor.connect(filter);
      filter.connect(motorGain);
      motorGain.connect(master);
      motor.start();
    }
    const rpm = Math.min(1,speed/19.5);
    motor.playbackRate.setTargetAtTime(1.1+rpm*2.15,ctx.currentTime,.105);
    motorGain.gain.setTargetAtTime(.18+rpm*.22,ctx.currentTime,.08);
  }
  function sync() {
    if (!audible()) stopMotor();
    if (master) master.gain.setTargetAtTime(audible()?volume:0,ctx.currentTime,.014);
    globalThis.document?.dispatchEvent(new Event("city-audio-change"));
    return getState();
  }
  const getState = () => ({started:Boolean(ctx),muted,volume});
  return {ensureStarted, playSfx, motion, getState, isMuted:()=>muted,
    setMuted(value) { muted=Boolean(value); if (!muted) ensureStarted(); return sync(); },
    setVolume(value) { if (Number.isFinite(value)) volume=Math.min(1,Math.max(0,value)); return sync(); },
    sync,
    dispose(){ stopMotor(); ctx?.close().catch(()=>{}); ctx=master=noise=null; }
  };
}
export const cityAudio = createCityAudio();
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", cityAudio.sync);
  document.addEventListener("pointerdown", cityAudio.ensureStarted, {once:true});
  document.addEventListener("keydown", cityAudio.ensureStarted, {once:true});
  document.addEventListener("click", event => {
    const button = event.target.closest?.("button");
    if (button && !button.matches('[data-folio-action="enter-building"],[data-room],.city-audio,#cam-audio-btn,#rw-audio-toggle,#drive-horn,#interact-prompt')) {
      cityAudio.playSfx("menu");
    }
  }, true);
}
