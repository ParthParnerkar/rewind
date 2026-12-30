// Slack sends each message in #rewind-movies here. "Interstellar, 10" is queued for the app to collect.
import { getStore } from '@netlify/blobs';
import { parse } from '../lib/parse.mjs';
import { lookup } from '../lib/lookup.mjs';
import { fromSlack, newCode } from '../lib/auth.mjs';

const CHANNEL = 'C0D20E3S48G', OWNER = 'U0D07N1BB7G';     // #rewind-movies, and the only person whose messages count
const HELP = 'Type a title and a score out of 10, like `Interstellar, 10`. You can add a note: `Dangal, 9.5, great acting`. For a certain version add the year or type: `Dune 1984, 6` or `Dark show, 9`. To score one season: `Silicon Valley season 2, 9`. To take back the last one, type `undo`.';
const fmt = n => String(n), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function say(method, body) {
  const r = await fetch('https://slack.com/api/' + method, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8', authorization: 'Bearer ' + process.env.SLACK_BOT_TOKEN }, body: JSON.stringify(body) });
  const o = await r.json().catch(() => ({})); if (!o.ok) console.error('Slack refused', method, o.error);
}

export async function handle(e) {
  const db = getStore({ name: 'rewind', consistency: 'strong' });
  if (await db.get('seen/' + e.ts)) return;               // Slack repeats a message when an answer is slow
  await db.set('seen/' + e.ts, '1');
  const reply = text => say('chat.postMessage', { channel: e.channel, thread_ts: e.ts, text, unfurl_links: false }), word = e.text.trim().toLowerCase();

  if (word === 'help') return reply(HELP);
  if (word === 'connect') {
    const code = newCode(); await db.setJSON('pair', { code, until: Date.now() + 10 * 60e3 });
    return say('chat.postEphemeral', { channel: e.channel, user: e.user, text: `Your Rewind code is \`${code}\`. In Rewind, open Stats, find “Add from Slack” and enter it within 10 minutes. Only you can see this.` });
  }
  if (word === 'undo') {
    const last = await db.get('last', { type: 'json' });
    if (!last) return reply('There’s nothing to undo.');
    await db.setJSON(`op/${e.ts}-0`, { type: 'undo', of: last.id }); await db.delete('last');
    return reply(`Took back *${esc(last.t)}*. Rewind will match the next time you open it.`);
  }
  const lines = parse(e.text), out = [];
  if (!lines.some(l => l.entry)) return reply('I didn’t catch a score there. ' + HELP);
  for (const [i, { line, entry }] of lines.entries()) {
    if (!entry) { out.push(`Skipped “${esc(line.slice(0, 80))}”: no score found.`); continue; }
    if (!entry.valid) { out.push(`Skipped *${esc(entry.full)}*: scores go from 0 to 10.`); continue; }
    let hit; try { hit = await lookup(entry); } catch { out.push(`Couldn’t look up *${esc(entry.full)}* just now. Try it again in a minute.`); continue; }
    if (!hit) { out.push(`Couldn’t find *${esc(entry.full)}*. Check the spelling, or add the year.`); continue; }
    const id = `${e.ts}-${i}`, x = hit.item, season = x.k === 't' ? entry.season : 0;
    if (entry.season && x.k !== 't') { out.push(`Couldn’t find a show called *${esc(entry.full)}*. Check the spelling.`); continue; }
    if (season) {                                         // check the season exists; if TVMaze can't be reached, take it as typed
      const list = await fetch(`https://api.tvmaze.com/shows/${encodeURIComponent(x.ref)}/seasons`).then(r => r.ok ? r.json() : null).catch(() => null), day = new Date().toISOString().slice(0, 10), aired = (Array.isArray(list) ? list : []).filter(s => s.number > 0 && s.premiereDate && s.premiereDate <= day);
      if (aired.length && !aired.some(s => s.number === season)) { out.push(`*${esc(x.t)}* has ${aired.length} season${aired.length === 1 ? '' : 's'} so far, so I skipped season ${season}.`); continue; }
      if (aired.length) x.sn = aired.length;
    }
    await db.setJSON('op/' + id, { type: 'add', id, item: x, ...(season ? { season } : {}), r: entry.score, note: entry.note, at: Math.round(+e.ts * 1000) });
    await db.setJSON('last', { id, t: x.t });
    const other = hit.others[0], tag = o => `${o.y}, ${o.k === 't' ? 'show' : 'movie'}`;
    out.push(`Added *${esc(x.t)}* (${tag(x)})${season ? ` season ${season}` : ''}, ${fmt(entry.score)}/10.` + (other ? ` If you meant the ${other.y} ${other.k === 't' ? 'show' : 'movie'}, type \`undo\`, then \`${esc(other.t)} ${other.k === x.k || (other.k !== 't' && x.k !== 't') ? other.y : other.k === 't' ? 'show' : 'movie'}, ${fmt(entry.score)}\`.` : ''));
  }
  return reply(out.join('\n'));
}

export default async (req, context) => {
  if (req.method !== 'POST') return new Response('Rewind’s Slack bot is running.');
  const body = await req.text(); let o; try { o = JSON.parse(body); } catch { return new Response('', { status: 400 }); }
  // Slack's one-time check that this address works. It happens before the keys exist and only echoes back.
  if (o.type === 'url_verification') return new Response(String(o.challenge || '').replace(/[^\w.-]/g, '').slice(0, 200), { headers: { 'content-type': 'text/plain' } });
  if (!fromSlack(body, req.headers, process.env.SLACK_SIGNING_SECRET)) return new Response('', { status: 401 });
  const e = o.event || {};
  if (e.type === 'message' && !e.subtype && !e.bot_id && !e.thread_ts && e.channel === CHANNEL && e.user === OWNER && typeof e.text === 'string') {
    const job = handle(e).catch(err => console.error(err));
    if (context?.waitUntil) context.waitUntil(job); else await job;
  }
  return new Response('');
};
export const config = { path: '/api/slack' };
