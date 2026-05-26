const { escapeHtml } = require('../utils/format');
const { labelUa, labelShort } = require('./notes');
const { getLesson } = require('./lessons');

/**
 * @param {import('../services/pianoSession').PianoState} state
 */
function pianoScreen(state) {
  const lines = [
    '🎹 <b>Віртуальне піаніно</b>',
    `Октава: <b>${state.octave}</b> · Звук: ${state.sound ? '🔊 увімк.' : '🔇 вимк.'}`,
    '',
  ];

  if (state.mode === 'lesson' && state.lessonId) {
    const lesson = getLesson(state.lessonId);
    if (lesson) {
      lines.push(`📚 <b>${escapeHtml(lesson.title)}</b>`);
      lines.push(`<i>${escapeHtml(lesson.description)}</i>`, '');
      lines.push(progressLine(state, lesson.steps));
      lines.push('', `<i>💡 ${escapeHtml(lesson.hint)}</i>`);
    }
  } else {
    lines.push('<i>Грай вільно або обери «📚 Навчання»</i>');
    if (state.history.length > 0) {
      lines.push('', `♪ <b>Мелодія:</b> ${state.history.map(labelShort).join(' → ')}`);
    }
  }

  if (state.stats.sessions > 0) {
    lines.push(
      '',
      `📊 Уроків пройдено: <b>${state.stats.lessonsDone}</b> · Серія: <b>${state.stats.streak}</b>`
    );
  }

  return lines.join('\n');
}

/**
 * @param {import('../services/pianoSession').PianoState} state
 * @param {string[]} steps
 */
function progressLine(state, steps) {
  const parts = steps.map((noteId, i) => {
    if (i < state.step) return `✅ ${labelShort(noteId)}`;
    if (i === state.step) return `👉 <b>${labelShort(noteId)}</b>`;
    return `⬜ ${labelShort(noteId)}`;
  });
  return `Крок <b>${Math.min(state.step + 1, steps.length)}</b> / ${steps.length}\n${parts.join('  ')}`;
}

/**
 * @param {string} noteId
 */
function keyFeedback(noteId) {
  return `♪ ${labelUa(noteId)}`;
}

module.exports = { pianoScreen, keyFeedback, progressLine };
