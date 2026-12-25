// שאלות חשבון — מהדורה 5. לכל סוג כמה תבניות ברמת המבחן (רמה 1), תבניות של שני שלבים (רמה 2),
// ובמאתגר (רמה 3) גם התבניות הקשות מהמחולל הקודם. כל תשובה שלמה, כל יחס מצומצם, המהירויות
// הגיוניות, והמסיחים הם הטעויות הנפוצות: היפוך יחס, חלק במקום שלם, חיבור במקום כפל.
import { makeRng, withDistractors } from '../rng';
import { T as OLD } from '../arithmetic';

const N = ['דני', 'יואב', 'אורי', 'איתי', 'עידו', 'רון', 'גיל', 'עמית', 'נדב', 'תומר'];
const SUBS = ['fractions', 'percent', 'ratio', 'motion', 'work', 'average'];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const int = Number.isInteger;
const sum = (a) => a.reduce((x, y) => x + y, 0);
// מגריל שוב עד שהתנאי מתקיים (fn מחזירה null כשהמספרים לא "נוחים")
const until = (r, fn) => { for (let k = 0; k < 500; k++) { const q = fn(r); if (q) return q; } throw new Error('no question'); };
const coprime = (r, lo, hi) => until(r, () => { const a = r.int(lo, hi), b = r.int(lo, hi); return a !== b && gcd(a, b) === 1 ? [a, b] : null; });
const days = (n) => (n === 1 ? 'יום אחד' : n === 2 ? 'יומיים' : `${n} ימים`);
const hours = (n) => (n === 1 ? 'שעה אחת' : n === 2 ? 'שעתיים' : `${n} שעות`);

// זוגות "נוחים" להספק: a ו־b לבד → ans ביחד (או ממלא/מרוקן)
const TOGETHER = [], DRAIN = [];
for (let a = 2; a <= 60; a++) for (let b = a + 1; b <= 60; b++) {
  const t = (a * b) / (a + b), d = (a * b) / (b - a);
  if (int(t) && t <= 24) TOGETHER.push([a, b, t]);
  if (int(d) && d <= 40 && b <= 40) DRAIN.push([a, b, d]);
}

const KIDS = [['בנים', 'בנות', 'בחוג', 'ילדים'], ['מבוגרים', 'ילדים', 'באוטובוס', 'נוסעים'], ['כדורים אדומים', 'כדורים כחולים', 'בקופסה', 'כדורים'], ['ספרי מתח', 'ספרי מסע', 'במדף', 'ספרים'], ['תפוחים', 'אגסים', 'בארגז', 'פירות'], ['תלמידי ט׳', 'תלמידי י׳', 'בקבוצה', 'תלמידים']];
const PROP = [ // פרופורציה ישרה: [פתיחה(a, b), שאלה(c), מידה]
  [(a, b) => `כדי להכין ${a} עוגות צריך ${b} ביצים.`, (c) => `כמה ביצים צריך ל־${c} עוגות?`],
  [(a, b) => `${a} מחברות עולות ${b} ש״ח.`, (c) => `כמה עולות ${c} מחברות?`],
  [(a, b) => `מכונית צורכת ${b} ליטר דלק ל־${a * 10} ק״מ.`, (c) => `כמה ליטר היא צורכת ל־${c * 10} ק״מ?`],
  [(a, b) => `במפה, ${a} ס״מ מייצגים ${b} ק״מ.`, (c) => `כמה ק״מ מייצגים ${c} ס״מ?`],
  [(a, b) => `מדפסת מדפיסה ${b * 5} דפים ב־${a} דקות.`, (c) => `כמה דפים היא מדפיסה ב־${c} דקות?`, 5],
  [(a, b) => `ב־${a} ארגזים יש ${b * 10} בקבוקים.`, (c) => `כמה בקבוקים יש ב־${c} ארגזים?`, 10],
];

