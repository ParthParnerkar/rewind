// Picks the right title from a search answer and keeps only the services that really include it.
export const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/['’`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const tight = s => norm(s).replace(/^(the|a|an) /, '').replace(/ /g, '');

// Best known first. Services that are not here are too small to be useful and are left out.
const ORDER = ['netflix', 'prime', 'disney', 'hulu', 'hbo', 'youtube', 'apple', 'peacock', 'paramount', 'hotstar', 'zee5', 'sonyliv', 'now', 'iplayer', 'itvx', 'all4', 'stan', 'binge', 'crave', 'wow', 'starz', 'mgmplus', 'amc', 'crunchyroll', 'discovery', 'criterion', 'mubi', 'shudder', 'britbox', 'acorntv', 'pbs', 'tubi', 'plutotv', 'roku', 'plex', 'xumoplay', 'rakutenviki', 'kanopy', 'hoopla', 'curiosity'];
const https = u => { try { const x = new URL(u); return x.protocol === 'https:' && u.length < 1000 ? x.href : ''; } catch { return ''; } };

export function pickTitle(list, { t, y, tv }) {
  const kind = tv ? 'series' : 'movie', year = s => (tv ? s.firstAirYear : s.releaseYear) || 0;
  const near = (Array.isArray(list) ? list : []).filter(s => s?.showType === kind && Math.abs(year(s) - y) <= 1).sort((a, b) => Math.abs(year(a) - y) - Math.abs(year(b) - y));
  const names = s => [s.title, s.originalTitle].filter(Boolean), want = tight(t);
  const exact = near.find(s => names(s).some(n => tight(n) === want)); if (exact) return exact;
  // "Birdman" is listed as "Birdman or (The Unexpected Virtue of Ignorance)": accept a longer or shorter name only if the year is the same and nothing else fits
  const a = norm(t), loose = near.filter(s => year(s) === y && names(s).some(n => { const b = norm(n), [short, long] = a.length < b.length ? [a, b] : [b, a]; return short.length > 4 && long.startsWith(short + ' '); }));
  return loose.length === 1 ? loose[0] : null;
}

// Included with the service, or free. Extra channels (type "addon"), rentals and purchases never get through.
export function included(options) {
  const by = new Map();
  for (const o of Array.isArray(options) ? options : []) {
    const id = o?.service?.id, link = https(o?.link); if (!link || !ORDER.includes(id) || o.addon || !['subscription', 'free'].includes(o.type)) continue;
    const was = by.get(id); if (!was || (o.type === 'subscription' && was.free)) by.set(id, { id, name: String(o.service.name || id).slice(0, 40), link, free: o.type === 'free', ...(o.expiresSoon && o.expiresOn ? { ends: o.expiresOn * 1000 } : {}) });
  }
  return [...by.values()].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).slice(0, 10);
}
