/** @typedef {{ id: string, title: string, emoji: string, instrument: string, steps: string[], tag: string }} Preset */

/** @type {Preset[]} */
const PRESETS = [
  {
    id: 'shark',
    title: 'Baby Shark',
    emoji: '🦈',
    instrument: 'synth',
    tag: 'Вірусний хіт',
    steps: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'],
  },
  {
    id: 'potter',
    title: 'Harry Potter',
    emoji: '⚡',
    instrument: 'strings',
    tag: 'Кіно',
    steps: ['E4', 'G4', 'F4', 'E4', 'Ds4', 'E4', 'G4', 'F4', 'E4', 'Ds4', 'D4'],
  },
  {
    id: 'pirates',
    title: 'Pirates of the Caribbean',
    emoji: '🏴‍☠️',
    instrument: 'strings',
    tag: 'Кіно',
    steps: ['A3', 'C4', 'D4', 'Ds4', 'E4', 'G4', 'A4', 'A4'],
  },
  {
    id: 'believer',
    title: 'Believer',
    emoji: '🔥',
    instrument: 'synth',
    tag: 'Pop/Rock',
    steps: ['G4', 'G4', 'F4', 'E4', 'D4', 'C4', 'B3', 'C4'],
  },
  {
    id: 'levels',
    title: 'Avicii — Levels',
    emoji: '🎧',
    instrument: 'synth',
    tag: 'EDM',
    steps: ['E4', 'G4', 'B4', 'E5', 'D5', 'B4', 'G4', 'E4'],
  },
  {
    id: 'badguy',
    title: 'bad guy',
    emoji: '🖤',
    instrument: 'bass',
    tag: 'Pop',
    steps: ['G4', 'G4', 'G4', 'G4', 'F4', 'F4', 'E4', 'E4'],
  },
  {
    id: 'ukrainian',
    title: 'Ой у лузі',
    emoji: '🇺🇦',
    instrument: 'flute',
    tag: 'Українське',
    steps: ['G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4', 'E4', 'G4', 'A4'],
  },
  {
    id: 'asitwas',
    title: 'As It Was',
    emoji: '✨',
    instrument: 'bell',
    tag: 'Pop',
    steps: ['E4', 'G4', 'B4', 'E5', 'D5', 'B4', 'G4'],
  },
  {
    id: 'rocky',
    title: 'Eye of the Tiger',
    emoji: '🐯',
    instrument: 'guitar',
    tag: 'Rock',
    steps: ['C4', 'C4', 'D4', 'E4', 'F4', 'E4', 'D4', 'C4'],
  },
  {
    id: 'meme',
    title: 'Never Gonna Give You Up',
    emoji: '🕺',
    instrument: 'synth',
    tag: 'Мем',
    steps: ['B4', 'D5', 'E5', 'F5', 'D5', 'B4', 'G4', 'A4', 'B4'],
  },
];

/**
 * @param {string} id
 */
function getPreset(id) {
  return PRESETS.find((p) => p.id === id) ?? null;
}

module.exports = { PRESETS, getPreset };
