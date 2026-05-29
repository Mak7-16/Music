const { Markup } = require('telegraf');
const gameSession = require('../services/gameSession');
const pianoSession = require('../services/pianoSession');
const { randomMelody, getMelody, buildOptions } = require('../piano/melodies');
const { EMOJI_SONGS, randomEmojiSong, getEmojiSong, buildEmojiOptions } = require('../data/emojiSongs');
const { wavFromMelody, wavForNote } = require('../piano/synth');
const { generateQuestion } = require('../piano/quiz');
const { escapeHtml } = require('../utils/format');
const { mainMenu } = require('../utils/keyboards');

function gameHubKeyboard() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('🎹 Мелодія', 'gm:menu'),
      Markup.button.callback('😀 Емодзі', 'ge:menu'),
    ],
    [Markup.button.callback('📖 Опитування про ноти', 'gq:menu')],
    [Markup.button.callback('◀️ Меню', 'menu:main')],
  ]);
}

function melodyMenuKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('▶️ Нова мелодія', 'gm:round')],
    [
      Markup.button.callback('◀️ Ігри', 'menu:game'),
      Markup.button.callback('🏠 Меню', 'menu:main'),
    ],
  ]);
}

function emojiMenuKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('▶️ Нова загадка', 'ge:round')],
    [
      Markup.button.callback('◀️ Ігри', 'menu:game'),
      Markup.button.callback('🏠 Меню', 'menu:main'),
    ],
  ]);
}

function quizCategoryKeyboard() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('▶️ Почати опитування', 'gq:round:mixed')],
    [
      Markup.button.callback('🎵 Ноти', 'gq:cat:notes'),
      Markup.button.callback('👂 На слух', 'gq:cat:hear'),
    ],
    [
      Markup.button.callback('🎼 Теорія', 'gq:cat:theory'),
      Markup.button.callback('🎲 Змішано', 'gq:cat:mixed'),
    ],
    [
      Markup.button.callback('◀️ Меню', 'menu:main'),
      Markup.button.callback('🎯 Ігри', 'menu:game'),
    ],
  ]);
}

function quizMenuKeyboard(category = 'mixed') {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('▶️ Ще питання', `gq:round:${category}`),
      Markup.button.callback('📖 Опитування', 'menu:quiz'),
    ],
    [
      Markup.button.callback('📂 Категорії', 'gq:menu'),
      Markup.button.callback('🏠 Меню', 'menu:main'),
    ],
  ]);
}

/**
 * @param {{ id: string, label: string }[]} options
 */
function quizAnswerKeyboard(options, category = 'mixed') {
  const rows = options.map((o, i) => [
    Markup.button.callback(truncateTitle(o.label, 42), `gq:pick:${i}`),
  ]);
  rows.push([
    Markup.button.callback('⏭ Пропустити', 'gq:skip'),
    Markup.button.callback('🏠 Меню', 'menu:main'),
  ]);
  return Markup.inlineKeyboard(rows);
}

/**
 * @param {{ id: string, title: string, emoji?: string }[]} options
 * @param {'gm'|'ge'} prefix
 */
function answerKeyboard(options, prefix) {
  const rows = options.map((o) => {
    const label =
      prefix === 'ge'
        ? truncateTitle(o.title, 40)
        : `${o.emoji || '🎵'} ${truncateTitle(o.title, 34)}`;
    return [Markup.button.callback(label, `${prefix}:pick:${o.id}`)];
  });
  rows.push([Markup.button.callback('⏭ Пропустити', `${prefix}:skip`)]);
  return Markup.inlineKeyboard(rows);
}

function truncateTitle(text, max) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

function statsLine(state) {
  return `🏆 <b>${state.score}</b> очок · ✅ ${state.correct}/${state.rounds} · 🔥 серія: <b>${state.streak}</b> (рекорд: ${state.bestStreak})`;
}

