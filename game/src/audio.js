// audio.js — synthesized WebAudio: cannon thumps, card snaps, sea wind. No files.
let ctx = null;
let master = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWind();
  } catch { /* silent is fine */ }
}

function tone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.3, freq = 800, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

function startWind() {
  // Looping filtered noise = wind over waves, very quiet.
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = last * 0.98 + (Math.random() * 2 - 1) * 0.02; data[i] = last * 3; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.16;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  card: () => { noise(0.08, 0.18, 2400); tone(520, 0.07, 'triangle', 0.08, 760); },
  hit: () => { noise(0.14, 0.35, 900); tone(140, 0.16, 'sawtooth', 0.16, 60); },
  cannon: () => { noise(0.4, 0.55, 300); tone(70, 0.45, 'sine', 0.5, 34); },
  block: () => { tone(300, 0.12, 'square', 0.1, 210); noise(0.06, 0.12, 1800); },
  hurt: () => { tone(220, 0.22, 'sawtooth', 0.2, 110); },
  coin: () => { tone(990, 0.09, 'square', 0.1); tone(1320, 0.14, 'square', 0.1, null, 0.07); },
  heal: () => { tone(523, 0.25, 'sine', 0.16); tone(784, 0.35, 'sine', 0.16, null, 0.12); },
  power: () => { tone(196, 0.4, 'triangle', 0.22, 392); tone(587, 0.3, 'sine', 0.12, null, 0.15); },
  poison: () => { tone(400, 0.3, 'sine', 0.14, 180); },
  death: () => { noise(0.5, 0.3, 500); tone(320, 0.6, 'triangle', 0.2, 55); },
  turn: () => { tone(659, 0.1, 'triangle', 0.12); tone(880, 0.14, 'triangle', 0.12, null, 0.08); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.2, null, i * 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.2, null, i * 0.18)),
  click: () => tone(700, 0.05, 'triangle', 0.08),
};
