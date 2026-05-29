/** Випадкові пошукові запити для музичної рулетки */
const QUERIES = [
  'underrated song you need to hear',
  'viral tiktok song',
  'one hit wonder classic',
  'hidden gem indie music',
  'best guitar solo ever',
  'eurovision winner song',
  'anime opening theme best',
  'video game soundtrack epic',
  'ukrainian indie music',
  'jazz cafe background music',
  'synthwave driving music',
  'acoustic cover popular song',
  'k-pop random hit',
  'metal ballad emotional',
  'piano instrumental beautiful',
  'reggae summer vibes',
  'latin dance hit',
  'drum and bass mix',
  'chillhop beats',
  'rock anthem classic',
];

function randomQuery() {
  return QUERIES[Math.floor(Math.random() * QUERIES.length)];
}

module.exports = { QUERIES, randomQuery };
