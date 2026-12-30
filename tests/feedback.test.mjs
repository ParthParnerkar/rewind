import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs'; import feedback from '../netlify/functions/feedback.mjs'; import { appKey } from '../netlify/lib/auth.mjs';
process.env.SLACK_SIGNING_SECRET = 'test-secret'; process.env.SLACK_BOT_TOKEN = 'test-token';
const sent = []; let ok = true; globalThis.fetch = async (u, o) => { sent.push(JSON.parse(o.body)); return Response.json({ ok }); };
const call = async (key, body) => { const r = await feedback(new Request('https://x/api/feedback', { method: 'POST', headers: { authorization: 'Bearer ' + key }, body: JSON.stringify(body) })); return { status: r.status, ...(await r.json()) }; };
const id = 'a'.repeat(16); await getStore().setJSON('u/' + id, { name: 'Ro <b>', key: createHash('sha256').update('k').digest('hex') });
test('strangers can’t post', async () => { assert.equal((await call('', { text: 'hi' })).status, 401); assert.equal((await call(id + '.wrong', { text: 'hi' })).status, 401); assert.equal(sent.length, 0); });
test('friends and the owner can, and nobody can ping the channel', async () => {
  assert.ok((await call(id + '.k', { kind: 'idea', text: 'Add posters\n<!channel> hello', version: '1.4, 30 Dec 2026' })).ok);
  assert.equal(sent[0].channel, 'C0D20E3S48G'); assert.equal(sent[0].text, '*Idea* from Ro &lt;b&gt;\n> Add posters\n> &lt;!channel&gt; hello\n_Rewind 1.4, 30 Dec 2026_');
  assert.ok((await call(appKey('test-secret'), { kind: 'constructor', text: 'x' })).ok); assert.equal(sent[1].text, '*Feedback*\n> x');
});
test('empty, failed and too many', async () => { assert.equal((await call(id + '.k', { text: '  ' })).error, 'empty'); ok = false; assert.equal((await call(id + '.k', { text: 'x' })).error, 'not_sent'); ok = true; let r; for (let i = 0; i < 20; i++) r = await call(id + '.k', { text: 'x' }); assert.equal(r.error, 'enough'); });
