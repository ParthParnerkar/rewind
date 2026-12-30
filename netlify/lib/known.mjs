// The app's starter list, used to prefer the well-known title when several share a name.
import './window.mjs';
import '../../site/catalog.js';
const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ \(us\)$/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const set = new Set(Object.entries(globalThis.window.CATALOG).flatMap(([k, s]) => s.trim().split('\n').flatMap(l => { const [t, y] = l.split('|'); return [-1, 0, 1].map(d => (k === 't') + plain(t) + (+y + d)); })));
delete globalThis.window;
export const known = x => set.has((x.k === 't') + plain(x.t) + x.y);
