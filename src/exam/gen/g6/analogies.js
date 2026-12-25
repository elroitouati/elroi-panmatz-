// אנלוגיות — מהדורה 6: אותו מחולל כמו במהדורה 5, עם מאגר זוגות גדול יותר (לפחות 40 זוגות לכל סוג).
// רמה 1: מסיחים מעורבים. רמה 2: שני מסיחים מקשרים דומים. רמה 3: כל המסיחים הם מלכודות —
// אותו קשר בסדר הפוך, זוג שחולק מילה עם השאלה, וקשר דומה.
import { build } from '../g5/analogies';
import { PAIR_GROUPS_6 } from '../../data/analogyPairs';

const GROUPS = Object.values(PAIR_GROUPS_6);
export const analogies6 = (seed, sub, lv) => build(seed, sub, lv, GROUPS);
