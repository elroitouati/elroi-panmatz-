import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Sheet from '../components/Sheet';
import { ExamBar, EXAM_BLUE } from '../components/DayCell';
import { colors, space } from '../design/tokens';
import { text } from '../design/typography';
import { ACTIVITIES } from '../utils/journal';

// המקרא המלא של הלוח — נפתח ב"עוד", כדי שבלוח עצמו תישאר שורה אחת.
const KEYS = [
  { icon: 'barbell', color: colors.gold, title: 'כוח או ריצה שבוצעו', sub: 'האייקון מראה איזה אימון היה. וי = יום בלי אימון מתוכנן' },
  { icon: 'refresh', color: colors.gold, title: 'השלמה או הצלת רצף', sub: 'פספסת, והרצף נשמר' },
  { icon: 'close', color: colors.red, title: 'פספוס', sub: 'אפשר ללחוץ על היום ולראות מה אפשר לעשות' },
  { icon: 'bandage-outline', color: colors.ink2, title: 'יום מוצדק', sub: 'לא נספר כפספוס' },
  { icon: ACTIVITIES.ski.icon, color: colors.ice, title: 'סקי', sub: 'נספר כאימון, והרצף ממשיך' },
  { icon: 'leaf-outline', color: colors.ink2, title: 'יום התאוששות', sub: 'מנוחה מתוכננת' },
  { exam: true, title: 'פסיכוטכני', sub: 'פס מלא: הכול הושלם. חצי: חלק מהמשימות. ריק: לא נעשה' },
  { icon: 'stopwatch', color: EXAM_BLUE, title: 'סימולציה מלאה', sub: 'יום סימולציה בתוכנית' },
];

export default function CalendarKeySheet({ visible, onClose }) {
  return (
    <Sheet visible={visible} onClose={onClose} scroll>
      <Text style={[text.title, styles.title]} accessibilityRole="header">מה כל סימן אומר</Text>
      {KEYS.map((k) => (
        <View key={k.title} style={styles.row} accessible accessibilityLabel={`${k.title}: ${k.sub}`}>
          <View style={styles.box}>
            {k.exam ? <ExamBar value={1} /> : <Ionicons name={k.icon} size={18} color={k.color} />}
          </View>
          <View style={styles.main}>
            <Text style={text.headlineStrong}>{k.title}</Text>
            <Text style={text.sub}>{k.sub}</Text>
          </View>
        </View>
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: 8 },
  box: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.group, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, minWidth: 0 },
});
