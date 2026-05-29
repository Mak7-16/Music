/** @typedef {{ id: string, emoji: string, label: string, type: 'tone'|'drum' }} Instrument */

/** @type {Instrument[]} */
const INSTRUMENTS = [
  { id: 'piano', emoji: '🎹', label: 'Піаніно', type: 'tone' },
  { id: 'guitar', emoji: '🎸', label: 'Гітара', type: 'tone' },
  { id: 'synth', emoji: '🎛', label: 'Синт', type: 'tone' },
  { id: 'bell', emoji: '🔔', label: 'Дзвін', type: 'tone' },
  { id: 'strings', emoji: '🎻', label: 'Струни', type: 'tone' },
  { id: 'flute', emoji: '🪈', label: 'Флейта', type: 'tone' },
  { id: 'bass', emoji: '🎵', label: 'Бас', type: 'tone' },
  { id: 'drums', emoji: '🥁', label: 'Барабани', type: 'drum' },
];

/**
 * @param {string} id
 */
function getInstrument(id) {
  return INSTRUMENTS.find((i) => i.id === id) ?? INSTRUMENTS[0];
}

/**
 * @param {string} currentId
 */
function nextInstrument(currentId) {
  const idx = INSTRUMENTS.findIndex((i) => i.id === currentId);
  return INSTRUMENTS[(idx + 1) % INSTRUMENTS.length].id;
}

/**
 * @param {string} currentId
 */
function prevInstrument(currentId) {
  const idx = INSTRUMENTS.findIndex((i) => i.id === currentId);
  return INSTRUMENTS[(idx - 1 + INSTRUMENTS.length) % INSTRUMENTS.length].id;
}

module.exports = { INSTRUMENTS, getInstrument, nextInstrument, prevInstrument };
