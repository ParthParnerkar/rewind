// Where a title is streaming. The data is from the Streaming Availability API by Movie of the Night, which allows 1,000 free lookups a month,
// so every answer is kept for ten days and only the owner and friends can cause a new lookup.
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
import { whoIs } from '../lib/who.mjs';
import { norm, pickTitle, included } from '../lib/streams.mjs';
const FRESH = 10 * 864e5, PER_MONTH = 950, PER_DAY = { owner: 150, friend: 40 };
const send = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });

export default async (req, context) => {
  if (req.method !== 'GET') return send({ error: 'bad_request' }, 405);
  const q = new URL(req.url).searchParams, t = (q.get('t') || '').trim().slice(0, 150), y = +q.get('y'), tv = q.get('k') === 't';
  if (!norm(t) || !Number.isInteger(y) || y < 1870 || y > 2100) return send({ error: 'bad_request' }, 400);
  const db = getStore({ name: 'rewind-watch', consistency: 'strong' }), json = k => db.get(k, { type: 'json' }), now = Date.now();
  let c = String(context?.geo?.country?.code || 'US').toLowerCase(); if (!/^[a-z]{2}$/.test(c) || await db.get('no-country/' + c)) c = 'us';
  const keyOf = c => `t/${c}/${tv ? 't' : 'm'}/${createHash('sha256').update(norm(t) + '|' + y).digest('hex').slice(0, 32)}`;
  let had = await json(keyOf(c)); if (had && now - had.at < FRESH) return send(had);
  const old = (error, status) => had ? send({ ...had, old: true }) : send({ error }, status);      // an older answer is better than none

  const key = process.env.STREAMING_API_KEY; if (!key) return old('not_set_up', 503);
  const who = await whoIs(req, getStore({ name: 'rewind-friends', consistency: 'strong' })); if (!who) return old('signed_out', 401);
  const day = new Date(now).toISOString().slice(0, 10), month = 'used/' + day.slice(0, 7), mine = 'by/' + who.id;
  const [used, was, pause] = await Promise.all([json(month), json(mine), json('pause')]), n = was?.day === day ? was.n : 0;
  if ((used?.n || 0) >= PER_MONTH || (pause?.until || 0) > now || n >= PER_DAY[who.id === 'owner' ? 'owner' : 'friend']) return old('enough', 429);

  const look = c => fetch('https://api.movieofthenight.com/v4/shows/search/title?' + new URLSearchParams({ title: t, country: c, show_type: tv ? 'series' : 'movie', series_granularity: 'show', output_language: 'en' }), { headers: { 'X-API-Key': key }, signal: AbortSignal.timeout(8000) });
  let calls = 1, r, list;
  try {
    r = await look(c);
    if (r.status === 400 && c !== 'us') { const abroad = c; c = 'us'; had = await json(keyOf(c)); calls++; r = await look(c); if (r.ok) await db.set('no-country/' + abroad, '1'); }      // a country they don't cover
    if (r.ok) list = await r.json();
  } catch (e) { console.error('Streaming lookup failed', e?.name); }
  await Promise.all([db.setJSON(month, { n: (used?.n || 0) + calls }), db.setJSON(mine, { day, n: n + calls })]);
  if (r?.status === 429) await db.setJSON('pause', { until: now + 6 * 36e5 });
  if (r?.status === 401 || r?.status === 403) { console.error('The streaming key was refused', r.status); return old('bad_key', 503); }
  if (!Array.isArray(list)) return old(r?.status === 429 ? 'enough' : 'busy', r?.status === 429 ? 429 : 502);

  const hit = pickTitle(list, { t, y, tv }), o = { at: now, c, known: !!hit, on: hit ? included(hit.streamingOptions?.[c]) : [] };
  await db.setJSON(keyOf(c), o); return send(o);
};
export const config = { path: '/api/watch' };
