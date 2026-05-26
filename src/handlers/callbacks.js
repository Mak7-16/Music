const queue = require('../services/queue');
const session = require('../services/session');
const { mainMenu } = require('../utils/keyboards');
const { HELP, queueText } = require('../texts');
const { escapeHtml } = require('../utils/format');

function registerCallbackHandlers(bot) {
  bot.action('menu:main', async (ctx) => {
    await ctx.answerCbQuery();
    const text = '🎛 <b>Головне меню</b>\nОбери дію або напиши назву пісні:';
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...mainMenu() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...mainMenu() });
    }
  });

  bot.action('menu:help', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      await ctx.editMessageText(HELP, { parse_mode: 'HTML', ...mainMenu() });
    } catch {
      await ctx.reply(HELP, { parse_mode: 'HTML', ...mainMenu() });
    }
  });

  bot.action('menu:queue', async (ctx) => {
    await ctx.answerCbQuery();
    const text = queueText(queue.snapshot(ctx.chat.id));
    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', ...mainMenu() });
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...mainMenu() });
    }
  });

  bot.action('menu:search', async (ctx) => {
    await ctx.answerCbQuery();
    await ctx.reply(
      '🔍 Напиши назву пісні в чат або:\n<code>/search виконавець — назва</code>',
      { parse_mode: 'HTML', ...mainMenu() }
    );
  });

  bot.action('ctrl:skip', async (ctx) => {
    const result = queue.skip(ctx.chat.id);
    await ctx.answerCbQuery(result.ok ? '⏭ Пропуск…' : 'Черга порожня');
    if (!result.ok) await ctx.reply('📭 Немає що пропускати.', mainMenu());
  });

  bot.action('ctrl:stop', async (ctx) => {
    queue.clear(ctx.chat.id);
    await ctx.answerCbQuery('⏹ Стоп');
    await ctx.reply('⏹ Чергу очищено.', mainMenu());
  });

  bot.action(/^p:([\w-]{11})$/, async (ctx) => {
    const videoId = ctx.match[1];
    const track = session.pick(ctx.chat.id, videoId);
    await ctx.answerCbQuery(track ? '▶️ Завантажую…' : 'Оновіть пошук');

    if (!track) {
      await ctx.reply('⏱ Список застарів. Надішли назву пісні ще раз.', mainMenu());
      return;
    }

    await ctx.reply(`▶️ <b>${escapeHtml(track.title)}</b>`, { parse_mode: 'HTML' });
    await queue.enqueue(ctx.chat.id, track, ctx);
  });
}

module.exports = { registerCallbackHandlers };
