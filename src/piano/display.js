const { escapeHtml } = require('../utils/format');
const { labelUa, labelShort } = require('./notes');
const { getLesson } = require('./lessons');
const { getInstrument } = require('./instruments');

/**
 * @param {import('../services/pianoSession').PianoState} state
 */
function pianoScreen(state) {
  const inst = getInstrument(state.instrument);
  const lines = [
    '🎹 <b>Віртуальне піаніно</b>',
    `Інструмент: ${inst.emoji} <b>${inst.label}</b> · Октава: <b>${state.octave}</b>`,
    `Звук: ${state.sound ? '🔊 увімк.' : '🔇 вимк.'}`,
    '',
  ];

  if (state.instrument === 'drums') {
    lines.push('<i>🥁 Режим барабанів: C=бас · D=малі · E=хай-хет · F=клап · G=том · A=хет · B=crash</i>', '');
  }

  if (state.mode === 'lesson' && state.lessonId) {
    const lesson = getLesson(state.lessonId);
    if (lesson) {
      lines.push(`📚 <b>${escapeHtml(lesson.title)}</b>`);
      lines.push(`<i>${escapeHtml(lesson.description)}</i>`, '');
      lines.push(progressLine(state, lesson.steps));
      lines.push('', `<i>💡 ${escapeHtml(lesson.hint)}</i>`);
    }
  } else {
    if (state.recording) {
      lines.push(`<b>⏺ ЗАПИС</b> — грай клавішами (${state.take.length} нот)`);
      lines.push('<i>Натисни «⏹ Стоп», потім «▶️ Слухати»</i>');
    } else {
      lines.push('<i>Вільна гра · ⏺ Запис → грай → ⏹ → ▶️ Слухати</i>');
    }
    if (state.history.length > 0) {
      const preview = state.history.map(labelShort).join(' → ');
      const tail = state.history.length > 12 ? '…' : '';
      lines.push('', `♪ <b>Ноти:</b> ${preview}${tail}`);
    }
    if (!state.recording && state.savedRecording.length > 0) {
      lines.push(
        '',
        `💾 <b>Запис:</b> ${state.savedRecording.length} нот — натисни «▶️ Слухати»`
      );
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
function keyFeedback(noteId, instrumentId = 'piano') {
  if (instrumentId === 'drums') {
    const note = noteId.match(/^([A-G]s?)/)?.[1]?.replace('s', '') || 'C';
    const names = { C: 'Бас', D: 'Малі', E: 'Хай-хет', F: 'Клап', G: 'Том', A: 'Хет', B: 'Crash' };
    return `🥁 ${names[note] || note}`;
  }
  return `♪ ${labelUa(noteId)}`;
}

module.exports = { pianoScreen, keyFeedback, progressLine };
