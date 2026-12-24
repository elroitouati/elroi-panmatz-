// בנאי קטן לקובצי Lottie: שכבות וקטוריות, מפתחות תנועה ועקומות. בלי טקסט, בלי אפקטים
// ובלי blend modes — רק מה שהנגן באנדרואיד, ב-iOS ובדפדפן יודע להציג זהה.
export const FPS = 60;
const rgb = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4));

export const E = {
  out: [0.16, 1, 0.3, 1], outSoft: [0.33, 1, 0.68, 1], in: [0.55, 0, 0.9, 0.4],
  inOut: [0.65, 0, 0.35, 1], back: [0.34, 1.56, 0.64, 1], linear: [0.33, 0.33, 0.67, 0.67],
};
// k([[frame, value, ease?], ...]) — ease הוא העקומה שמובילה מהמפתח הזה לבא אחריו
export function k(list) {
  if (!Array.isArray(list) || !Array.isArray(list[0])) return { a: 0, k: list };
  if (list.length === 1) return { a: 0, k: list[0][1] };
  const arr = (v) => (Array.isArray(v) ? v : [v]);
  return { a: 1, k: list.map(([t, v, e = E.out], i) => {
    if (i === list.length - 1) return { t, s: arr(v) };
    const n = arr(v).length, f = (x) => Array(n).fill(x);
    return { t, s: arr(v), o: { x: f(e[0]), y: f(e[1]) }, i: { x: f(e[2]), y: f(e[3]) } };
  }) };
}
export const tr = ({ p = [0, 0], a = [0, 0], s = [100, 100], r = 0, o = 100 } = {}) => ({ p: k(p), a: k(a), s: k(s), r: k(r), o: k(o) });
export const group = (nm, it, t) => ({ ty: 'gr', nm, it: [...it, { ty: 'tr', ...tr(t) }] });
export const path = (v, i, o, c = true) => ({ ty: 'sh', ks: { a: 0, k: { v, i: i || v.map(() => [0, 0]), o: o || v.map(() => [0, 0]), c } } });
export const ellipse = (d, p = [0, 0]) => ({ ty: 'el', p: k(p), s: k(Array.isArray(d) ? d : [d, d]) });
export const rect = (w, h, r = 0, p = [0, 0]) => ({ ty: 'rc', p: k(p), s: k([w, h]), r: k(r) });
export const fill = (h, o = 100) => ({ ty: 'fl', c: { a: 0, k: [...rgb(h), 1] }, o: k(o), r: 1 });
export const stroke = (h, w, o = 100) => ({ ty: 'st', c: { a: 0, k: [...rgb(h), 1] }, o: k(o), w: k(w), lc: 2, lj: 2 });
const stops = (list) => ({ p: list.length, k: { a: 0, k: [...list.flatMap(([t, h]) => [t, ...rgb(h)]), ...list.flatMap(([t, , a = 1]) => [t, a])] } });
export const grad = (list, s, e, radial = false, o = 100) => ({ ty: 'gf', o: k(o), r: 1, t: radial ? 2 : 1, s: k(s), e: k(e), g: stops(list) });
export const gradStroke = (list, s, e, w) => ({ ty: 'gs', o: k(100), w: k(w), lc: 2, lj: 2, t: 1, s: k(s), e: k(e), g: stops(list) });
export const trim = (s, e) => ({ ty: 'tm', s: k(s), e: k(e), o: k(0), m: 1 });

// קשת כעקומות בזייה. זוויות במעלות, 0 = ימינה, חיובי = עם השעון
export function arc(r, a0, a1, c = [0, 0]) {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 45)), d = ((a1 - a0) / n) * (Math.PI / 180), h = (4 / 3) * Math.tan(d / 4) * r;
  const v = [], i = [], o = [];
  for (let j = 0; j <= n; j++) {
    const t = (a0 * Math.PI) / 180 + d * j, x = Math.cos(t), y = Math.sin(t);
    v.push([c[0] + r * x, c[1] + r * y]); i.push(j ? [h * y, -h * x] : [0, 0]); o.push(j < n ? [-h * y, h * x] : [0, 0]);
  }
  return path(v, i, o, false);
}
export function comp({ name, size, frames, layers }) {
  return { v: '5.9.0', fr: FPS, ip: 0, op: frames, w: size, h: size, nm: name, ddd: 0, assets: [],
    layers: layers.map((l, i) => ({ ddd: 0, ind: i + 1, ty: 4, sr: 1, ao: 0, bm: 0, st: 0, ip: 0, op: frames, ...l })) };
}
export const layer = (nm, shapes, t, extra = {}) => ({ nm, ks: Object.fromEntries(Object.entries(tr(t)).map(([a, b]) => [a, b])), shapes, ...extra });
export function rng(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
