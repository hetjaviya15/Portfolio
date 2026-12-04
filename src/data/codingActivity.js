import { codingProfiles } from './codingProfiles.js';

const DAY = 86_400_000;
export const ACTIVITY_REFRESH_MS = 15 * 60 * 1000;
const PAGE_SIZE = 1000;
const memory = new Map();
let nextRequestAt = 0;

const dayKey = timestamp => new Date(timestamp).toISOString().slice(0, 10);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && dayKey(value) === value;

export function getProfileUrl(platform, handle) {
  if (!Object.hasOwn(codingProfiles, platform) || !/^[\w.-]+$/.test(handle || '') || /^\.{1,2}$/.test(handle)) return null;
  return platform === 'leetcode'
    ? 'https://leetcode.com/u/' + encodeURIComponent(handle) + '/'
    : 'https://codeforces.com/profile/' + encodeURIComponent(handle);
}

function requireData(condition) {
  if (!condition) throw new Error('The profile data could not be verified.');
}

function normalize(raw, handle, source) {
  requireData(record(raw) && typeof raw.handle === 'string' && raw.handle.toLowerCase() === handle.toLowerCase());
  const captured = Date.parse(raw.updatedAt);
  requireData(typeof raw.updatedAt === 'string' && validDay(raw.updatedAt.slice(0, 10))
    && Number.isFinite(captured) && captured <= Date.now() + 60_000);
  const updatedAt = new Date(captured).toISOString();
  const lastDay = dayKey(captured);
  const firstDay = dayKey(captured - 364 * DAY);
  const stats = {};
  requireData(raw.stats == null || record(raw.stats));
  for (const key of ['solved', 'easy', 'medium', 'hard', 'streak', 'activeDays', 'contests', 'currentRating', 'peakRating', 'rank', 'maxRank']) {
    const value = raw.stats?.[key];
    if (value == null) continue;
    if (key === 'rank' || key === 'maxRank') {
      requireData(typeof value === 'string' && value.trim().length > 0);
    } else if (key === 'currentRating' || key === 'peakRating') {
      requireData(Number.isFinite(value));
    } else {
      requireData(Number.isSafeInteger(value) && value >= 0);
    }
    stats[key] = value;
  }

  let submissions = null;
  if (raw.submissions != null) {
    requireData(record(raw.submissions));
    submissions = {};
    for (const [date, count] of Object.entries(raw.submissions)) {
      requireData(validDay(date) && date <= lastDay && Number.isSafeInteger(count) && count >= 0);
      if (date >= firstDay && count > 0) submissions[date] = count;
    }
    stats.activeDays = Object.keys(submissions).length;
  }

  let ratings = null;
  if (raw.ratings != null) {
    requireData(Array.isArray(raw.ratings));
    ratings = raw.ratings.map(point => {
      requireData(record(point) && validDay(point.date) && point.date <= lastDay && Number.isFinite(point.rating));
      requireData(typeof point.name === 'string' && point.name.trim() && (point.change == null || Number.isFinite(point.change)));
      const dateKind = point.dateKind === 'rating-update' ? 'rating-update' : 'contest';
      return { date: point.date, name: point.name, rating: point.rating, change: point.change ?? null, dateKind };
    }).sort((a, b) => a.date.localeCompare(b.date));
    stats.contests ??= ratings.length;
    if (ratings.length) {
      stats.currentRating ??= ratings.at(-1).rating;
      stats.peakRating ??= ratings.reduce((peak, point) => Math.max(peak, point.rating), -Infinity);
    }
  }
  requireData(submissions !== null || ratings !== null || Object.keys(stats).length > 0);
  return { handle, updatedAt, stats, submissions, ratings, source };
}

function readCache(key, handle) {
  try {
    const cache = memory.get(key) ?? JSON.parse(globalThis.localStorage?.getItem(key) || 'null');
    if (!cache || !Number.isFinite(cache.fetchedAt)) return null;
    return { fetchedAt: cache.fetchedAt, data: normalize(cache.data, handle, cache.data.source) };
  } catch {
    return null;
  }
}

function storeCache(key, data) {
  const cache = { data, fetchedAt: Date.now() };
  memory.set(key, cache);
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(cache));
  } catch {
    // Private browsing or a full store still allows an in-memory cache.
  }
  return cache.fetchedAt;
}

function pause(ms, signal) {
  signal?.throwIfAborted();
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', abort, { once: true });
  });
}

