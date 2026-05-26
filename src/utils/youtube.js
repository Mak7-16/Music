/**
 * @param {string} url
 */
function extractVideoId(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0] || null;
    if (u.searchParams.has('v')) return u.searchParams.get('v');
    const m = u.pathname.match(/\/(?:shorts|live|embed)\/([\w-]{11})/);
    return m ? m[1] : null;
  } catch {
    const m = String(url).match(/(?:v=|\/)([\w-]{11})(?:[&?]|$)/);
    return m ? m[1] : null;
  }
}

/**
 * @param {string} text
 */
function isYoutubeUrl(text) {
  return /(?:youtube\.com|youtu\.be)/i.test(text);
}

/**
 * @param {string} id
 */
function watchUrl(id) {
  return `https://www.youtube.com/watch?v=${id}`;
}

module.exports = { extractVideoId, isYoutubeUrl, watchUrl };
