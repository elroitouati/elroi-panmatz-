// טוען את קוד הלוגיקה של עולם המבחן (בלי React) לתיקייה זמנית, כדי להריץ אותו ב-Node.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export function loadExam() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-'));
  const dir = path.join(root, 'src/exam');
  const copy = (rel = '') => {
    for (const f of fs.readdirSync(path.join(dir, rel))) {
      const p = path.join(rel, f), full = path.join(dir, p);
      if (fs.statSync(full).isDirectory()) { fs.mkdirSync(path.join(tmp, p), { recursive: true }); copy(p); continue; }
      if (!f.endsWith('.js')) continue;
      const src = fs.readFileSync(full, 'utf8');
      if (/from 'react|from 'react-native|from 'expo/.test(src)) continue;
      fs.writeFileSync(path.join(tmp, p), src.replace(/from '(\.{1,2}\/[^']+?)(\.js)?'/g, "from '$1.js'"));
    }
  };
  copy();
  return (p) => import(pathToFileURL(path.join(tmp, p)).href);
}