async function fetchJson(url, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort(signal.reason);
  signal?.throwIfAborted();
  signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, { signal: controller.signal, credentials: 'omit', cache: 'no-cache' });
    if (!response.ok) {
      const error = new Error('The data source is temporarily unavailable.');
      error.throttled = response.status === 429;
      const after = response.headers.get('Retry-After');
      error.retryAfter = after && /^\d+$/.test(after) ? Number(after) * 1000 : Math.max(0, Date.parse(after) - Date.now()) || 0;
      throw error;
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

async function callCodeforces(method, params, signal) {
  const url = new URL('https://codeforces.com/api/' + method);
  url.search = new URLSearchParams(params);
  for (let attempt = 0; attempt < 2; attempt++) {
    const startAt = Math.max(nextRequestAt, Date.now());
    if (startAt - Date.now() > 15_000) {
      throw new Error('Codeforces is limiting requests. Please try again later.');
    }
    nextRequestAt = startAt + 2100;
    await pause(startAt - Date.now(), signal);
    try {
      const payload = await fetchJson(url, signal);
      if (payload?.status === 'OK' && Array.isArray(payload.result)) return payload.result;
      const error = new Error('Codeforces could not return this public profile.');
      error.throttled = /limit exceeded/i.test(payload?.comment || '');
      throw error;
    } catch (error) {
      if (!error.throttled) throw error;
      const backoff = Math.max(4500, error.retryAfter || 0);
      nextRequestAt = Math.max(nextRequestAt, Date.now() + backoff);
      if (attempt || backoff > 15_000) break;
    }
  }
  throw new Error('Codeforces is limiting requests. Please try again later.');
}

async function codeforcesActivity(handle, signal) {
  const [user] = await callCodeforces('user.info', { handles: handle, checkHistoricHandles: false }, signal);
  requireData(user?.handle?.toLowerCase() === handle.toLowerCase());
  const history = await callCodeforces('user.rating', { handle }, signal);
  const starts = new Map();
  if (history.length) {
    // RatingChange contains the update time, which can differ from contest day.
    try {
      const contests = await callCodeforces('contest.list', { gym: false }, signal);
      for (const contest of contests) {
        if (Number.isFinite(contest.startTimeSeconds)) starts.set(contest.id, contest.startTimeSeconds);
      }
    } catch {
      signal?.throwIfAborted();
    }
  }
  const ratings = history.map(point => {
    requireData(Number.isFinite(point.ratingUpdateTimeSeconds) && Number.isFinite(point.oldRating));
    const start = starts.get(point.contestId);
    return {
      date: dayKey((start ?? point.ratingUpdateTimeSeconds) * 1000),
      dateKind: start == null ? 'rating-update' : 'contest',
      name: point.contestName, rating: point.newRating, change: point.newRating - point.oldRating,
    };
  });
  const updatedAt = new Date().toISOString();
  const firstDay = dayKey(Date.parse(updatedAt) - 364 * DAY);
  const submissions = {};
  const solved = new Set();
  const seen = new Set();
  let solvedIdsComplete = true;
  for (let from = 1; ; from += PAGE_SIZE) {
    const page = await callCodeforces('user.status', { handle, from, count: PAGE_SIZE }, signal);
    const before = seen.size;
    for (const entry of page) {
      requireData(Number.isSafeInteger(entry.id) && Number.isFinite(entry.creationTimeSeconds));
      if (seen.has(entry.id)) continue;
      seen.add(entry.id);
      const date = dayKey(entry.creationTimeSeconds * 1000);
      if (date >= firstDay && date <= updatedAt.slice(0, 10)) submissions[date] = (submissions[date] || 0) + 1;
      if (entry.verdict === 'OK') {
        const problem = entry.problem;
        if (problem?.index && (problem.contestId != null || problem.problemsetName)) {
          solved.add(JSON.stringify([problem.contestId ?? problem.problemsetName, problem.index]));
        } else {
          // Without a stable problem ID the all-time unique count is unknown.
          solvedIdsComplete = false;
        }
      }
    }
    if (page.length < PAGE_SIZE) break;
    requireData(seen.size > before);
  }
  return normalize({
    handle, updatedAt, submissions, ratings,
    stats: { solved: solvedIdsComplete ? solved.size : null, currentRating: user.rating, peakRating: user.maxRating, rank: user.rank, maxRank: user.maxRank },
  }, handle, 'Codeforces API');
}

async function leetcodePractice(handle, signal) {
  const raw = await fetchJson('https://leetcode-api-faisalshohag.vercel.app/' + encodeURIComponent(handle), signal);
  requireData(record(raw) && Number.isSafeInteger(raw.totalSolved));
  const stats = { solved: raw.totalSolved, easy: raw.easySolved, medium: raw.mediumSolved, hard: raw.hardSolved };
  let submissions = null;
  if (raw.submissionCalendar != null) {
    requireData(record(raw.submissionCalendar));
    submissions = {};
    for (const [seconds, count] of Object.entries(raw.submissionCalendar)) {
      requireData(/^\d+$/.test(seconds) && Number.isSafeInteger(Number(seconds)) && Number.isSafeInteger(count) && count >= 0);
      const date = dayKey(Number(seconds) * 1000);
      submissions[date] = (submissions[date] || 0) + count;
    }
  }
  const data = normalize({ handle, updatedAt: new Date().toISOString(), stats, submissions }, handle, 'LeetCode User Stats');
  if (data.submissions) {
    let previous, run = 0, longest = 0;
    for (const date of Object.keys(data.submissions).sort()) {
      const time = Date.parse(date);
      run = time - previous === DAY ? run + 1 : 1;
      longest = Math.max(longest, run);
      previous = time;
    }
    data.stats.streak = longest;
  }
  return data;
}

async function leetcodeContests(handle, signal) {
  const raw = await fetchJson('https://leetcode-stats.tashif.codes/' + encodeURIComponent(handle) + '/contests', signal);
  requireData(raw?.status === 'success' && Array.isArray(raw.contestHistory)
    && Number.isSafeInteger(raw.attendedContestsCount) && raw.attendedContestsCount >= 0);
  // The feed also lists registrations with rank 0 and an unchanged baseline rating.
  const ranked = raw.contestHistory.filter(event => event.attended && event.ranking > 0);
  const ratings = ranked.map(event => {
    requireData(Number.isFinite(event.contest?.startTime) && Number.isFinite(event.rating));
    return { name: event.contest.title, date: dayKey(event.contest.startTime * 1000), rating: Math.round(event.rating) };
  }).sort((a, b) => a.date.localeCompare(b.date));
  ratings.forEach((event, i) => {
    if (i > 0) event.change = event.rating - ratings[i - 1].rating;
  });
  return normalize({
    handle, updatedAt: new Date().toISOString(), ratings,
    stats: { contests: raw.attendedContestsCount, currentRating: raw.attendedContestsCount ? raw.rating : null },
  }, handle, 'LeetCode Stats API');
}

async function loadFeed(id, retrieve, handle, { signal, force }) {
  const key = JSON.stringify(['portfolio-activity-v2', id, handle]);
  const cached = readCache(key, handle);
  if (cached && !force && Date.now() - cached.fetchedAt < ACTIVITY_REFRESH_MS) {
    return { status: 'ready', data: cached.data, message: '', refreshAt: cached.fetchedAt + ACTIVITY_REFRESH_MS };
  }
  try {
    const data = await retrieve(handle, signal);
    signal?.throwIfAborted();
    const fetchedAt = storeCache(key, data);
    return { status: 'ready', data, message: '', refreshAt: fetchedAt + ACTIVITY_REFRESH_MS };
  } catch (error) {
    signal?.throwIfAborted();
    if (cached) return { status: 'cached', data: cached.data, message: 'Refresh unavailable. Showing the last successful check.' };
    return {
      status: 'unavailable', data: null,
      message: error.message.startsWith('Codeforces') ? error.message : 'The activity report could not be loaded. Please try again.',
    };
  }
}

export async function loadActivity(platform, options = {}) {
  options.signal?.throwIfAborted();
  const handle = codingProfiles[platform]?.handle?.trim();
  if (!handle) return { status: 'unconfigured', data: null, message: 'Profile is not connected yet.' };
  if (!getProfileUrl(platform, handle)) return { status: 'unavailable', data: null, message: 'The profile handle is invalid.' };
  if (platform === 'codeforces') return loadFeed(platform, codeforcesActivity, handle, options);

  const [practice, contests] = await Promise.all([
    loadFeed('leetcode-practice', leetcodePractice, handle, options),
    loadFeed('leetcode-contests', leetcodeContests, handle, options),
  ]);
  if (!practice.data && !contests.data) return practice;
  const notes = [];
  for (const [label, result] of [['Practice stats', practice], ['Contest stats', contests]]) {
    if (result.status === 'cached') notes.push(label + ' last refreshed ' + result.data.updatedAt.slice(0, 16).replace('T', ' ') + ' UTC.');
    if (result.status === 'unavailable') notes.push(label + ' temporarily unavailable.');
  }
  return {
    status: notes.length ? 'partial' : 'ready', message: notes.join(' '),
    refreshAt: notes.length ? undefined : Math.min(practice.refreshAt, contests.refreshAt),
    data: {
      handle, source: 'LeetCode', updatedAt: (practice.data ?? contests.data).updatedAt,
      stats: { ...practice.data?.stats, ...contests.data?.stats },
      submissions: practice.data?.submissions ?? null, ratings: contests.data?.ratings ?? null,
    },
  };
}
