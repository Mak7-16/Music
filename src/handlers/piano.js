const pianoSession = require('../services/pianoSession');
const { pianoScreen, keyFeedback } = require('../piano/display');
const {
  pianoKeyboard,
  learnMenuKeyboard,
  lessonControls,
  lessonCompleteKeyboard,
} = require('../piano/keyboards');
const { getLesson } = require('../piano/lessons');
const { wavForNote } = require('../piano/synth');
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
  const keyboard = pianoKeyboard(state.octave, { sound: state.sound });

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

  await ctx.answerCbQuery(keyFeedback(noteId));

  if (state.sound && state.mode !== 'lesson') {
    try {
      const buffer = wavForNote(noteId);
      await ctx.replyWithAudio(
        { source: buffer, filename: `${noteId}.wav` },
        {
          title: labelUa(noteId),
          performer: 'FSFF Piano',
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
          const buffer = wavForNote(noteId);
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

  bot.action('pt:clear', async (ctx) => {
    pianoSession.clearHistory(ctx.chat.id);
    await ctx.answerCbQuery('Мелодію очищено');
    await showPiano(ctx, true);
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
