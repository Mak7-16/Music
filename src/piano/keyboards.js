const { Markup } = require('telegraf');
const { noteId, WHITE_KEYS, BLACK_KEYS } = require('./notes');
const { LESSONS } = require('./lessons');

/**
 * @param {number} octave
 * @param {import('../services/pianoSession').PianoState} state
 */
function pianoKeyboard(octave, state) {
  const o = octave;
  const blackRow = BLACK_KEYS.map((n) => {
    const label = n.replace('s', '♯');
    return Markup.button.callback(label, `pk:${noteId(n, o)}`);
  });

  const whiteRow = WHITE_KEYS.map((n) =>
    Markup.button.callback(n, `pk:${noteId(n, o)}`)
  );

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
      Markup.button.callback('📚 Навчання', 'learn:menu'),
      Markup.button.callback(state.sound ? '🔊 Звук' : '🔇 Звук', 'pt:sound'),
      Markup.button.callback('🗑 Очистити', 'pt:clear'),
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

module.exports = {
  pianoKeyboard,
  learnMenuKeyboard,
  lessonControls,
  lessonCompleteKeyboard,
};
