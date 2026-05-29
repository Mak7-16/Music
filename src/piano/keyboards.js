const { Markup } = require('telegraf');
const { noteId, WHITE_KEYS, BLACK_KEYS } = require('./notes');
const { LESSONS } = require('./lessons');
const { INSTRUMENTS, getInstrument } = require('./instruments');
const { PRESETS } = require('./presets');

/**
 * @param {number} octave
 * @param {import('../services/pianoSession').PianoState} state
 */
function pianoKeyboard(octave, state) {
  const o = octave;
  const isDrums = state.instrument === 'drums';
  const drumLabels = { Cs: '🥁', Ds: '🔔', Fs: '👏', Gs: '🪘', As: '💥' };

  const blackRow = BLACK_KEYS.map((n) => {
    const label = isDrums ? drumLabels[n] || '♪' : n.replace('s', '♯');
    return Markup.button.callback(label, `pk:${noteId(n, o)}`);
  });

  const drumWhite = { C: '💥', D: '🥁', E: '🔔', F: '👏', G: '🪘', A: '🎩', B: '⚡' };
  const whiteRow = WHITE_KEYS.map((n) =>
    Markup.button.callback(isDrums ? drumWhite[n] || n : n, `pk:${noteId(n, o)}`)
  );

  const inst = getInstrument(state.instrument);

  const isFree = state.mode === 'free';
  const recBtn = state.recording
    ? Markup.button.callback(`⏹ Стоп (${state.take.length})`, 'pt:rec')
    : Markup.button.callback('⏺ Запис', 'pt:rec');

  const playLabel =
    state.savedRecording.length > 0
      ? `▶️ Слухати (${state.savedRecording.length})`
      : '▶️ Слухати';

  const rows = [
    blackRow,
    whiteRow,
    [
      Markup.button.callback('◀', `po:${o - 1}`),
      Markup.button.callback(`Октава ${o}`, `po:${o}`),
      Markup.button.callback('▶', `po:${o + 1}`),
    ],
  ];

  if (isFree) {
    rows.push([recBtn, Markup.button.callback(playLabel, 'pt:play')]);
  }

  rows.push(
    [
      Markup.button.callback('◀', 'pt:inst-prev'),
      Markup.button.callback(`${inst.emoji} ${inst.label}`, 'pt:inst'),
      Markup.button.callback('▶', 'pt:inst-next'),
    ],
    [
      Markup.button.callback(state.sound ? '🔊 Звук' : '🔇 Звук', 'pt:sound'),
      Markup.button.callback('🗑 Очистити', 'pt:clear'),
    ],
    [
      Markup.button.callback('🔥 Хіти', 'hits:menu'),
      Markup.button.callback('🥁 Метроном', 'metro:menu'),
      Markup.button.callback('📚 Навчання', 'learn:menu'),
    ],
    [
      Markup.button.callback('🎵 Музика', 'menu:main'),
      Markup.button.callback('❌ Вийти', 'pt:exit'),
    ]
  );

  return Markup.inlineKeyboard(rows);
}

function learnMenuKeyboard() {
  const rows = LESSONS.map((l) => [
    Markup.button.callback(l.title, `pl:${l.id}`),
  ]);
  rows.push([
    Markup.button.callback('🎹 До піаніно', 'pt:open'),
    Markup.button.callback('◀️ Меню', 'menu:main'),
  ]);
  return Markup.inlineKeyboard(rows);
}

/**
 * @param {string} lessonId
 */
function lessonControls(lessonId) {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('🔄 Заново', `pl:${lessonId}`),
      Markup.button.callback('💡 Підказка', `lh:${lessonId}`),
    ],
    [
      Markup.button.callback('📚 Інші уроки', 'learn:menu'),
      Markup.button.callback('🎹 Вільна гра', 'pt:open'),
    ],
  ]);
}

function lessonCompleteKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('📚 Наступний урок', 'learn:menu')],
    [
      Markup.button.callback('🎹 Грати далі', 'pt:open'),
      Markup.button.callback('🎵 Музика', 'menu:main'),
    ],
  ]);
}

function instrumentKeyboard(currentId) {
  const rows = [];
  for (let i = 0; i < INSTRUMENTS.length; i += 2) {
    rows.push(
      INSTRUMENTS.slice(i, i + 2).map((inst) => {
        const mark = inst.id === currentId ? ' ✓' : '';
        return Markup.button.callback(`${inst.emoji} ${inst.label}${mark}`, `pi:${inst.id}`);
      })
    );
  }
  rows.push([
    Markup.button.callback('🎹 До клавіатури', 'pt:open'),
    Markup.button.callback('◀️ Меню', 'menu:main'),
  ]);
  return Markup.inlineKeyboard(rows);
}

function hitsKeyboard() {
  const rows = PRESETS.map((p) => [
    Markup.button.callback(`${p.emoji} ${p.title}`, `hit:play:${p.id}`),
  ]);
  rows.push([
    Markup.button.callback('🎹 Піаніно', 'pt:open'),
    Markup.button.callback('◀️ Меню', 'menu:main'),
  ]);
  return Markup.inlineKeyboard(rows);
}

function metronomeKeyboard() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('60 BPM', 'metro:60'),
      Markup.button.callback('80 BPM', 'metro:80'),
      Markup.button.callback('100 BPM', 'metro:100'),
    ],
    [
      Markup.button.callback('120 BPM', 'metro:120'),
      Markup.button.callback('140 BPM', 'metro:140'),
    ],
    [
      Markup.button.callback('🎹 Піаніно', 'pt:open'),
      Markup.button.callback('◀️ Меню', 'menu:main'),
    ],
  ]);
}

module.exports = {
  pianoKeyboard,
  learnMenuKeyboard,
  lessonControls,
  lessonCompleteKeyboard,
  instrumentKeyboard,
  hitsKeyboard,
  metronomeKeyboard,
};
