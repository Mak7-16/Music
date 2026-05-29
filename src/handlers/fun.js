const { Markup } = require('telegraf');
const music = require('../services/music');
const queue = require('../services/queue');
const playHistory = require('../services/playHistory');
const { MOODS, getMood } = require('../data/moods');
const { randomQuery } = require('../data/roulette');
const { escapeHtml } = require('../utils/format');
const { mainMenu } = require('../utils/keyboards');

function moodKeyboard() {
  const rows = [];
  for (let i = 0; i < MOODS.length; i += 2) {
    const pair = MOODS.slice(i, i + 2).map((m) =>
      Markup.button.callback(`${m.emoji} ${m.label}`, `mood:${m.id}`)
    );
    rows.push(pair);
  }
  rows.push([Markup.button.callback('◀️ Меню', 'menu:main')]);
  return Markup.inlineKeyboard(rows);
}

/**
 * @param {import('telegraf').Context} ctx
 * @param {string} query
 * @param {string} label
 */
async function playFromSearch(ctx, query, label) {
  const chatId = ctx.chat.id;
  const loading = await ctx.reply(`🔍 ${label}…`);

  let tracks;
  try {
    tracks = await music.searchTracks(query, { limit: 15 });
  } catch (err) {
    console.error('mood/roulette search:', err);
    await ctx.telegram.editMessageText(
      chatId,
      loading.message_id,
      undefined,
      '❌ Пошук не вдався. Спробуй пізніше.',
      mainMenu()
    );
    return;
  }

  if (tracks.length === 0) {
    await ctx.telegram.editMessageText(
      chatId,
      loading.message_id,
      undefined,
      '😕 Нічого не знайшов. Спробуй інший настрій.',
      moodKeyboard()
    );
    return;
  }

  const { current, upcoming } = queue.snapshot(chatId);
  const blocked = new Set([
    ...(current?.videoId ? [current.videoId] : []),
    ...upcoming.map((t) => t.videoId).filter(Boolean),
  ]);
  const pool = tracks.filter((t) => t.videoId && !blocked.has(t.videoId));

  const picked = playHistory.pickFresh(chatId, pool.length > 0 ? pool : tracks);
  if (!picked) return;

  const { track, repeated } = picked;
  await ctx.telegram.deleteMessage(chatId, loading.message_id).catch(() => {});

  const repeatNote = repeated
    ? '\n<i>Усі свіжі варіанти вичерпано — обрано з пулу знову.</i>'
    : '';

  await ctx.reply(
    `🎧 <b>${escapeHtml(track.title)}</b>\n<i>${escapeHtml(track.artist)}</i>${repeatNote}`,
    { parse_mode: 'HTML' }
  );
  await queue.enqueue(chatId, track, ctx);
}

function registerFunHandlers(bot) {
  bot.command('mood', async (ctx) => {
    await ctx.reply(
      '🎭 <b>Обери настрій</b> — бот підбере трек з YouTube:\n',
      { parse_mode: 'HTML', ...moodKeyboard() }
    );
  });

  bot.command('random', async (ctx) => {
    const query = randomQuery();
    await playFromSearch(ctx, query, `🎲 Рулетка крутиться: «${query}»`);
  });

  bot.action('menu:mood', async (ctx) => {
    await ctx.answerCbQuery();
    const text = '🎭 <b>Обери настрій</b> — бот підбере трек з YouTube:';
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...moodKeyboard() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...moodKeyboard() });
    }
  });

  bot.action(/^mood:([\w_]+)$/, async (ctx) => {
    const mood = getMood(ctx.match[1]);
    await ctx.answerCbQuery(mood ? `${mood.emoji} ${mood.label}` : '…');
    if (!mood) {
      await ctx.reply('Настрій не знайдено.', moodKeyboard());
      return;
    }
    await playFromSearch(ctx, mood.query, `${mood.emoji} ${mood.desc}`);
  });

  bot.action('menu:roulette', async (ctx) => {
    await ctx.answerCbQuery('🎲 Крутимо…');
    const query = randomQuery();
    await playFromSearch(ctx, query, `🎲 Рулетка: «${query}»`);
  });
}

module.exports = { registerFunHandlers, moodKeyboard };
