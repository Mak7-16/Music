/** Ноти та частоти (октава 3–5) */

const NOTE_NAMES_UA = {
  C: 'До',
  Cs: 'До♯',
  D: 'Ре',
  Ds: 'Ре♯',
  E: 'Мі',
  F: 'Фа',
  Fs: 'Фа♯',
  G: 'Соль',
  Gs: 'Соль♯',
  A: 'Ля',
  As: 'Ля♯',
  B: 'Сі',
};

/** A4 = 440 Hz */
const A4_FREQ = 440;

/**
 * @param {string} note — C, Cs, D …
 * @param {number} octave
 */
function noteId(note, octave) {
  return `${note}${octave}`;
}

/**
 * @param {string} id — напр. C4, Cs4
 */
function parseNoteId(id) {
  const m = id.match(/^([A-G]s?)(\d)$/);
  if (!m) return null;
  return { note: m[1], octave: Number(m[2]) };
}

/**
 * @param {string} id
 */
function frequency(id) {
  const p = parseNoteId(id);
  if (!p) return 440;
  const semitonesFromA4 = noteToSemitone(p.note) - 9 + (p.octave - 4) * 12;
  return A4_FREQ * 2 ** (semitonesFromA4 / 12);
}

/**
 * @param {string} note
 */
function noteToSemitone(note) {
  const map = { C: 0, Cs: 1, D: 2, Ds: 3, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, As: 10, B: 11 };
  return map[note] ?? 0;
}

/**
 * @param {string} id
 */
function labelUa(id) {
  const p = parseNoteId(id);
  if (!p) return id;
  return `${NOTE_NAMES_UA[p.note] || p.note}${p.octave}`;
}

/**
 * @param {string} id
 */
function labelShort(id) {
  const p = parseNoteId(id);
  if (!p) return id;
  const sharp = p.note.includes('s') ? '♯' : '';
  const base = p.note.replace('s', '');
  return `${base}${sharp}${p.octave}`;
}

const WHITE_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_KEYS = ['Cs', 'Ds', 'Fs', 'Gs', 'As'];

module.exports = {
  NOTE_NAMES_UA,
  noteId,
  parseNoteId,
  frequency,
  labelUa,
  labelShort,
  WHITE_KEYS,
  BLACK_KEYS,
};
