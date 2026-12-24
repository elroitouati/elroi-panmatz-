// החלקים המשותפים לכל האנימציות: זהב, עלה זית, כוכב, ניצוצות ווי — כדי שכולן ייראו משפחה אחת.
import { group, path, ellipse, rect, fill, stroke, grad, gradStroke, trim, layer, E } from './lottie.mjs';

export const G = { hi: '#FFF1C4', lt: '#F8DD94', md: '#EBC25A', dk: '#B27E1E', dp: '#7A5212', night: '#162A48', deep: '#0C172A', ice: '#9DBCE6' };
export const metal = [[0, G.hi], [0.28, G.md], [0.55, G.dk], [0.78, G.md], [1, G.lt]];
// הצבעים שמצוירים ישר על הרקע (ניצוצות, גלים, קרניים, הבזק) — לפי המצב. המתכת עצמה זהה בשניהם.
// בהיר: על שנהב, זהב בהיר ולבן נעלמים, ולכן זהב עמוק וניצוצות בכחול לילה.
const THEMES = {
  dark: { sparks: [G.hi, G.md, G.lt, G.md, '#F7F4EA', G.ice], wave: G.hi, star: '#FFFFFF', ray: [G.hi, G.md, 0.75, 0.28], beam: [G.hi, G.md], seg: [G.hi, G.md, G.dk], glow: [G.md, 0.6, 0.2], flash: ['#FFFFFF', G.hi, G.md, 1, 0.75], hit: ['#FFFFFF', G.hi, G.md], track: ['#F7F4EA', 16], thin: 1 },
  light: { sparks: ['#D9A62A', G.dk, G.md, '#24426E', '#5B86BF', '#D9A62A'], wave: '#C8921F', star: '#C8921F', ray: ['#D9A62A', '#E3B443', 0.6, 0.24], beam: ['#D9A62A', G.md], seg: ['#F0CB62', '#DDAA2E', '#A06F14'], glow: ['#E3B443', 0.42, 0.15], flash: ['#FFFDF4', '#F6D679', G.md, 1, 0.9], hit: ['#FFF6DA', '#E9BC4C', '#D9A62A'], track: ['#13233B', 12], thin: 1 },
};
export const T = { ...THEMES.dark, name: 'dark' };
export const setTheme = (name) => Object.assign(T, THEMES[name], { name });
export const rad = (d) => (d * Math.PI) / 180;

export const leaf = (L, W, dir, t0, pos, rot, flip) => {
    const half = (s, g) => group('חצי', [path([[0, 0], [0, -L]], [[s * W * 0.95, -L * 0.12], [s * W * 0.62, L * 0.3]], [[0, 0], [0, 0]].map((_, j) => (j ? [0, 0] : [0, 0])))].map((p) => { p.ks.k = { v: [[0, 0], [0, -L]], o: [[s * W * 1.05, -L * 0.2], [0, 0]], i: [[0, 0], [s * W * 0.72, L * 0.34]], c: true }; return p; }).concat(g));
    const light = grad([[0, G.md], [1, G.hi]], [0, 0], [0, -L]), dark = grad([[0, G.dp], [0.6, G.dk], [1, G.md]], [0, 0], [0, -L]);
    return group('עלה', [half(flip ? 1 : -1, light), half(flip ? -1 : 1, dark)], {
      p: pos, s: [[t0, [0, 0], E.out], [t0 + 12, [112, 116], E.inOut], [t0 + 22, [100, 100]]], r: [[t0, rot - dir * 48, E.out], [t0 + 14, rot + dir * 6, E.inOut], [t0 + 24, rot]],
    });
  };

export const star = (x, y, r, t0) => group('כוכב', [path([[0, -r], [0, 0], [r, 0], [0, 0], [0, r], [0, 0], [-r, 0], [0, 0]].map((p, i) => (i % 2 ? [Math.sign(i === 1 || i === 3 ? 1 : -1) * r * 0.13, Math.sign(i === 3 || i === 5 ? 1 : -1) * r * 0.13] : p))), fill(T.star)], {
    p: [x, y], s: [[t0, [0, 0], E.out], [t0 + 9, [100, 100], E.inOut], [t0 + 26, [0, 0]]], r: [[t0, -30, E.outSoft], [t0 + 26, 40]] });

