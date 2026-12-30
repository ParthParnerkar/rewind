// Turns "Interstellar, 10" or "Dune 2021, 8.5, loved the music" into { title, year, kind, score, note }.
const decode = s => s.replace(/<(?:https?:[^|>]+\|)?([^>]*)>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[*_~`]/g, '');

export function parseLine(raw) {
  const s = decode(raw).trim();
  const m = s.match(/^(.+?)\s*(?:,|:|\s[-–—]\s|\|)\s*(\d{1,2}(?:\.\d+)?)\s*(?:\/\s*10)?\s*(?:(?:,|:|\s[-–—]\s|\|)\s*(.+))?$/);
  if (!m) return null;
  const score = Math.round(+m[2] * 2) / 2;
  const typed = m[1].trim(); let title = typed, kind = '', season = 0;
  const n = title.match(/^(.+?)[\s,]+\(?(?:season\s*|s)(\d{1,2})\)?$/i); if (n && +n[2]) { season = +n[2]; kind = 't'; title = n[1].trim(); }          // "Dark season 2" or "Dark S2"
  const k = title.match(/^(.+?)\s*\(?\b(tv show|tv series|tv|show|series|movie|film)\)?$/i);
  if (k && !season) { kind = /movie|film/i.test(k[2]) ? 'm' : 't'; title = k[1].trim(); }
  const y = title.match(/^(.+?)\s*\(?\b((?:19|20)\d\d)\)?$/), max = new Date().getFullYear() + 1;
  const year = y && +y[2] <= max ? +y[2] : 0;
  return { typed: season ? title : typed, season, full: title, title: year ? y[1].trim() : title, year, kind, score, valid: +m[2] <= 10, note: (m[3] || '').trim().slice(0, 1500) };
}
export const parse = text => String(text || '').split('\n').map(l => l.trim()).filter(Boolean).slice(0, 10).map(l => ({ line: l, entry: parseLine(l) }));
