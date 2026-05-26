function formatDuration(seconds) {
  if (!seconds || seconds < 0) return '?:??';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const pad = (n) => String(n).padStart(2, '0');
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${m}:${pad(s)}`;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function truncate(text, max = 48) {
  const t = String(text || '').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

function trackLine(index, track) {
  const dur = formatDuration(track.durationInSec);
  const artist = track.artist || track.channel?.name || track.channel || 'Невідомий';
  return `${index}. <b>${escapeHtml(truncate(track.title, 56))}</b>\n   <i>${escapeHtml(truncate(artist, 32))}</i> · ${dur}`;
}

module.exports = {
  formatDuration,
  escapeHtml,
  truncate,
  trackLine,
};
