/* Emberwick Light — sound.
   One job: every sound the game makes, synthesized with WebAudio.
   No audio files, no network: each effect is a few oscillators and noise. */
'use strict';

let elAudioCtx = null;

function elAudio() {
  if (!elAudioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      elAudioCtx = new AC();
    } catch (e) {
      elAudioCtx = null;
    }
  }
  if (elAudioCtx && elAudioCtx.state === 'suspended') elAudioCtx.resume();
  return elAudioCtx;
}

function elTone(freq, dur, type, gain, when) {
  if (EL_STATE.muted) return;
  const ctx = elAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function elNoise(dur, gain, filterFreq, when) {
  if (EL_STATE.muted) return;
  const ctx = elAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + (when || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq || 1200, t0);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain || 0.1, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start(t0);
}

/* Named effects, one per game event. */
function elSound(name) {
  if (EL_STATE.muted) return;
  switch (name) {
    case 'click':
      elTone(660, 0.07, 'triangle', 0.08);
      break;
    case 'pickup':
      elTone(523, 0.12, 'sine', 0.12);
      elTone(784, 0.18, 'sine', 0.12, 0.09);
      break;
    case 'door':
      elNoise(0.5, 0.14, 400);
      elTone(98, 0.4, 'sawtooth', 0.05);
      break;
    case 'ignite':
      elNoise(0.9, 0.16, 2400);
      elTone(196, 0.5, 'sine', 0.1, 0.15);
      elTone(294, 0.6, 'sine', 0.08, 0.3);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => elTone(f, 0.35, 'sine', 0.12, i * 0.13));
      break;
    case 'error':
      elTone(220, 0.15, 'square', 0.05);
      break;
    default:
      break;
  }
}
