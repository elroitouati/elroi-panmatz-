// מייצר את קובצי ה-Lottie של האפליקציה: node scripts/animations/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { simComplete } from './sim-complete.mjs';

const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../assets/anim');
fs.mkdirSync(out, { recursive: true });
const round = (key, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
for (const n of [8, 9]) {
  const { json, burst, end } = simComplete(n);
  const s = JSON.stringify(json, round);
  fs.writeFileSync(path.join(out, `sim-complete-${n}.json`), s);
  console.log(`sim-complete-${n}: ${(s.length / 1024) | 0}KB, burst ${burst}, frames ${end}`);
}
