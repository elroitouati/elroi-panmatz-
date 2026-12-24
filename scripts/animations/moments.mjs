// ארבעת הרגעים הקטנים יותר. אותה שפה כמו סיום הסימולציה, קצר יותר — כדי שהסימולציה תישאר השיא.
import { comp, layer, group, path, ellipse, rect, fill, stroke, grad, gradStroke, trim, arc, rng, E } from './lottie.mjs';
import { G, T, metal, rad, leaf, star, checkPath, drawFrom, sparks, glow, flash, wave, shine } from './parts.mjs';

const pop = (t, a = 40) => [[t, [a, a], E.out], [t + 10, [112, 112], E.inOut], [t + 20, [97, 97], E.inOut], [t + 30, [100, 100]]];

// ---- סיום כל משימות היום: הטבעת של "היום" נסגרת, ומתוכה זורחת שמש עם וי ----
export function dayComplete() {
  const S = 480, C = [240, 226], END = 130, R = 84, B = 36, rnd = rng(7);
  const head = (deg) => [C[0] + Math.cos(rad(deg)) * R, C[1] + Math.sin(rad(deg)) * R];
  const sweep = Array.from({ length: 13 }, (_, i) => [4 + (i * 30) / 12, head(-90 + 30 * i), E.linear]);
  // קרני שמש מעוגלות, רק בחצי העליון — למטה יושב הזר
  const sun = Array.from({ length: 17 }, (_, i) => {
    const a = -90 + (i - 8) * 14.6, long = i % 2 === 0, L = long ? 25 : 9, u = [Math.cos(rad(a)), Math.sin(rad(a))], t = B + 5 + Math.abs(i - 8) * 1.7, r = 106 + L / 2;
    return group('קרן', [rect(long ? 6 : 7, L, 3.5), grad([[0, T.name === 'light' ? G.md : G.hi], [1, T.name === 'light' ? G.dk : G.md]], [0, -L / 2], [0, L / 2])], {
      p: [[t, [u[0] * 82, u[1] * 82], E.out], [t + 13, [u[0] * (r + 7), u[1] * (r + 7)], E.inOut], [t + 23, [u[0] * r, u[1] * r]]], r: a + 90, s: [[t, [60, 10], E.out], [t + 13, [108, 122], E.inOut], [t + 23, [100, 100]]], o: [[t, 0, E.linear], [t + 2, 100]] });
  });
  const LR = 158, leaves = [], stems = [];
  for (const s of [1, -1]) {
    stems.push(group('ענף', [arc(LR, 90 - s * 8, 90 - s * 62), trim(0, [[B + 8, 0, E.outSoft], [B + 30, 100]]), stroke(G.dk, 3)]));
    for (let i = 0; i < 4; i++) { const f = rad(16 + i * 13), pos = [Math.sin(f) * LR * s, Math.cos(f) * LR], b = (Math.atan2(Math.cos(f) * s, Math.sin(f)) * 180) / Math.PI, t = B + 12 + i * 3.5;
      leaves.push(leaf(38 - i * 2, 12.5, s, t, pos, b + s * 36, s > 0), leaf(31 - i * 2, 10.5, -s, t + 2, pos, b - s * 34, s > 0)); }
    const f = rad(62); leaves.push(leaf(30, 11, s, B + 28, [Math.sin(f) * LR * s, Math.cos(f) * LR], (Math.atan2(Math.cos(f) * s, Math.sin(f)) * 180) / Math.PI, s > 0));
  }
  return comp({ name: 'day-complete', size: S, frames: END, layers: [
    layer('כוכבים', [star(66, -72, 17, B + 34), star(-92, 34, 13, B + 44)], { p: C }),
    layer('ניצוצות', sparks({ n: 26, t: B, rnd, r0: 50, r1: 135, r2: 215, size: 5, fall: 34, life: 38 }), { p: C }),
    flash(C, B, 300),
    ...shine(ellipse(168), C, B + 40, 168, { s: pop(B, 60) }),
    layer('וי', [group('וי', [checkPath(0.74), trim(0, drawFrom(B + 9, 16)), gradStroke([[0, G.hi], [0.6, G.md], [1, G.lt]], [-35, -25], [37, 30], 14)])], { p: C, o: [[B + 8, 0, E.linear], [B + 10, 100]] }),
    layer('צל', [group('צל', [checkPath(0.74), trim(0, drawFrom(B + 9, 16)), stroke('#050B16', 15, 55)])], { p: [C[0], C[1] + 6], o: [[B + 8, 0, E.linear], [B + 10, 100]] }),
    layer('ראש הטבעת', [ellipse(54), grad([[0, T.hit[0], 1], [0.3, T.hit[1], 0.7], [1, T.hit[2], 0]], [0, 0], [27, 0], true)], { p: sweep, o: [[3, 0, E.linear], [5, 100, E.linear], [B, 100, E.linear], [B + 3, 0]] }),
    layer('מדליה', [group('לב', [ellipse(146), grad([[0, '#2B4A78'], [0.6, G.night], [1, G.deep]], [-18, -30], [56, 44], true)]), group('שפה', [ellipse(170), grad(metal, [-60, -60], [60, 60])])], { p: C, s: pop(B, 88), r: [[B, -30, E.out], [B + 26, 0]], o: [[B - 1, 0, E.linear], [B, 100]] }),
    layer('טבעת', [arc(R, -90, 270), trim(0, [[4, 0, E.linear], [34, 100]]), gradStroke([[0, T.seg[0]], [0.5, T.seg[1]], [1, T.seg[2]]], [-60, -60], [60, 60], 9)], { p: C, o: [[B, 100, E.linear], [B + 2, 0]] }),
    layer('מסלול', [ellipse(R * 2), stroke(T.track[0], 9, T.track[1])], { p: C, o: [[0, 0, E.outSoft], [6, 100, E.linear], [B, 100, E.linear], [B + 2, 0]] }),
    layer('שמש', sun, { p: C }),
    layer('עלים', leaves, { p: C }), layer('ענפים', stems, { p: C }),
    wave(C, B, 7, 230), wave(C, B + 5, 3, 200, 60),
    glow('זוהר', 460, C, { s: [[0, [50, 50], E.inOut], [B, [60, 60], E.out], [B + 10, [104, 104], E.inOut], [B + 44, [92, 92]]], o: [[0, 0, E.inOut], [B - 4, 40, E.linear], [B, 100, E.outSoft], [B + 50, 55]] }),
  ] });
}

