const fs = require('fs');
const os = require('os');
const path = require('path');
const youtubedl = require('youtube-dl-exec');
const yts = require('yt-search');
const config = require('../config');
const { extractVideoId, isYoutubeUrl, watchUrl } = require('../utils/youtube');

/** @typedef {{ title: string, url: string, durationInSec: number, artist: string, thumbnail: string|null, videoId: string }} PlainTrack */

/** @typedef {{ filePath: string, duration: number, title: string, artist: string, thumbnail: string|null }} AudioFile } */

const YT_OPTS = {
  noWarnings: true,
  noCheckCertificates: true,
  noPlaylist: true,
  preferFreeFormats: true,
  retries: 3,
  fragmentRetries: 3,
  socketTimeout: 60,
};

const AUDIO_FORMAT = 'bestaudio[ext=m4a]/bestaudio[ext=mp4]/bestaudio/best';
const MAX_FILE_BYTES = 48 * 1024 * 1024;

/**
 * @param {Record<string, unknown>} entry
 */
function entryToTrack(entry) {
  const id = String(entry.id || entry.url || '');
  const videoId = extractVideoId(id.startsWith('http') ? id : watchUrl(id)) || id.slice(0, 11);
  return {
    videoId,
    title: String(entry.title || 'Без назви'),
    url: entry.url || watchUrl(videoId),
    durationInSec: Math.round(Number(entry.duration) || 0),
    artist: String(entry.uploader || entry.channel || 'YouTube'),
    thumbnail:
      (typeof entry.thumbnail === 'string' && entry.thumbnail) ||
      (Array.isArray(entry.thumbnails) && entry.thumbnails[0]?.url) ||
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

/**
 * @param {import('youtube-dl-exec').Payload} meta
 * @param {string} [fallbackUrl]
 */
function metaToTrack(meta, fallbackUrl) {
  const videoId =
    extractVideoId(meta.webpage_url || meta.original_url || fallbackUrl || '') ||
    String(meta.id || '');
  return {
    videoId,
    title: meta.title || 'Без назви',
    url: meta.webpage_url || meta.original_url || fallbackUrl || watchUrl(videoId),
    durationInSec: Math.round(meta.duration || 0),
    artist: meta.uploader || meta.channel || 'YouTube',
    thumbnail: meta.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

function withinDurationLimit(seconds) {
  return !seconds || seconds <= config.maxTrackSeconds;
}

/**
 * @param {string} query
 * @param {{ limit?: number }} [opts]
 * @returns {Promise<PlainTrack[]>}
 */
async function searchTracks(query, opts = {}) {
  const limit = Math.min(20, Math.max(3, opts.limit ?? config.searchLimit));
  let tracks = [];
  try {
    tracks = await searchWithYtSearch(query);
  } catch (err) {
    console.warn('yt-search:', err.message);
  }
  if (tracks.length === 0) {
    tracks = await searchWithYtdlp(query);
  }
  return tracks
    .filter((t) => t.videoId && withinDurationLimit(t.durationInSec))
    .slice(0, limit);
}

/**
 * @param {string} query
 */
async function searchWithYtSearch(query) {
  const result = await yts(query);
  return result.videos
    .filter((v) => v.videoId && v.seconds > 0)
    .map((v) => ({
      videoId: v.videoId,
      title: v.title,
      url: v.url,
      durationInSec: v.seconds,
      artist: v.author?.name || 'YouTube',
      thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
    }));
}

/**
 * @param {string} query
 */
async function searchWithYtdlp(query) {
  const data = await youtubedl(`ytsearch${config.searchLimit}:${query}`, {
    ...YT_OPTS,
    dumpSingleJson: true,
    flatPlaylist: true,
  });
  const entries = /** @type {Record<string, unknown>[]} */ (
    data.entries || (data.id ? [data] : [])
  );
  return entries
    .filter((e) => e.id && e.title)
    .map(entryToTrack)
    .filter((t) => t.durationInSec > 0);
}

/**
 * @param {string} url
 * @returns {Promise<PlainTrack|null>}
 */
async function resolveUrl(url) {
  if (!isYoutubeUrl(url)) return null;
  const meta = await youtubedl(url, {
    ...YT_OPTS,
    dumpSingleJson: true,
    skipDownload: true,
  });
  const track = metaToTrack(meta, url);
  if (!withinDurationLimit(track.durationInSec)) {
    const err = new Error('TRACK_TOO_LONG');
    err.maxMinutes = Math.floor(config.maxTrackSeconds / 60);
    throw err;
  }
  return track;
}

/**
 * @param {PlainTrack} track
 * @returns {Promise<AudioFile>}
 */
async function downloadAudio(track) {
  const videoId = track.videoId || extractVideoId(track.url);
  if (!videoId) throw new Error('BAD_URL');

  const base = path.join(os.tmpdir(), `fsff-${videoId}-${Date.now()}`);
  const outputTemplate = `${base}.%(ext)s`;

  await youtubedl(track.url, {
    ...YT_OPTS,
    output: outputTemplate,
    format: AUDIO_FORMAT,
  });

  const dir = path.dirname(base);
  const prefix = path.basename(base);
  const fileName = fs.readdirSync(dir).find((f) => f.startsWith(`${prefix}.`));
  if (!fileName) throw new Error('FILE_NOT_CREATED');

  const filePath = path.join(dir, fileName);
  const size = fs.statSync(filePath).size;

  if (size < 2048) {
    fs.unlinkSync(filePath);
    throw new Error('EMPTY_FILE');
  }
  if (size > MAX_FILE_BYTES) {
    fs.unlinkSync(filePath);
    throw new Error('FILE_TOO_LARGE');
  }

  return {
    filePath,
    duration: track.durationInSec || 0,
    title: track.title,
    artist: track.artist,
    thumbnail: track.thumbnail,
  };
}

/**
 * @param {string} text
 */
function looksLikeUrl(text) {
  return /^https?:\/\//i.test(text.trim());
}

module.exports = {
  searchTracks,
  resolveUrl,
  downloadAudio,
  looksLikeUrl,
};
