/** @typedef {import('./music').PlainTrack} PlainTrack */

class PlayHistory {
  constructor() {
    /** @type {Map<number, string[]>} */
    this.chats = new Map();
    this.maxSize = 80;
  }

  /**
   * @param {number} chatId
   * @param {string} videoId
   */
  remember(chatId, videoId) {
    if (!videoId) return;
    let list = this.chats.get(chatId) || [];
    list = list.filter((id) => id !== videoId);
    list.push(videoId);
    if (list.length > this.maxSize) list = list.slice(-this.maxSize);
    this.chats.set(chatId, list);
  }

  /**
   * @param {number} chatId
   * @param {string} videoId
   */
  has(chatId, videoId) {
    return (this.chats.get(chatId) || []).includes(videoId);
  }

  /**
   * @param {number} chatId
   * @param {PlainTrack[]} tracks
   * @returns {{ track: PlainTrack, repeated: boolean }|null}
   */
  pickFresh(chatId, tracks) {
    if (!tracks.length) return null;

    const fresh = tracks.filter((t) => t.videoId && !this.has(chatId, t.videoId));
    const pool = fresh.length > 0 ? fresh : tracks;
    const track = pool[Math.floor(Math.random() * pool.length)];

    return { track, repeated: fresh.length === 0 };
  }
}

module.exports = new PlayHistory();