const GAME_HUB = `🎯 <b>Музичні ігри</b>

Обери режим:

🎹 <b>Вгадай мелодію</b> — слухай ноти, обирай пісню
😀 <b>Вгадай по емодзі</b> — ${EMOJI_SONGS.length} пісень
📖 <b>Опитування</b> — ноти, інтервали, акорди, гами

+10 очок · бонус за серію`;

const QUIZ_INTRO = `📖 <b>Опитування про музику</b>

Тести з теорії — для новачків і не тільки:

🎵 <b>Ноти</b> — назви, клавіші, латинські літери
👂 <b>На слух</b> — впізнай ноту за звуком
🎼 <b>Теорія</b> — півтони, акорди, гами, факти
🎲 <b>Змішано</b> — все разом

Обери категорію — питання зʼявиться одразу 👇`;

const MELODY_INTRO = `🎹 <b>Вгадай мелодію!</b>

Бот програє коротку мелодію — обери правильну назву з 4 варіантів.`;

const EMOJI_INTRO = `😀 <b>Вгадай пісню по емодзі!</b>

Бот показує емодзі-підказку — вгадай пісню з 4 варіантів.

📚 База: <b>${EMOJI_SONGS.length} пісень</b> — pop, rock, k-pop, українське, меми…`;

/**
 * @param {import('telegraf').Context} ctx
 */
async function startMelodyRound(ctx) {
  const chatId = ctx.chat.id;
  const prev = gameSession.get(chatId).current?.game === 'melody' ? gameSession.get(chatId).current?.id : undefined;
  const melody = randomMelody(prev);
  const options = buildOptions(melody);

  gameSession.startRound(chatId, 'melody', melody.id, options);

  const loading = await ctx.reply('🎹 Готую мелодію…');
  const instId = pianoSession.get(chatId).instrument;
  const playInst = instId === 'drums' ? 'piano' : instId;

  try {
    const buffer = wavFromMelody(melody.steps, { instrument: playInst });
    const duration = Math.ceil((melody.steps.length * 480 + 500) / 1000);

    await ctx.telegram.deleteMessage(chatId, loading.message_id).catch(() => {});

    await ctx.replyWithAudio(
      { source: buffer, filename: 'guess-me.wav' },
      {
        title: '???',
        performer: 'Вгадай мелодію',
        duration: Math.max(2, duration),
        caption: `🎯 <b>Що це за мелодія?</b>\n<i>${escapeHtml(melody.difficulty)}</i>`,
        parse_mode: 'HTML',
      }
    );

    const state = gameSession.get(chatId);
    await ctx.reply(`🤔 <b>Обери відповідь:</b>\n\n${statsLine(state)}`, {
      parse_mode: 'HTML',
      ...answerKeyboard(options, 'gm'),
    });
  } catch (err) {
    console.error('game round:', err);
    gameSession.get(chatId).current = null;
    await ctx.telegram.editMessageText(
      chatId,
      loading.message_id,
      undefined,
      '❌ Не вдалося згенерувати мелодію. Спробуй ще раз.',
      melodyMenuKeyboard()
    );
  }
}

/**
 * @param {import('telegraf').Context} ctx
 */
async function startEmojiRound(ctx) {
  const chatId = ctx.chat.id;
  const prev =
    gameSession.get(chatId).current?.game === 'emoji'
      ? gameSession.get(chatId).current?.id
      : undefined;
  const song = randomEmojiSong(prev);
  const options = buildEmojiOptions(song);

  gameSession.startRound(chatId, 'emoji', song.id, options);

  const state = gameSession.get(chatId);
  await ctx.reply(
    `${song.emojis}\n\n🤔 <b>Яка це пісня?</b>\n<i>${escapeHtml(song.category)}</i>\n\n${statsLine(state)}`,
    { parse_mode: 'HTML', ...answerKeyboard(options, 'ge') }
  );
}

/** @type {Record<string, import('../piano/quiz').QuizCategory>} */
const quizCategories = {};

