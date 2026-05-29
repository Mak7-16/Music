/** @typedef {{ id: string, title: string, emoji: string, steps: string[], difficulty: string }} Melody */

/** @type {Melody[]} */
const MELODIES = [
  {
    id: 'twinkle',
    title: '«Зіронька, зіронька»',
    emoji: '⭐',
    steps: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'],
    difficulty: 'Легко',
  },
  {
    id: 'birthday',
    title: '«З Днем народження»',
    emoji: '🎂',
    steps: ['C4', 'C4', 'D4', 'C4', 'F4', 'E4'],
    difficulty: 'Легко',
  },
  {
    id: 'mary',
    title: '«Мері мала ягнятко»',
    emoji: '🐑',
    steps: ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4'],
    difficulty: 'Легко',
  },
  {
    id: 'jingle',
    title: '«Jingle Bells»',
    emoji: '🛷',
    steps: ['E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'E4', 'G4', 'C4', 'D4', 'E4'],
    difficulty: 'Середньо',
  },
  {
    id: 'ode',
    title: '«Ода до радості»',
    emoji: '🎻',
    steps: ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4', 'C4', 'C4', 'D4', 'E4'],
    difficulty: 'Середньо',
  },
  {
    id: 'tetris',
    title: '«Тетріс»',
    emoji: '🟦',
    steps: ['E4', 'B4', 'C5', 'D5', 'C5', 'B4', 'A4', 'A4', 'C5', 'E5', 'D5', 'C5', 'B4'],
    difficulty: 'Складно',
  },
  {
    id: 'imperial',
    title: '«Імперський марш»',
    emoji: '⚔️',
    steps: ['G4', 'G4', 'G4', 'Ds4', 'As4', 'G4', 'Ds4', 'As4', 'G4'],
    difficulty: 'Складно',
  },
  {
    id: 'seven',
    title: '«Seven Nation Army»',
    emoji: '🎸',
    steps: ['E4', 'E4', 'G4', 'E4', 'Ds4', 'C4', 'B3'],
    difficulty: 'Середньо',
  },
  {
    id: 'fur',
    title: '«Für Elise»',
    emoji: '🎼',
    steps: ['E5', 'Ds5', 'E5', 'Ds5', 'E5', 'B4', 'D4', 'C4', 'A4'],
    difficulty: 'Складно',
  },
  {
    id: 'mario',
    title: '«Super Mario»',
    emoji: '🍄',
    steps: ['E5', 'E5', 'E5', 'C5', 'E5', 'G5', 'G4'],
    difficulty: 'Середньо',
  },
];

/**
 * @param {string} id
 */
function getMelody(id) {
  return MELODIES.find((m) => m.id === id) ?? null;
}

/**
 * @param {string} [excludeId]
 */
function randomMelody(excludeId) {
  const pool = excludeId ? MELODIES.filter((m) => m.id !== excludeId) : MELODIES;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * @param {Melody} correct
 * @param {number} count
 */
function wrongOptions(correct, count = 3) {
  const others = MELODIES.filter((m) => m.id !== correct.id);
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * @param {Melody} correct
 */
function buildOptions(correct) {
  const wrong = wrongOptions(correct, 3);
  const all = [correct, ...wrong].sort(() => Math.random() - 0.5);
  return all.map((m) => ({ id: m.id, title: m.title, emoji: m.emoji }));
}

module.exports = { MELODIES, getMelody, randomMelody, buildOptions };
