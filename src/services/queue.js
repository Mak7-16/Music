const fs = require('fs');
const { downloadAudio } = require('./music');
const playHistory = require('./playHistory');
const { formatDuration, escapeHtml } = require('../utils/format');
const { playerControls } = require('../utils/keyboards');

/** @typedef {import('./music').PlainTrack} PlainTrack */

/** @type {Record<string, string>} */
const ERROR_HINTS = {
  TRACK_TOO_LONG: 'Трек занадто довгий для бота.',
  FILE_TOO_LARGE: 'Файл завеликий для Telegram (макс. ~50 МБ).',
  EMPTY_FILE: 'YouTube не віддав аудіо. Спробуй інше відео.',
  FILE_NOT_CREATED: 'Завантаження не завершилось. Спробуй ще раз.',
  BAD_URL: 'Некоректне посилання YouTube.',
};

/**
 * @typedef {object} ChatState
 * @property {PlainTrack[]} items
 * @property {boolean} processing
 * @property {PlainTrack|null} current
 * @property {boolean} skipRequested
 * @property {import('telegraf').Context|null} lastCtx
 */

class MusicQueue {
  constructor() {
    /** @type {Map<number, ChatState>} */
    this.chats = new Map();
  }

  /** @param {number} chatId */
  get(chatId) {
    if (!this.chats.has(chatId)) {
      this.chats.set(chatId, {
        items: [],
        processing: false,
        current: null,
        skipRequested: false,
        lastCtx: null,
      });
    }
    return /** @type {ChatState} */ (this.chats.get(chatId));
  }

  /**
   * @param {number} chatId
   * @param {PlainTrack} track
   * @param {import('telegraf').Context} ctx
   */
  async enqueue(chatId, track, ctx) {
    const state = this.get(chatId);

    const dupId = track.videoId;
    if (
      dupId &&
      (state.current?.videoId === dupId ||
        state.items.some((t) => t.videoId === dupId))
    ) {
      await ctx.reply(
        `🔁 <b>${escapeHtml(track.title)}</b> вже в черзі — пропускаю повтор.`,
        { parse_mode: 'HTML', ...playerControls() }
      );
      return;
    }

    if (dupId) playHistory.remember(chatId, dupId);
    state.items.push(track);
    state.lastCtx = ctx;

    if (state.processing) {
      const pos = state.items.length + (state.current ? 1 : 0);
      await ctx.reply(
        `🎵 <b>${escapeHtml(track.title)}</b>\nДодано в чергу · <b>#${pos}</b>`,
        { parse_mode: 'HTML', ...playerControls() }
      );
      return;
    }

    await this._process(chatId);
  }

  /** @param {number} chatId */
  skip(chatId) {
    const state = this.get(chatId);
    if (!state.processing && state.items.length === 0 && !state.current) {
      return { ok: false };
    }
    state.skipRequested = true;
    return { ok: true };
  }

  /** @param {number} chatId */
  clear(chatId) {
    const state = this.get(chatId);
    state.items = [];
    state.skipRequested = true;
    state.current = null;
  }

  /** @param {number} chatId */
  snapshot(chatId) {
    const state = this.get(chatId);
    return {
      current: state.current,
      upcoming: [...state.items],
      processing: state.processing,
    };
  }

  /** @param {string} filePath */
  _safeUnlink(filePath) {
    try {
      if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch {
      /* ignore */
    }
  }

  /**
   * @param {Error & { maxMinutes?: number }} err
   */
  _errorHint(err) {
    if (err.message === 'TRACK_TOO_LONG' && err.maxMinutes) {
      return `Ліміт ~${err.maxMinutes} хв (зміни MAX_TRACK_MINUTES у .env).`;
    }
    return ERROR_HINTS[err.message] || 'Спробуй інший трек або посилання YouTube.';
  }

  /** @param {number} chatId */
  async _process(chatId) {
    const state = this.get(chatId);
    if (state.processing) return;
    state.processing = true;

    while (state.items.length > 0) {
      if (state.skipRequested) {
        state.skipRequested = false;
      }

      const track = state.items.shift();
      if (!track) break;

      state.current = track;
      const ctx = state.lastCtx;
      if (!ctx) break;

      const status = await ctx.reply(
        `⏳ <b>Завантажую</b>\n${escapeHtml(track.title)}\n<i>Зазвичай 5–30 секунд…</i>`,
        { parse_mode: 'HTML' }
      );

      let filePath = null;
      try {
        const audio = await downloadAudio(track);
        filePath = audio.filePath;
        const duration = audio.duration || track.durationInSec || 0;
        const ext = pathExt(filePath);

        await ctx.telegram.editMessageText(
          ctx.chat.id,
          status.message_id,
          undefined,
          `🎧 <b>Зараз грає</b>\n${escapeHtml(audio.title)}\n<i>${escapeHtml(audio.artist)}</i> · ${formatDuration(duration)}`,
          { parse_mode: 'HTML', ...playerControls() }
        );

        const audioOpts = {
          title: audio.title.slice(0, 64),
          performer: audio.artist.slice(0, 64),
          duration: duration || undefined,
          ...playerControls(),
        };

        const buffer = fs.readFileSync(filePath);
        const filename = `${sanitizeFilename(audio.title)}.${ext}`;
        try {
          await ctx.replyWithAudio({ source: buffer, filename }, audioOpts);
        } catch (sendErr) {
          console.warn('sendAudio retry:', sendErr.message);
          await ctx.replyWithAudio(
            { source: buffer, filename },
            {
              title: audioOpts.title,
              performer: audioOpts.performer,
              duration: audioOpts.duration,
            }
          );
        }
      } catch (err) {
        console.error('Помилка відтворення:', track.url, err);
        await ctx.telegram
          .editMessageText(
            ctx.chat.id,
            status.message_id,
            undefined,
            `❌ <b>${escapeHtml(track.title)}</b>\n${this._errorHint(err)}`,
            { parse_mode: 'HTML', ...playerControls() }
          )
          .catch(() => {});
      } finally {
        if (filePath) this._safeUnlink(filePath);
      }

      state.current = null;
    }

    state.processing = false;
    state.current = null;
    state.skipRequested = false;
  }
}

/**
 * @param {string} filePath
 */
function pathExt(filePath) {
  const ext = filePath.split('.').pop();
  return ext && ext.length <= 5 ? ext : 'm4a';
}

/**
 * @param {string} name
 */
function sanitizeFilename(name) {
  return String(name)
    .replace(/[<>:"/\\|?*]/g, '')
    .trim()
    .slice(0, 60) || 'track';
}

module.exports = new MusicQueue();