// ---- עלייה ברמה: סמל דרגה. השברון החדש עולה מלמטה וננעל מעל הקודמים ----
export function levelUp(to) {
  const S = 360, C = [180, 184], END = 120, B = 34, rnd = rng(23 + to);
  const shield = (k) => path([[0, -96 * k], [78 * k, -70 * k], [78 * k, 14 * k], [0, 100 * k], [-78 * k, 14 * k], [-78 * k, -70 * k]],
    [[-26 * k, 0], [-22 * k, -6 * k], [0, -26 * k], [34 * k, -20 * k], [-6 * k, 42 * k], [0, 0]], [[26 * k, 0], [0, 0], [-6 * k, 42 * k], [-34 * k, -20 * k], [0, -26 * k], [22 * k, -6 * k]]);
  const gapY = 31, y0 = ((to - 1) * gapY) / 2 + 2, yOf = (i) => y0 - i * gapY;
  const chev = () => path([[0, -20], [44, 6], [44, 22], [0, -4], [-44, 22], [-44, 6]]);
  const chevron = (i, t) => group(`שברון ${i + 1}`, [chev(), grad([[0, G.hi], [0.5, G.md], [1, G.dk]], [-20, -20], [24, 24])], t);
  const old = Array.from({ length: to - 1 }, (_, i) => chevron(i, { p: [[B - 2, [0, yOf(i) + (gapY / 2)], E.out], [B + 6, [0, yOf(i) + 5], E.inOut], [B + 18, [0, yOf(i)]]], o: [[6 + i * 4, 0, E.outSoft], [14 + i * 4, 100]] }));
  const streaks = Array.from({ length: 14 }, (_, i) => { const x = -74 + (148 / 13) * i + rnd() * 6, t = B + rnd() * 16, L = 26 + rnd() * 46; return group('אלומה', [path([[-1.6, 0], [0, -L], [1.6, 0]]), grad([[0, T.beam[1], 0], [1, T.beam[0], 0.9]], [0, 0], [0, -L])], { p: [[t, [x, 70], [0.2, 0.7, 0.4, 1]], [t + 30, [x, -120 - rnd() * 40]]], o: [[t - 1, 0, E.linear], [t + 2, 90, E.linear], [t + 18, 70, E.linear], [t + 30, 0]] }); });
  return comp({ name: `level-up-${to}`, size: S, frames: END, layers: [
    layer('כוכבים', [star(62, -78, 15, B + 26), star(-70, 20, 11, B + 36)], { p: C }),
    layer('ניצוצות', sparks({ n: 22, t: B, rnd, r0: 40, r1: 96, r2: 160, size: 4, spread: [-170, -10], fall: 70, life: 38 }), { p: C }),
    flash([C[0], C[1] + yOf(to - 1)], B, 190),
    ...shine(shield(1), C, B + 34, 156, { s: [[0, [0, 0], E.out], [12, [100, 100]]] }),
    layer('שברון חדש', [chevron(to - 1, { p: [[14, [0, 150], E.in], [B, [0, yOf(to - 1) - 5], E.outSoft], [B + 10, [0, yOf(to - 1)]]], s: [[14, [70, 70], E.in], [B, [122, 122], E.out], [B + 14, [100, 100]]], o: [[14, 0, E.linear], [19, 100]] })], { p: C }),
    layer('שברונים', old, { p: C }),
    layer('מגן', [
      group('קו', [shield(0.85), gradStroke([[0, G.md], [0.5, G.dp], [1, G.md]], [-60, -80], [60, 80], 1.8)]),
      group('לב', [shield(0.92), grad([[0, '#2B4A78'], [0.6, G.night], [1, G.deep]], [-20, -50], [60, 70], true)]),
      group('שפה', [shield(1), grad(metal, [-70, -90], [70, 90])]),
    ], { p: C, s: [[0, [50, 50], E.out], [9, [108, 108], E.inOut], [18, [100, 100], E.linear], [B - 1, [100, 100], E.out], [B + 4, [109, 109], E.inOut], [B + 18, [100, 100]]], o: [[0, 0, E.outSoft], [6, 100]] }),
    layer('אלומות', streaks, { p: C }),
    wave(C, B, 6, 165), wave(C, B + 5, 2.5, 145, 60),
    glow('זוהר', 350, C, { s: [[0, [60, 60], E.inOut], [B - 2, [66, 66], E.out], [B + 9, [104, 104], E.inOut], [B + 40, [92, 92]]], o: [[0, 0, E.inOut], [B - 4, 30, E.linear], [B, 100, E.outSoft], [B + 46, 55]] }),
  ] });
}

