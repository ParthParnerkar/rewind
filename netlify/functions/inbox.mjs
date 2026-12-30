// The paired phone collects what was typed in Slack, then confirms, and it is deleted from here.
import { getStore } from '@netlify/blobs';
import { appKey, same } from '../lib/auth.mjs';
const send = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });

export default async req => {
  const secret = process.env.SLACK_SIGNING_SECRET; if (!secret) return send({ error: 'not_set_up' }, 503);
  const db = getStore({ name: 'rewind', consistency: 'strong' });
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
  if (body.pair) {
    const p = await db.get('pair', { type: 'json' }), ok = p && p.until > Date.now() && same(String(body.pair).toUpperCase().replace(/[^A-Z0-9]/g, ''), p.code);
    if (!ok) { if (p) { p.tries = (p.tries || 0) + 1; await (p.tries > 5 ? db.delete('pair') : db.setJSON('pair', p)); } return send({ error: 'bad_code' }, 403); }
    await db.delete('pair'); return send({ key: appKey(secret) });
  }
  if (!same((req.headers.get('authorization') || '').replace(/^Bearer /, ''), appKey(secret))) return send({ error: 'not_paired' }, 401);
  const keys = (await db.list({ prefix: 'op/' })).blobs.map(b => b.key).sort();
  if (body.done) {                                        // everything up to this one is safely in the app
    await Promise.all(keys.filter(k => k <= 'op/' + body.done).map(k => db.delete(k)));
    const old = String(Date.now() / 1000 - 86400); await Promise.all((await db.list({ prefix: 'seen/' })).blobs.filter(b => b.key < 'seen/' + old).map(b => db.delete(b.key)));
    return send({ ok: true });
  }
  const ops = await Promise.all(keys.slice(0, 100).map(async k => ({ ...(await db.get(k, { type: 'json' })), id: k.slice(3) })));
  return send({ ops: ops.filter(o => o.type) });
};
export const config = { path: '/api/inbox' };