/**
 * @param {import('telegraf').Context} ctx
 * @param {import('../piano/quiz').QuizCategory} category
 */
async function startQuizRound(ctx, category) {
  const chatId = ctx.chat.id;
  quizCategories[chatId] = category;

  let q;
  try {
    q = generateQuestion(category);
  } catch (err) {
    console.error('quiz generate:', err);
    await ctx.reply('❌ Не вдалося створити питання. Спробуй ще раз.', quizMenuKeyboard(category));
    return;
  }

  gameSession.startRound(chatId, 'quiz', q.correctId, q.options, {
    explain: q.explain,
    audio: q.audio,
    category,
  });

  if (q.audio?.noteId) {
    const instId = pianoSession.get(chatId).instrument;
    const playInst = instId === 'drums' ? 'piano' : instId;
    try {
      const buffer = wavForNote(q.audio.noteId, undefined, playInst);
      await ctx.replyWithAudio(
        { source: buffer, filename: 'quiz-note.wav' },
        {
          title: '???',
          performer: 'Опитування',
          duration: 1,
          disable_notification: true,
        }
      );
    } catch (err) {
      console.warn('quiz audio:', err.message);
    }
  }

  const state = gameSession.get(chatId);
  try {
    await ctx.reply(`${q.text}\n\n${statsLine(state)}`, {
      parse_mode: 'HTML',
      ...quizAnswerKeyboard(q.options, category),
    });
  } catch (err) {
    console.error('quiz reply:', err);
    gameSession.get(chatId).current = null;
    await ctx.reply(`${q.text.replace(/<[^>]+>/g, '')}\n\n${statsLine(state)}`, {
      ...quizAnswerKeyboard(q.options, category),
    });
  }
}

/**
 * @param {import('telegraf').Context} ctx
 */
async function handleQuizSkip(ctx) {
  await ctx.answerCbQuery('Пропущено').catch(() => {});

  const chatId = ctx.chat.id;
  const state = gameSession.get(chatId);
  const cat = state.current?.category || quizCategories[chatId] || 'mixed';
  const explain = state.current?.explain || '—';

  gameSession.finishRound(chatId, false);
  const updated = gameSession.get(chatId);

  const text = `⏭ <b>Пропущено!</b>\n\n💡 ${explain}\n\n${statsLine(updated)}`;

  try {
    await ctx.editMessageText(text, { parse_mode: 'HTML', ...quizMenuKeyboard(cat) });
  } catch {
    await ctx.reply(text, { parse_mode: 'HTML', ...quizMenuKeyboard(cat) });
  }
}

/**
 * @param {import('telegraf').Context} ctx
 * @param {number} idx
 */
async function handleQuizPick(ctx, idx) {
  const chatId = ctx.chat.id;
  const state = gameSession.get(chatId);

  if (!state.current || state.current.game !== 'quiz') {
    await ctx.answerCbQuery('Раунд закінчився!', { show_alert: true }).catch(() => {});
    return;
  }

  const picked = state.current.options[idx];
  if (!picked) {
    await ctx.answerCbQuery('Помилка відповіді').catch(() => {});
    return;
  }

  const isCorrect = picked.id === state.current.id;
  const cat = state.current.category || quizCategories[chatId] || 'mixed';
  const explain = state.current.explain || '';

  await ctx.answerCbQuery(isCorrect ? '🎉 Вірно!' : '❌ Мимо!').catch(() => {});

  gameSession.finishRound(chatId, isCorrect);
  const updated = gameSession.get(chatId);

  let text;
  if (isCorrect) {
    const bonus = updated.streak > 1 ? `\n🔥 Серія ×${updated.streak}!` : '';
    text = `🎉 <b>Правильно!</b> ${bonus}\n\n💡 ${explain}\n\n${statsLine(updated)}`;
  } else {
    text = `❌ <b>Мимо!</b>\n\nТи обрав: <b>${escapeHtml(picked.label)}</b>\n💡 ${explain}\n\n${statsLine(updated)}`;
  }

  try {
    await ctx.editMessageText(text, { parse_mode: 'HTML', ...quizMenuKeyboard(cat) });
  } catch {
    await ctx.reply(text, { parse_mode: 'HTML', ...quizMenuKeyboard(cat) });
  }
}

