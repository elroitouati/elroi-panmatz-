// האנימציות של עולם המבחן, לפי מצב בהיר / כהה. נוצרות ב-scripts/animations/build.mjs.
// burst = הרגע (ms) שבו האור פורץ; הרטט והטקסט מתוזמנים אליו.
import sim8 from '../../assets/anim/sim-complete-8.json';
import sim9 from '../../assets/anim/sim-complete-9.json';
import sim13 from '../../assets/anim/sim-complete-13.json';
import sim13L from '../../assets/anim/sim-complete-13-light.json';
import day from '../../assets/anim/day-complete.json';
import level2 from '../../assets/anim/level-up-2.json';
import level3 from '../../assets/anim/level-up-3.json';
import errorOut from '../../assets/anim/error-out.json';
import sim8L from '../../assets/anim/sim-complete-8-light.json';
import sim9L from '../../assets/anim/sim-complete-9-light.json';
import dayL from '../../assets/anim/day-complete-light.json';
import level2L from '../../assets/anim/level-up-2-light.json';
import level3L from '../../assets/anim/level-up-3-light.json';
import errorOutL from '../../assets/anim/error-out-light.json';

const pick = (dark, light) => (c) => (c.dark ? dark : light);
export const ANIM = {
  sim: (c, chapters) => ({ source: chapters >= 13 ? pick(sim13, sim13L)(c) : chapters >= 9 ? pick(sim9, sim9L)(c) : pick(sim8, sim8L)(c), burst: chapters >= 9 ? 1350 : 1300 }),
  day: (c) => ({ source: pick(day, dayL)(c), burst: 600 }),
  level: (c, to) => (to >= 3 ? pick(level3, level3L)(c) : pick(level2, level2L)(c)),
  errorOut: pick(errorOut, errorOutL),
};
