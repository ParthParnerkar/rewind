// The Feedback button. Posts ideas and bugs to Slack, but only from people already in this Rewind.
import { getStore } from '@netlify/blobs';
import { whoIs } from '../lib/who.mjs';
const CHANNEL = 'C0D20E3S48G', PER_DAY = 20, KINDS = { idea: 'Idea', bug: 'Bug', other: 'Feedback' };      // #rewind-movies
const send = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default async req => {
  if (req.method !== 'POST') return send({ error: 'bad_request' }, 405);
  const secret = process.env.SLACK_SIGNING_SECRET, bot = process.env.SLACK_BOT_TOKEN; if (!secret || !bot) return send({ error: 'not_set_up' }, 503);
  const raw = await req.text(); if (raw.length > 20000) return send({ error: 'too_big' }, 413);
  let b; try { b = JSON.parse(raw); } catch {} if (!b || typeof b !== 'object') return send({ error: 'bad_request' }, 400);
  const db = getStore({ name: 'rewind-friends', consistency: 'strong' }), who = await whoIs(req, db);
  if (!who) return send({ error: 'signed_out' }, 401);
  const text = typeof b.text === 'string' ? b.text.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2000) : ''; if (!text) return send({ error: 'empty' }, 400);
  const day = new Date().toISOString().slice(0, 10), k = 'fb/' + who.id, was = await db.get(k, { type: 'json' }), n = was?.day === day ? was.n : 0; if (n >= PER_DAY) return send({ error: 'enough' }, 429);
  const kind = Object.hasOwn(KINDS, b.kind) ? KINDS[b.kind] : KINDS.other, version = String(b.version || '').replace(/[^\w ,.]/g, '').slice(0, 40);
  const r = await fetch('https://slack.com/api/chat.postMessage', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8', authorization: 'Bearer ' + bot }, body: JSON.stringify({ channel: CHANNEL, unfurl_links: false, unfurl_media: false, text: `*${kind}*${who.name ? ' from ' + esc(who.name) : ''}\n${esc(text).split('\n').map(l => '> ' + l).join('\n')}${version ? `\n_Rewind ${version}_` : ''}` }) }).then(r => r.json()).catch(() => ({}));
  if (!r.ok) { console.error('Slack refused feedback', r.error); return send({ error: 'not_sent' }, 502); }
  await db.setJSON(k, { day, n: n + 1 }); return send({ ok: true });
};
export const config = { path: '/api/feedback', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