const NEW = {
  fractions: {
    1: [
      (r) => until(r, () => { const den = r.pick([3, 4, 5, 6, 8]), num = r.int(1, den - 1), t = den * r.int(2, 24), sp = (t * num) / den, half = (t - sp) / 2; if (gcd(num, den) > 1 || !int(half)) return null; const n = r.pick(N);
        return { text: `ל${n} היו ${t} ש״ח. ${n} הוציא ${num}/${den} מהכסף, ואחר כך חצי ממה שנשאר. כמה כסף נשאר לו?`, ans: half, d: [t - sp, sp, t - sp - t / 2, sp / 2], ex: `${num}/${den} מ־${t} הם ${sp}. נשארו ${t - sp}, וחצי מזה הם ${half}.` }; }),
      (r) => until(r, () => { const den = r.pick([3, 4, 5, 6, 7, 8, 9]), num = r.int(1, den - 1), u = r.int(3, 15); if (gcd(num, den) > 1) return null; const part = num * u;
        const [what, who] = r.pick([['מהתלמידים בשכבה הגיעו לטיול', 'תלמידים בשכבה'], ['מהמושבים באולם תפוסים', 'מושבים באולם'], ['מהעמודים בספר כבר נקראו', 'עמודים בספר']]);
        return { text: `${num}/${den} ${what}, ואלה ${part}. כמה ${who}?`, ans: den * u, d: [part + u, den * u - part, part * num, part * den / (num + 1)], ex: `${num === 1 ? `חלק אחד הוא ${part}.` : `${num} חלקים הם ${part}, ולכן חלק אחד הוא ${part}/${num} = ${u}.`} כל ה־${den} חלקים: ${u}×${den} = ${den * u}.` }; }),
      (r) => until(r, () => { const [a, b] = [r.int(2, 6), r.int(3, 8)], g = r.int(2, 9), t = (a * b / gcd(a, b)) * g, rest = t - t / a - t / b; if (a >= b || rest <= 0) return null; const n = r.pick(N);
        return { text: `${n} צועד מסלול של ${t} ק״מ בשלושה ימים. ביום הראשון הוא צעד 1/${a} מהמסלול, וביום השני 1/${b} מהמסלול. כמה ק״מ נשארו ליום השלישי?`, ans: rest, d: [t / a + t / b, t - t / a, t / b, rest + g], ex: `יום ראשון: ${t}/${a} = ${t / a}. יום שני: ${t}/${b} = ${t / b}. נשאר: ${t} − ${t / a} − ${t / b} = ${rest}.` }; }),
    ],
    2: [
      (r) => until(r, () => { const d1 = r.int(3, 6), n1 = r.int(1, d1 - 1), d2 = r.int(2, 5), n2 = r.int(1, d2 - 1); if (gcd(n1, d1) > 1 || gcd(n2, d2) > 1) return null; const t = d1 * d2 * r.int(2, 12), left = (t * (d1 - n1) * (d2 - n2)) / (d1 * d2); const n = r.pick(N);
        return { text: `${n} הוציא ${n1}/${d1} מהכסף שלו על ספרים, ואחר כך ${n2}/${d2} מהיתרה על אוכל. נשארו לו ${left} ש״ח. כמה כסף היה לו בהתחלה?`, ans: t, d: [left * 2, t - left, (left * d2) / (d2 - n2), (left * d1) / (d1 - n1)], ex: `לפני האוכל: ${left} הם ${d2 - n2}/${d2} מהיתרה, לכן היתרה ${(left * d2) / (d2 - n2)}. זה ${d1 - n1}/${d1} מהכול, לכן בהתחלה היו ${t}.` }; }),
      (r) => until(r, () => { const a = r.int(2, 5), b = r.int(3, 8), L = (a * b) / gcd(a, b), k = L - L / a - L / b; if (a >= b || k <= 0) return null; const u = r.int(2, 12), t = L * u;
        return { text: `בקופסה כדורים בשלושה צבעים: 1/${a} מהם אדומים, 1/${b} מהם כחולים, ושאר ${k * u} הכדורים לבנים. כמה כדורים יש בקופסה?`, ans: t, d: [k * u * 2, k * u * a, (k * u * b) / 1, t - k * u], ex: `אדומים וכחולים יחד: 1/${a} + 1/${b} = ${L / a + L / b}/${L}. הלבנים: ${k}/${L} מהכול, והם ${k * u}. לכן הכול ${t}.` }; }),
    ],
  },
  percent: {
    1: [
      (r) => until(r, () => { const p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 60]), price = r.int(2, 30) * 20, off = (price * p) / 100; if (!int(off)) return null; const [it, n] = [r.pick(['נעליים', 'מעיל', 'תיק', 'אוזניות', 'כיסא']), r.pick(N)];
        return { text: `${n} קונה ${it}. המחיר המקורי ${price} ש״ח, ויש הנחה של ${p}%. כמה ישלם?`, ans: price - off, d: [off, price - p, price + off, price - off - 10], ex: `${p}% מ־${price} הם ${off}. ${price} − ${off} = ${price - off}.` }; }),
      (r) => until(r, () => { const p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), t = r.int(2, 30) * 10, part = (t * p) / 100; if (!int(part)) return null;
        return { text: `${part} תלמידים הם ${p}% מכלל התלמידים בבית הספר למוזיקה. כמה תלמידים לומדים בו?`, ans: t, d: [t - part, t / 2, part + p, part * 2], ex: `${p}% הם ${part}. לכן 100% הם ${part}×100/${p} = ${t}.` }; }),
      (r) => until(r, () => { const p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85]), t = r.int(2, 25) * 20, part = (t * p) / 100; if (!int(part)) return null;
        return { text: `מתוך ${t} שאלות בחוברת, ${part} כבר נפתרו. איזה אחוז מהשאלות נפתר?`, ans: p, pct: true, pos: true, d: [100 - p, p + 5, p - 5, part], ex: `${part}/${t} = ${p}/100, כלומר ${p}%.` }; }),
      (r) => until(r, () => { const base = r.int(2, 40) * 10, up = r.pick([10, 20, 25, 50]), mid = base * (1 + up / 100), ans = mid * (1 - up / 100); if (!int(ans) || !int(mid)) return null;
        return { text: `מחיר מוצר היה ${base} ש״ח. הוא עלה ב־${up}%, ואחר כך ירד ב־${up}% מהמחיר החדש. מה המחיר עכשיו?`, ans, d: [base, mid, base - (base * up) / 100, ans + (base - ans) * 2], ex: `אחרי העלייה: ${mid}. ${up}% מ־${mid} הם ${mid - ans}. ${mid} − ${mid - ans} = ${ans} — פחות מההתחלה.` }; }),
    ],
    2: [
      (r) => until(r, () => { const p = r.pick([10, 20, 25, 30, 40, 50, 60]), t = r.int(2, 40) * 20, now = (t * (100 - p)) / 100, w = (now * (100 + p)) / 100; if (!int(now)) return null;
        return { text: `אחרי הנחה של ${p}% שילמו ${now} ש״ח. מה היה המחיר לפני ההנחה?`, ans: t, d: [w, now + p, t - now, now * 2], ex: `אחרי ההנחה נשארו ${100 - p}% מהמחיר, והם ${now}. לכן 100% הם ${now}×100/${100 - p} = ${t}. לא מוסיפים ${p}% ל־${now}.` }; }),
      (r) => until(r, () => { const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([10, 20, 25, 30, 50]), price = r.int(1, 20) * 100, ans = (price * (100 - p) * (100 - q)) / 10000; if (!int(ans)) return null;
        return { text: `מחיר מעיל ${price} ש״ח. ניתנה הנחה של ${p}%, ובקופה עוד ${q}% הנחה על המחיר המוזל. כמה שולם בסוף?`, ans, d: [(price * (100 - p - q)) / 100, (price * (100 - p)) / 100, (price * (p + q)) / 100, ans + 20], ex: `אחרי ${p}%: ${(price * (100 - p)) / 100}. עוד ${q}% מהמחיר המוזל: ${ans}. זה לא אותו דבר כמו ${p + q}% הנחה.` }; }),
      (r) => until(r, () => { const up = r.pick([10, 20, 25, 40, 50, 60]), dn = r.pick([10, 20, 25, 30, 40, 50]), tot = ((100 + up) * (100 - dn)) / 100 - 100; if (!int(tot) || tot === 0) return null;
        return { text: `מחיר מוצר עלה ב־${up}%, ואחר כך ירד ב־${dn}% מהמחיר החדש. בכמה אחוזים השתנה המחיר בסך הכול? (שלילי = ירידה)`, ans: tot, pct: true, d: [up - dn, 0, -tot, tot - 5, tot + 5], ex: `נניח 100. אחרי העלייה: ${100 + up}. אחרי הירידה: ${100 + tot}. השינוי: ${tot}%.` }; }),
      (r) => until(r, () => { const t = r.int(3, 16) * 5, g = r.int(1, t - 2), left = r.int(1, 12), w = t - g, p = (g * 100) / t, now = (g * 100) / (t - left); if (left >= w || !int(p) || !int(now)) return null;
        return { text: `באוטובוס ${w} נשים, ו־${p}% מהנוסעים הם גברים. בתחנה ירדו ${left} נשים. איזה אחוז מהנוסעים הם גברים עכשיו?`, ans: now, pct: true, pos: true, d: [p, p + left, 100 - now, now - 5], ex: `הנשים הן ${100 - p}%, ולכן היו ${t} נוסעים, מהם ${g} גברים. עכשיו יש ${t - left} נוסעים. ${g}/${t - left} = ${now}%.` }; }),
    ],
  },
  ratio: {
    1: [
      (r) => { const [a, b] = coprime(r, 1, 8), k = r.int(3, 9), [A, B, where, all] = r.pick(KIDS), t = (a + b) * k; // סך הכול → חלק
        return { text: `היחס בין ${A} ל${B} ${where} הוא ${a}:${b}. יש ${where} ${t} ${all} בסך הכול. כמה מהם ${B}?`, ans: b * k, d: [a * k, k, b * (k + 1), t - b], ex: `${a}+${b} = ${a + b} חלקים. כל חלק: ${t}/${a + b} = ${k}. ${B}: ${b}×${k} = ${b * k}.` }; },
      (r) => { const [a, b] = coprime(r, 2, 9), k = r.int(3, 9), [A, B, where] = r.pick(KIDS); // חלק אחד → החלק השני
        return { text: `היחס בין ${A} ל${B} ${where} הוא ${a}:${b}. יש ${where} ${a * k} ${A}. כמה ${B} יש?`, ans: b * k, d: [a * k + (b - a), (a + b) * k, b * (k - 1), a * k + b], ex: `${a} חלקים הם ${a * k}, ולכן כל חלק הוא ${k}. ${B}: ${b}×${k} = ${b * k}.` }; },
      (r) => until(r, () => { const a = r.int(2, 9), u = r.int(2, 9), c = r.int(2, 15); if (a === c || c % a === 0 && c / a > 4) return null; const [f, g, m = 1] = r.pick(PROP), b = a * u; // פרופורציה דרך "כמה לאחד"
        return { text: `${f(a, b)} ${g(c)}`, ans: c * u * m, d: [(b + (c - a)) * m, b * m, (c + 1) * u * m, (c * u + u) * m, a * c * m], ex: `קודם מוצאים כמה ליחידה אחת: ${b * m}/${a} = ${u * m}. אחר כך כופלים: ${u * m}×${c} = ${c * u * m}.` }; }),
      (r) => until(r, () => { const [a, b] = coprime(r, 2, 9), k = r.int(2, 6), [f, g, m = 1] = r.pick(b > a ? PROP : PROP.filter((_, i) => i !== 1)); // מחיר למחברת — לפחות שקל // פרופורציה דרך "פי כמה"
        return { text: `${f(a, b)} ${g(a * k)}`, ans: b * k * m, d: [(b + a * k - a) * m, (b * k + b) * m, b * m * (k - 1), a * k * m], ex: `${a * k} זה פי ${k} מ־${a}. לכן גם התוצאה גדלה פי ${k}: ${b * m}×${k} = ${b * k * m}. כופלים, לא מוסיפים.` }; }),
    ],
    2: [
      (r) => { const [a, b] = coprime(r, 2, 9), [lo, hi] = a < b ? [a, b] : [b, a], k = r.int(2, 9), [A, B, where, all] = r.pick(KIDS); // הפרש → סך הכול
        return { text: `היחס בין ${A} ל${B} ${where} הוא ${lo}:${hi}. יש ${(hi - lo) * k} ${B} יותר מ${A}. כמה ${all} יש בסך הכול?`, ans: (a + b) * k, d: [hi * k, lo * k, (hi - lo) * k * 2, (a + b) * (k + 1)], ex: `ההפרש הוא ${hi}−${lo} = ${hi - lo} חלקים, והם ${(hi - lo) * k}. כל חלק ${k}. סך הכול ${lo + hi} חלקים: ${(a + b) * k}.` }; },
      (r) => until(r, () => { const p = [r.int(1, 6), r.int(1, 6), r.int(1, 7)]; if (new Set(p).size < 3 || gcd(gcd(p[0], p[1]), p[2]) > 1) return null; const u = r.int(3, 15), i = r.int(0, 2), nm = r.sample(N, 3), S = sum(p);
        return { text: `${nm[0]}, ${nm[1]} ו${nm[2]} מחלקים ביניהם ${S * u} ש״ח ביחס ${p.join(':')} (לפי הסדר). כמה מקבל ${nm[i]}?`, ans: p[i] * u, d: [p[(i + 1) % 3] * u, p[(i + 2) % 3] * u, (S * u) / 3, u], ex: `${p.join('+')} = ${S} חלקים. כל חלק: ${S * u}/${S} = ${u}. ${nm[i]}: ${p[i]}×${u} = ${p[i] * u}.` }; }),
      (r) => until(r, () => { const [a, b] = coprime(r, 2, 7), [b2, c] = coprime(r, 2, 7); if (b === b2 && r.chance(0.7)) return null; const x = a * b2, y = c * b, g = gcd(x, y), s = (p, q) => { const h = gcd(p, q); return `${p / h}:${q / h}`; };
        if (x === y) return null;
        return { text: `היחס בין הגובה של עץ א׳ לגובה של עץ ב׳ הוא ${a}:${b}, והיחס בין עץ ב׳ לעץ ג׳ הוא ${b2}:${c}. מה היחס בין עץ א׳ לעץ ג׳?`, ans: `${x / g}:${y / g}`, str: true, d: [s(a, c), s(y, x), s(a + b2, b + c), s(a * c, b * b2), s(a, c + 1), s(a + 1, c)], ex: `משווים את ב׳: בראשון ${a}:${b} = ${a * b2}:${b * b2}, בשני ${b2}:${c} = ${b * b2}:${b * c}. לכן א׳ לג׳: ${x}:${y}${g > 1 ? ` = ${x / g}:${y / g}` : ''}.` }; }),
      (r) => until(r, () => { const a = r.int(2, 5), b = r.int(2, 8), k = r.int(3, 9), x = r.int(2, 12); if (gcd(a, b) > 1 || a === b) return null; const g = gcd(a * k, b * k + x), c = (a * k) / g, d = (b * k + x) / g; if (c > 9 || d > 9 || (c === a && d === b)) return null; const ans = (a + b) * k;
        return { text: `בכיתה היחס בין בנים לבנות היה ${a}:${b}. הצטרפו ${x} בנות, ועכשיו היחס ${c}:${d}. כמה תלמידים היו בכיתה לפני כן?`, ans, d: [ans + x, a * k, b * k, ans - x], ex: `מספר הבנים לא השתנה: ${a * k}. קודם היו ${b * k} בנות (${a * k}:${b * k} = ${a}:${b}), ואחרי ההצטרפות ${b * k + x} (${c}:${d}). לפני כן: ${a * k}+${b * k} = ${ans}.` }; }),
    ],
  },
  motion: {
    1: [
      (r) => until(r, () => { const v = r.int(8, 22) * 5, h = r.int(2, 6), h2 = r.int(2, 8); if (h === h2) return null; // אותה מהירות
        return { text: `מכונית נסעה ${v * h} ק״מ ב${h === 2 ? 'שעתיים' : `־${h} שעות`}, במהירות קבועה. כמה ק״מ היא תיסע ב${h2 === 2 ? 'שעתיים' : `־${h2} שעות`}?`, ans: v * h2, d: [v * h + h2 * 10, v * (h2 + 1), v * Math.abs(h2 - h), v], ex: `המהירות: ${v * h}/${h} = ${v} קמ״ש. ב־${h2} שעות: ${v}×${h2} = ${v * h2}.` }; }),
      (r) => { const bike = r.chance(0.5), v = bike ? r.int(12, 25) : r.int(10, 20) * 5, w = bike ? r.int(12, 25) : r.int(10, 20) * 5, t = r.int(2, 4);
        return { text: `שני ${bike ? 'רוכבי אופניים' : 'נהגים'} יוצאים זה לקראת זה. מהירות אחד ${v} קמ״ש ושל השני ${w} קמ״ש. הם נפגשים אחרי ${t === 2 ? 'שעתיים' : `${t} שעות`}. מה היה המרחק ביניהם בהתחלה?`, ans: (v + w) * t, d: [Math.abs(v - w) * t, v * t, w * t, v + w], ex: `כשנעים זה לקראת זה המהירויות מתחברות: ${v + w} קמ״ש. ${v + w}×${t} = ${(v + w) * t} ק״מ.` }; },
      (r) => until(r, () => { const v = r.int(10, 20) * 5, w = r.int(10, 20) * 5, t = r.int(2, 5), D = (v + w) * t; if (v === w) return null;
        return { text: `המרחק בין שתי ערים ${D} ק״מ. שתי מכוניות יוצאות באותו רגע זו לקראת זו, אחת במהירות ${v} קמ״ש והשנייה במהירות ${w} קמ״ש. כעבור כמה שעות ייפגשו?`, ans: t, d: [t + 1, t * 2, t - 1, t + 2], ex: `בכל שעה המרחק קטן ב־${v}+${w} = ${v + w} ק״מ. ${D}/${v + w} = ${t} שעות.` }; }),
      (r) => until(r, () => { const v1 = r.pick([30, 40, 60, 80, 90, 120]), v2 = r.pick([30, 40, 60, 80, 90, 120]); if (v1 === v2) return null; const avg = (2 * v1 * v2) / (v1 + v2), d = (v1 * v2) / gcd(v1, v2); if (!int(avg)) return null; const D = d * (d < 130 ? r.int(1, 2) : 1), n = r.pick(N), t = D / v1 + D / v2;
        return { text: `${n} נסע ${D} ק״מ במהירות ${v1} קמ״ש, וחזר באותה דרך במהירות ${v2} קמ״ש. מה הייתה המהירות הממוצעת בכל הנסיעה?`, ans: avg, d: [(v1 + v2) / 2, avg + 5, Math.max(v1, v2) - 10, avg - 6], ex: `זמן: ${D}/${v1} + ${D}/${v2} = ${t} שעות. דרך: ${2 * D} ק״מ. ${2 * D}/${t} = ${avg} — לא הממוצע הפשוט של המהירויות.` }; }),
    ],
    2: [
      (r) => until(r, () => { const v = r.int(8, 18) * 5, dv = r.int(2, 8) * 5, t = r.int(1, 3), ans = (v * t) / dv; if (!int(ans) || ans > 12 || v + dv > 120) return null;
        return { text: `מכונית יצאה מעיר במהירות ${v} קמ״ש. ${t === 1 ? 'שעה' : t === 2 ? 'שעתיים' : `${t} שעות`} אחריה יצא אופנוע מאותה עיר, באותה דרך, במהירות ${v + dv} קמ״ש. כמה שעות אחרי שיצא ישיג האופנוע את המכונית?`, ans, d: [ans + t, t, ans * 2, ans - 1], ex: `עד שהאופנוע יצא, המכונית התרחקה ${v}×${t} = ${v * t} ק״מ. הוא סוגר ${dv} ק״מ בכל שעה: ${v * t}/${dv} = ${ans}.` }; }),
      (r) => until(r, () => { const v = r.pick([10, 15, 20, 25, 30]), Lt = r.int(4, 16) * 25, Lp = r.int(6, 24) * 25, ans = (Lt + Lp) / v; if (!int(ans) || Lt >= Lp) return null;
        return { text: `רכבת באורך ${Lt} מטר נוסעת ${v} מטר בשנייה. כמה שניות עוברות מהרגע שהקטר נכנס לרציף באורך ${Lp} מטר ועד שהקרון האחרון יוצא ממנו?`, ans, d: [Lp / v, Lt / v, ans + 5, ans - 5], ex: `צריך לעבור את אורך הרציף ועוד את אורך הרכבת: ${Lp}+${Lt} = ${Lp + Lt} מטר. ${Lp + Lt}/${v} = ${ans}.` }; }),
      (r) => until(r, () => { const L = r.int(2, 12) * 200, v1 = r.int(3, 6) * 50, v2 = r.int(1, 4) * 50, same = r.chance(0.5); if (v1 <= v2) return null; const ans = same ? L / (v1 - v2) : L / (v1 + v2); if (!int(ans) || ans > 30) return null;
        return { text: `שני רצים יוצאים יחד מאותה נקודה במסלול מעגלי באורך ${L} מטר, ${same ? 'באותו כיוון' : 'בכיוונים הפוכים'}. מהירות אחד ${v1} מטר בדקה ושל השני ${v2} מטר בדקה. אחרי כמה דקות ייפגשו לראשונה?`, ans, d: [same ? L / (v1 + v2) : L / (v1 - v2), L / v1, L / v2, ans * 2], ex: same ? `באותו כיוון המהיר צריך להשלים הקפה שלמה יותר: ${L}/(${v1}−${v2}) = ${ans}.` : `בכיוונים הפוכים המהירויות מתחברות: ${L}/(${v1}+${v2}) = ${ans}.` }; }),
    ],
  },
  work: {
    1: [
      (r) => { let [a, b, ans] = r.pick(TOGETHER.filter((x) => x[1] <= 36)); if (r.chance(0.5)) [a, b] = [b, a]; const w = r.pick([ // הספק משותף
        [`ברז אחד ממלא בריכה ב־${a} שעות, וברז שני ב־${b} שעות. בכמה שעות ימלאו אותה שני הברזים יחד?`, 'מהבריכה'],
        [`מדפסת אחת מסיימת עבודה ב־${a} דקות, ומדפסת שנייה ב־${b} דקות. בכמה דקות יסיימו אותה שתי המדפסות יחד?`, 'מהעבודה'],
        [`פועל אחד בונה קיר ב־${a} ימים, ופועל שני ב־${b} ימים. בכמה ימים יבנו אותו שניהם יחד?`, 'מהקיר']]);
        return { text: w[0], ans, d: [(a + b) / 2, a + b, Math.abs(a - b), Math.min(a, b) - 1], ex: `ביחידת זמן אחת: 1/${a} + 1/${b} = 1/${ans} ${w[1]}. לכן ביחד ${ans}. תמיד פחות מהמהיר מביניהם (${Math.min(a, b)}).` }; },
      (r) => until(r, () => { const w = r.int(2, 12), d = r.int(2, 20), w2 = r.int(2, 15), ans = (w * d) / w2; if (!int(ans) || w === w2 || ans > 40 || ans < 2) return null; // פרופורציה הפוכה
        return { text: `${w} פועלים מסיימים עבודה ב${d === 2 ? 'יומיים' : `־${d} ימים`}. בכמה ימים יסיימו את אותה עבודה ${w2} פועלים באותו קצב?`, ans, d: [int((d * w2) / w) ? (d * w2) / w : d + w2, Math.abs(d - (w2 - w)), d, ans + 1], ex: `העבודה כולה: ${w}×${d} = ${w * d} ימי עבודה. ${w * d}/${w2} = ${ans}. יותר פועלים — פחות ימים.` }; }),
      (r) => until(r, () => { const m = r.int(2, 8), rate = r.int(3, 15), h = r.int(2, 6), h2 = r.int(2, 9); if (h === h2) return null; // קצב ליחידה
        return { text: `${m} מכונות זהות מייצרות ${m * rate * h} ברגים ב${h === 2 ? 'שעתיים' : `־${h} שעות`}. כמה ברגים מייצרת מכונה אחת ב${h2 === 2 ? 'שעתיים' : `־${h2} שעות`}?`, ans: rate * h2, d: [m * rate * h2, rate * h, rate * (h2 + 1), m * h2], ex: `מכונה אחת בשעה: ${m * rate * h}/(${m}×${h}) = ${rate} ברגים. ב־${h2} שעות: ${rate * h2}.` }; }),
    ],
    2: [
      (r) => { const [a, b, ans] = r.pick(DRAIN); return { text: `ברז ממלא בריכה ב־${a} שעות, ופתח ניקוז מרוקן בריכה מלאה ב־${b} שעות. פותחים את שניהם כשהבריכה ריקה. בכמה שעות היא תתמלא?`, ans, d: [b - a, a + b, (a + b) / 2, b], ex: `בשעה: 1/${a} − 1/${b} = 1/${ans} מהבריכה. לכן ${ans} שעות.` }; },
      (r) => { const [p, q, y] = r.pick(TOGETHER), sw = r.chance(0.5), a = sw ? q : p, b = sw ? p : q; return { text: `צבעי א׳ צובע בית ב־${a} ימים. שני הצבעים יחד צובעים אותו ב${y === 2 ? 'יומיים' : `־${y} ימים`}. בכמה ימים יצבע צבעי ב׳ לבדו?`, ans: b, d: [a - y, a + y, 2 * y, b + y], ex: `ביום אחד: יחד 1/${y}, א׳ לבד 1/${a}. ב׳ לבד: 1/${y} − 1/${a} = 1/${b}.` }; },
      (r) => until(r, () => { const a = r.int(2, 15), b = r.int(2, 24), t = r.int(1, 4), ans = b - t - (t * b) / a; if (a === b || !int(ans) || ans < 1) return null;
        return { text: `פועל א׳ מסיים עבודה ב־${a} ימים, ופועל ב׳ ב־${b} ימים. הם עבדו יחד ${days(t)}, ואז א׳ עזב. כמה ימים נוספים יעבוד ב׳ לבד עד הסוף?`, ans, d: [b - t, ans + t, ans + 1, ans - 1], ex: `ב־${t} ימים א׳ עשה ${t}/${a} מהעבודה, וזה שווה ל־${(t * b) / a} ימי עבודה של ב׳. ב׳ צריך ${b} ימים בסך הכול, פחות ${t} שכבר עבד ופחות ${(t * b) / a}: ${ans}.` }; }),
    ],
  },
  average: {
    1: [
      (r) => until(r, () => { const k = r.int(3, 6), avg = r.int(65, 92), up = r.pick([1, 2, 3, -1, -2, -3]), goal = avg + up, ans = goal * (k + 1) - avg * k; if (ans > 100 || ans < 40) return null; const n = r.pick(N);
        return { text: `הממוצע של ${n} ב־${k} מבחנים הוא ${avg}. איזה ציון הוא צריך במבחן הבא כדי שהממוצע יהיה ${goal}?`, ans, d: [goal, avg + 2 * up, ans - up, goal + up * k], ex: `סכום עכשיו: ${avg}×${k} = ${avg * k}. סכום דרוש: ${goal}×${k + 1} = ${goal * (k + 1)}. ההפרש: ${ans}.` }; }),
      (r) => until(r, () => { const k = r.int(3, 5), v = Array.from({ length: k }, () => r.int(4, 40)), S = sum(v); if (S % k || new Set(v).size < k) return null; const s = [...v].sort((a, b) => a - b);
        return { text: `מה הממוצע של המספרים ${v.join(', ')}?`, ans: S / k, d: [s[Math.floor(k / 2)], (s[0] + s[k - 1]) / 2, S / k + 1, S / k - 2], ex: `סכום: ${v.join('+')} = ${S}. ${S}/${k} = ${S / k}.` }; }),
      (r) => until(r, () => { const k = r.int(3, 5), avg = r.int(10, 40), v = Array.from({ length: k - 1 }, () => avg + r.int(-8, 8)), ans = avg * k - sum(v); if (ans < 2 || new Set(v).size < k - 1 || ans === avg) return null;
        return { text: `הממוצע של ${k} מספרים הוא ${avg}. ${k - 1} מהם הם ${v.join(', ')}. מה המספר החסר?`, ans, d: [avg, 2 * avg - ans, ans + 2, ans - 3], ex: `הסכום צריך להיות ${avg}×${k} = ${avg * k}. ${v.join('+')} = ${sum(v)}. חסר ${ans}.` }; }),
    ],
    2: [
      (r) => until(r, () => { const n1 = r.int(1, 6) * 5, n2 = r.int(1, 8) * 5, a1 = r.int(60, 95), a2 = r.int(60, 95), ans = (n1 * a1 + n2 * a2) / (n1 + n2); if (n1 === n2 || Math.abs(a1 - a2) < 4 || !int(ans)) return null;
        return { text: `בכיתה א׳ ${n1} תלמידים עם ממוצע ${a1}, ובכיתה ב׳ ${n2} תלמידים עם ממוצע ${a2}. מה הממוצע של כל התלמידים יחד?`, ans, d: [(a1 + a2) / 2, ans + 1, ans - 2, ans + 3], ex: `סכום: ${n1}×${a1} + ${n2}×${a2} = ${n1 * a1 + n2 * a2}. חלקי ${n1 + n2} תלמידים = ${ans}. לא הממוצע הפשוט (${(a1 + a2) / 2}).` }; }),
      (r) => until(r, () => { const n = r.int(4, 10), a = r.int(12, 40), b = a + r.pick([-3, -2, -1, 1, 2, 3]), ans = n * a - (n - 1) * b; if (ans < 1) return null;
        return { text: `הממוצע של ${n} מספרים הוא ${a}. הוציאו מספר אחד, והממוצע של הנותרים הוא ${b}. איזה מספר הוציאו?`, ans, d: [a, ans + (b - a), ans - (b - a), 2 * a - b], ex: `סכום הכול: ${n * a}. סכום הנותרים: ${(n - 1) * b}. ההפרש: ${ans}.` }; }),
      (r) => { const k = r.int(3, 7), odd = r.chance(0.5), f = 2 * r.int(4, 40) + (odd ? 1 : 0), v = Array.from({ length: k }, (_, i) => f + 2 * i), S = sum(v);
        return { text: `סכומם של ${k} מספרים ${odd ? 'אי־זוגיים' : 'זוגיים'} עוקבים הוא ${S}. מהו הגדול מביניהם?`, ans: v[k - 1], d: [v[k - 2], v[k - 1] + 2, v[0], S / k], ex: `הממוצע הוא ${S}/${k} = ${S / k}, והוא באמצע. המספרים: ${v.join(', ')}.` }; },
    ],
  },
};
// רמה 3: התבניות הקשות מהמחולל הקודם, ועוד תבניות רמה 2
const HARD = { // אחוזים: בלי שאלת האוטובוס הישנה, שהתשובה בה הייתה מעוגלת ולא מדויקת
  fractions: [0, 1], percent: [2], ratio: [1, 2], motion: [1, 4], work: [2], average: [3] };

