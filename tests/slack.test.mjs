import test from 'node:test'; import assert from 'node:assert/strict'; import { createHmac } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { parseLine } from '../netlify/lib/parse.mjs';
import slack from '../netlify/functions/slack.mjs'; import inbox from '../netlify/functions/inbox.mjs';
process.env.SLACK_SIGNING_SECRET = 'test-secret'; process.env.SLACK_BOT_TOKEN = 'test-token';
const P = (title, description, extract = '') => ({ title, description, extract, thumbnail: { source: 'https://upload.wikimedia.org/x.jpg' } });
const FILMS = [P('Interstellar (film)', '2014 film by Christopher Nolan', 'Interstellar is a 2014 epic science fiction film.'), P('The Truman Show', '1998 film by Peter Weir', 'It is a 1998 American comedy drama film.'), P('Dune (2021 film)', '2021 film by Denis Villeneuve', 'A 2021 American science fiction film.'), P('Dune (1984 film)', '1984 film by David Lynch', 'A 1984 American science fiction film.'), P('Dangal (2016 film)', '2016 Indian film by Nitesh Tiwari', 'A 2016 Indian Hindi-language sports drama film.'), P('Friends (1971 film)', '1971 film by Lewis Gilbert', 'A 1971 film.'), P('Monsters, Inc.', '2001 animated film by Pete Docter', 'A 2001 American animated film.'), P('Fargo (1996 film)', '1996 film by the Coens', 'A 1996 black comedy crime film.'), P('Interstellar (soundtrack)', '2014 soundtrack album')];
const SHOWS = [{ id: 431, name: 'Friends', premiered: '1994-09-22', genres: ['Comedy'], weight: 98, image: { medium: 'https://static.tvmaze.com/f.jpg' } }, { id: 32, name: 'Fargo', premiered: '2014-04-15', genres: ['Crime'], weight: 96 }];
const sent = []; let down = false;
globalThis.fetch = async (u, o) => { u = String(u);
  if (u.includes('slack.com')) { sent.push({ to: u.split('/').pop(), ...JSON.parse(o.body), auth: o.headers.authorization }); return Response.json({ ok: true }); }
  if (u.includes('/seasons')) return Response.json([1, 2, 3].map(number => ({ number, premiereDate: number > 2 ? '2099-01-01' : '2015-01-01' })));
  if (down) throw Error('down'); const q = new URL(u).searchParams, w = (q.get('gpssearch') || q.get('gsrsearch') || q.get('q')).toLowerCase().replace(/ film$/, '');
  if (u.includes('tvmaze')) return Response.json(SHOWS.filter(s => s.name.toLowerCase().includes(w)).map(show => ({ show })));
  return Response.json({ query: { pages: FILMS.filter(p => p.title.toLowerCase().startsWith(w)).map((p, i) => ({ ...p, index: i + 1 })) } }); };
let clock = 1798660000; const ts = () => `${++clock}.000100`;
const post = (event, { secret = 'test-secret', at = Math.floor(Date.now() / 1000), type = 'event_callback' } = {}) => { const body = JSON.stringify({ type, event }); return slack(new Request('https://x/api/slack', { method: 'POST', body, headers: { 'x-slack-request-timestamp': String(at), 'x-slack-signature': 'v0=' + createHmac('sha256', secret).update(`v0:${at}:${body}`).digest('hex') } })); };
const msg = (text, more = {}) => ({ type: 'message', channel: 'C0D20E3S48G', user: 'U0D07N1BB7G', ts: ts(), text, ...more });
const say = async t => { sent.length = 0; await post(msg(t)); return sent.map(s => s.text).join('|'); };
const call = (key, body) => inbox(new Request('https://x/api/inbox', { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + key }, body: body && JSON.stringify(body) }));

