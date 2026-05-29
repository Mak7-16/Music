const { frequency, parseNoteId } = require('./notes');

const SAMPLE_RATE = 44100;

/** @type {Map<string, Buffer>} */
const cache = new Map();

/**
 * @typedef {{ harmonics: { n: number, amp: number }[], attack: number, release: number, durationMs: number, gain: number }} ToneProfile
 */

/** @type {Record<string, ToneProfile>} */
const TONE_PROFILES = {
  piano: {
    harmonics: [
      { n: 1, amp: 1 },
      { n: 2, amp: 0.35 },
      { n: 3, amp: 0.15 },
      { n: 4, amp: 0.08 },
    ],
    attack: 0.008,
    release: 0.05,
    durationMs: 520,
    gain: 0.32,
  },
  guitar: {
    harmonics: [
      { n: 1, amp: 1 },
      { n: 2, amp: 0.4 },
      { n: 3, amp: 0.2 },
      { n: 5, amp: 0.1 },
    ],
    attack: 0.003,
    release: 0.02,
    durationMs: 380,
    gain: 0.34,
  },
  synth: {
    harmonics: [
      { n: 1, amp: 0.7 },
      { n: 2, amp: 0.5 },
      { n: 3, amp: 0.3 },
      { n: 4, amp: 0.15 },
    ],
    attack: 0.015,
    release: 0.08,
    durationMs: 450,
    gain: 0.28,
  },
  bell: {
    harmonics: [
      { n: 1, amp: 0.6 },
      { n: 2.4, amp: 0.5 },
      { n: 3.8, amp: 0.3 },
      { n: 5.2, amp: 0.15 },
    ],
    attack: 0.002,
    release: 0.12,
    durationMs: 900,
    gain: 0.3,
  },
  strings: {
    harmonics: [
      { n: 1, amp: 1 },
      { n: 2, amp: 0.45 },
      { n: 3, amp: 0.25 },
    ],
    attack: 0.08,
    release: 0.1,
    durationMs: 700,
    gain: 0.3,
  },
  flute: {
    harmonics: [
      { n: 1, amp: 1 },
      { n: 2, amp: 0.25 },
      { n: 3, amp: 0.08 },
    ],
    attack: 0.04,
    release: 0.06,
    durationMs: 480,
    gain: 0.34,
  },
  bass: {
    harmonics: [
      { n: 1, amp: 1 },
      { n: 2, amp: 0.2 },
    ],
    attack: 0.006,
    release: 0.04,
    durationMs: 420,
    gain: 0.38,
  },
};

/** @type {Record<string, string>} */
const DRUM_BY_NOTE = {
  C: 'kick',
  D: 'snare',
  E: 'hihat',
  F: 'clap',
  G: 'tom',
  A: 'openhat',
  B: 'crash',
};

/**
 * @param {number} t
 * @param {number} freq
 * @param {{ n: number, amp: number }[]} harmonics
 */
function toneSample(t, freq, harmonics) {
  let s = 0;
  for (const h of harmonics) {
    s += h.amp * Math.sin(2 * Math.PI * freq * h.n * t);
  }
  const norm = harmonics.reduce((a, h) => a + h.amp, 0) || 1;
  return s / norm;
}

/**
 * @param {string} drum
 * @param {number} durationMs
 */
function drumPcm(drum, durationMs) {
  const numSamples = Math.floor((SAMPLE_RATE * durationMs) / 1000);
  const pcm = Buffer.alloc(numSamples * 2);

  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE;
    let s = 0;

    if (drum === 'kick') {
      const f = 150 * Math.exp(-t * 18);
      s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 10);
    } else if (drum === 'snare') {
      const noise = Math.random() * 2 - 1;
      s = noise * Math.exp(-t * 22) * 0.7 + Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 14) * 0.4;
    } else if (drum === 'hihat') {
      s = (Math.random() * 2 - 1) * Math.exp(-t * 40) * 0.55;
    } else if (drum === 'clap') {
      const burst = Math.floor(t * 35) % 3 === 0 ? 1 : 0.4;
      s = (Math.random() * 2 - 1) * burst * Math.exp(-t * 18) * 0.6;
    } else if (drum === 'tom') {
      const f = 220 * Math.exp(-t * 8);
      s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 7);
    } else if (drum === 'openhat') {
      s = (Math.random() * 2 - 1) * Math.exp(-t * 12) * 0.45;
    } else if (drum === 'crash') {
      s = (Math.random() * 2 - 1) * Math.exp(-t * 5) * 0.5 + Math.sin(2 * Math.PI * 320 * t) * Math.exp(-t * 4) * 0.2;
    }

    const v = Math.max(-32768, Math.min(32767, Math.floor(s * 32767 * 0.85)));
    pcm.writeInt16LE(v, i * 2);
  }

  return pcm;
}

/**
 * @param {Buffer} pcm mono int16
 */
function encodeWav(pcm) {
  const dataSize = pcm.length;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  pcm.copy(buffer, 44);
  return buffer;
}

