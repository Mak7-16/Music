const pianoSession = require('../services/pianoSession');
const { pianoScreen, keyFeedback } = require('../piano/display');
const {
  pianoKeyboard,
  learnMenuKeyboard,
  lessonControls,
  lessonCompleteKeyboard,
  instrumentKeyboard,
  hitsKeyboard,
  metronomeKeyboard,
} = require('../piano/keyboards');
const { getLesson } = require('../piano/lessons');
const { getInstrument } = require('../piano/instruments');
const { getPreset } = require('../piano/presets');
const { wavForNote, wavFromRecording, wavFromMelody, wavMetronome } = require('../piano/synth');
const { labelUa } = require('../piano/notes');
const { escapeHtml } = require('../utils/format');
const { mainMenu } = require('../utils/keyboards');

const LEARN_INTRO = `📚 <b>Режим навчання</b>

Обери урок — бот покаже ноти, а ти повторюй на клавіші.
Правильні ноти підсвічуються ✅, поточна — 👉

<b>Рівні:</b> від перших трьох нот до повної гами.`;

/**
 * @param {import('telegraf').Context} ctx
 * @param {boolean} [edit]
 */
async function showPiano(ctx, edit = false) {
  const chatId = ctx.chat.id;
  pianoSession.activate(chatId);
  const state = pianoSession.get(chatId);
  const text = pianoScreen(state);
  const keyboard = pianoKeyboard(state.octave, state);

  if (edit && state.uiMessageId) {
    try {
      await ctx.telegram.editMessageText(chatId, state.uiMessageId, undefined, text, {
        parse_mode: 'HTML',
        ...keyboard,
      });
      return;
    } catch {
      /* нове повідомлення */
    }
  }

  const msg = await ctx.reply(text, { parse_mode: 'HTML', ...keyboard });
  state.uiMessageId = msg.message_id;
}

/**
 * @param {import('telegraf').Context} ctx
 */
async function showLearnMenu(ctx, edit = false) {
  const text = LEARN_INTRO;
  const keyboard = learnMenuKeyboard();
  if (edit) {
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...keyboard });
      return;
    } catch {
      /* fallthrough */
    }
  }
  await ctx.reply(text, { parse_mode: 'HTML', ...keyboard });
}

/**
 * @param {import('telegraf').Context} ctx
 * @param {string} noteId
 */
async function handleKeyPress(ctx, noteId) {
  const chatId = ctx.chat.id;
  const state = pianoSession.get(chatId);

  if (!state.active) {
    pianoSession.activate(chatId);
  }

  await ctx.answerCbQuery(keyFeedback(noteId, state.instrument));

  if (state.mode === 'free' && state.recording) {
    const added = pianoSession.addRecordedNote(chatId, noteId);
    if (!added && state.take.length >= 48) {
      await ctx.reply('⏹ Ліміт запису (48 нот). Натисни «Стоп» і прослухай.');
    }
    await showPiano(ctx, true);
    return;
  }

  if (state.sound && state.mode !== 'lesson') {
    try {
      const inst = getInstrument(state.instrument);
      const buffer = wavForNote(noteId, undefined, state.instrument);
      await ctx.replyWithAudio(
        { source: buffer, filename: `${noteId}.wav` },
        {
          title: labelUa(noteId),
          performer: `FSFF ${inst.label}`,
          duration: 1,
          disable_notification: true,
        }
      );
    } catch (err) {
      console.warn('piano audio:', err.message);
    }
  }

  if (state.mode === 'lesson' && state.lessonId) {
    const lesson = getLesson(state.lessonId);
    if (!lesson) return;

    const expected = lesson.steps[state.step];
    if (noteId === expected) {
      if (state.sound) {
        try {
          const buffer = wavForNote(noteId, undefined, state.instrument);
          await ctx.replyWithAudio(
            { source: buffer, filename: `${noteId}.wav` },
            { title: labelUa(noteId), duration: 1, disable_notification: true }
          );
        } catch {
          /* ignore */
        }
      }
      state.step += 1;
      if (state.step >= lesson.steps.length) {
        pianoSession.completeLesson(chatId);
        const doneText = `🎉 <b>Урок завершено!</b>\n\n${escapeHtml(lesson.title)}\n\nУсі ноти зіграно правильно. Так тримати!`;
        await ctx.reply(doneText, {
          parse_mode: 'HTML',
          ...lessonCompleteKeyboard(),
        });
        await showPiano(ctx, true);
        return;
      }
      await ctx.reply(`✅ Правильно! Далі: <b>${labelUa(lesson.steps[state.step])}</b>`, {
        parse_mode: 'HTML',
        ...lessonControls(state.lessonId),
      });
    } else {
      pianoSession.resetStreak(chatId);
      await ctx.reply(
        `❌ Очікувалось <b>${labelUa(expected)}</b>, ти натиснув <b>${labelUa(noteId)}</b>\nСпробуй ще!`,
        { parse_mode: 'HTML', ...lessonControls(state.lessonId) }
      );
    }
    await showPiano(ctx, true);
    return;
  }

  pianoSession.pushHistory(chatId, noteId);
  await showPiano(ctx, true);
}