export function arithmetic5(seed, sub, lv) {
  const r = makeRng(seed);
  const picked = r.pick(SUBS);
  const s = SUBS.includes(sub) ? sub : picked;
  const pool = lv === 1 ? NEW[s][1] : lv === 2 ? NEW[s][2] : [...HARD[s].map((i) => OLD[s][i]).filter(Boolean), ...NEW[s][2]];
  const q = r.pick(pool)(r);
  let options, answer;
  if (q.str) ({ options, answer } = withDistractors(r, q.ans, q.d, String));
  else {
    const g = Math.abs(q.ans) >= 200 ? 20 : Math.abs(q.ans) >= 40 ? 5 : 1;
    const fb = r.shuffle([1, 2, -1, -2]).concat([3, 4, 5]).map((k) => q.ans + k * g);
    // תשובה שלמה — גם המסיחים שלמים (בלי "17.5 תלמידים")
    const okD = (x) => Number.isFinite(x) && x !== q.ans && (int(q.ans) ? int(x) : true) && (q.pct && !q.pos ? true : x > 0) && (!q.pos || x < 100);
    ({ options, answer } = withDistractors(r, q.ans, [...q.d, ...fb].map((x) => Math.round(x * 10) / 10).filter(okD), String));
    options = options.map((o) => (q.pct ? `${o}%` : String(o)));
  }
  return { topic: 'arithmetic', sub: s, seed, kind: 'text', prompt: q.text, options, answer, explain: q.ex };
}
