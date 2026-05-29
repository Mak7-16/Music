/** @typedef {'free'|'lesson'} PianoMode */

/** @typedef {{ noteId: string, t: number }} RecordedNote */

/**
 * @typedef {object} PianoState
 * @property {boolean} active
 * @property {PianoMode} mode
 * @property {number} octave
 * @property {boolean} sound
 * @property {string} instrument
 * @property {number|null} uiMessageId
 * @property {string[]} history
 * @property {string|null} lessonId
 * @property {number} step
 * @property {boolean} recording
 * @property {number|null} recordingStartedAt
 * @property {RecordedNote[]} take
 * @property {RecordedNote[]} savedRecording
 * @property {{ lessonsDone: number, streak: number, sessions: number }} stats
 */

const MAX_RECORD_NOTES = 48;

const DEFAULT_STATE = () => ({
  active: false,
  mode: 'free',
  octave: 4,
  sound: true,
  instrument: 'piano',
  uiMessageId: null,
  history: [],
  lessonId: null,
  step: 0,
  recording: false,
  recordingStartedAt: null,
  take: [],
  savedRecording: [],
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
    s.recording = false;
    s.recordingStartedAt = null;
    s.take = [];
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
    this.stopRecording(chatId);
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

  /** @param {number} chatId @param {string} instrumentId */
  setInstrument(chatId, instrumentId) {
    this.get(chatId).instrument = instrumentId;
  }

  /** @param {number} chatId */
  cycleInstrument(chatId) {
    const { nextInstrument } = require('../piano/instruments');
    const s = this.get(chatId);
    s.instrument = nextInstrument(s.instrument);
    return s.instrument;
  }

  /** @param {number} chatId */
  cycleInstrumentPrev(chatId) {
    const { prevInstrument } = require('../piano/instruments');
    const s = this.get(chatId);
    s.instrument = prevInstrument(s.instrument);
    return s.instrument;
  }

  /** @param {number} chatId */
  clearHistory(chatId) {
    const s = this.get(chatId);
    s.history = [];
    s.take = [];
    s.savedRecording = [];
    s.recording = false;
    s.recordingStartedAt = null;
  }

  /**
   * @param {number} chatId
   * @param {string} noteId
   */
  pushHistory(chatId, noteId) {
    const s = this.get(chatId);
    s.history.push(noteId);
    if (s.history.length > 24) s.history.shift();
  }

  /** @param {number} chatId */
  startRecording(chatId) {
    const s = this.get(chatId);
    s.recording = true;
    s.recordingStartedAt = Date.now();
    s.take = [];
  }

  /** @param {number} chatId */
  stopRecording(chatId) {
    const s = this.get(chatId);
    s.recording = false;
    s.recordingStartedAt = null;
    if (s.take.length > 0) {
      s.savedRecording = [...s.take];
    }
    return s.savedRecording.length;
  }

  /**
   * @param {number} chatId
   * @returns {boolean}
   */
  toggleRecording(chatId) {
    const s = this.get(chatId);
    if (s.recording) {
      this.stopRecording(chatId);
      return false;
    }
    this.startRecording(chatId);
    return true;
  }

  /**
   * @param {number} chatId
   * @param {string} noteId
   */
  addRecordedNote(chatId, noteId) {
    const s = this.get(chatId);
    if (!s.recording || !s.recordingStartedAt) return false;
    if (s.take.length >= MAX_RECORD_NOTES) return false;

    const t = Date.now() - s.recordingStartedAt;
    s.take.push({ noteId, t });
    s.history.push(noteId);
    if (s.history.length > 24) s.history.shift();
    return true;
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
