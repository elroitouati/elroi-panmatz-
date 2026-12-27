import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Flow from '../../components/Flow';
import Press from '../../components/Press';
import Reveal from '../../components/Reveal';
import Page from '../components/Page';
import { useX, Btn, Tile, MiniRing, LevelSteps, SectionTitle, ON_FLOW, font } from '../ui';
import { useExam } from '../ExamContext';
import { SHOWN_TOPICS as TOPICS, simSections, simSize } from '../topics';
import { enReadiness, enOverall, EN_LEVEL_NAMES, EN_MAX_LEVEL } from '../engine/english';
import { statsFor, strengthOf, levelFor, LEVEL_NAMES, nextSimDate, fmtDay, openErrors, maxLevelOf, weeklySize, weeklyMinutes } from '../engine/brain';
import { dir } from '../../design/rtl';
import PrepSheet, { PREP, prepCount } from '../components/ExamPrep';

// ============================================================================
//  תרגול — כל מה שאפשר לבחור ידנית: סימולציה, בדיקה, נושא, טעויות.
//  רשת הנושאים מציגה טבעת שליטה קטנה ואת הרמה הנוכחית (המספרים בהתקדמות).
// ============================================================================

export default function ExamPractice({ navigation }) {
  const { c, t } = useX();
  const { state, today } = useExam();
  const [prepOpen, setPrepOpen] = useState(false);
  if (!state) return null;
  const sim = nextSimDate(state, today);
  const errs = openErrors(state).length;

  return (
    <Page title="תרגול">
      <Reveal index={0}>
        <Flow variant="exam" style={{ padding: 22 }}>
          <Text style={{ fontFamily: font.m, fontSize: 15, color: ON_FLOW.dim, textAlign: dir.start }}>{sim ? `הבאה בתוכנית: ${fmtDay(sim)}` : `3 שעות · ${simSections(today).length} פרקים`}</Text>
          <Text style={{ fontFamily: font.h, fontSize: 28, lineHeight: 34, color: ON_FLOW.ink, marginTop: 4, textAlign: dir.start }}>סימולציה מלאה</Text>
          <Text style={{ fontFamily: font.r, fontSize: 17, lineHeight: 25, color: ON_FLOW.dim, marginTop: 6, textAlign: dir.start }}>{simSize(today)} שאלות, זמן נפרד לכל פרק, בלי מחשבון ובלי משוב עד הסוף. כמו ביום המבחן.</Text>
          <Btn variant="flow" label={state.activeSim ? 'להמשיך את הסימולציה' : 'התחל סימולציה'} icon="stopwatch-outline"
            onPress={() => navigation.navigate('Sim', { resume: !!state.activeSim })} style={{ marginTop: 20 }} />
        </Flow>
      </Reveal>

      <Reveal index={1}>
        <View style={{ gap: 10, marginTop: 12 }}>
          <Tile icon="clipboard-outline" title="בדיקה שבועית" sub={`${weeklySize(today)} שאלות · ${weeklyMinutes(today)} דקות בזמן אמת`} onPress={() => navigation.navigate('Quiz', { mode: 'weekly' })} />
          <Tile icon="bookmark-outline" title="מחברת הטעויות" sub={errs ? 'שאלות חדשות מאותו סוג, עד תשובה נכונה בשני ימים' : 'ריקה כרגע'} big={errs || null} onPress={() => navigation.navigate('Errors')} />
          <Tile icon="videocam-outline" title="הכנה ליום המבחן" sub={`Zoom, מחשב, 2 דפי טיוטה · ${prepCount(state.settings)} מתוך ${PREP.length} מוכנים`} onPress={() => setPrepOpen(true)} />
        </View>
        <PrepSheet visible={prepOpen} onClose={() => setPrepOpen(false)} />
      </Reveal>

      <Reveal index={2}>
        <SectionTitle>לפי נושא</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {TOPICS.map((tp) => {
            const s = tp.id === 'english'
              ? { n: enReadiness(state).n, strength: enReadiness(state).value }
              : { ...statsFor(state.attempts, tp.id), ...strengthOf(state.attempts, tp.id) };
            const en = tp.id === 'english', lv = en ? enOverall(state) : levelFor(state.attempts, tp.id).level;
            return (
              <Press key={tp.id} wrapStyle={{ width: '48.5%' }} onPress={() => navigation.navigate('TopicHub', { topic: tp.id })} accessibilityLabel={tp.name}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, ...c.card, borderRadius: 20, padding: 14, minHeight: 86 }}>
                <View style={{ width: 42, height: 42, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ position: 'absolute' }}><MiniRing value={s.n ? s.strength : 0} /></View>
                  <Ionicons name={tp.icon} size={18} color={c.deep} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[t.strong, { fontSize: 16, lineHeight: 21 }]} numberOfLines={2}>{tp.name}</Text>
                  <LevelSteps stack level={lv} max={en ? EN_MAX_LEVEL : maxLevelOf(tp.id)} label={en ? EN_LEVEL_NAMES[lv] : LEVEL_NAMES[lv]} />
                </View>
              </Press>
            );
          })}
        </View>
      </Reveal>
    </Page>
  );
}