test('reads the ways people type it', () => {
  const f = s => { const p = parseLine(s); return p && [p.title, p.year, p.kind, p.score, p.note, p.valid]; };
  assert.deepEqual(f('Interstellar, 10'), ['Interstellar', 0, '', 10, '', true]);
  assert.deepEqual(f('Dangal, 9.5, great acting, and songs'), ['Dangal', 0, '', 9.5, 'great acting, and songs', true]);
  assert.deepEqual(f('Dune 2021, 8/10'), ['Dune', 2021, '', 8, '', true]);
  assert.deepEqual(f('Monsters, Inc., 9'), ['Monsters, Inc.', 0, '', 9, '', true]);
  assert.deepEqual(f('Blade Runner 2049 - 9'), ['Blade Runner 2049', 0, '', 9, '', true]);
  assert.deepEqual(f('1917, 8'), ['1917', 0, '', 8, '', true]);
  assert.deepEqual(f('Dark show, 9'), ['Dark', 0, 't', 9, '', true]);
  assert.deepEqual(f('Kapoor &amp; Sons, 8.3'), ['Kapoor & Sons', 0, '', 8.5, '', true]);
  const g = s => { const p = parseLine(s); return [p.title, p.kind, p.season, p.score]; };
  assert.deepEqual([g('Fargo season 2, 9'), g('Fargo S2, 8.5'), g("Ocean's 8, 7"), g('Dark show, 9')], [['Fargo', 't', 2, 9], ['Fargo', 't', 2, 8.5], ["Ocean's 8", '', 0, 7], ['Dark', 't', 0, 9]]);
  assert.equal(f('hello there'), null); assert.equal(parseLine('Twilight, 11').valid, false);
});
test('refuses anything not really from Slack', async () => {
  assert.equal((await post(msg('Interstellar, 10'), { secret: 'wrong' })).status, 401);
  assert.equal((await post(msg('Interstellar, 10'), { at: Math.floor(Date.now() / 1000) - 900 })).status, 401);
  assert.equal((await getStore().list({ prefix: 'op/' })).blobs.length, 0);
});
test('answers the address check', async () => { const r = await slack(new Request('https://x', { method: 'POST', body: JSON.stringify({ type: 'url_verification', challenge: 'abc123' }) })); assert.equal(await r.text(), 'abc123'); });
test('ignores other people, other channels, threads and bots', async () => {
  sent.length = 0; for (const m of [{ user: 'U0D030ETBJT' }, { channel: 'C0D04CCRKKP' }, { thread_ts: '1.1' }, { bot_id: 'B1' }, { subtype: 'message_changed' }]) await post(msg('Interstellar, 10', m)); assert.equal(sent.length, 0); });
test('adds, picks the right title, and answers', async () => {
  assert.match(await say('Interstellar, 10'), /Added \*Interstellar\* \(2014, movie\), 10\/10\.$/);
  assert.match(await say('The Truman Show, 9'), /The Truman Show\* \(1998, movie\)/);
  assert.match(await say('Friends, 9'), /Friends\* \(1994, show\)/);
  assert.match(await say('Dune, 8'), /Dune\* \(2021, movie\).*undo.*Dune 1984, 8/);
  assert.match(await say('Dune 1984, 6'), /Dune\* \(1984/);
  assert.match(await say('Fargo show, 8'), /Fargo\* \(2014, show\)/); assert.match(await say('Fargo movie, 8'), /Fargo\* \(1996, movie\)/);
  assert.match(await say('Zzzz, 5'), /Couldn’t find/); assert.match(await say('Interstellar, 12'), /0 to 10/); assert.match(await say('hello'), /didn’t catch/);
  assert.match(await say('Interstellar, 9\nDangal, 9.5, wow'), /Interstellar[^]*Dangal\* \(2016/);
  down = true; assert.match(await say('Dangal, 7'), /Try it again/); down = false;
  assert.ok(sent.every(s => s.auth === 'Bearer test-token' && s.thread_ts));
});
test('a repeated delivery counts once', async () => { sent.length = 0; const m = msg('Dangal, 9'); await post(m); await post(m); assert.equal(sent.length, 1); });
test('pairs once, hands over the list, then deletes it', async () => {
  assert.equal((await call('nope')).status, 401);
  sent.length = 0; await post(msg('connect')); assert.equal(sent[0].to, 'chat.postEphemeral'); const code = sent[0].text.match(/`([A-Z0-9]{8})`/)[1];
  assert.equal((await call('', { pair: 'AAAAAAAA' })).status, 403);
  const { key } = await (await call('', { pair: code.toLowerCase() })).json(); assert.equal(key.length, 64); assert.equal((await call('', { pair: code })).status, 403);
  await say('undo'); const { ops } = await (await call(key)).json(); assert.equal(ops.at(-1).type, 'undo'); assert.equal(ops[0].item.t, 'Interstellar'); assert.equal(ops[0].r, 10); assert.equal(ops.at(-1).of, ops.at(-2).id);
  await call(key, { done: ops.at(-1).id }); assert.equal((await (await call(key)).json()).ops.length, 0);
});
test('guessing codes locks out', async () => { sent.length = 0; await post(msg('connect')); const code = sent[0].text.match(/`([A-Z0-9]{8})`/)[1]; for (let i = 0; i < 6; i++) await call('', { pair: 'BBBBBBBB' }); assert.equal((await call('', { pair: code })).status, 403); });
test('scores one season of a show', async () => {
  const add = await say('Fargo season 2, 9'); assert.match(add, /^Added \*Fargo\* \(2014, show\) season 2, 9\/10/);
  assert.match(await say('Fargo S3, 9'), /has 2 seasons so far, so I skipped season 3/);
  const db = getStore(), all = await Promise.all((await db.list({ prefix: 'op/' })).blobs.map(b => db.get(b.key, { type: 'json' }))), o = all.filter(o => o.season); assert.equal(o.length, 1); assert.deepEqual([o[0].season, o[0].r, o[0].item.sn, o[0].item.k], [2, 9, 2, 't']);
});
