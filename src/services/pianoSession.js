/** @typedef {'free'|'lesson'} PianoMode */

/**
 * @typedef {object} PianoState
 * @property {boolean} active
 * @property {PianoMode} mode
 * @property {number} octave
 * @property {boolean} sound
 * @property {number|null} uiMessageId
 * @property {string[]} history
 * @property {string|null} lessonId
 * @property {number} step
 * @property {{ lessonsDone: number, streak: number, sessions: number }} stats
 */

const DEFAULT_STATE = () => ({
  active: false,
  mode: 'free',
  octave: 4,
  sound: true,
  uiMessageId: null,
  history: [],
  lessonId: null,
  step: 0,
  stats: { lessonsDone: 0, streak: 0, sessions: 0 },
});

class PianoSessionStore {
  constructor() {
    /** @type {Map<number, PianoState>} */
    this.chats = new Map();
  }

  /** @param {number} chatId */
  get(chatId) {
    if (!this.chats.has(chatId)) {
      this.chats.set(chatId, DEFAULT_STATE());
    }
    return /** @type {PianoState} */ (this.chats.get(chatId));
  }

  /** @param {number} chatId */
  isActive(chatId) {
    return this.get(chatId).active;
  }

  /** @param {number} chatId */
  activate(chatId) {
    const s = this.get(chatId);
    if (!s.active) s.stats.sessions += 1;
    s.active = true;
    if (s.mode !== 'lesson') {
      s.mode = 'free';
      s.lessonId = null;
      s.step = 0;
    }
    if (s.mode === 'free') s.history = s.history || [];
  }

  /** @param {number} chatId */
  deactivate(chatId) {
    const s = this.get(chatId);
    s.active = false;
    s.mode = 'free';
    s.lessonId = null;
    s.step = 0;
    s.uiMessageId = null;
  }

  /**
   * @param {number} chatId
   * @param {string} lessonId
   */
  startLesson(chatId, lessonId) {
    const s = this.get(chatId);
    s.active = true;
    s.mode = 'lesson';
    s.lessonId = lessonId;
    s.step = 0;
    s.history = [];
  }

  /** @param {number} chatId @param {number} octave */
  setOctave(chatId, octave) {
    const s = this.get(chatId);
    s.octave = Math.min(5, Math.max(3, octave));
  }

  /** @param {number} chatId */
  toggleSound(chatId) {
    const s = this.get(chatId);
    s.sound = !s.sound;
    return s.sound;
  }

  /** @param {number} chatId */
  clearHistory(chatId) {
    this.get(chatId).history = [];
  }

  /**
   * @param {number} chatId
   * @param {string} noteId
   */
  pushHistory(chatId, noteId) {
    const s = this.get(chatId);
    s.history.push(noteId);
    if (s.history.length > 16) s.history.shift();
  }

  /** @param {number} chatId */
  completeLesson(chatId) {
    const s = this.get(chatId);
    s.stats.lessonsDone += 1;
    s.stats.streak += 1;
    s.mode = 'free';
    s.lessonId = null;
    s.step = 0;
  }

  /** @param {number} chatId */
  resetStreak(chatId) {
    this.get(chatId).stats.streak = 0;
  }
}

module.exports = new PianoSessionStore();
