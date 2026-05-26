/**
 * Перевірка пошуку + завантаження без Telegram.
 * Запуск: node scripts/test-play.js [назва пісні]
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const music = require('../src/services/music');

const query = process.argv.slice(2).join(' ') || 'rick astley never gonna give you up';

(async () => {
  console.log('🔍 Пошук:', query);
  const tracks = await music.searchTracks(query);
  if (!tracks.length) {
    console.error('❌ Нічого не знайдено');
    process.exit(1);
  }
  console.log('✅ Знайдено:', tracks[0].title);
  console.log('⏳ Завантаження…');
  const audio = await music.downloadAudio(tracks[0]);
  const fs = require('fs');
  const size = fs.statSync(audio.filePath).size;
  console.log('✅ Файл:', audio.filePath, `(${(size / 1024 / 1024).toFixed(2)} MB)`);
  fs.unlinkSync(audio.filePath);
  console.log('🎉 Все працює. Запускай бота: npm start');
})().catch((err) => {
  console.error('❌ Помилка:', err.message);
  process.exit(1);
});
