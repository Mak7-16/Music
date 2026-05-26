const { welcome, HELP } = require('../texts');
const { mainMenu } = require('../utils/keyboards');

function registerStartHandlers(bot) {
  bot.start(async (ctx) => {
    const name = ctx.from.first_name || 'друже';
    await ctx.reply(welcome(name), {
      parse_mode: 'HTML',
      ...mainMenu(),
    });
  });

  bot.help(async (ctx) => {
    await ctx.reply(HELP, { parse_mode: 'HTML', ...mainMenu() });
  });

  bot.command('menu', async (ctx) => {
    await ctx.reply('🎛 <b>Головне меню</b>', { parse_mode: 'HTML', ...mainMenu() });
  });
}

module.exports = { registerStartHandlers };
