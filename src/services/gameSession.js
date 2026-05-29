/**
 * @typedef {object} GameState
 * @property {number} score
 * @property {number} streak
 * @property {number} bestStreak
 * @property {number} rounds
 * @property {number} correct
 * @property {{ game: 'melody'|'emoji'|'quiz', id: string, options: { id: string, title?: string, label?: string, emoji?: string }[], explain?: string, audio?: { noteId: string }|null, category?: string }|null} current
 */

const DEFAULT = () => ({
  score: 0,
  streak: 0,
  bestStreak: 0,
  rounds: 0,
  correct: 0,
  current: null,
});

class GameSessionStore {
  constructor() {
    /** @type {Map<number, GameState>} */
    this.chats = new Map();
  }

  /** @param {number} chatId */
  get(chatId) {
    if (!this.chats.has(chatId)) this.chats.set(chatId, DEFAULT());
    return /** @type {GameState} */ (this.chats.get(chatId));
  }

  /**
   * @param {number} chatId
   * @param {'melody'|'emoji'|'quiz'} game
   * @param {string} id
   * @param {{ id: string, title?: string, label?: string }[]} options
   * @param {{ explain?: string, audio?: { noteId: string }|null, category?: string }} [meta]
   */
  startRound(chatId, game, id, options, meta = {}) {
    const s = this.get(chatId);
    s.current = { game, id, options, ...meta };
    s.rounds += 1;
  }

  /**
   * @param {number} chatId
   * @param {boolean} isCorrect
   */
  finishRound(chatId, isCorrect) {
    const s = this.get(chatId);
    s.current = null;

    if (isCorrect) {
      s.correct += 1;
      s.streak += 1;
      s.score += 10 + s.streak * 5;
      if (s.streak > s.bestStreak) s.bestStreak = s.streak;
    } else {
      s.streak = 0;
    }

    return s;
  }
}

module.exports = new GameSessionStore();