// ---- שאלה יצאה ממחברת הטעויות: הדף עולה, האיקס נמחק, וי זהב נכתב, והדף מתפרק לניצוצות ----
export function errorOut() {
  const S = 400, C = [200, 262], END = 130, X = 26, V = 44, F = 70, rnd = rng(31);
  const pageT = { p: [[6, [C[0], C[1] + 2], E.out], [24, [C[0], C[1] - 104], E.linear], [F - 8, [C[0], C[1] - 104], [0.5, 0, 0.75, 0]], [F + 8, [C[0], C[1] - 142]]],
    r: [[6, 0, E.out], [24, -4, E.linear], [F - 8, -4, E.in], [F + 8, 9]], s: [[F - 8, [100, 100], E.in], [F + 8, [44, 44]]], o: [[5, 0, E.linear], [6, 100, E.linear], [F + 4, 100, E.linear], [F + 8, 0]] };
  const line = (y, w) => rect(w, 5, 2.5, [(96 - w) / 2, y]);
  const strokeX = (a, b, t) => group('איקס', [path([a, b], null, null, false), trim([[t, 0, E.inOut], [t + 9, 100]], 100), stroke('#D6564C', 11)]);
  const seal = F + 6;
  return comp({ name: 'error-out', size: S, frames: END, layers: [
    layer('כוכבים', [star(52, 6, 13, seal + 16), star(-60, -34, 10, seal + 24)], { p: C }),
    layer('ניצוצות', sparks({ n: 24, t: F + 5, rnd, r0: 14, r1: 50, r2: 112, size: 4.4, fall: 54, life: 34 }), { p: [C[0], C[1] - 142] }),
    flash([C[0], C[1] - 142], F + 5, 170),
    // חותם זהב על הכריכה — הפריים שנשאר
    layer('וי חותם', [group('וי', [checkPath(0.4), trim(0, drawFrom(seal + 8, 12)), stroke('#2A2208', 8.5)])], { p: [C[0] - 7, C[1]], o: [[seal + 7, 0, E.linear], [seal + 9, 100]] }),
    layer('חותם', [group('פנים', [ellipse(58), grad([[0, G.lt], [1, G.md]], [-20, -20], [20, 20])]), group('שפה', [ellipse(68), grad(metal, [-24, -24], [24, 24])])], { p: [C[0] - 7, C[1]], s: pop(seal), o: [[seal - 1, 0, E.linear], [seal + 1, 100]] }),
    layer('כריכה', [
      group('פס', [rect(9, 128, 0, [62, 0]), fill(G.dk, 60)]),
      group('מסגרת', [rect(128, 108, 9, [-7, 0]), stroke(G.md, 1.8, 55)]),
      group('כריכה', [rect(160, 128, 14), grad([[0, '#34568A'], [0.55, '#1D3557'], [1, '#142640']], [-70, -70], [70, 70])]),
      group('שפה', [rect(166, 134, 17), grad(metal, [-70, -70], [70, 70])]),
    ], { p: C, s: [[0, [84, 84], E.out], [10, [103, 103], E.inOut], [18, [100, 100], E.linear], [seal, [100, 100], E.out], [seal + 4, [95, 95], E.inOut], [seal + 16, [100, 100]]], o: [[0, 0, E.outSoft], [6, 100]] }),
    layer('סימון בדף', [strokeX([-20, -20], [20, 20], X), strokeX([20, -20], [-20, 20], X + 5), group('וי', [checkPath(0.56), trim(0, drawFrom(V, 14)), gradStroke([[0, G.md], [1, G.dk]], [-26, 20], [28, -18], 12)], { o: [[V - 1, 0, E.linear], [V + 1, 100]] })], { ...pageT, a: [0, 18] }),
    layer('דף', [group('שורות', [line(28, 92), line(43, 70), fill('#C9C2B0')]), group('דף', [rect(128, 126, 9), stroke('#B9AE93', 1.6, T.name === 'light' ? 80 : 0), grad([[0, '#FFFFFF'], [1, '#EFE9DA']], [0, -63], [0, 63])])], pageT),
    layer('כריכה אחורית', [group('אחור', [rect(158, 134, 14, [0, -5]), fill('#0E1B30')])], { p: C, o: [[0, 0, E.outSoft], [6, 100]] }),
    wave(C, seal, 5, 165, 70),
    glow('זוהר', 390, [C[0], C[1] - 40], { s: [[0, [66, 66], E.inOut], [seal, [72, 72], E.out], [seal + 10, [102, 102], E.inOut], [END, [92, 92]]], o: [[0, 0, E.inOut], [20, 30, E.linear], [seal, 90, E.outSoft], [END, 50]] }),
  ] });
}

