const { frequency } = require('./notes');

/** @type {Map<string, Buffer>} */
const cache = new Map();

/**
 * Генерує короткий WAV-тон (синус + огинаюча).
 * @param {string} noteId
 * @param {number} durationMs
 */
function wavForNote(noteId, durationMs = 420) {
  const key = `${noteId}:${durationMs}`;
  if (cache.has(key)) return cache.get(key);

  const freq = frequency(noteId);
  const sampleRate = 44100;
  const numSamples = Math.floor((sampleRate * durationMs) / 1000);
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  const attack = 0.012;
  const release = durationMs / 1000 - 0.05;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let env = 1;
    if (t < attack) env = t / attack;
    else if (t > release) env = Math.max(0, 1 - (t - release) / 0.08);

    const sample = Math.sin(2 * Math.PI * freq * t) * 0.38 * env;
    const v = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
    buffer.writeInt16LE(v, 44 + i * 2);
  }

  cache.set(key, buffer);
  return buffer;
}

const SAMPLE_RATE = 44100;

/**
 * @param {Buffer} wav
 */
function wavPcm(wav) {
  return wav.subarray(44);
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
 * Склеює запис у один WAV з урахуванням часу натискань.
 * @param {{ noteId: string, t: number }[]} entries — t у мс від початку запису
 */
function wavFromRecording(entries) {
  if (!entries.length) return null;

  const noteMs = 360;
  const parts = entries.map((e) => ({
    startSample: Math.floor((e.t / 1000) * SAMPLE_RATE),
    pcm: wavPcm(wavForNote(e.noteId, noteMs)),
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

module.exports = { wavForNote, wavFromRecording };
