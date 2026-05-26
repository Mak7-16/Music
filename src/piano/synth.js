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

module.exports = { wavForNote };
