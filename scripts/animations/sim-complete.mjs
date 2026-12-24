// סיום סימולציה מלאה: כל פרק הוא קשת זהב שעפה פנימה וננעלת בטבעת. כשהטבעת נסגרת — פרץ אור,
// והטבעת הופכת למדליה עם וי וזר עלי זית. הפריים האחרון הוא גם התמונה הנחה.
// מספר הפרקים הוא פרמטר (8, ומ-26.12 גם 9 עם אנגלית).
import { comp, layer, group, path, ellipse, rect, fill, stroke, grad, gradStroke, trim, arc, rng, E } from './lottie.mjs';
import { G, T, metal, rad, leaf, star } from './parts.mjs';

export function simComplete(chapters = 8) {
  const S = 640, C = [S / 2, S / 2], R = 112, END = 190;
  const rnd = rng(19);

  // ---- נעילת הפרקים: הקצב מאיץ ----
  const FLY = 17, land = []; let t = 4;
  for (let i = 0; i < chapters; i++) { land.push(t + FLY); t += Math.max(3, 9 - i * 0.9); }
  const last = land[chapters - 1], B = Math.round(last + 13); // B = רגע הפרץ

  const step = 360 / chapters, gap = 9;
  const segments = [], trails = [], hits = [];
  for (let i = 0; i < chapters; i++) {
    const mid = -90 + i * step, a = rad(mid), u = [Math.cos(a), Math.sin(a)], L0 = land[i], D = 175;
    segments.push(group(`פרק ${i + 1}`, [arc(R, mid - step / 2 + gap / 2, mid + step / 2 - gap / 2), gradStroke([[0, T.seg[0]], [0.5, T.seg[1]], [1, T.seg[2]]], [-R, -R], [R, R], 13)], {
      a: [u[0] * R, u[1] * R], // הסיבוב סביב מרכז הקשת, כך שהשובל תמיד מאחוריה
      p: [[L0 - FLY, [u[0] * (D + R), u[1] * (D + R)], E.in], [L0, [u[0] * (R - 7), u[1] * (R - 7)], E.outSoft], [L0 + 10, [u[0] * R, u[1] * R]]],
      o: [[L0 - FLY, 0, E.linear], [L0 - FLY + 7, 100]],
      r: [[L0 - FLY, 26, E.in], [L0, 0]],
    }));
    // שובל אור מחודד מאחורי הקשת
    const n = [-u[1], u[0]], at = (r, w) => [u[0] * r + n[0] * w, u[1] * r + n[1] * w];
    const beam = (w, len, a0, c) => group('אלומה', [path([at(-2, w), at(-2, -w), at(len, 0)]), grad([[0, c, a0], [0.35, c, a0 * 0.4], [1, c, 0]], [0, 0], [u[0] * len, u[1] * len])]);
    trails.push(group('שובל', [beam(5, 150, 0.95, T.beam[0]), beam(26, 125, 0.34, T.beam[1])], {
      p: [[L0 - FLY, [u[0] * (D + R), u[1] * (D + R)], E.in], [L0, [u[0] * R, u[1] * R]]],
      o: [[L0 - FLY, 0, E.linear], [L0 - 6, 100, E.linear], [L0, 80, E.out], [L0 + 12, 0]],
    }));
    hits.push(group('נגיעה', [ellipse(74), grad([[0, T.hit[0], 0.95], [0.35, T.hit[1], 0.6], [1, T.hit[2], 0]], [0, 0], [37, 0], true)], {
      p: [u[0] * R, u[1] * R], s: [[L0 - 1, [30, 30], E.out], [L0 + 5, [130, 130], E.outSoft], [L0 + 18, [60, 60]]], o: [[L0 - 1, 0, E.linear], [L0, 100, E.outSoft], [L0 + 18, 0]],
    }));
  }

  // ---- קרני אור ----
  const rays = (n, seed, len) => { const q = rng(seed); return Array.from({ length: n }, (_, i) => {
    const a = rad((360 / n) * i + q() * 9), w = 0.012 + q() * 0.03, L = len * (0.62 + q() * 0.38);
    return path([[Math.cos(a) * 60, Math.sin(a) * 60], [Math.cos(a - w) * L, Math.sin(a - w) * L], [Math.cos(a + w) * L, Math.sin(a + w) * L]]);
  }); };
  const rayFill = grad([[0, T.ray[0], T.ray[2]], [0.45, T.ray[1], T.ray[3]], [1, T.ray[1], 0]], [0, 0], [310, 0], true);

  // ---- המדליה ----
  const pop = (d = 0) => [[B + d - 1, [38, 38], E.out], [B + d + 11, [113, 113], E.inOut], [B + d + 23, [97, 97], E.inOut], [B + d + 35, [100, 100]]];
  const appear = (d = 0) => [[B + d - 1, 0, E.linear], [B + d + 2, 100]];
  const notches = Array.from({ length: 60 }, (_, i) => { const a = rad(i * 6); return path([[Math.cos(a) * 109, Math.sin(a) * 109], [Math.cos(a) * 118, Math.sin(a) * 118]], null, null, false); });
  const checkPath = () => path([[-47, 3], [-14, 36], [50, -33]], null, null, false);
  const draw = [[B + 14, 0, [0.5, 0, 0.1, 1]], [B + 33, 100]];

  // ---- זר זית: שני ענפים שצומחים מלמטה ----
  const LR = 160, leaves = [], stems = [];
  for (const s of [1, -1]) {
    const a0 = 90 - s * 10, a1 = 90 - s * 132;
    stems.push(group('ענף', [arc(LR, a0, a1), trim(0, [[B + 10, 0, E.outSoft], [B + 44, 100]]), stroke(G.dk, 3.5)], {}));
    const N = 8;
    for (let i = 0; i < N; i++) {
      const phi = 17 + i * 14.2, a = rad(phi), pos = [Math.sin(a) * LR * s, Math.cos(a) * LR], dx = Math.cos(a) * s, dy = -Math.sin(a);
      const base = (Math.atan2(dx, -dy) * 180) / Math.PI, t0 = B + 13 + i * 3.4, L = 47 - i * 1.5;
      leaves.push(leaf(L, 15, s, t0, pos, base + s * 36, s > 0), leaf(L * 0.8, 12.5, -s, t0 + 2, pos, base - s * 34, s > 0));
    }
    const a = rad(132), dx = Math.cos(a) * s, dy = -Math.sin(a);
    leaves.push(leaf(38, 13, s, B + 41, [Math.sin(a) * LR * s, Math.cos(a) * LR], (Math.atan2(dx, -dy) * 180) / Math.PI, s > 0));
  }

  // קשר בתחתית הזר
  leaves.push(group('קשר', [group('ברק', [path([[0, -9], [5, 0], [0, 9], [-5, 0]]), fill(G.hi)]), path([[0, -15], [13, 0], [0, 15], [-13, 0]]), grad([[0, G.lt], [1, G.dk]], [-10, -12], [10, 12])], {
    p: [0, LR + 1], s: [[B + 8, [0, 0], E.out], [B + 20, [118, 118], E.inOut], [B + 30, [100, 100]]], r: [[B + 8, -90, E.out], [B + 26, 0]] }));

  // ---- ניצוצות: נורים החוצה, נעצרים באוויר ונופלים ----
  const colors = T.sparks;
  const sparks = Array.from({ length: 46 }, (_, i) => {
    const a = rad((360 / 46) * i + rnd() * 12), d = 165 + rnd() * 140, life = 46 + rnd() * 44, fall = 26 + rnd() * 62, sz = 5 + rnd() * 7, kind = i % 3;
    const from = [Math.cos(a) * 70, Math.sin(a) * 70], peak = [Math.cos(a) * d, Math.sin(a) * d - 12];
    const shape = kind === 0 ? ellipse(sz) : kind === 1 ? rect(sz * 0.7, sz * 2.1, sz * 0.35) : path([[0, -sz], [sz * 0.62, 0], [0, sz], [-sz * 0.62, 0]]);
    return group('ניצוץ', [shape, fill(colors[i % colors.length])], {
      p: [[B, from, [0.1, 0.75, 0.3, 1]], [B + life * 0.55, peak, [0.4, 0, 0.9, 0.7]], [B + life + 14, [peak[0] * 1.05, peak[1] + fall]]],
      s: [[B, [160, 160], E.outSoft], [B + life * 0.6, [100, 100], E.in], [B + life + 14, [0, 0]]], o: [[B - 1, 0, E.linear], [B, 100, E.linear], [B + life, 100, E.linear], [B + life + 14, 0]],
      r: [[B, rnd() * 180, E.outSoft], [B + life + 14, 200 + rnd() * 380]],
    });
  });
  const stars = [star(82, -84, 26, B + 40), star(-128, 46, 18, B + 52), star(140, 78, 15, B + 61), star(-74, -96, 20, B + 72)];

  const wave = (t0, w, to, o) => layer('גל הדף', [ellipse(200), stroke(T.wave, [[t0, w, E.outSoft], [t0 + 34, 0.5]])], { p: C, s: [[t0, [70, 70], E.out], [t0 + 36, [to, to]]], o: [[t0 - 1, 0, E.linear], [t0, o, E.outSoft], [t0 + 34, 0]] });
  const pull = { p: C, s: [[last + 1, [100, 100], E.inOut], [B - 2, [86, 86], E.in], [B + 2, [104, 104]]], r: [[last + 1, 0, E.inOut], [B, 26]] };
  const shine = B + 50;

  const layers = [
    layer('כוכבים', stars, { p: C }),
    layer('ניצוצות', sparks, { p: C }),
    layer('הבזק', [ellipse(420), grad([[0, T.flash[0], T.flash[3]], [0.3, T.flash[1], T.flash[4]], [1, T.flash[2], 0]], [0, 0], [210, 0], true)], { p: C, s: [[B - 3, [20, 20], E.out], [B + 5, [150, 150], E.outSoft], [B + 20, [170, 170]]], o: [[B - 3, 0, E.linear], [B, 100, E.outSoft], [B + 20, 0]] }),
    // ברק שעובר על המדליה, חתוך לצורתה
    layer('מסכת ברק', [ellipse(236), fill('#FFFFFF')], { p: C, s: pop() }, { td: 1 }),
    layer('ברק', [group('פס', [rect(92, 320), grad([[0, '#FFFFFF', 0], [0.5, '#FFFFFF', 0.75], [1, '#FFFFFF', 0]], [-46, 0], [46, 0])], { r: 24 })], { p: [[shine, [C[0] - 190, C[1]], E.inOut], [shine + 34, [C[0] + 190, C[1]]]], o: [[shine - 1, 0, E.linear], [shine, 100]] }, { tt: 1 }),
    layer('וי', [group('וי', [checkPath(), trim(0, draw), gradStroke([[0, G.hi], [0.6, G.md], [1, G.lt]], [-47, -33], [50, 40], 19)])], { p: [C[0], C[1] + 1], o: [[B + 13, 0, E.linear], [B + 15, 100]] }),
    layer('צל הווי', [group('צל', [checkPath(), trim(0, draw), stroke('#050B16', 21, 55)])], { p: [C[0], C[1] + 8], o: [[B + 13, 0, E.linear], [B + 15, 100]] }),
    layer('מדליה', [
      group('קו פנימי', [ellipse(178), gradStroke([[0, G.md], [0.5, G.dp], [1, G.md]], [-89, -89], [89, 89], 2)]),
      group('לב', [ellipse(200), grad([[0, '#2B4A78'], [0.6, '#162A48'], [1, '#0C172A']], [-24, -42], [78, 60], true)]),
      group('שפה פנימית', [ellipse(207), grad([[0, G.dp], [1, G.hi]], [-60, -90], [60, 90])]),
      group('חריצים', [...notches, stroke(G.dp, 1.6, 55)]),
      group('שפה', [ellipse(236), grad(metal, [-84, -84], [84, 84])]),
    ], { p: C, s: pop(), r: [[B, -34, E.out], [B + 30, 0]], o: appear() }),
    layer('עלים', leaves, { p: C }),
    layer('ענפים', stems, { p: C }),
    layer('נגיעות', hits, { p: C, o: [[B, 100, E.linear], [B + 4, 0]] }),
    layer('פרקים', segments, { ...pull, o: [[B, 100, E.linear], [B + 3, 0]] }),
    layer('שובלים', trails, { p: C }),
    wave(B, 9, 305, 85), wave(B + 5, 4, 262, 70), wave(B + 11, 2.5, 225, 60),
    layer('קרניים א', [...rays(18, 5, 318), rayFill], { p: C, s: [[B - 2, [25, 25], E.out], [B + 24, [104, 104], E.linear], [END, [110, 110]]], r: [[B, -10, E.outSoft], [END, 16]], o: [[B - 2, 0, E.linear], [B + 1, 100, E.outSoft], [B + 60, 30, E.inOut], [END - 10, 16]] }),
    layer('קרניים ב', [...rays(13, 11, 290), rayFill], { p: C, s: [[B - 2, [20, 20], E.out], [B + 30, [100, 100]]], r: [[B, 14, E.outSoft], [END, -12]], o: [[B - 2, 0, E.linear], [B + 1, 80, E.outSoft], [B + 60, 22, E.inOut], [END - 10, 12]] }),
    layer('זוהר', [ellipse(620), grad([[0, T.glow[0], T.glow[1]], [0.4, T.glow[0], T.glow[2]], [1, T.glow[0], 0]], [0, 0], [310, 0], true)], { p: C, s: [[0, [40, 40], E.inOut], [last, [62, 62], E.inOut], [B - 2, [40, 40], E.out], [B + 10, [104, 104], E.inOut], [B + 50, [92, 92]]], o: [[0, 0, E.inOut], [last, 55, E.inOut], [B, 100, E.outSoft], [B + 60, 58]] }),
  ];
  return { json: comp({ name: 'sim-complete', size: S, frames: END, layers }), burst: B, end: END };
}