/**
 * @param {import('telegraf').Context} ctx
 * @param {'melody'|'emoji'} game
 */
async function handleSkip(ctx, game) {
  const chatId = ctx.chat.id;
  const state = gameSession.get(chatId);
  const itemId = state.current?.id;
  const item = game === 'melody' ? getMelody(itemId) : getEmojiSong(itemId);

  gameSession.finishRound(chatId, false);
  const updated = gameSession.get(chatId);
  const kb = game === 'melody' ? melodyMenuKeyboard() : emojiMenuKeyboard();

  await ctx.answerCbQuery(item ? `Це було: ${item.title}` : 'Пропущено');

  let answer;
  if (game === 'melody' && item) {
    answer = `${item.emoji} <b>${escapeHtml(item.title)}</b>`;
  } else if (game === 'emoji' && item) {
    answer = `${item.emojis} <b>${escapeHtml(item.title)}</b>`;
  } else {
    answer = '—';
  }

  const text = item
    ? `⏭ <b>Пропущено!</b>\n\nПравильна відповідь: ${answer}\n\n${statsLine(updated)}`
    : `⏭ Пропущено.\n\n${statsLine(updated)}`;

  try {
    await ctx.editMessageText(text, { parse_mode: 'HTML', ...kb });
  } catch {
    await ctx.reply(text, { parse_mode: 'HTML', ...kb });
  }
}

/**
 * @param {import('telegraf').Context} ctx
 * @param {'melody'|'emoji'} game
 * @param {string} pickedId
 */
async function handlePick(ctx, game, pickedId) {
  const chatId = ctx.chat.id;
  const state = gameSession.get(chatId);

  if (!state.current || state.current.game !== game) {
    await ctx.answerCbQuery('Раунд закінчився — нова гра!', { show_alert: true });
    return;
  }

  const correctId = state.current.id;
  const isCorrect = pickedId === correctId;
  const kb = game === 'melody' ? melodyMenuKeyboard() : emojiMenuKeyboard();

  let correct;
  let picked;
  if (game === 'melody') {
    correct = getMelody(correctId);
    picked = getMelody(pickedId);
  } else {
    correct = getEmojiSong(correctId);
    picked = getEmojiSong(pickedId);
  }

  gameSession.finishRound(chatId, isCorrect);
  const updated = gameSession.get(chatId);

  await ctx.answerCbQuery(isCorrect ? '🎉 Вірно!' : '❌ Мимо!');

  let text;
  if (isCorrect) {
    const bonus = updated.streak > 1 ? `\n🔥 Серія ×${updated.streak}!` : '';
    const label =
      game === 'emoji' && correct
        ? `${correct.emojis} <b>${escapeHtml(correct.title)}</b>`
        : `${correct?.emoji || ''} <b>${escapeHtml(correct?.title || '')}</b>`;
    text = `🎉 <b>Правильно!</b>\n\n${label}${bonus}\n\n${statsLine(updated)}`;
  } else {
    const pickedLabel = picked ? escapeHtml(picked.title) : '?';
    const correctLabel =
      game === 'emoji' && correct
        ? `${correct.emojis} <b>${escapeHtml(correct.title)}</b>`
        : `${correct?.emoji || ''} <b>${escapeHtml(correct?.title || '')}</b>`;
    text = `❌ <b>Мимо!</b>\n\nТи обрав: ${pickedLabel}\nПравильно: ${correctLabel}\n\n${statsLine(updated)}`;
  }

  try {
    await ctx.editMessageText(text, { parse_mode: 'HTML', ...kb });
  } catch {
    await ctx.reply(text, { parse_mode: 'HTML', ...kb });
  }
}

