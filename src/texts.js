const { formatDuration, escapeHtml } = require('./utils/format');

const HELP = `🎧 <b>FSFF Music Bot</b>

<b>🎵 Музика (YouTube)</b>
/play <i>запит</i> — знайти і відтворити
/search <i>запит</i> — варіанти на вибір
/queue · /skip · /stop · /now
Або просто напиши назву пісні.

<b>🎹 Піаніно</b>
/piano — віртуальна клавіатура зі звуком
/learn — режим навчання (уроки, мелодії)
/music — повернутись до YouTube

<b>Навчання</b>
• 5 уроків: від нот До-Ре-Мі до гами
• Натискай клавіші в правильному порядку

<b>Запис (вільна гра)</b>
• ⏺ Запис — грай скільки нот хочеш
• ⏹ Стоп — зберегти
• ▶️ Слухати — прослухати всю мелодію

<b>Поради</b>
• ◀ ▶ — октава 3–5 · 🔊/🔇 — звук при грі
• У групах додай бота в учасники`;

function welcome(name) {
  return `🎵 Привіт, <b>${escapeHtml(name)}</b>!

Я <b>FSFF Music Bot</b> — музика з YouTube і <b>віртуальне піаніно</b> з навчанням.

🎹 <b>Піаніно</b> — /piano
📚 <b>Уроки</b> — /learn
🎵 <b>Пісні</b> — напиши назву або /play

Обери кнопку нижче 👇`;
}

function queueText(snapshot) {
  const { current, upcoming, processing } = snapshot;
  if (!current && upcoming.length === 0) {
    return '📭 Черга порожня. Надішли /play або назву треку.';
  }
  const lines = ['📋 <b>Черга</b>', ''];
  if (current) {
    lines.push(
      `🎧 <b>Зараз:</b> ${escapeHtml(current.title)}`,
      `<i>${escapeHtml(current.artist)}</i> · ${formatDuration(current.durationInSec)}`,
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
