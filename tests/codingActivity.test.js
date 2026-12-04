import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codingProfiles } from '../src/data/codingProfiles.js';
import { ACTIVITY_REFRESH_MS, getProfileUrl, loadActivity } from '../src/data/codingActivity.js';

// Fixtures are confined to tests. All provider requests below are intercepted.
function configure(t, platform, handle) {
  const previous = codingProfiles[platform];
  codingProfiles[platform] = { handle };
  t.after(() => { codingProfiles[platform] = previous; });
}

function browser(t) {
  const base = 'https://portfolio.test/';
  const storage = new Map();
  const globals = {
    document: { baseURI: base },
    location: new URL(base),
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
}

test('blank or invalid handles do not request data', async t => {
  configure(t, 'codeforces', '');
  configure(t, 'leetcode', '../');
  const network = t.mock.method(globalThis, 'fetch', () => assert.fail('unexpected request'));
  assert.equal((await loadActivity('codeforces')).status, 'unconfigured');
  assert.equal((await loadActivity('leetcode')).status, 'unavailable');
  assert.equal(getProfileUrl('leetcode', '../'), null);
  assert.equal(getProfileUrl('leetcode', 'public-profile'), 'https://leetcode.com/u/public-profile/');
  assert.equal(network.mock.callCount(), 0);
});

test('live LeetCode feeds count daily activity and ranked contests, then refresh after expiry', async t => {
  browser(t);
  const handle = 'live-example';
  configure(t, 'leetcode', handle);
  const today = Math.floor(Date.now() / 86400000) * 86400;
  const day = seconds => new Date(seconds * 1000).toISOString().slice(0, 10);
  const profile = { totalSolved: 3, easySolved: 1, mediumSolved: 2, hardSolved: 0,
    submissionCalendar: { [today]: 2, [today - 86400]: 1, [today - 365 * 86400]: 9 } };
  const contest = { title: 'Weekly Contest', startTime: today - 86400 };
  const history = { status: 'success', attendedContestsCount: 1, rating: 1482.7, contestHistory: [
    { attended: true, ranking: 0, rating: 1500, contest },
    { attended: true, ranking: 5, rating: 1482.7, contest },
  ] };
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const calls = [];
  t.mock.method(globalThis, 'fetch', url => {
    const path = new URL(url).pathname;
    calls.push(path);
    if (path === '/' + handle) return Response.json(profile);
    if (path === '/' + handle + '/contests') return Response.json(history);
    assert.fail('Unexpected profile URL');
  });
  const first = await loadActivity('leetcode');
  assert.equal(first.status, 'ready');
  assert.equal(first.data.stats.solved, 3);
  assert.equal(first.data.stats.hard, 0);
  assert.equal(first.data.stats.contests, 1);
  assert.equal(first.data.stats.peakRating, 1483);
  assert.equal(first.data.ratings.length, 1);
  assert.equal(first.data.stats.activeDays, 2);
  assert.equal(first.data.stats.streak, 2);
  assert.deepEqual(first.data.submissions, { [day(today)]: 2, [day(today - 86400)]: 1 });
  profile.totalSolved = 4;
  profile.easySolved = 2;
  assert.equal((await loadActivity('leetcode')).data.stats.solved, 3);
  assert.equal(calls.length, 2);
  now += ACTIVITY_REFRESH_MS + 1;
  assert.equal((await loadActivity('leetcode')).data.stats.solved, 4);
  assert.equal(calls.length, 4);
});

test('one unavailable LeetCode feed leaves the other usable and preserves cached records on refresh', async t => {
  browser(t);
  configure(t, 'leetcode', 'partial-example');
  let practice = { totalSolved: 0, submissionCalendar: {} };
  let history = { status: 'error' };
  t.mock.method(globalThis, 'fetch', url => Response.json(url.endsWith('/contests') ? history : practice));
  const first = await loadActivity('leetcode');
  assert.equal(first.status, 'partial');
  assert.match(first.message, /Contest stats temporarily unavailable/);
  assert.equal(first.data.ratings, null);
  assert.equal(first.data.stats.solved, 0);
  assert.equal(first.data.stats.easy, undefined);
  assert.equal(first.data.stats.activeDays, 0);
  history = { status: 'success', attendedContestsCount: 0, contestHistory: [] };
  practice = { totalSolved: -5 };
  const second = await loadActivity('leetcode', { force: true });
  assert.equal(second.status, 'partial');
  assert.match(second.message, /Practice stats last refreshed/);
  assert.equal(second.data.updatedAt, first.data.updatedAt);
  assert.equal(second.data.stats.solved, 0);
  assert.deepEqual(second.data.ratings, []);
  assert.equal(second.data.stats.currentRating, undefined);
  practice = { totalSolved: 1 };
  const recovered = await loadActivity('leetcode', { force: true });
  assert.equal(recovered.status, 'ready');
  assert.equal(recovered.data.stats.solved, 1);
  assert.equal(recovered.data.submissions, null);
});

test('malformed responses from both live LeetCode endpoints do not produce zero statistics', async t => {
  browser(t);
  configure(t, 'leetcode', 'bad-responses');
  t.mock.method(globalThis, 'fetch', url => Response.json(url.endsWith('/contests')
    ? { status: 'success', attendedContestsCount: 1, contestHistory: [{ attended: true, ranking: 1 }] }
    : { totalSolved: 1, submissionCalendar: { bad: 3 } }));
  const result = await loadActivity('leetcode');
  assert.equal(result.status, 'unavailable');
  assert.equal(result.data, null);
});

test('official endpoints, limit retry and one-based pages count unique accepted problems and all recent attempts', async t => {
  browser(t);
  const handle = 'cf-example';
  configure(t, 'codeforces', handle);
  let now = Date.now();
  t.mock.method(Date, 'now', () => { now += 20_000; return now; });
  const recent = Math.floor(new Date().getTime() / 1000);
  const recentDay = new Date(recent * 1000).toISOString().slice(0, 10);
  const old = recent - 400 * 86400;
  const calls = [];
  const makeEntry = id => ({
    id, creationTimeSeconds: id === 1 ? old : recent,
    verdict: id % 2 ? 'OK' : 'WRONG_ANSWER',
    problem: { contestId: 5, index: id === 1 ? 'B' : 'A' },
  });
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    const ok = result => Response.json({ status: 'OK', result });
    switch (url.pathname) {
      case '/api/user.info':
        if (calls.length === 1) return Response.json({ status: 'FAILED', comment: 'Call limit exceeded' });
        return ok([{ handle, rating: 900, maxRating: 900 }]);
      case '/api/user.rating':
        return ok([{ contestId: 5, contestName: 'Example contest', oldRating: 0, newRating: 900, ratingUpdateTimeSeconds: recent }]);
      case '/api/contest.list':
        return ok([{ id: 5, startTimeSeconds: recent - 86400 }]);
      case '/api/user.status':
        return ok(url.searchParams.get('from') === '1'
          ? Array.from({ length: 1000 }, (_, i) => makeEntry(i + 2))
          : [makeEntry(2), makeEntry(1)]);
      default: assert.fail('unexpected endpoint');
    }
  });
  const report = await loadActivity('codeforces');
  assert.equal(report.status, 'ready');
  assert.equal(report.data.stats.solved, 2);
  assert.equal(report.data.stats.activeDays, 1);
  assert.equal(report.data.stats.contests, 1);
  assert.equal(report.data.ratings[0].dateKind, 'contest');
  assert.equal(report.data.ratings[0].change, 900);
  assert.deepEqual(report.data.submissions, { [recentDay]: 1000 });
  assert.deepEqual(calls.filter(url => url.pathname.endsWith('user.status')).map(url => url.searchParams.get('from')), ['1', '1001']);
  assert.equal(calls.filter(url => url.pathname.endsWith('user.info')).length, 2);
});

test('canceled report reads do not become network errors', async t => {
  browser(t);
  configure(t, 'leetcode', 'abort-example');
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(loadActivity('leetcode', { signal: controller.signal }), { name: 'AbortError' });
});
