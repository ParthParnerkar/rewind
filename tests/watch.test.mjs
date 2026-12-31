import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto';
import { getStore, mem } from '@netlify/blobs'; import watch from '../netlify/functions/watch.mjs'; import { appKey } from '../netlify/lib/auth.mjs'; import { pickTitle, included } from '../netlify/lib/streams.mjs';
process.env.SLACK_SIGNING_SECRET = 'test-secret';
const S = (id, name) => ({ id, name, homePage: 'https://x/' }), O = (id, name, type, link, more = {}) => ({ service: S(id, name), type, link, expiresSoon: false, ...more });
// shortened from the provider's own published sample answer
const BATMAN = { showType: 'movie', title: 'The Batman', originalTitle: 'The Batman', releaseYear: 2022, streamingOptions: { us: [O('prime', 'Prime Video', 'rent', 'https://www.amazon.com/r'), O('hulu', 'Hulu', 'addon', 'https://www.hulu.com/a', { addon: { id: 'max', name: 'HBO Max' } }), O('prime', 'Prime Video', 'addon', 'https://www.amazon.com/a', { addon: { id: 'hbomaxus' } }), O('prime', 'Prime Video', 'buy', 'https://www.amazon.com/b'), O('hbo', 'HBO Max', 'subscription', 'https://play.hbomax.com/movie/1')] } };
const OLD = { showType: 'movie', title: 'Batman', originalTitle: 'Batman', releaseYear: 1989, streamingOptions: { us: [O('netflix', 'Netflix', 'subscription', 'https://www.netflix.com/title/1')] } };
let calls = [], answer = () => Response.json([BATMAN, OLD]); globalThis.fetch = async (u, o) => { calls.push([new URL(u), o]); return answer(new URL(u)); };
const owner = appKey('test-secret'), ask = async (qs, key = '', cc = 'US') => { const r = await watch(new Request('https://x/api/watch?' + new URLSearchParams(qs), { headers: { authorization: 'Bearer ' + key } }), { geo: { country: { code: cc } } }); return { status: r.status, ...(await r.json()) }; };
const id = 'b'.repeat(16); await getStore().setJSON('u/' + id, { name: 'Ro', key: createHash('sha256').update('k').digest('hex') });
const bat = { t: 'The Batman', y: 2022, k: 'h' };

test('add-on channels, rentals and purchases are dropped', () => {
  assert.deepEqual(included(BATMAN.streamingOptions.us).map(o => o.name), ['HBO Max']);
  assert.deepEqual(included([O('tubi', 'Tubi', 'free', 'https://tubitv.com/1'), O('disney', 'Disney+', 'subscription', 'https://www.disneyplus.com/1'), O('netflix', 'Netflix', 'subscription', 'https://www.netflix.com/1'), O('netflix', 'Netflix', 'subscription', 'https://www.netflix.com/2'), O('hulu', 'Hulu', 'subscription', 'javascript:alert(1)'), O('exxen', 'Exxen', 'free', 'https://e.com')]).map(o => o.id), ['netflix', 'disney', 'tubi']);
});
test('only the right title counts', () => {
  const M = (title, releaseYear, more) => ({ showType: 'movie', title, releaseYear, ...more }), p = (l, t, y, tv) => pickTitle(l, { t, y, tv })?.title;
  assert.equal(p([BATMAN, OLD], 'Batman', 1989), 'Batman'); assert.equal(p([BATMAN, OLD], 'The Batman', 2022), 'The Batman'); assert.equal(p([BATMAN], 'Batman', 1989), undefined);
  assert.equal(p([M('Birdman or (The Unexpected Virtue of Ignorance)', 2014)], 'Birdman', 2014), 'Birdman or (The Unexpected Virtue of Ignorance)');
  assert.equal(p([M('Dangal', 2016), M('Dangal Extra', 2016)], 'Dangal', 2017), 'Dangal'); assert.equal(p([M('Frozen Fever', 2013), M('Frozen Land', 2013)], 'Frozen', 2013), undefined);
  assert.equal(p([M('Three Idiots', 2009, { originalTitle: '3 Idiots' })], '3 Idiots', 2009), 'Three Idiots'); assert.equal(p([M('Dark', 2017)], 'Dark', 2017, true), undefined); assert.equal(p({ message: 'x' }, 'Dark', 2017), undefined);
});
test('not set up, and strangers', async () => { assert.equal((await ask(bat, owner)).error, 'not_set_up'); process.env.STREAMING_API_KEY = 'secret-key'; assert.equal((await ask(bat)).error, 'signed_out'); assert.equal((await ask(bat, id + '.bad')).status, 401); assert.equal((await ask({ t: '', y: 1 }, owner)).status, 400); assert.equal(calls.length, 0); });
test('one lookup, then everyone gets the saved answer', async () => {
  const a = await ask(bat, owner); assert.deepEqual(a.on, [{ id: 'hbo', name: 'HBO Max', link: 'https://play.hbomax.com/movie/1', free: false }]); assert.equal(a.known, true); assert.equal(calls[0][0].searchParams.get('country'), 'us'); assert.equal(calls[0][1].headers['X-API-Key'], 'secret-key');
  assert.ok(!JSON.stringify(a).includes('secret')); assert.equal((await ask(bat)).on.length, 1); assert.equal((await ask(bat, id + '.k')).on.length, 1); assert.equal(calls.length, 1);
});
test('an unknown title is not reported as “nowhere”', async () => { assert.equal((await ask({ t: 'Zzyzx', y: 2001 }, owner)).known, false); });
test('a country that isn’t covered uses the US and is remembered', async () => {
  calls = []; const was = answer; answer = u => u.searchParams.get('country') === 'aq' ? new Response('{}', { status: 400 }) : was(u); assert.equal((await ask({ t: 'Batman', y: 1989 }, owner, 'AQ')).c, 'us'); assert.equal(calls.length, 2);
  await ask({ t: 'Batman', y: 1990 }, owner, 'AQ'); assert.equal(calls.length, 3); answer = was;
});
test('limits hold, and an older answer is still served', async () => {
  for (const [k, v] of mem) if (k.startsWith('t/')) mem.set(k, JSON.stringify({ ...JSON.parse(v), at: 1 }));
  answer = () => new Response('', { status: 429 }); let r = await ask(bat, owner); assert.equal(r.old, true); assert.equal(r.on.length, 1); calls = []; assert.equal((await ask({ t: 'Other', y: 2000 }, owner)).error, 'enough'); assert.equal(calls.length, 0); mem.delete('pause');
  answer = () => new Response('', { status: 401 }); assert.equal((await ask({ t: 'Other', y: 2000 }, owner)).error, 'bad_key'); answer = () => { throw new Error('down'); }; assert.equal((await ask({ t: 'Other', y: 2000 }, owner)).error, 'busy');
  answer = () => Response.json([]); let e; for (let i = 0; i < 45; i++) e = await ask({ t: 'T' + i, y: 2000 }, id + '.k'); assert.equal(e.error, 'enough');
  mem.set('used/' + new Date().toISOString().slice(0, 7), '{"n":950}'); assert.equal((await ask({ t: 'New one', y: 2000 }, owner)).error, 'enough');
});
