const music = require('../services/music');
const queue = require('../services/queue');
const session = require('../services/session');
const pianoSession = require('../services/pianoSession');
const { trackLine, escapeHtml } = require('../utils/format');
const { searchResultsKeyboard, mainMenu } = require('../utils/keyboards');
const { queueText } = require('../texts');

/**
 * @param {import('telegraf').Context} ctx
 * @param {string} query
 * @param {{ pickOnly?: boolean }} opts
 */
async function handleQuery(ctx, query, opts = {}) {
  const text = query.trim();
  if (!text) {
    await ctx.reply('✏️ Напиши назву пісні або посилання YouTube.', mainMenu());
    return;
  }

  const chatId = ctx.chat.id;

  if (music.looksLikeUrl(text)) {
    const loading = await ctx.reply('🔗 Перевіряю посилання…');
    try {
      const track = await music.resolveUrl(text);
      if (!track) {
        await ctx.telegram.editMessageText(
          chatId,
          loading.message_id,
          undefined,
          '❌ Це не посилання YouTube. Спробуй інше.'
        );
        return;
      }
      await ctx.telegram.deleteMessage(chatId, loading.message_id).catch(() => {});
      await queue.enqueue(chatId, track, ctx);
    } catch (err) {
      const msg =
        err.message === 'TRACK_TOO_LONG'
          ? `⏱ Занадто довге відео (ліміт ~${err.maxMinutes} хв).`
          : '❌ Не вдалося отримати відео з YouTube.';
      await ctx.telegram.editMessageText(chatId, loading.message_id, undefined, msg);
    }
    return;
  }

  const loading = await ctx.reply(`🔍 Шукаю: <b>${escapeHtml(text)}</b>…`, {
    parse_mode: 'HTML',
  });

  let tracks;
  try {
    tracks = await music.searchTracks(text);
  } catch (err) {
    console.error('search error:', err);
    await ctx.telegram.editMessageText(
      chatId,
      loading.message_id,
      undefined,
      '❌ Пошук не вдався. Спробуй через 1 хв або встав посилання YouTube.'
    );
    return;
  }

  if (tracks.length === 0) {
    await ctx.telegram.editMessageText(
      chatId,
      loading.message_id,
      undefined,
      '😕 Нічого не знайшов.\nСпробуй: <code>виконавець — назва</code> або посилання.',
      { parse_mode: 'HTML' }
    );
    return;
  }

  session.set(chatId, tracks);

  if (!opts.pickOnly && tracks.length === 1) {
    await ctx.telegram.deleteMessage(chatId, loading.message_id).catch(() => {});
    await queue.enqueue(chatId, tracks[0], ctx);
    return;
  }

  const lines = tracks.map((t, i) => trackLine(i + 1, t));
  await ctx.telegram.editMessageText(
    chatId,
    loading.message_id,
    undefined,
    `🎵 <b>Результати</b> «${escapeHtml(text)}»\n\n${lines.join('\n\n')}\n\n<i>Обери трек:</i>`,
    {
      parse_mode: 'HTML',
      ...searchResultsKeyboard(tracks),
    }
  );
}

function registerMusicHandlers(bot) {
  bot.command('play', async (ctx) => {
    const q = ctx.message.text.replace(/^\/play(?:@\w+)?\s*/i, '').trim();
    await handleQuery(ctx, q);
  });

  bot.command('search', async (ctx) => {
    const q = ctx.message.text.replace(/^\/search(?:@\w+)?\s*/i, '').trim();
    await handleQuery(ctx, q, { pickOnly: true });
  });

  bot.command('queue', async (ctx) => {
    await ctx.reply(queueText(queue.snapshot(ctx.chat.id)), {
      parse_mode: 'HTML',
      ...mainMenu(),
    });
  });

  bot.command('now', async (ctx) => {
    const { current, processing } = queue.snapshot(ctx.chat.id);
    if (!current) {
      await ctx.reply(
        processing ? '⏳ Зараз завантажую трек…' : '😴 Зараз нічого не грає.',
        mainMenu()
      );
      return;
    }
    await ctx.reply(
      `🎧 <b>${escapeHtml(current.title)}</b>\n<i>${escapeHtml(current.artist)}</i>`,
      { parse_mode: 'HTML', ...mainMenu() }
    );
  });

  bot.command('skip', async (ctx) => {
    if (!queue.skip(ctx.chat.id).ok) {
      await ctx.reply('📭 Немає що пропускати.', mainMenu());
      return;
    }
    await ctx.reply('⏭ Пропускаю поточний трек…', mainMenu());
  });

  bot.command('stop', async (ctx) => {
    queue.clear(ctx.chat.id);
    await ctx.reply('⏹ Чергу очищено.', mainMenu());
  });

  bot.on('text', async (ctx) => {
    if (ctx.message.text.startsWith('/')) return;

    if (pianoSession.isActive(ctx.chat.id)) {
      const t = ctx.message.text.trim().toLowerCase();
      if (t === 'вийти' || t === 'exit' || t === 'стоп') {
        pianoSession.deactivate(ctx.chat.id);
        await ctx.reply('🎹 Вийшов з піаніно. /music — музика з YouTube', mainMenu());
        return;
      }
      await ctx.reply(
        '🎹 <b>Режим піаніно активний</b>\nКористуйся клавішами під повідомленням.\n\n/piano — клавіатура · /learn — уроки · /music — YouTube',
        { parse_mode: 'HTML' }
      );
      return;
    }

    await handleQuery(ctx, ctx.message.text);
  });
}

module.exports = { registerMusicHandlers, handleQuery };
