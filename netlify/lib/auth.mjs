import { createHmac, timingSafeEqual, randomInt } from 'node:crypto';
const hmac = (key, text) => createHmac('sha256', key).update(text).digest('hex');
export const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };

// Slack signs every request; anything unsigned, altered or older than five minutes is refused.
export function fromSlack(body, headers, secret, now = Date.now()) {
  const ts = headers.get('x-slack-request-timestamp') || '', sig = headers.get('x-slack-signature') || '';
  return !!secret && /^\d+$/.test(ts) && Math.abs(now / 1000 - ts) < 300 && same(sig, 'v0=' + hmac(secret, `v0:${ts}:${body}`));
}
// The key that a paired phone uses to collect its movies.
export const appKey = secret => hmac(secret, 'rewind-app-v1');
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join('');
