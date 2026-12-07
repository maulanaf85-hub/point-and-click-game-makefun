// All sound is synthesized with WebAudio: no audio files, no network.
// One job: every beep, chime, creak and the rain loop the game needs.

let ctx = null;
let master = null;
let muted = false;
let rainNodes = null;

export function isMuted() { return muted; }

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, vol = 0.2, when = 0, sweepTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  filter.Q.value = 1.2;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

export function playClick() { tone(660, 0.06, 'triangle', 0.12); }
export function playStep() { noiseBurst(0.05, 900, 0.07); }
export function playPickup() { tone(880, 0.12, 'sine', 0.18); tone(1318, 0.18, 'sine', 0.15, 0.07); }
export function playKeyJingle() { tone(1568, 0.08, 'triangle', 0.14); tone(2093, 0.1, 'triangle', 0.12, 0.05); tone(1760, 0.12, 'triangle', 0.1, 0.1); }
export function playCreak() { noiseBurst(0.7, 300, 0.22, 0, 90); tone(110, 0.6, 'sawtooth', 0.05, 0, 70); }
export function playSpark() { noiseBurst(0.15, 3200, 0.25); tone(2400, 0.08, 'square', 0.06); }
export function playWhoosh() { noiseBurst(1.1, 500, 0.3, 0, 2400); tone(196, 1.0, 'sine', 0.12, 0.1, 392); }
export function playLampHum() { tone(98, 1.6, 'sine', 0.07); tone(147, 1.6, 'sine', 0.05, 0.05); }
export function playWin() {
  const notes = [523, 659, 784, 1047, 1319, 1568];
  notes.forEach((f, i) => tone(f, 0.5, 'sine', 0.16, i * 0.13));
  tone(2093, 1.2, 'sine', 0.1, 0.8);
}
export function playError() { tone(220, 0.15, 'square', 0.08); tone(185, 0.2, 'square', 0.08, 0.1); }
export function playGull() { tone(1200, 0.12, 'sawtooth', 0.05, 0, 900); tone(1400, 0.14, 'sawtooth', 0.05, 0.12, 1000); }

export function startRain() {
  if (!ctx || rainNodes) return;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.045;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start();
  rainNodes = { src, gain };
}

export function setRainMuted(m) {
  if (rainNodes) rainNodes.gain.value = m ? 0 : 0.045;
}
