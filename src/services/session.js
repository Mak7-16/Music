const { extractVideoId } = require('../utils/youtube');

/** @typedef {import('./music').PlainTrack} PlainTrack */

class SearchSession {
  constructor() {
    /** @type {Map<number, { byId: Map<string, PlainTrack>, at: number }>} */
    this.pending = new Map();
    this.ttlMs = 15 * 60 * 1000;
  }

  /** @param {number} chatId @param {PlainTrack[]} tracks */
  set(chatId, tracks) {
    const byId = new Map();
    for (const t of tracks) {
      const id = t.videoId || extractVideoId(t.url);
      if (id) byId.set(id, { ...t, videoId: id });
    }
    this.pending.set(chatId, { byId, at: Date.now() });
  }

  /** @param {number} chatId */
  _entry(chatId) {
    const entry = this.pending.get(chatId);
    if (!entry) return null;
    if (Date.now() - entry.at > this.ttlMs) {
      this.pending.delete(chatId);
      return null;
    }
    return entry;
  }

  /** @param {number} chatId @param {string} videoId */
  pick(chatId, videoId) {
    return this._entry(chatId)?.byId.get(videoId) ?? null;
  }

  /** @param {number} chatId */
  list(chatId) {
    const entry = this._entry(chatId);
    if (!entry) return [];
    return [...entry.byId.values()];
  }
}

module.exports = new SearchSession();
