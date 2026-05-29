const { NOTE_NAMES_UA, WHITE_KEYS, BLACK_KEYS, labelUa, labelShort, noteId } = require('./notes');

/** @typedef {'notes'|'hear'|'theory'|'mixed'} QuizCategory */

/**
 * @typedef {object} QuizQuestion
 * @property {string} id
 * @property {QuizCategory} category
 * @property {string} text
 * @property {{ id: string, label: string }[]} options
 * @property {string} correctId
 * @property {string} explain
 * @property {{ noteId: string }|null} audio
 */

const ALL_NOTES = [];
for (let o = 3; o <= 5; o++) {
  for (const n of WHITE_KEYS) ALL_NOTES.push(noteId(n, o));
  for (const n of BLACK_KEYS) ALL_NOTES.push(noteId(n, o));
}

const CHORDS = [
  { id: 'c_maj', name: 'До мажор (C)', notes: ['C', 'E', 'G'], emoji: '🎹' },
  { id: 'a_min', name: 'Ля мінор (Am)', notes: ['A', 'C', 'E'], emoji: '😢' },
  { id: 'g_maj', name: 'Соль мажор (G)', notes: ['G', 'B', 'D'], emoji: '☀️' },
  { id: 'f_maj', name: 'Фа мажор (F)', notes: ['F', 'A', 'C'], emoji: '🌸' },
  { id: 'd_min', name: 'Ре мінор (Dm)', notes: ['D', 'F', 'A'], emoji: '🌙' },
  { id: 'e_min', name: 'Мі мінор (Em)', notes: ['E', 'G', 'B'], emoji: '🍃' },
];

const SCALES = {
  C: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
  G: ['G', 'A', 'B', 'C', 'D', 'E', 'Fs'],
  F: ['F', 'G', 'A', 'B', 'C', 'D', 'E'],
};

