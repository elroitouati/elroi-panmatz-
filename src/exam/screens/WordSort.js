import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Press from '../../components/Press';
import { FocusBar } from '../components/Page';
import QuestionView from '../components/QuestionView';
import { useX, Btn, Pill, Bar, font, useContentWidth, useKeys, WEB } from '../ui';
import { useExam } from '../ExamContext';
import { WORD } from '../data/words';
import { vocabQuestion, vocabTwin } from '../gen/vocab';
import { seedFrom } from '../gen/rng';
import { haptic } from '../../design/haptics';
import { ltr } from '../../design/rtl';

// ============================================================================
//  סבב מיון: כל מילה שעוד לא נראתה עוברת פעם אחת, מהר.
//  מילה + 4 פירושים (בדיקה שאתה באמת יודע), ומתחת "לא יודע".
//  נכון ← ממשיכים מיד. לא נכון / לא יודע ← הפירוש והמשפט מוצגים, והמילה נכנסת ללימוד.
//  כל תשובה נשמרת מיד — אפשר לצאת באמצע ולהמשיך מאותו מקום.
//  בנוי מרכיבי השאלה והכרטיסיות הקיימים.
// ============================================================================

const TIER = { A: 'tierA', B: 'tierB', P: 'phrases', C: 'tierC' };
function check(w) {
  let q = null;
  for (let k = 0; k < 80; k++) {
    q = vocabQuestion(seedFrom('sort', w.id, k), TIER[w.tier], w.id);
    if (q.kind === 'word' && !vocabTwin(q)) break;
  }
  return q;
}

export default function WordSort({ navigation, route }) {
  const { c, t } = useX();
  const insets = useSafeAreaInsets();
  const width = useContentWidth();
  const ex = useExam();
  const { words = [], taskId } = route.params || {};
  const ids = useMemo(() => words.filter((id) => WORD[id] && !ex.state.cards[id]), []);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState(null); // null | אינדקס | -1 = לא יודע
  const [know, setKnow] = useState(0);
  const [learn, setLearn] = useState(0);
  const [last, setLast] = useState(null);     // לביטול
  const busy = useRef(false);
  const scroll = useRef(null);
  const ended = i >= ids.length;
  const q = useMemo(() => (ended ? null : check(WORD[ids[i]])), [i]);
  const w = ended ? null : WORD[ids[i]];

  useEffect(() => { if (ended && taskId) { ex.markTask(taskId); haptic.success(); } }, [ended]);
  useEffect(() => { busy.current = false; }, [i]);

  const next = () => { setChosen(null); setI((n) => n + 1); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const answer = (k) => {
    if (ended || busy.current || chosen != null) return;
    const ok = k === q.answer;
    ex.sortWord(w.id, ok);
    setLast({ id: w.id, ok, i });
    setChosen(k);
    if (ok) { setKnow((n) => n + 1); busy.current = true; setTimeout(next, 260); } // ידע — כמעט בלי עצירה
    else { setLearn((n) => n + 1); haptic.light(); }
  };
  const undo = () => {
    if (!last || busy.current) return;
    haptic.selection();
    ex.undoWord(last.id, null, false);
    if (last.ok) setKnow((n) => n - 1); else setLearn((n) => n - 1);
    setChosen(null); setI(last.i); setLast(null);
  };

  useKeys((k) => {
    if (ended) return false;
    if (chosen != null) { if (k === 'Enter' || k === ' ') { next(); return true; } return false; }
    if (['1', '2', '3', '4'].includes(k)) { answer(Number(k) - 1); return true; }
    if (k === '0' || k === ' ') { answer(-1); return true; }
    if (k === 'Backspace') { undo(); return true; }
    return false;
  });

  const chip = (n, icon, fg, bg, label) => (
    <View accessibilityLabel={`${label}: ${n}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: bg }}>
      <Ionicons name={icon} size={17} color={fg} />
      <Text style={{ fontFamily: font.b, fontSize: 16, color: fg, fontVariant: ['tabular-nums'] }}>{n}</Text>
    </View>
  );

  if (ended) {
    return (
      <View style={{ flex: 1, backgroundColor: c.paper }}>
        <FocusBar onClose={() => navigation.goBack()} title="סבב מיון" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Ionicons name="checkmark-done-circle-outline" size={56} color={c.deep} />
          <Text style={[t.title, { textAlign: 'center', marginTop: 16, marginBottom: 8 }]}>{ids.length ? 'המיון של היום הושלם' : 'אין מילים למיון'}</Text>
          <Text style={[t.bodyDim, { textAlign: 'center', marginBottom: 24 }]}>
            {ids.length ? 'מילים שידעת יחזרו פעם אחת לאישור לפני המבחן. מילים שלא ידעת נכנסות ללימוד, כמה בכל יום.' : 'כל המילים כבר מוינו.'}
          </Text>
          {ids.length ? (
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 28 }}>
              {[[know, 'ידעתי', c.ok], [learn, 'ללימוד', c.bad]].map(([n, label, color]) => (
                <View key={label} style={{ ...c.card, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 22, minWidth: 120, alignItems: 'center' }}>
                  <Text style={{ fontFamily: font.h, fontSize: 32, color }}>{n}</Text>
                  <Text style={t.sub}>{label}</Text>
                </View>
              ))}
            </View>
          ) : null}
          <View style={{ width: '100%', maxWidth: 380 }}><Btn label="סיום" onPress={() => navigation.goBack()} /></View>
        </View>
      </View>
    );
  }

  const shown = chosen != null;
  const missed = shown && chosen !== q.answer;
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <FocusBar onClose={() => navigation.goBack()} title={ltr(`${i + 1} / ${ids.length}`)}
        right={<Pill label="חזרה" icon="arrow-undo" onPress={undo} style={{ opacity: last ? 1 : 0.35 }} />} />
      <View style={{ paddingHorizontal: 18, marginBottom: 8 }}><Bar value={i / ids.length} height={5} /></View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18 }}>
        {chip(know, 'checkmark', c.ok, c.okSoft, 'ידעתי')}
        {chip(learn, 'school-outline', c.bad, c.badSoft, 'ללימוד')}
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 18, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <QuestionView q={q} chosen={chosen >= 0 ? chosen : null} onChoose={answer} reveal={shown} width={width - 36} wide={width >= 720} />
        {missed ? (
          <View style={{ marginTop: 14, borderRadius: 18, padding: 16, backgroundColor: c.deepSoft }}>
            <Text style={t.strong}>{`${w.w} — ${w.m}`}</Text>
            {w.s ? <Text style={[t.body, { marginTop: 4 }]}>{w.s}</Text> : null}
          </View>
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: insets.bottom + 14, borderTopWidth: 1, borderColor: c.mist }}>
        {missed ? <Btn label={WEB ? 'הבא  ·  Enter' : 'הבא'} onPress={next} />
          : <Btn variant="line" label={WEB ? 'לא יודע  ·  רווח' : 'לא יודע'} icon="help-circle-outline" disabled={shown} onPress={() => answer(-1)} />}
      </View>
    </View>
  );
}
