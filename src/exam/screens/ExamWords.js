import React from 'react';
import { View, Text } from 'react-native';
import Flow from '../../components/Flow';
import Reveal from '../../components/Reveal';
import Page from '../components/Page';
import { useX, Btn, Tile, SectionTitle, ON_FLOW, font } from '../ui';
import { useExam, useToday } from '../ExamContext';
import { WORDS, TIERS, wordsOfTier } from '../data/words';
import { wordStats, todaysDeck, MASTERED_BOX } from '../engine/srs';
import { newQuota } from '../engine/words';
import { wordDeck } from '../engine/brain';
import { dir } from '../../design/rtl';

// ============================================================================
//  מילים — חבילת היום (חזרה מרווחת) ואז חבילות לפי שכבה.
// ============================================================================

export default function ExamWords({ navigation }) {
  const { c, t } = useX();
  const { state, today } = useExam();
  const day = useToday();
  if (!state || !day) return null;
  const task = day.plan.tasks.find((x) => x.id === 'words');
  const sort = day.plan.tasks.find((x) => x.kind === 'sort');
  const taskDone = task && day.done[task.id];
  const deck = task && !taskDone ? task.words : wordDeck(state, today).map((w) => w.id);
  const he = WORDS.filter((w) => w.tier !== 'E');
  const all = wordStats(he, state.cards, today);
  const nq = newQuota(state, today);
  const hard = WORDS.filter((w) => (state.cards[w.id]?.lapses || 0) >= 2);

  return (
    <Page title="מילים" over={`מתוך ${all.total} מילים בעברית`}>
      <Reveal index={0}>
        <View style={{ ...c.card, paddingVertical: 18, paddingHorizontal: 18, marginBottom: 12 }}>
          <Three st={all} />
          <View style={{ marginTop: 14 }}><SplitBar st={all} /></View>
        </View>
      </Reveal>
      {sort && !sort.finished ? (
        <Reveal index={0}>
          <View style={{ marginBottom: 12 }}>
            <Tile icon="funnel-outline" title="סבב מיון מילים" sub={`${sort.count} מילים היום · כ־${sort.minutes} דק׳`} onPress={() => navigation.navigate('WordSort', { taskId: sort.id, words: sort.words })} />
          </View>
        </Reveal>
      ) : null}
      <Reveal index={0}>
        <Flow variant="exam" style={{ padding: 22 }}>
          <Text style={{ fontFamily: font.m, fontSize: 15, color: ON_FLOW.dim, textAlign: dir.start }}>{taskDone ? 'החבילה של היום הושלמה' : deck.length ? `${deck.length} מילים · חזרה מרווחת` : 'חזרה מרווחת'}</Text>
          <Text style={{ fontFamily: font.h, fontSize: 28, lineHeight: 34, color: ON_FLOW.ink, marginTop: 4, textAlign: dir.start }}>
            {deck.length ? 'החבילה של היום' : 'אין מילים לחזרה עכשיו'}
          </Text>
          <Text style={{ fontFamily: font.r, fontSize: 17, lineHeight: 25, color: ON_FLOW.dim, marginTop: 6, textAlign: dir.start }}>
            {nq.left ? `${nq.left} מהן חדשות${nq.carried ? `, כולל ${nq.carried} שעברו מימים קודמים` : ''}. עוד ${nq.pending - nq.left} ממתינות לימים הבאים.` : 'מילה שידעת חוזרת אחרי יותר ויותר ימים. מילה שלא ידעת — חוזרת מחר.'}
          </Text>
          {deck.length ? (
            <Btn variant="flow" label="התחל כרטיסיות" icon="albums" onPress={() => navigation.navigate('Cards', { taskId: taskDone ? null : task?.id, words: deck })} style={{ marginTop: 20 }} />
          ) : null}
        </Flow>
      </Reveal>

      <Reveal index={1}>
        <SectionTitle>חבילות</SectionTitle>
        <View style={{ gap: 10 }}>
          {TIERS.map((tier) => {
            const words = wordsOfTier(tier.id);
            const st = wordStats(words, state.cards, today);
            const pack = todaysDeck(words, state.cards, today, { newLimit: 15, max: 20 });
            const free = pack.length ? pack : words.slice().sort(() => Math.random() - 0.5).slice(0, 15);
            return (
              <Tile key={tier.id} icon={tier.id === 'P' ? 'chatbubbles-outline' : tier.id === 'A' ? 'text-outline' : tier.id === 'C' ? 'flame-outline' : tier.id === 'E' ? 'language-outline' : 'diamond-outline'}
                title={tier.name} sub={`יודע ${st.known} · בלימוד ${st.learning} · לא נראו ${st.fresh}`}
                onPress={() => navigation.navigate('Cards', { words: free.map((w) => w.id), title: tier.name })}>
                <View style={{ marginTop: 8 }}><SplitBar st={st} /></View>
              </Tile>
            );
          })}
          {hard.length ? (
            <Tile icon="flame-outline" title="מילים שנשכחות" sub={`${hard.length} מילים שנשכחו פעמיים או יותר`}
              onPress={() => navigation.navigate('Cards', { words: hard.slice(0, 20).map((w) => w.id), title: 'מילים שנשכחות' })} />
          ) : null}
        </View>
        <Text style={[t.sub, { marginTop: 14, marginHorizontal: 4 }]}>"יודע" = ידעת במיון, או 3 חזרות מוצלחות ברצף. {all.mastered} מהן כבר עברו {MASTERED_BOX} חזרות.</Text>
      </Reveal>
    </Page>
  );
}

// שלושת המספרים שאומרים את האמת: יודע / בלימוד / לא נראו
function Three({ st }) {
  const { c, t } = useX();
  return (
    <View style={{ flexDirection: 'row' }}>
      {[[st.known, 'יודע', c.ok], [st.learning, 'בלימוד', c.accent], [st.fresh, 'לא נראו', c.steel]].map(([n, label, color], i) => (
        <View key={label} style={{ flex: 1, alignItems: 'center', borderStartWidth: i ? 1 : 0, borderColor: c.mist }}>
          <Text style={{ fontFamily: font.h, fontSize: 34, lineHeight: 40, color: c.ink, fontVariant: ['tabular-nums'] }}>{n}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: color }} />
            <Text style={t.sub}>{label}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function SplitBar({ st }) {
  const { c } = useX();
  const pct = (n) => `${(100 * n) / Math.max(1, st.total)}%`;
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: c.mist, overflow: 'hidden', flexDirection: 'row' }}>
      <View style={{ width: pct(st.known), backgroundColor: c.ok }} />
      <View style={{ width: pct(st.learning), backgroundColor: c.accent }} />
    </View>
  );
}
