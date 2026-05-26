/** @typedef {{ id: string, title: string, level: string, description: string, steps: string[], hint: string }} Lesson */

/** @type {Lesson[]} */
const LESSONS = [
  {
    id: 'intro',
    title: '1. Перші три ноти',
    level: 'Початківець',
    description: 'До — Ре — Мі. Натисни клавіші по черзі.',
    steps: ['C4', 'D4', 'E4'],
    hint: 'Білі клавіші підряд зліва: C, D, E',
  },
  {
    id: 'triad_c',
    title: '2. Триада До мажор',
    level: 'Початківець',
    description: 'Акорд До мажор: До — Мі — Соль.',
    steps: ['C4', 'E4', 'G4'],
    hint: 'Пропусти одну білу між До та Мі, і між Мі та Соль',
  },
  {
    id: 'twinkle',
    title: '3. «Зіронька» (початок)',
    level: 'Середній',
    description: 'Перша фраза відомої мелодії.',
    steps: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'],
    hint: 'До-До-Соль-Соль-Ля-Ля-Соль',
  },
  {
    id: 'happy',
    title: '4. «З Днем народження»',
    level: 'Середній',
    description: 'Перші ноти привітання.',
    steps: ['C4', 'C4', 'D4', 'C4', 'F4', 'E4'],
    hint: 'До-До-Ре-До-Фа-Мі',
  },
  {
    id: 'scale_c',
    title: '5. Гама До мажор',
    level: 'Просунутий',
    description: 'Вся гама вгору від До до Сі.',
    steps: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    hint: 'Усі білі клавіші C4 → C5',
  },
];

/**
 * @param {string} id
 */
function getLesson(id) {
  return LESSONS.find((l) => l.id === id) ?? null;
}

module.exports = { LESSONS, getLesson };
