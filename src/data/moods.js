/** @typedef {{ id: string, label: string, emoji: string, query: string, desc: string }} Mood */

/** @type {Mood[]} */
const MOODS = [
  { id: 'chill', label: 'Chill', emoji: '🌙', query: 'lofi hip hop beats to relax', desc: 'Спокійний lofi для відпочинку' },
  { id: 'energy', label: 'Енергія', emoji: '⚡', query: 'workout motivation music 2024', desc: 'Заряд для тренування' },
  { id: 'sad', label: 'Сум', emoji: '🌧', query: 'sad songs playlist', desc: 'Меланхолійні треки' },
  { id: 'party', label: 'Вечірка', emoji: '🎉', query: 'dance party hits mix', desc: 'Танцювальні хіти' },
  { id: 'focus', label: 'Фокус', emoji: '🧠', query: 'deep focus study music', desc: 'Музика для концентрації' },
  { id: 'ukr', label: 'Українське', emoji: '🇺🇦', query: 'українські пісні хіти', desc: 'Українська музика' },
  { id: 'retro', label: 'Ретро', emoji: '📻', query: '80s 90s hits playlist', desc: 'Класика 80–90-х' },
  { id: 'rain', label: 'Дощ', emoji: '☔', query: 'rainy day acoustic playlist', desc: 'Акустика під дощ' },
];

/**
 * @param {string} id
 */
function getMood(id) {
  return MOODS.find((m) => m.id === id) ?? null;
}

module.exports = { MOODS, getMood };
