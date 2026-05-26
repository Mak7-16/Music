const { formatDuration, escapeHtml } = require('./utils/format');

const HELP = `🎧 <b>FSFF Music Bot</b>

Я шукаю музику на YouTube і надсилаю аудіо прямо в чат.

<b>Команди</b>
/play <i>запит або посилання</i> — знайти і відтворити
/search <i>запит</i> — показати кілька варіантів
/queue — що в черзі
/skip — пропустити поточний
/stop — очистити чергу
/now — зараз грає

<b>Швидко</b>
Просто напиши назву пісні або встав посилання YouTube — без команд.

<b>Поради</b>
• Краще писати <i>виконавець — назва</i>
• Довгі відео (&gt;12 хв) відсікаються — скороти в .env
• У групах додай бота і пиши в чат`;

function welcome(name) {
  return `🎵 Привіт, <b>${escapeHtml(name)}</b>!

Я <b>FSFF Music Bot</b> — твій музикант у Telegram.
Напиши пісню, надішли посилання YouTube або натисни кнопку нижче.

${HELP.split('\n').slice(2).join('\n')}`;
}

function queueText(snapshot) {
  const { current, upcoming, processing } = snapshot;
  if (!current && upcoming.length === 0) {
    return '📭 Черга порожня. Надішли /play або назву треку.';
  }
  const lines = ['📋 <b>Черга</b>', ''];
  if (current) {
    lines.push(
      `🎧 <b>Зараз:</b> ${current.title}`,
      `<i>${current.artist}</i> · ${formatDuration(current.durationInSec)}`,
      ''
    );
  } else if (processing) {
    lines.push('⏳ <b>Зараз:</b> завантаження…', '');
  }
  if (upcoming.length > 0) {
    lines.push('<b>Далі:</b>');
    upcoming.forEach((t, i) => {
      lines.push(
        `${i + 1}. ${escapeHtml(t.title)} · ${formatDuration(t.durationInSec)}`
      );
    });
  }
  return lines.join('\n');
}

module.exports = { HELP, welcome, queueText };