const THEORY_FACTS = [
  {
    q: 'Скільки півтонів в одній октаві?',
    a: '12',
    wrong: ['7', '8', '10'],
    explain: 'Октава = 12 півтонів (7 білих + 5 чорних клавіш на кожну октаву).',
  },
  {
    q: 'Яка нота — еталон 440 Гц?',
    a: 'Ля (A4)',
    wrong: ['До (C4)', 'Сі (B4)', 'Мі (E4)'],
    explain: 'Ля першої октави (A4) = 440 Hz — міжнародний стандарт.',
  },
  {
    q: 'Скільки білих клавіш в одній октаві?',
    a: '7',
    wrong: ['5', '8', '12'],
    explain: 'До, Ре, Мі, Фа, Соль, Ля, Сі — 7 білих клавіш.',
  },
  {
    q: 'Триада — це акорд з … нот?',
    a: '3',
    wrong: ['2', '4', '5'],
    explain: 'Триада = тоніка + терція + квінта (3 ноти).',
  },
  {
    q: 'Піанінo має клавіші двох кольорів — білі та …?',
    a: 'Чорні',
    wrong: ['Сірі', 'Червоні', 'Сині'],
    explain: 'Чорні клавіші — дієзи/бемолі між більшістю білих.',
  },
  {
    q: 'Що означає ♯ (дієз)?',
    a: 'Півтон вгору',
    wrong: ['Півтон вниз', 'Цілий тон', 'Октава'],
    explain: '♯ підвищує ноту на півтон.',
  },
  {
    q: 'Що означає ♭ (бемоль)?',
    a: 'Півтон вниз',
    wrong: ['Півтон вгору', 'Цілий тон', 'Октава'],
    explain: '♭ понижує ноту на півтон.',
  },
  {
    q: 'Гама До мажор має … дієзів?',
    a: '0',
    wrong: ['1', '2', '3'],
    explain: 'До мажор — тільки білі клавіші, без дієзів і бемолів.',
  },
  {
    q: 'Який інтервал між До і Мі (C–E)?',
    a: 'Терція (3 півт.)',
    wrong: ['Секунда', 'Квінта', 'Октава'],
    explain: 'C→D→E = 2 цілих тони = велика терція.',
  },
  {
    q: 'BPM означає…',
    a: 'Ударів на хвилину',
    wrong: ['Нот на такт', 'Октав на секунду', 'Гучність'],
    explain: 'Beats Per Minute — темп ударів метронома.',
  },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) {
  if (!arr.length) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function noteLetter(id) {
  return id.match(/^([A-G]s?)/)?.[1] || 'C';
}

function uaName(letter) {
  return NOTE_NAMES_UA[letter] || letter;
}

function buildOptions(correctLabel, wrongLabels) {
  const uniqueWrong = [...new Set(wrongLabels.filter((l) => l && l !== correctLabel))];
  while (uniqueWrong.length < 3) {
    uniqueWrong.push(`— ${uniqueWrong.length + 1}`);
  }
  const opts = shuffle([correctLabel, ...uniqueWrong.slice(0, 3)]).map((label) => ({
    id: label,
    label,
  }));
  return opts;
}

function genNoteNameUa() {
  const id = pick(ALL_NOTES);
  const letter = noteLetter(id);
  const correct = uaName(letter);
  const pool = [...WHITE_KEYS, ...BLACK_KEYS].map(uaName).filter((n) => n !== correct);
  const options = buildOptions(correct, shuffle(pool));
  return {
    id: correct,
    category: 'notes',
    text: `🎵 Як українською називається нота <b>${labelShort(id)}</b>?`,
    options,
    correctId: correct,
    explain: `${labelShort(id)} = <b>${labelUa(id)}</b>`,
    audio: null,
  };
}

function genNoteLetter() {
  const id = pick(ALL_NOTES);
  const letter = noteLetter(id);
  const correct = letter.replace('s', '♯');
  const pool = [...WHITE_KEYS, ...BLACK_KEYS]
    .map((n) => n.replace('s', '♯'))
    .filter((n) => n !== correct);
  const options = buildOptions(correct, shuffle(pool));
  return {
    id: correct,
    category: 'notes',
    text: `🎵 Яка латинська нота відповідає <b>${uaName(letter)}</b>?`,
    options,
    correctId: correct,
    explain: `${uaName(letter)} = <b>${correct}</b>`,
    audio: null,
  };
}

function genBlackOrWhite() {
  const id = pick(ALL_NOTES);
  const letter = noteLetter(id);
  const isBlack = letter.includes('s');
  const correct = isBlack ? 'Чорна' : 'Біла';
  const options = buildOptions(correct, ['Біла', 'Чорна', 'Зелена'].filter((x) => x !== correct));
  return {
    id: correct,
    category: 'notes',
    text: `🎹 Клавіша <b>${labelUa(id)}</b> — яка?`,
    options,
    correctId: correct,
    explain: `${labelUa(id)} — <b>${correct.toLowerCase()}</b> клавіша на піаніно.`,
    audio: null,
  };
}

function genHearNote() {
  const id = pick(ALL_NOTES);
  const correct = labelUa(id);
  const pool = shuffle(ALL_NOTES.filter((n) => n !== id))
    .slice(0, 8)
    .map(labelUa)
    .filter((n) => n !== correct);
  const options = buildOptions(correct, pool);
  return {
    id: correct,
    category: 'hear',
    text: '👂 <b>Слухай ноту</b> — яка це?',
    options,
    correctId: correct,
    explain: `Це була нота <b>${correct}</b> (${labelShort(id)}).`,
    audio: { noteId: id },
  };
}

function genSemitones() {
  const a = pick(ALL_NOTES);
  let b = pick(ALL_NOTES);
  while (a === b) b = pick(ALL_NOTES);

  const { frequency } = require('./notes');
  const fa = frequency(a);
  const fb = frequency(b);
  const [low, high] = fa < fb ? [a, b] : [b, a];
  const semitones = Math.round(12 * Math.log2(frequency(high) / frequency(low)));
  const correct = String(semitones);
  const wrongPool = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].filter(
    (x) => x !== correct
  );
  const options = buildOptions(correct, shuffle(wrongPool));

  return {
    id: correct,
    category: 'theory',
    text: `📏 Скільки <b>півтонів</b> від ${labelUa(low)} до ${labelUa(high)}?`,
    options,
    correctId: correct,
    explain: `Від ${labelUa(low)} до ${labelUa(high)} = <b>${semitones}</b> півтон(ів).`,
    audio: null,
  };
}

