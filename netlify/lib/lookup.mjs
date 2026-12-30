// Finds the movie (Wikipedia) or show (TVMaze) that a typed title means. Mirrors the matching in site/app.js.
const UA = { 'user-agent': 'Rewind/1.2 (personal movie journal; https://github.com/ParthParnerkar/rewind)' };
export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
import { known } from './known.mjs';
const GENRES = [['Animation', /animat|anime/], ['Horror', /horror|slasher/], ['Sci-Fi', /science fiction|sci-fi|science-fiction|dystopian/], ['Musical', /musical|music/], ['Romance', /romantic|romance/], ['Action', /superhero|action|martial|spy|war film|\bwar\b/], ['Crime', /crime|heist|gangster|detective|police/], ['Thriller', /thriller|mystery/], ['Fantasy', /fantasy|mytholog/], ['Comedy', /comedy|sitcom|satir/]];
const genreOf = s => (GENRES.find(g => g[1].test(s.toLowerCase())) || ['Drama'])[0];
const BAD = /\b(series of films|film series|franchise|trilogy|soundtrack|album|song|single|episode|season|character|novel|book|video game|company|studio|award|festival|actor|actress|singer|genre|topics)\b/i;

export function fromWiki(p) {
  const ext = p.extract || '', d = (p.description || ext.split('. ')[0]).replace(/\b(based on|about|by|directed by|starring)\b.*$/i, ''), t0 = p.title;
  if (/^(List of|Category:)/.test(t0) || BAD.test(d) || /\((soundtrack|film series|franchise|season \d|character)/i.test(t0) || !/\b(film|movie)\b/i.test(d)) return null;
  const y = +((p.description || '').match(/\b(19|20)\d\d\b/) || t0.match(/\b(19|20)\d\d\b/) || ext.match(/\b(19|20)\d\d\b/) || [0])[0];
  if (!y) return null;
  return { t: t0.replace(/ \([^)]*(film|movie)\)$/i, ''), y, k: /hindi/i.test(ext) ? 'b' : 'h', g: genreOf(d + ' ' + ext.split('. ')[0]), img: /^https:/.test(p.thumbnail?.source || '') ? p.thumbnail.source : '', ref: t0 };
}
const fromTv = o => { const y = +(o.premiered || '').slice(0, 4); return o.name && y ? { t: o.name, y, k: 't', g: genreOf((o.genres || []).join(' ') + ' ' + (o.type || '')), img: o.image?.medium || '', ref: String(o.id), weight: o.weight || 0 } : null; };

async function json(url) { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(7000) }); if (!r.ok) throw Error('http ' + r.status); return r.json(); }
const wiki = p => json('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, prop: 'pageimages|description|extracts', piprop: 'thumbnail', pithumbsize: 500, pilicense: 'any', pilimit: 50, exintro: 1, explaintext: 1, exsentences: 2, exlimit: 20, ...p }))
  .then(r => (r.query?.pages || []).sort((a, b) => a.index - b.index).map(o => fromWiki(o)).filter(Boolean));

function rate(x, i, q) {
  const n = norm(x.t), full = norm(q.full), short = norm(q.title);
  if (n === norm(q.typed) && n !== short) return 150 - i;           // the whole phrase is a title, like The Truman Show
  let s = n === full ? 100 : n === short ? 95 : n.startsWith(short) ? 55 : (' ' + n).includes(' ' + short) ? 40 : 0;
  if (q.year) s += Math.abs(x.y - q.year) < 2 ? 30 : n === full ? 0 : -45;
  if (q.kind) s += (q.kind === 't') === (x.k === 't') ? 40 : -60;
  // for equal titles prefer the better known one: search order for movies, popularity for shows
  s -= Math.min(i, 12) * 1.2;
  if (x.k === 't') s += (x.weight - 88) / 8 - 4;
  if (known(x)) s += 25;
  return s + (x.img ? 3 : 0);
}
export async function lookup(q) {
  const movie = q.kind !== 't' || q.typed !== q.title, tv = q.kind !== 'm', none = () => null;
  const [a, b, c] = await Promise.all([
    movie ? wiki({ generator: 'prefixsearch', gpssearch: q.title, gpslimit: 20 }).catch(none) : [],
    movie ? wiki({ generator: 'search', gsrsearch: q.typed + ' film', gsrlimit: 10 }).catch(none) : [],
    tv ? json('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(q.title)).then(r => r.map(o => fromTv(o.show)).filter(Boolean)).catch(none) : [],
  ]);
  if (!a && !b && !c) throw Error('offline');
  const seen = new Map();
  for (const l of [a, b, c]) (l || []).forEach((x, i) => { const k = (x.k === 't') + norm(x.t) + x.y, s = rate(x, i, q), was = seen.get(k); if (!was || was.s < s) seen.set(k, { x, s }); });
  const best = [...seen.values()].sort((m, n) => n.s - m.s);
  // the search service fixes small typos, so its first movie is still a fair guess when nothing matches exactly
  const pick = best[0]?.s > 30 ? best[0].x : (a || [])[0] && close(a[0].t, q.title) ? a[0] : null;
  if (!pick) return null;
  const same = best.filter(o => o.x !== pick && norm(o.x.t) === norm(pick.t)).map(o => o.x).slice(0, 3);
  const { weight, ...item } = pick;
  return { item, others: same };
}
// small spelling differences only
export function close(a, b) {
  a = norm(a); b = norm(b); const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
  return d[a.length][b.length] <= Math.max(1, Math.floor(b.length / 4));
}
