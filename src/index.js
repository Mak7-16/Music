const { Telegraf } = require('telegraf');
const config = require('./config');
const { registerStartHandlers } = require('./handlers/start');
const { registerMusicHandlers } = require('./handlers/music');
const { registerCallbackHandlers } = require('./handlers/callbacks');
const { registerPianoHandlers } = require('./handlers/piano');
const { registerGameHandlers } = require('./handlers/game');
const { registerFunHandlers } = require('./handlers/fun');

const bot = new Telegraf(config.token);

registerStartHandlers(bot);
registerMusicHandlers(bot);
registerPianoHandlers(bot);
registerGameHandlers(bot);
registerFunHandlers(bot);
registerCallbackHandlers(bot);

bot.catch((err, ctx) => {
  console.error('Помилка:', err);
  ctx.reply('💥 Щось пішло не так. Спробуй ще раз або /start.').catch(() => {});
});

async function main() {
  console.log('🎵 FSFF Music Bot — запуск…');
  await bot.launch({ dropPendingUpdates: true });
  console.log('✅ Бот онлайн. Зупинка: Ctrl+C');
}

main().catch((err) => {
  if (err.response?.error_code === 409) {
    console.error('❌ Вже запущена інша копія бота. Зупини її (Ctrl+C) і запусти знову.');
  } else {
    console.error('❌ Запуск не вдався:', err.message);
  }
  process.exit(1);
});

const stop = (sig) => {
  bot.stop(sig);
  process.exit(0);
};
process.once('SIGINT', () => stop('SIGINT'));
process.once('SIGTERM', () => stop('SIGTERM'));
