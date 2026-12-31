// Who is calling: the owner (the phone paired with Slack) or someone who joined Friends. Anyone else is null.
import { createHash } from 'node:crypto';
import { appKey, same } from './auth.mjs';
export async function whoIs(req, people) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), secret = process.env.SLACK_SIGNING_SECRET;
  if (secret && same(token, appKey(secret))) return { id: 'owner', name: '' };
  const [id, key] = token.split('.'), u = /^[0-9a-f]{16}$/.test(id || '') && await people.get('u/' + id, { type: 'json' });
  return u && same(createHash('sha256').update(key || '').digest('hex'), u.key) ? { id, name: u.name } : null;
}
