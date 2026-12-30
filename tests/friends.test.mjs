import test from 'node:test'; import assert from 'node:assert/strict';
import { getStore } from '@netlify/blobs';
import friends, { cleanItem, cleanName } from '../netlify/functions/friends.mjs'; import { appKey } from '../netlify/lib/auth.mjs';
process.env.SLACK_SIGNING_SECRET = 'test-secret';
const call = async (who, body) => { const r = await friends(new Request('https://x/api/friends', { method: 'POST', headers: who ? { authorization: 'Bearer ' + (who.key ? who.id + '.' + who.key : who) } : {}, body: JSON.stringify(body) })); return { status: r.status, ...(await r.json()) }; };
const film = (t, r, more) => ({ id: 'h-' + t.toLowerCase() + '-2014', t, y: 2014, k: 'h', g: 'Sci-Fi', r, at: 5, ...more });
const names = async who => (await call(who, { do: 'friends' })).friends.map(f => f.name).sort();
let parth, rohan, asha;

test('nobody joins without an invite, except the paired owner', async () => {
  assert.equal((await call('', { do: 'join', name: 'Eve' })).error, 'bad_code');
  assert.equal((await call('wrong', { do: 'join', name: 'Eve', code: 'ABCD2345' })).error, 'bad_code');
  assert.equal((await call(appKey('test-secret'), { do: 'join', name: ' ' })).error, 'no_name');
  parth = await call(appKey('test-secret'), { do: 'join', name: 'Parth' }); assert.ok(parth.owner && parth.key.length === 64);
});
test('an invite works once and makes both people friends', async () => {
  const { code } = await call(parth, { do: 'invite' });
  rohan = await call('', { do: 'join', name: 'Rohan', code: code.slice(0, 4).toLowerCase() + '-' + code.slice(4) }); assert.equal(rohan.owner, false);
  assert.equal((await call('', { do: 'join', name: 'Eve', code })).error, 'bad_code');
  assert.deepEqual([await names(parth), await names(rohan)], [['Rohan'], ['Parth']]);
  const own = await call(parth, { do: 'invite' }); assert.equal((await call(parth, { do: 'accept', code: own.code })).error, 'own_code');
});
test('old invites stop working', async () => {
  const { code } = await call(parth, { do: 'invite' }), db = getStore(); await db.setJSON('inv/' + code, { ...(await db.get('inv/' + code, { type: 'json' })), until: Date.now() - 1 });
  assert.equal((await call('', { do: 'join', name: 'Eve', code })).error, 'bad_code');
});
test('friends see titles and scores, and nothing else', async () => {
  await call(rohan, { do: 'share', items: [film('Interstellar', 9.5, { note: 'secret', like: 'secret', likeT: ['Plot'], plot: 'secret', d: '2026-01-01', img: 'https://evil.example/x.jpg' }), film('Bad', 99), { t: 'junk' }] });
  const l = await call(parth, { do: 'list', id: rohan.id }); assert.equal(l.items.length, 1); assert.deepEqual(Object.keys(l.items[0]).sort(), ['at', 'g', 'id', 'k', 'r', 't', 'y']);
  assert.ok(!(await getStore().get('list/' + rohan.id)).includes('secret'));
});
test('people who aren’t friends can’t see each other', async () => {
  const { code } = await call(parth, { do: 'invite' }); asha = await call('', { do: 'join', name: 'Asha', code });
  assert.equal((await call(asha, { do: 'list', id: rohan.id })).error, 'not_friends'); assert.deepEqual(await names(asha), ['Parth']); assert.deepEqual(await names(parth), ['Asha', 'Rohan']);
  assert.equal((await call({ id: rohan.id, key: asha.key }, { do: 'friends' })).status, 401); assert.equal((await call('', { do: 'list', id: rohan.id })).status, 401);
  assert.equal((await call(asha, { do: 'list', id: '../u/' + rohan.id })).error, 'not_friends');
});
test('nobody can change someone else’s list', async () => {
  await call(asha, { do: 'share', id: rohan.id, items: [] }); assert.equal((await call(parth, { do: 'list', id: rohan.id })).items.length, 1); });
test('members connect with a code, rename, remove and leave', async () => {
  const { code } = await call(rohan, { do: 'invite' }); assert.equal((await call(asha, { do: 'accept', code })).name, 'Rohan'); assert.deepEqual(await names(asha), ['Parth', 'Rohan']);
  await call(rohan, { do: 'rename', name: 'Ro' }); assert.deepEqual(await names(asha), ['Parth', 'Ro']);
  await call(parth, { do: 'remove', id: rohan.id }); assert.deepEqual([await names(parth), await names(rohan)], [['Asha'], ['Asha']]); assert.equal((await call(rohan, { do: 'list', id: parth.id })).error, 'not_friends');
  await call(rohan, { do: 'invite' }); await call(rohan, { do: 'leave' }); assert.deepEqual(await names(asha), ['Parth']); assert.equal((await call(rohan, { do: 'friends' })).status, 401);
  assert.equal((await getStore().list({ prefix: '' })).blobs.filter(b => b.key.includes(rohan.id)).length, 0);
});
test('cleans names, covers and odd input', async () => {
  assert.equal(cleanName('  Ro\u202Ehan\n  P  '), 'Rohan P'); assert.equal(cleanName({}).length <= 24, true); assert.equal(cleanItem(film('A', 7.3, { img: 'https://upload.wikimedia.org/a.jpg' })).r, 7.5);
  assert.equal(cleanItem(film('A', 7, { img: 'https://upload.wikimedia.org.evil.com/a.jpg' })).img, undefined); assert.equal(cleanItem(film('A', 7, { id: '"><img' })), null);
  assert.equal((await call(asha, { do: 'share', items: 'x' })).status, 400); assert.equal((await call(asha, { do: 'nope' })).status, 400); assert.equal((await call(asha, null)).status, 400);
});
test('keeps season scores for shows only', () => {
  const x = cleanItem({ id: 't-silicon-valley-2014', t: 'Silicon Valley', y: 2014, k: 't', g: 'Comedy', r: 8.3, rs: true, sn: 6, sr: { 1: 9, 2: 7.5, 0: 5, x: 4, 3: 99, 4: 'a' }, at: 1 });
  assert.deepEqual([x.r, x.sr, x.sn, x.rs], [8.3, { 1: 9, 2: 7.5 }, 6, true]); assert.equal(cleanItem(film('A', 7, { sr: { 1: 5 } })).sr, undefined); });
