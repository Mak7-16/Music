const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const token = (process.env.TELEGRAM_TOKEN || '').trim();
if (!token) {
  console.error('❌ Додай TELEGRAM_TOKEN у файл .env (див. .env.example)');
  process.exit(1);
}

module.exports = {
  token,
  searchLimit: Math.min(10, Math.max(3, Number(process.env.SEARCH_LIMIT) || 5)),
  maxTrackSeconds: Math.max(60, (Number(process.env.MAX_TRACK_MINUTES) || 12) * 60),
};
