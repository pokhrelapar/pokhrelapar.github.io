/**
 * Tiny WebAudio synth for the capture mini-game: an original upbeat "go catch 'em"
 * chiptune loop plus a few sound effects. Nothing is sampled or copied; everything is
 * generated from oscillators, and it only runs while the capture arena is open.
 */
const MUTE_KEY = 'fleet-muted-v1';

let ctx: AudioContext | null = null;
let master: GainNode;
let music: GainNode;
let sfx: GainNode;
let timer: number | undefined;
let step = 0;
let nextTime = 0;
let playing = false;
let muted = false;
try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* ignore */ }

const BPM = 136;
const EIGHTH = 60 / BPM / 2;
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// Four bars of eighth notes (C, Am, F, G). Values are MIDI notes; 0 = rest.
const LEAD = [
  [79, 0, 76, 79, 84, 0, 79, 76],
  [81, 0, 84, 88, 0, 84, 81, 84],
  [77, 0, 81, 84, 89, 0, 84, 81],
  [79, 0, 83, 86, 0, 83, 79, 83],
];
const BASS = [36, 33, 41, 43];
const CHORD = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]];

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  music = ctx.createGain();
  music.gain.value = 0.55;
  music.connect(master);
  sfx = ctx.createGain();
  sfx.gain.value = 0.9;
  sfx.connect(master);
  return ctx;
}

function tone(type: OscillatorType, freq: number, t: number, dur: number, vol: number, dest: AudioNode, slideTo?: number) {
  const c = ctx!;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(t: number, dur: number, vol: number, dest: AudioNode, f0: number, f1: number) {
  const c = ctx!;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(dest);
  s.start(t);
}

function schedule() {
  const c = ctx!;
  while (nextTime < c.currentTime + 0.18) {
    const bar = Math.floor(step / 8) % 4;
    const i = step % 8;
    const t = nextTime;
    const lead = LEAD[bar][i];
    if (lead) tone('square', midi(lead), t, EIGHTH * 0.85, 0.09, music);
    // octave-down echo on the second pass for a fuller sound
    if (lead && Math.floor(step / 32) % 2 === 1) tone('triangle', midi(lead - 12), t, EIGHTH * 0.9, 0.12, music);
    // bouncy bass on every beat, chord stab on the off-beats
    if (i % 2 === 0) tone('triangle', midi(BASS[bar]), t, EIGHTH * 1.6, 0.3, music);
    if (i % 2 === 1) CHORD[bar].forEach((n) => tone('square', midi(n), t, EIGHTH * 0.5, 0.035, music));
    // light hats and a kick
    if (i % 2 === 1) noise(t, 0.04, 0.12, music, 7000, 9000);
    if (i === 0 || i === 4) tone('sine', 120, t, 0.14, 0.5, music, 45);
    step++;
    nextTime += EIGHTH;
  }
}

export const audio = {
  get muted() { return muted; },
  setMuted(m: boolean) {
    muted = m;
    try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* ignore */ }
    if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.5, ctx.currentTime, 0.05);
  },
  start() {
    const c = ensure();
    if (!c || playing) return;
    void c.resume();
    playing = true;
    step = 0;
    nextTime = c.currentTime + 0.05;
    music.gain.cancelScheduledValues(c.currentTime);
    music.gain.setValueAtTime(0.0001, c.currentTime);
    music.gain.exponentialRampToValueAtTime(0.55, c.currentTime + 0.6);
    schedule();
    timer = window.setInterval(schedule, 40);
  },
  stop() {
    if (!ctx || !playing) return;
    playing = false;
    clearInterval(timer);
    music.gain.cancelScheduledValues(ctx.currentTime);
    music.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
  },
  /** Lower the music (1 = full) while a tense moment plays. */
  duck(level: number) {
    if (ctx && playing) music.gain.setTargetAtTime(0.55 * level, ctx.currentTime, 0.08);
  },
  throw() {
    if (!ctx) return;
    noise(ctx.currentTime, 0.35, 0.35, sfx, 400, 2400);
  },
  hit() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone('sine', 220, t, 0.18, 0.7, sfx, 70);
    noise(t, 0.1, 0.4, sfx, 3000, 800);
  },
  dodge() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone('square', 660, t, 0.12, 0.18, sfx, 330);
    tone('square', 440, t + 0.1, 0.18, 0.18, sfx, 180);
  },
  bounce() {
    if (!ctx) return;
    tone('sine', 180, ctx.currentTime, 0.1, 0.5, sfx, 90);
  },
  shake() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone('square', 880, t, 0.06, 0.2, sfx);
    tone('square', 660, t + 0.08, 0.08, 0.2, sfx);
  },
  catch() {
    if (!ctx) return;
    const t = ctx.currentTime;
    tone('square', 1320, t, 0.05, 0.3, sfx);
    noise(t, 0.12, 0.3, sfx, 6000, 3000);
    // short victory fanfare (original)
    [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => tone('square', midi(n), t + 0.25 + i * 0.11, i === 6 ? 0.6 : 0.12, 0.2, sfx));
    [60, 64, 67, 72].forEach((n, i) => tone('triangle', midi(n), t + 0.25 + i * 0.19, 0.3, 0.3, sfx));
  },
};

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) void ctx.suspend();
  else if (playing) void ctx.resume();
});