/**
 * @param {Buffer} pcm
 * @param {number} numSamples
 */
function pcmFromTone(noteId, profile) {
  const freq = frequency(noteId);
  const { harmonics, attack, release, durationMs, gain } = profile;
  const numSamples = Math.floor((SAMPLE_RATE * durationMs) / 1000);
  const pcm = Buffer.alloc(numSamples * 2);
  const releaseStart = durationMs / 1000 - release;

  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE;
    let env = 1;
    if (t < attack) env = t / attack;
    else if (t > releaseStart) env = Math.max(0, 1 - (t - releaseStart) / release);

    const sample = toneSample(t, freq, harmonics) * gain * env;
    const v = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
    pcm.writeInt16LE(v, i * 2);
  }

  return pcm;
}

/**
 * @param {string} noteId
 * @param {number} [durationMs]
 * @param {string} [instrumentId]
 */
function wavForNote(noteId, durationMs, instrumentId = 'piano') {
  const inst = instrumentId || 'piano';
  const key = `${inst}:${noteId}:${durationMs || 'def'}`;
  if (cache.has(key)) return cache.get(key);

  let pcm;

  if (inst === 'drums') {
    const parsed = parseNoteId(noteId);
    const drum = DRUM_BY_NOTE[parsed?.note || 'C'] || 'kick';
    pcm = drumPcm(drum, durationMs || 320);
  } else {
    const profile = { ...(TONE_PROFILES[inst] || TONE_PROFILES.piano) };
    if (durationMs) profile.durationMs = durationMs;
    pcm = pcmFromTone(noteId, profile);
  }

  const buffer = encodeWav(pcm);
  cache.set(key, buffer);
  return buffer;
}

/**
 * @param {Buffer} wav
 */
function wavPcm(wav) {
  return wav.subarray(44);
}

/**
 * @param {{ noteId: string, t: number }[]} entries
 * @param {string} [instrumentId]
 */
function wavFromRecording(entries, instrumentId = 'piano') {
  if (!entries.length) return null;

  const noteMs = instrumentId === 'drums' ? 280 : 360;
  const parts = entries.map((e) => ({
    startSample: Math.floor((e.t / 1000) * SAMPLE_RATE),
    pcm: wavPcm(wavForNote(e.noteId, noteMs, instrumentId)),
  }));

  let totalSamples = 0;
  for (const p of parts) {
    const end = p.startSample + p.pcm.length / 2;
    if (end > totalSamples) totalSamples = end;
  }
  totalSamples += Math.floor(SAMPLE_RATE * 0.2);

  const mix = Buffer.alloc(totalSamples * 2);

  for (const p of parts) {
    const offset = p.startSample * 2;
    for (let i = 0; i < p.pcm.length; i += 2) {
      const pos = offset + i;
      if (pos + 1 >= mix.length) break;
      const a = mix.readInt16LE(pos);
      const b = p.pcm.readInt16LE(i);
      mix.writeInt16LE(Math.max(-32768, Math.min(32767, a + b)), pos);
    }
  }

  return encodeWav(mix);
}

/**
 * @param {string[]} steps
 * @param {{ noteMs?: number, gapMs?: number, instrument?: string }} [opts]
 */
function wavFromMelody(steps, opts = {}) {
  const noteMs = opts.noteMs ?? 380;
  const gapMs = opts.gapMs ?? 100;
  const entries = steps.map((noteId, i) => ({
    noteId,
    t: i * (noteMs + gapMs),
  }));
  return wavFromRecording(entries, opts.instrument || 'piano');
}

/**
 * @param {number} bpm
 * @param {number} [beats]
 */
function wavMetronome(bpm, beats = 16) {
  const beatSec = 60 / bpm;
  const totalSec = beats * beatSec + 0.3;
  const numSamples = Math.floor(totalSec * SAMPLE_RATE);
  const pcm = Buffer.alloc(numSamples * 2);

  for (let b = 0; b < beats; b++) {
    const start = Math.floor(b * beatSec * SAMPLE_RATE);
    const accent = b % 4 === 0;
    const clickMs = accent ? 35 : 25;
    const clickSamples = Math.floor((clickMs / 1000) * SAMPLE_RATE);
    const clickFreq = accent ? 1200 : 880;

    for (let i = 0; i < clickSamples; i++) {
      const pos = start + i;
      if (pos >= numSamples) break;
      const t = i / SAMPLE_RATE;
      const env = Math.exp(-t * 35);
      const s = Math.sin(2 * Math.PI * clickFreq * t) * env * (accent ? 0.55 : 0.38);
      const v = Math.max(-32768, Math.min(32767, Math.floor(s * 32767)));
      pcm.writeInt16LE(v, pos * 2);
    }
  }

  return encodeWav(pcm);
}

module.exports = {
  wavForNote,
  wavFromRecording,
  wavFromMelody,
  wavMetronome,
  DRUM_BY_NOTE,
};
