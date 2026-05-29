const { Markup } = require('telegraf');
const { truncate } = require('./format');
const { extractVideoId } = require('./youtube');

function mainMenu() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('🎹 Піаніно', 'menu:piano'),
      Markup.button.callback('📖 Опитування', 'menu:quiz'),
    ],
    [
      Markup.button.callback('📚 Навчання', 'menu:learn'),
      Markup.button.callback('🎯 Ігри', 'menu:game'),
    ],
    [
      Markup.button.callback('🔍 Пошук', 'menu:search'),
      Markup.button.callback('📋 Черга', 'menu:queue'),
    ],
    [
      Markup.button.callback('😀 Емодзі', 'ge:menu'),
      Markup.button.callback('🔥 Хіти', 'menu:hits'),
      Markup.button.callback('🎭 Настрій', 'menu:mood'),
    ],
    [
      Markup.button.callback('🎲 Рулетка', 'menu:roulette'),
      Markup.button.callback('🥁 Метроном', 'metro:menu'),
    ],
    [
      Markup.button.callback('🎸 Інструмент', 'pt:inst'),
      Markup.button.callback('⏭ Пропустити', 'ctrl:skip'),
    ],
    [Markup.button.callback('⏹ Стоп', 'ctrl:stop')],
    [Markup.button.callback('❓ Допомога', 'menu:help')],
  ]);
}

/** @param {import('../services/music').PlainTrack[]} tracks */
function searchResultsKeyboard(tracks) {
  const rows = tracks.map((t) => {
    const id = t.videoId || extractVideoId(t.url);
    return [
      Markup.button.callback(`▶️ ${truncate(t.title, 36)}`, `p:${id}`),
    ];
  });
  rows.push([Markup.button.callback('◀️ Меню', 'menu:main')]);
  return Markup.inlineKeyboard(rows);
}

function playerControls() {
  return Markup.inlineKeyboard([
    [
      Markup.button.callback('📋 Черга', 'menu:queue'),
      Markup.button.callback('⏭ Пропустити', 'ctrl:skip'),
    ],
    [Markup.button.callback('⏹ Очистити чергу', 'ctrl:stop')],
  ]);
}

module.exports = {
  mainMenu,
  searchResultsKeyboard,
  playerControls,
};