function genChordQuestion() {
  const chord = pick(CHORDS);
  const mode = Math.random() > 0.5 ? 'in' : 'not_in';
  const noteNames = chord.notes.map((n) => uaName(n));
  const outsiders = shuffle(
    ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Cs', 'Fs']
      .filter((n) => !chord.notes.includes(n))
      .map(uaName)
  );

  if (mode === 'in') {
    const correct = pick(noteNames);
    const options = buildOptions(correct, shuffle(noteNames.concat(outsiders)).filter((n) => n !== correct));
    return {
      id: correct,
      category: 'theory',
      text: `${chord.emoji} Яка нота входить в акорд <b>${chord.name}</b>?`,
      options,
      correctId: correct,
      explain: `${chord.name}: ${noteNames.join(' · ')}`,
      audio: null,
    };
  }

  const correct = pick(outsiders);
  if (!correct) return genTheoryFact();
  const options = buildOptions(
    correct,
    shuffle([...noteNames, ...outsiders.slice(1, 4)]).filter((n) => n !== correct)
  );
  return {
    id: correct,
    category: 'theory',
    text: `${chord.emoji} Яка нота <b>НЕ</b> входить в акорд ${chord.name}?`,
    options,
    correctId: correct,
    explain: `В ${chord.name} тільки: ${noteNames.join(', ')}.`,
    audio: null,
  };
}

function genScaleNext() {
  const key = pick(Object.keys(SCALES));
  const scale = SCALES[key];
  const idx = Math.floor(Math.random() * (scale.length - 1));
  const current = uaName(scale[idx]);
  const correct = uaName(scale[idx + 1]);
  const pool = shuffle(Object.values(SCALES).flat().map(uaName)).filter((n) => n !== correct);
  const options = buildOptions(correct, pool);
  return {
    id: correct,
    category: 'theory',
    text: `🎼 Гама ${key === 'C' ? 'До' : key === 'G' ? 'Соль' : 'Фа'} мажор: після <b>${current}</b> йде…?`,
    options,
    correctId: correct,
    explain: `У гамі після ${current} — <b>${correct}</b>.`,
    audio: null,
  };
}

function genHigherLower() {
  const a = pick(ALL_NOTES);
  let b = pick(ALL_NOTES);
  while (b === a) b = pick(ALL_NOTES);
  const fa = require('./notes').frequency(a);
  const fb = require('./notes').frequency(b);
  const correct = fa > fb ? labelUa(a) : labelUa(b);
  const wrongPool = shuffle(
    ALL_NOTES.map(labelUa).filter((n) => n !== correct && n !== labelUa(a) && n !== labelUa(b))
  );
  const options = buildOptions(correct, wrongPool);
  return {
    id: correct,
    category: 'theory',
    text: `🔊 Яка нота <b>вища</b>: ${labelUa(a)} чи ${labelUa(b)}?`,
    options,
    correctId: correct,
    explain: `${correct} звучить вище.`,
    audio: null,
  };
}

function genTheoryFact() {
  const fact = pick(THEORY_FACTS);
  const options = buildOptions(fact.a, fact.wrong);
  return {
    id: fact.a,
    category: 'theory',
    text: `📖 ${fact.q}`,
    options,
    correctId: fact.a,
    explain: fact.explain,
    audio: null,
  };
}

const GENERATORS = {
  notes: [genNoteNameUa, genNoteLetter, genBlackOrWhite],
  hear: [genHearNote],
  theory: [genSemitones, genChordQuestion, genScaleNext, genHigherLower, genTheoryFact],
};

/**
 * @param {QuizCategory} category
 * @returns {QuizQuestion}
 */
function generateQuestion(category) {
  let pool;
  if (category === 'mixed') {
    pool = [...GENERATORS.notes, ...GENERATORS.hear, ...GENERATORS.theory];
  } else {
    pool = GENERATORS[category] || GENERATORS.notes;
  }
  for (let attempt = 0; attempt < 8; attempt++) {
    const gen = pick(pool);
    if (!gen) break;
    try {
      const q = gen();
      if (q?.correctId && q.options?.some((o) => o.id === q.correctId)) return q;
    } catch (err) {
      console.warn('quiz gen:', err.message);
    }
  }
  return genNoteNameUa();
}

module.exports = { generateQuestion, GENERATORS };