export const checkPath = (k = 1) => path([[-47 * k, 3 * k], [-14 * k, 36 * k], [50 * k, -33 * k]], null, null, false);
export const drawFrom = (t, d = 19) => [[t, 0, [0.5, 0, 0.1, 1]], [t + d, 100]];

// פרץ ניצוצות. spread = טווח זוויות (מעלות), 0 = ימינה, 90 = למטה
export function sparks({ n, t, rnd, r0 = 40, r1 = 120, r2 = 210, size = 5, spread = [0, 360], fall = 40, life = 40, c = [0, 0] }) {
  const colors = T.sparks;
  return Array.from({ length: n }, (_, i) => {
    const a = rad(spread[0] + ((spread[1] - spread[0]) / n) * (i + rnd() * 0.8)), d = r1 + rnd() * (r2 - r1), L = life * (0.75 + rnd() * 0.7), sz = size * (0.8 + rnd() * 1.1);
    const shape = i % 3 === 0 ? ellipse(sz) : i % 3 === 1 ? rect(sz * 0.7, sz * 2.1, sz * 0.35) : path([[0, -sz], [sz * 0.62, 0], [0, sz], [-sz * 0.62, 0]]);
    const from = [c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0], peak = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
    return group('ניצוץ', [shape, fill(colors[i % colors.length])], {
      p: [[t, from, [0.1, 0.75, 0.3, 1]], [t + L * 0.55, peak, [0.4, 0, 0.9, 0.7]], [t + L + 12, [peak[0], peak[1] + fall * (0.6 + rnd())]]],
      s: [[t, [150, 150], E.outSoft], [t + L * 0.6, [100, 100], E.in], [t + L + 12, [0, 0]]], o: [[t - 1, 0, E.linear], [t, 100, E.linear], [t + L + 12, 100]],
      r: [[t, rnd() * 180, E.outSoft], [t + L + 12, 180 + rnd() * 300]],
    });
  });
}
export const glow = (nm, d, C, t) => layer(nm, [ellipse(d), grad([[0, T.glow[0], T.glow[1]], [0.4, T.glow[0], T.glow[2]], [1, T.glow[0], 0]], [0, 0], [d / 2, 0], true)], { p: C, ...t });
export const flash = (C, t, d = 300) => layer('הבזק', [ellipse(d), grad([[0, T.flash[0], T.flash[3]], [0.3, T.flash[1], T.flash[4]], [1, T.flash[2], 0]], [0, 0], [d / 2, 0], true)], { p: C, s: [[t - 2, [20, 20], E.out], [t + 5, [120, 120], E.outSoft], [t + 16, [140, 140]]], o: [[t - 2, 0, E.linear], [t, 95, E.outSoft], [t + 16, 0]] });
export const wave = (C, t, w, to, o = 80) => layer('גל', [ellipse(200), stroke(T.wave, [[t, w, E.outSoft], [t + 28, 0.4]])], { p: C, s: [[t, [50, 50], E.out], [t + 30, [to, to]]], o: [[t - 1, 0, E.linear], [t, o, E.outSoft], [t + 28, 0]] });
// ברק שעובר על צורה (שתי שכבות: מסכה וברק)
export const shine = (mask, C, t, w, maskT = {}) => [
  layer('מסכת ברק', [mask, fill('#FFFFFF')], { p: C, ...maskT }, { td: 1 }),
  layer('ברק', [group('פס', [rect(w * 0.36, w * 1.6), grad([[0, '#FFFFFF', 0], [0.5, '#FFFFFF', 0.75], [1, '#FFFFFF', 0]], [-w * 0.18, 0], [w * 0.18, 0])], { r: 24 })], { p: [[t, [C[0] - w * 0.85, C[1]], E.inOut], [t + 30, [C[0] + w * 0.85, C[1]]]], o: [[t - 1, 0, E.linear], [t, 100]] }, { tt: 1 }),
];