function registerGameHandlers(bot) {
  bot.command('game', async (ctx) => {
    const state = gameSession.get(ctx.chat.id);
    await ctx.reply(`${GAME_HUB}\n\n${statsLine(state)}`, {
      parse_mode: 'HTML',
      ...gameHubKeyboard(),
    });
  });

  bot.command('emoji', async (ctx) => {
    const state = gameSession.get(ctx.chat.id);
    await ctx.reply(`${EMOJI_INTRO}\n\n${statsLine(state)}`, {
      parse_mode: 'HTML',
      ...emojiMenuKeyboard(),
    });
  });

  bot.command('quiz', async (ctx) => {
    await startQuizRound(ctx, 'mixed');
  });

  bot.command('notes', async (ctx) => {
    await startQuizRound(ctx, 'mixed');
  });

  bot.action('menu:quiz', async (ctx) => {
    await ctx.answerCbQuery('📖 Питання!');
    await startQuizRound(ctx, 'mixed');
  });

  bot.action('menu:game', async (ctx) => {
    await ctx.answerCbQuery();
    const state = gameSession.get(ctx.chat.id);
    const text = `${GAME_HUB}\n\n${statsLine(state)}`;
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...gameHubKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...gameHubKeyboard() });
    }
  });

  bot.action('gm:menu', async (ctx) => {
    await ctx.answerCbQuery();
    const state = gameSession.get(ctx.chat.id);
    const text = `${MELODY_INTRO}\n\n${statsLine(state)}`;
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...melodyMenuKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...melodyMenuKeyboard() });
    }
  });

  bot.action('ge:menu', async (ctx) => {
    await ctx.answerCbQuery();
    const state = gameSession.get(ctx.chat.id);
    const text = `${EMOJI_INTRO}\n\n${statsLine(state)}`;
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...emojiMenuKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...emojiMenuKeyboard() });
    }
  });

  bot.action('gm:round', async (ctx) => {
    await ctx.answerCbQuery('🎹 Слухай уважно!');
    await startMelodyRound(ctx);
  });

  bot.action('ge:round', async (ctx) => {
    await ctx.answerCbQuery('😀 Вгадай!');
    await startEmojiRound(ctx);
  });

  bot.action('gq:menu', async (ctx) => {
    await ctx.answerCbQuery();
    const state = gameSession.get(ctx.chat.id);
    const text = `${QUIZ_INTRO}\n\n${statsLine(state)}`;
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...quizCategoryKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...quizCategoryKeyboard() });
    }
  });

  bot.action(/^gq:cat:(notes|hear|theory|mixed)$/, async (ctx) => {
    const cat = ctx.match[1];
    await ctx.answerCbQuery('📖 Питання…');
    await startQuizRound(ctx, cat);
  });

  bot.action(/^gq:round:(notes|hear|theory|mixed)$/, async (ctx) => {
    await ctx.answerCbQuery('📖 Питання…');
    await startQuizRound(ctx, ctx.match[1]);
  });

  bot.action('gm:skip', async (ctx) => handleSkip(ctx, 'melody'));
  bot.action('ge:skip', async (ctx) => handleSkip(ctx, 'emoji'));
  bot.action('gq:skip', async (ctx) => handleQuizSkip(ctx));

  bot.action(/^gm:pick:([\w_]+)$/, async (ctx) => handlePick(ctx, 'melody', ctx.match[1]));
  bot.action(/^ge:pick:([\w_]+)$/, async (ctx) => handlePick(ctx, 'emoji', ctx.match[1]));
  bot.action(/^gq:pick:(\d)$/, async (ctx) => handleQuizPick(ctx, Number(ctx.match[1])));
}

module.exports = { registerGameHandlers, startMelodyRound, startEmojiRound };
