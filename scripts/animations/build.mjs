// מייצר את קובצי ה-Lottie של האפליקציה: node scripts/animations/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { simComplete } from './sim-complete.mjs';
import { setTheme } from './parts.mjs';
import { dayComplete, levelUp, errorOut, taskCheck } from './moments.mjs';

const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../assets/anim');
fs.mkdirSync(out, { recursive: true });
const round = (key, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
const write = (json) => {
  const s = JSON.stringify(json, round);
  fs.writeFileSync(path.join(out, `${json.nm}.json`), s);
  console.log(`${json.nm}: ${(s.length / 1024) | 0}KB, ${json.op} frames`);
};
// לכל אנימציה גרסה לרקע כהה וגרסה לרקע בהיר
for (const theme of ['dark', 'light']) {
  setTheme(theme);
  const list = [...[8, 9, 13].map((n) => ({ ...simComplete(n).json, nm: `sim-complete-${n}` })), dayComplete(), levelUp(2), levelUp(3), errorOut()];
  list.forEach((j) => write({ ...j, nm: theme === 'light' ? `${j.nm}-light` : j.nm }));
}
write(taskCheck()); // יושב על כרטיס, אותו דבר בשני המצבים