function registerPianoHandlers(bot) {
  bot.command('piano', async (ctx) => {
    await showPiano(ctx);
  });

  bot.command('learn', async (ctx) => {
    await showLearnMenu(ctx);
  });

  bot.command('music', async (ctx) => {
    pianoSession.deactivate(ctx.chat.id);
    await ctx.reply('🎵 Режим музики. Напиши пісню або /play', mainMenu());
  });

  bot.action('pt:open', async (ctx) => {
    await ctx.answerCbQuery();
    await showPiano(ctx, Boolean(ctx.callbackQuery.message));
  });

  bot.action('pt:exit', async (ctx) => {
    pianoSession.deactivate(ctx.chat.id);
    await ctx.answerCbQuery('До зустрічі!');
    await ctx.reply('🎹 Режим піаніно вимкнено.', mainMenu());
  });

  bot.action('pt:sound', async (ctx) => {
    const on = pianoSession.toggleSound(ctx.chat.id);
    await ctx.answerCbQuery(on ? '🔊 Звук увімкнено' : '🔇 Звук вимкнено');
    await showPiano(ctx, true);
  });

  bot.action('pt:inst', async (ctx) => {
    await ctx.answerCbQuery();
    const state = pianoSession.get(ctx.chat.id);
    const text = '🎸 <b>Обери інструмент</b>\n\nКожен має свій тембр — гітара, синт, струни, барабани та інші:';
    try {
      await ctx.editMessageText(text, {
        parse_mode: 'HTML',
        ...instrumentKeyboard(state.instrument),
      });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...instrumentKeyboard(state.instrument) });
    }
  });

  bot.action(/^pi:([\w_]+)$/, async (ctx) => {
    const id = ctx.match[1];
    const inst = getInstrument(id);
    pianoSession.setInstrument(ctx.chat.id, id);
    await ctx.answerCbQuery(`${inst.emoji} ${inst.label}`);
    await showPiano(ctx, Boolean(ctx.callbackQuery.message));
  });

  bot.action('pt:inst-next', async (ctx) => {
    const id = pianoSession.cycleInstrument(ctx.chat.id);
    const inst = getInstrument(id);
    await ctx.answerCbQuery(`${inst.emoji} ${inst.label}`);
    await showPiano(ctx, true);
  });

  bot.action('pt:inst-prev', async (ctx) => {
    const id = pianoSession.cycleInstrumentPrev(ctx.chat.id);
    const inst = getInstrument(id);
    await ctx.answerCbQuery(`${inst.emoji} ${inst.label}`);
    await showPiano(ctx, true);
  });

  bot.command('instrument', async (ctx) => {
    pianoSession.activate(ctx.chat.id);
    const state = pianoSession.get(ctx.chat.id);
    await ctx.reply('🎸 <b>Обери інструмент</b>\n\n◀ ▶ на клавіатурі — швидка зміна', {
      parse_mode: 'HTML',
      ...instrumentKeyboard(state.instrument),
    });
  });

  bot.command('inst', async (ctx) => {
    pianoSession.activate(ctx.chat.id);
    const state = pianoSession.get(ctx.chat.id);
    await ctx.reply('🎸 <b>Обери інструмент</b>\n\n◀ ▶ на клавіатурі — швидка зміна', {
      parse_mode: 'HTML',
      ...instrumentKeyboard(state.instrument),
    });
  });

  bot.command('hits', async (ctx) => {
    await ctx.reply(
      '🔥 <b>Популярні хіти</b>\n\nОбери мелодію — бот програє її обраним інструментом:',
      { parse_mode: 'HTML', ...hitsKeyboard() }
    );
  });

  bot.action('hits:menu', async (ctx) => {
    await ctx.answerCbQuery();
    const text = '🔥 <b>Популярні хіти</b>\n\nBaby Shark, Harry Potter, Believer, Ой у лузі та інші:';
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...hitsKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...hitsKeyboard() });
    }
  });

  bot.action(/^hit:play:([\w_]+)$/, async (ctx) => {
    const preset = getPreset(ctx.match[1]);
    if (!preset) {
      await ctx.answerCbQuery('Хіт не знайдено');
      return;
    }

    await ctx.answerCbQuery(`▶️ ${preset.title}`);

    try {
      const userInst = pianoSession.get(ctx.chat.id).instrument;
      const instId = userInst && userInst !== 'drums' ? userInst : preset.instrument;
      const inst = getInstrument(instId);
      const buffer = wavFromMelody(preset.steps, { instrument: instId });
      const duration = Math.ceil((preset.steps.length * 480 + 500) / 1000);

      await ctx.replyWithAudio(
        { source: buffer, filename: `${preset.id}.wav` },
        {
          title: preset.title,
          performer: `FSFF ${inst.label}`,
          duration: Math.max(2, duration),
          caption: `${preset.emoji} <b>${escapeHtml(preset.title)}</b> · <i>${escapeHtml(preset.tag)}</i>`,
          parse_mode: 'HTML',
          ...hitsKeyboard(),
        }
      );
    } catch (err) {
      console.error('hit play:', err);
      await ctx.reply('❌ Не вдалося програти хіт.');
    }
  });

  bot.command('metronome', async (ctx) => {
    await ctx.reply(
      '🥁 <b>Метроном</b>\n\nОбери темп (BPM) — отримаєш аудіо з ритмом для гри:',
      { parse_mode: 'HTML', ...metronomeKeyboard() }
    );
  });

  bot.action('metro:menu', async (ctx) => {
    await ctx.answerCbQuery();
    const text = '🥁 <b>Метроном</b>\n\nОбери темп (BPM):';
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...metronomeKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...metronomeKeyboard() });
    }
  });

  bot.action(/^metro:(\d+)$/, async (ctx) => {
    const bpm = Number(ctx.match[1]);
    await ctx.answerCbQuery(`🥁 ${bpm} BPM`);

    try {
      const buffer = wavMetronome(bpm);
      const duration = Math.ceil((16 * 60) / bpm + 1);
      await ctx.replyWithAudio(
        { source: buffer, filename: `metro-${bpm}.wav` },
        {
          title: `Метроном ${bpm}`,
          performer: 'FSFF Beat',
          duration: Math.max(4, duration),
          caption: `🥁 <b>${bpm} BPM</b> · 16 ударів (4 такти)\n<i>Грай у такт!</i>`,
          parse_mode: 'HTML',
          ...metronomeKeyboard(),
        }
      );
    } catch (err) {
      console.error('metronome:', err);
      await ctx.reply('❌ Помилка метронома.');
    }
  });

  bot.action('menu:hits', async (ctx) => {
    await ctx.answerCbQuery();
    const text = '🔥 <b>Популярні хіти</b>\n\nОбери мелодію:';
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...hitsKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...hitsKeyboard() });
    }
  });

  bot.action('pt:clear', async (ctx) => {
    pianoSession.clearHistory(ctx.chat.id);
    await ctx.answerCbQuery('Запис і ноти очищено');
    await showPiano(ctx, true);
  });

  bot.action('pt:rec', async (ctx) => {
    const chatId = ctx.chat.id;
    const state = pianoSession.get(chatId);
    if (state.mode !== 'free') {
      await ctx.answerCbQuery('Запис лише у вільній грі', { show_alert: true });
      return;
    }

    if (state.recording) {
      const count = pianoSession.stopRecording(chatId);
      await ctx.answerCbQuery(count ? `💾 Збережено: ${count} нот` : 'Запис порожній');
      if (count > 0) {
        await ctx.reply(
          `💾 <b>Запис готовий</b> — ${count} нот.\nНатисни <b>▶️ Слухати</b>, щоб прослухати мелодію.`,
          { parse_mode: 'HTML' }
        );
      }
    } else {
      pianoSession.startRecording(chatId);
      await ctx.answerCbQuery('⏺ Запис розпочато — грай!');
    }
    await showPiano(ctx, true);
  });

  bot.action('pt:play', async (ctx) => {
    const chatId = ctx.chat.id;
    const state = pianoSession.get(chatId);
    const rec = state.savedRecording;

    if (!rec.length) {
      await ctx.answerCbQuery('Спочатку зроби запис (⏺ Запис)', { show_alert: true });
      return;
    }

    await ctx.answerCbQuery('▶️ Програю запис…');

    try {
      const inst = getInstrument(state.instrument);
      const buffer = wavFromRecording(rec, state.instrument);
      if (!buffer) {
        await ctx.reply('❌ Не вдалося зібрати мелодію.');
        return;
      }
      const duration = Math.ceil(
        (rec[rec.length - 1].t + 500) / 1000
      );
      await ctx.replyWithAudio(
        { source: buffer, filename: 'my-recording.wav' },
        {
          title: 'Мій запис',
          performer: `FSFF ${inst.label}`,
          duration: Math.max(1, duration),
          ...mainMenu(),
        }
      );
    } catch (err) {
      console.error('playback:', err);
      await ctx.reply('❌ Помилка відтворення запису.');
    }
  });

  bot.action('learn:menu', async (ctx) => {
    await ctx.answerCbQuery();
    await showLearnMenu(ctx, Boolean(ctx.callbackQuery.message));
  });

  bot.action(/^pl:([\w_]+)$/, async (ctx) => {
    const lessonId = ctx.match[1];
    const lesson = getLesson(lessonId);
    await ctx.answerCbQuery();
    if (!lesson) {
      await ctx.reply('Урок не знайдено.', learnMenuKeyboard());
      return;
    }
    pianoSession.startLesson(ctx.chat.id, lessonId);
    await ctx.reply(
      `📖 <b>${escapeHtml(lesson.title)}</b>\n<i>${escapeHtml(lesson.level)}</i>\n\n${escapeHtml(lesson.description)}\n\nПерша нота: <b>${labelUa(lesson.steps[0])}</b>`,
      { parse_mode: 'HTML', ...lessonControls(lessonId) }
    );
    await showPiano(ctx);
  });

  bot.action(/^lh:([\w_]+)$/, async (ctx) => {
    const lesson = getLesson(ctx.match[1]);
    await ctx.answerCbQuery();
    if (lesson) {
      await ctx.reply(`💡 <i>${escapeHtml(lesson.hint)}</i>`, { parse_mode: 'HTML' });
    }
  });

  bot.action(/^po:(\d)$/, async (ctx) => {
    const octave = Number(ctx.match[1]);
    pianoSession.setOctave(ctx.chat.id, octave);
    await ctx.answerCbQuery(`Октава ${pianoSession.get(ctx.chat.id).octave}`);
    await showPiano(ctx, true);
  });

  bot.action(/^pk:([A-G](?:s)?\d)$/, async (ctx) => {
    await handleKeyPress(ctx, ctx.match[1]);
  });

  bot.action('menu:piano', async (ctx) => {
    await ctx.answerCbQuery();
    await showPiano(ctx, Boolean(ctx.callbackQuery.message));
  });

  bot.action('menu:learn', async (ctx) => {
    await ctx.answerCbQuery();
    await showLearnMenu(ctx, Boolean(ctx.callbackQuery.message));
  });
}

module.exports = { registerPianoHandlers, showPiano, showLearnMenu };