// ---- סימון משימה: קטן ומהיר, 28 פיקסלים על המסך ----
export function taskCheck() {
  const S = 120, C = [60, 60], END = 44, rnd = rng(3);
  const ticks = Array.from({ length: 10 }, (_, i) => { const a = rad(i * 36 - 90), u = [Math.cos(a), Math.sin(a)]; return group('קו', [rect(i % 2 ? 3 : 4, i % 2 ? 7 : 11, 2), fill(i % 2 ? G.lt : G.md)], { r: i * 36, p: [[7, [u[0] * 26, u[1] * 26], E.out], [24, [u[0] * 50, u[1] * 50]]], s: [[7, [100, 100], E.outSoft], [26, [40, 0]]], o: [[6, 0, E.linear], [7, 100]] }); });
  return comp({ name: 'task-check', size: S, frames: END, layers: [
    layer('וי', [group('וי', [checkPath(0.27), trim(0, drawFrom(8, 12)), stroke('#1B1505', 5.6)])], { p: C, o: [[7, 0, E.linear], [9, 100]] }),
    layer('עיגול', [ellipse(56), grad([[0, '#F3D27A'], [1, '#D9A62A']], [-18, -22], [18, 24])], { p: C, s: [[0, [30, 30], E.out], [10, [116, 116], E.inOut], [20, [95, 95], E.inOut], [28, [100, 100]]], o: [[0, 0, E.linear], [3, 100]] }),
    layer('קווים', ticks, { p: C }),
    layer('הילה', [ellipse(56), stroke(G.md, [[5, 6, E.outSoft], [26, 0.3]])], { p: C, s: [[5, [90, 90], E.out], [28, [196, 196]]], o: [[4, 0, E.linear], [6, 80, E.outSoft], [26, 0]] }),
  ] });
}
