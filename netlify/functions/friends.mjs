// Friends: each person has a name, a private key kept on their phone, and a copy of their scores that only friends can read.
// A person can only ever write their own list. Notes, tags, dates watched and Watch later never reach this file.
import { getStore } from '@netlify/blobs';
import { randomBytes, createHash } from 'node:crypto';
import { appKey, same, newCode } from '../lib/auth.mjs';

const send = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
const sha = s => createHash('sha256').update(s).digest('hex');
const DAY = 864e5, MAX_PEOPLE = 100, MAX_FRIENDS = 50, MAX_ITEMS = 4000, MAX_BODY = 1500000;
const GENRES = ['Action', 'Animation', 'Comedy', 'Crime', 'Drama', 'Fantasy', 'Horror', 'Musical', 'Romance', 'Sci-Fi', 'Thriller'];
export const cleanName = s => [...String(s ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 24).join('').trim();
const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const picture = u => { try { const x = new URL(u); return x.protocol === 'https:' && ['upload.wikimedia.org', 'thumb.wikimedia.org', 'static.tvmaze.com'].includes(x.hostname) && u.length < 500 ? x.href : ''; } catch { return ''; } };

// Keeps only the title and its score, whatever the phone sends.
export function cleanItem(o) {
  if (!o || typeof o.t !== 'string' || !o.t.trim() || !['h', 'b', 't'].includes(o.k) || !/^[\w.~:@+-]{1,120}$/.test(o.id || '')) return null;
  if (typeof o.r !== 'number' || !(o.r >= 0 && o.r <= 10) || !Number.isInteger(o.y) || o.y < 1870 || o.y > 2100) return null;
  const x = { id: o.id, t: o.t.trim().slice(0, 150), y: o.y, k: o.k, g: GENRES.includes(o.g) ? o.g : 'Drama', r: o.k === 't' && o.rs ? Math.round(o.r * 10) / 10 : Math.round(o.r * 2) / 2, at: Number.isFinite(o.at) ? o.at : 0 };
  if (o.k === 't' && o.sr && typeof o.sr === 'object') {     // season scores, shown under the show
    const sr = Object.entries(o.sr).filter(([n, r]) => /^[1-9]\d{0,3}$/.test(n) && typeof r === 'number' && r >= 0 && r <= 10).slice(0, 100).map(([n, r]) => [n, Math.round(r * 2) / 2]);
    if (sr.length) { x.sr = Object.fromEntries(sr); if (Number.isInteger(o.sn) && o.sn > 0 && o.sn < 1000) x.sn = o.sn; if (o.rs) x.rs = true; }
  }
  const img = picture(o.img); if (img) x.img = img; if (typeof o.ref === 'string' || typeof o.ref === 'number') x.ref = String(o.ref).slice(0, 200);
  return x;
}

export default async req => {
  if (req.method !== 'POST') return send({ error: 'bad_request' }, 405);
  const text = await req.text(); if (text.length > MAX_BODY) return send({ error: 'too_big' }, 413);
  let b; try { b = JSON.parse(text); } catch {} if (!b || typeof b !== 'object') return send({ error: 'bad_request' }, 400);
  const db = getStore({ name: 'rewind-friends', consistency: 'strong' }), json = k => db.get(k, { type: 'json' });
  const ids = async prefix => (await db.list({ prefix })).blobs.map(x => x.key.slice(prefix.length));
  const invite = async code => { const c = cleanCode(code), v = c.length === 8 && await json('inv/' + c); return v && v.until > Date.now() && await json('u/' + v.by) ? { code: c, by: v.by } : null; };
  const link = (a, z) => Promise.all([db.set(`link/${a}/${z}`, '1'), db.set(`link/${z}/${a}`, '1')]);
  const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '');

  if (b.do === 'join') {                                   // with a friend's invite, or as the owner of this Rewind (the phone paired with Slack)
    const secret = process.env.SLACK_SIGNING_SECRET, owner = !!secret && same(token, appKey(secret)), name = cleanName(b.name);
    if (!name) return send({ error: 'no_name' }, 400);
    const v = owner ? null : await invite(b.code); if (!owner && !v) return send({ error: 'bad_code' }, 403);
    if ((await ids('u/')).length >= MAX_PEOPLE) return send({ error: 'full' }, 403);
    if (v && (await ids(`link/${v.by}/`)).length >= MAX_FRIENDS) return send({ error: 'full' }, 403);
    const id = randomBytes(8).toString('hex'), key = randomBytes(32).toString('hex');
    if (v) await db.delete('inv/' + v.code);               // each invite works once
    await db.setJSON('u/' + id, { name, key: sha(key), at: Date.now() });
    if (v) await link(id, v.by);
    return send({ id, key, name, owner });
  }

  const [id, key] = token.split('.'), me = /^[0-9a-f]{16}$/.test(id || '') && await json('u/' + id);
  if (!me || !same(sha(key || ''), me.key)) return send({ error: 'signed_out' }, 401);

  if (b.do === 'friends') {
    const list = await Promise.all((await ids(`link/${id}/`)).map(async f => { const [u, s] = await Promise.all([json('u/' + f), json('sum/' + f)]); return u && { id: f, name: u.name, at: s?.at || 0, n: s?.n || 0 }; }));
    return send({ name: me.name, friends: list.filter(Boolean) });
  }
  if (b.do === 'list') {                                   // readable only while the two of you are friends
    const f = String(b.id || ''); if (!/^[0-9a-f]{16}$/.test(f) || !await db.get(`link/${id}/${f}`)) return send({ error: 'not_friends' }, 403);
    return send(await json('list/' + f) || { at: 0, items: [] });
  }
  if (b.do === 'share') {
    if (!Array.isArray(b.items) || b.items.length > MAX_ITEMS) return send({ error: 'bad_request' }, 400);
    const items = [...new Map(b.items.map(cleanItem).filter(Boolean).map(x => [x.id, x])).values()], at = Date.now();
    await db.setJSON('list/' + id, { at, items }); await db.setJSON('sum/' + id, { at, n: items.length });
    return send({ ok: true, n: items.length });
  }
  if (b.do === 'invite') {
    const mine = []; for (const c of await ids('inv/')) { const v = await json('inv/' + c); if (!v || v.until < Date.now()) await db.delete('inv/' + c); else if (v.by === id) mine.push([v.until, c]); }
    for (const [, c] of mine.sort((x, y) => y[0] - x[0]).slice(9)) await db.delete('inv/' + c);       // at most 10 open invites each
    const code = newCode(), until = Date.now() + 7 * DAY; await db.setJSON('inv/' + code, { by: id, until }); return send({ code, until });
  }
  if (b.do === 'accept') {
    const v = await invite(b.code); if (!v) return send({ error: 'bad_code' }, 403);
    if (v.by === id) return send({ error: 'own_code' }, 400);
    if ((await ids(`link/${id}/`)).length >= MAX_FRIENDS || (await ids(`link/${v.by}/`)).length >= MAX_FRIENDS) return send({ error: 'full' }, 403);
    await db.delete('inv/' + v.code); await link(id, v.by); return send({ ok: true, name: (await json('u/' + v.by)).name });
  }
  if (b.do === 'rename') { const name = cleanName(b.name); if (!name) return send({ error: 'no_name' }, 400); await db.setJSON('u/' + id, { ...me, name }); return send({ name }); }
  if (b.do === 'remove') { const f = String(b.id || ''); if (!/^[0-9a-f]{16}$/.test(f)) return send({ error: 'bad_request' }, 400); await Promise.all([db.delete(`link/${id}/${f}`), db.delete(`link/${f}/${id}`)]); return send({ ok: true }); }
  if (b.do === 'leave') {
    for (const f of await ids(`link/${id}/`)) await Promise.all([db.delete(`link/${id}/${f}`), db.delete(`link/${f}/${id}`)]);
    for (const c of await ids('inv/')) if ((await json('inv/' + c))?.by === id) await db.delete('inv/' + c);
    await Promise.all(['list/', 'sum/', 'u/'].map(k => db.delete(k + id))); return send({ ok: true });
  }
  return send({ error: 'bad_request' }, 400);
};
export const config = { path: '/api/friends', rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
