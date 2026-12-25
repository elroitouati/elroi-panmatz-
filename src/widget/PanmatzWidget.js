// הווידג'ט של פנמ"צ למסך הבית: משימות הפסיכוטכני של היום והאימון, עם סימון V ישירות משם.
// אותו גודל ומבנה כמו הווידג'ט של My Day, בצבעי עולם המבחן (נייר, כחול לילה וזהב) וירוק זית לאימון.
// הספרייה מציירת תמיד משמאל לימין, ולכן הסדר כאן הפוך: מה שכתוב ראשון מופיע משמאל.
import React from 'react';
import { FlexWidget, TextWidget, ListWidget, SvgWidget } from 'react-native-android-widget';

const F = { r: 'Heebo_400Regular', m: 'Heebo_500Medium', b: 'Heebo_700Bold', h: 'Heebo_900Black' };
const CLEAR = 'rgba(0, 0, 0, 0)';
const LIGHT = { bg: '#FFFFFF', ink: '#0E1626', ink2: '#4A5568', ink3: '#5F6B7F', track: '#E9E5DB', brand: '#D9A62A', soft: 'rgba(217, 166, 42, 0.16)', softInk: '#8A6410', exam: '#13233B', fit: '#5E7A2E', check: '#FFFFFF', halo: 'rgba(19, 35, 59, 0.10)' };
const DARK = { bg: '#141D2E', ink: '#F2F1EC', ink2: '#B9C2D0', ink3: '#8A97AD', track: '#263247', brand: '#EBC25A', soft: 'rgba(235, 194, 90, 0.16)', softInk: '#EBC25A', exam: '#8FB0E6', fit: '#A9C46C', check: '#0A101B', halo: 'rgba(242, 241, 236, 0.10)' };

const checkSvg = (color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// שטח הלחיצה 48 כדי שקל יהיה לפגוע; pop = הפריים הראשון אחרי לחיצה
function Check({ item, date, C, pop }) {
  const color = item.kind === 'fit' ? C.fit : C.exam, size = pop ? 32 : 28;
  return (
    <FlexWidget clickAction="TOGGLE" clickActionData={{ id: item.id, date, done: item.done }} accessibilityLabel={`${item.title}, ${item.done ? 'בוצע' : 'לא בוצע'}`}
      style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      <FlexWidget style={{ width: size, height: size, borderRadius: size / 2, borderWidth: item.done ? 0 : 2, borderColor: color, backgroundColor: item.done ? color : CLEAR, alignItems: 'center', justifyContent: 'center' }}>
        {item.done ? <SvgWidget svg={checkSvg(C.check)} style={{ width: 18, height: 18 }} /> : null}
      </FlexWidget>
    </FlexWidget>
  );
}

function Row({ item, date, C, pop }) {
  return (
    <FlexWidget style={{ width: 'match_parent', height: 52, flexDirection: 'row', alignItems: 'center', borderRadius: 14, backgroundColor: pop ? C.halo : CLEAR }}>
      <Check item={item} date={date} C={C} pop={pop} />
      <FlexWidget clickAction="OPEN_APP" style={{ flex: 1, height: 'match_parent', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', paddingLeft: 6, paddingRight: 10 }}>
        <TextWidget text={item.title} maxLines={1} truncate="END" style={{ fontSize: 15, fontFamily: item.done ? F.m : F.b, color: item.done ? C.ink3 : C.ink, textAlign: 'right' }} />
        <TextWidget text={item.sub} maxLines={1} truncate="END" style={{ fontSize: 12, fontFamily: F.r, color: C.ink3, textAlign: 'right' }} />
      </FlexWidget>
      <FlexWidget style={{ width: 5, height: 28, borderRadius: 3, backgroundColor: item.kind === 'fit' ? C.fit : C.exam }} />
    </FlexWidget>
  );
}

function Header({ C, view, dateLine }) {
  const fill = view.total ? Math.round((view.done / view.total) * 1000) : 0;
  return (
    <FlexWidget style={{ width: 'match_parent', flexDirection: 'column' }}>
      <FlexWidget clickAction="OPEN_APP" style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center' }}>
        {view.total ? (
          <FlexWidget style={{ height: 26, borderRadius: 13, paddingHorizontal: 10, backgroundColor: C.soft, justifyContent: 'center' }}>
            <TextWidget text={`${view.done}/${view.total}`} style={{ fontSize: 13, fontFamily: F.b, color: C.softInk }} />
          </FlexWidget>
        ) : null}
        <FlexWidget style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-end' }}>
          <TextWidget text="פנמ״צ" style={{ fontSize: 18, fontFamily: F.h, color: C.ink }} />
          <TextWidget text={dateLine} maxLines={1} style={{ fontSize: 12, fontFamily: F.m, color: C.ink2, textAlign: 'right' }} />
        </FlexWidget>
      </FlexWidget>
      {view.total ? (
        <FlexWidget style={{ width: 'match_parent', height: 6, borderRadius: 3, backgroundColor: C.track, flexDirection: 'row', marginTop: 8, marginBottom: 4 }}>
          {fill < 1000 ? <FlexWidget style={{ flex: 1000 - fill, height: 6 }} /> : null}
          {fill > 0 ? <FlexWidget style={{ flex: fill, height: 6, borderRadius: 3, backgroundColor: C.brand }} /> : null}
        </FlexWidget>
      ) : null}
    </FlexWidget>
  );
}

const TEXT = {
  done: ['הכול הושלם להיום', null],
  empty: ['אין משימות היום', null],
  stale: ['צריך לעדכן את הרשימה', 'לחיצה פותחת את האפליקציה'],
};
function Message({ C, view }) {
  const [title, sub] = TEXT[view.mode], line = sub || view.tomorrow;
  return (
    <FlexWidget clickAction="OPEN_APP" style={{ width: 'match_parent', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      {view.mode === 'done' ? (
        <FlexWidget style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
          <SvgWidget svg={checkSvg('#14213A')} style={{ width: 22, height: 22 }} />
        </FlexWidget>
      ) : null}
      <TextWidget text={title} style={{ fontSize: 15, fontFamily: F.b, color: C.ink }} />
      {line ? <TextWidget text={line} maxLines={1} truncate="END" style={{ fontSize: 12, fontFamily: F.r, color: C.ink3 }} /> : null}
    </FlexWidget>
  );
}

export function PanmatzWidget({ view, date, dateLine, dark, pop }) {
  const C = dark ? DARK : LIGHT;
  // כשהכול הושלם: ההודעה, אבל רק אם לא סימנת עכשיו — קודם רואים את ה-V
  const list = view.mode === 'list' || (view.mode === 'done' && pop);
  return (
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', flexDirection: 'column', backgroundColor: C.bg, borderRadius: 24, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 8 }}>
      <Header C={C} view={view} dateLine={dateLine} />
      {list ? (
        <ListWidget style={{ width: 'match_parent', height: 'match_parent' }}>
          {view.items.map((x) => <Row key={x.id} item={x} date={date} C={C} pop={pop === x.id} />)}
        </ListWidget>
      ) : <Message C={C} view={view} />}
    </FlexWidget>
  );
}
