import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polygon, Rect, Circle, Line, G, Text as SvgText } from 'react-native-svg';
import { useX, font } from '../ui';
import { IS_RTL, ltr as iso } from '../../design/rtl';

// ============================================================================
//  ציורים של הנושאים הנוספים: ערימת קוביות, פריסה, צורת משבצות, קובייה, לוח מספרים,
//  וטבלאות השוואה וקידוד של זריזות ודיוק. הכול משמאל לימין, בלי קשר לכיוון הממשק.
// ============================================================================
const LTR_ROW = IS_RTL ? 'row-reverse' : 'row';
const NUM = { writingDirection: 'ltr', fontVariant: ['tabular-nums'] };

const C30 = Math.cos(Math.PI / 6);
// i לכיוון הצופה מימין, j לכיוון הצופה משמאל, z למעלה
const pt = (i, j, z) => [(i - j) * C30, (i + j) / 2 - z];
function Cubes({ h, width }) {
  const { c } = useX();
  const w = h.length, d = h[0].length, faces = [];
  // רצפה, ואז קוביות מהרחוק לקרוב
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) faces.push({ p: [pt(i, j, 0), pt(i + 1, j, 0), pt(i + 1, j + 1, 0), pt(i, j + 1, 0)], f: 'floor' });
  for (let s = 0; s <= w + d - 2; s++) for (let i = 0; i < w; i++) { const j = s - i; if (j < 0 || j >= d) continue;
    for (let z = 0; z < h[i][j]; z++) {
      faces.push({ p: [pt(i + 1, j, z), pt(i + 1, j + 1, z), pt(i + 1, j + 1, z + 1), pt(i + 1, j, z + 1)], f: 'right' });
      faces.push({ p: [pt(i, j + 1, z), pt(i + 1, j + 1, z), pt(i + 1, j + 1, z + 1), pt(i, j + 1, z + 1)], f: 'left' });
      faces.push({ p: [pt(i, j, z + 1), pt(i + 1, j, z + 1), pt(i + 1, j + 1, z + 1), pt(i, j + 1, z + 1)], f: 'top' });
    } }
  const all = faces.flatMap((x) => x.p), x0 = Math.min(...all.map((q) => q[0])), x1 = Math.max(...all.map((q) => q[0])), y0 = Math.min(...all.map((q) => q[1])), y1 = Math.max(...all.map((q) => q[1]));
  const u = Math.min(46, (width - 24) / (x1 - x0), 250 / (y1 - y0)), W = (x1 - x0) * u + 6, H = (y1 - y0) * u + 6;
  const fill = c.dark ? { top: '#C9D3E6', left: '#7F8DA9', right: '#56637F', floor: 'none' } : { top: '#F3E3B8', left: '#C9A24A', right: '#8F6F28', floor: 'none' };
  return (
    <Svg width={W} height={H}>
      {faces.map((q, k) => <Polygon key={k} points={q.p.map(([x, y]) => `${(x - x0) * u + 3},${(y - y0) * u + 3}`).join(' ')} fill={fill[q.f]} stroke={q.f === 'floor' ? c.mist : c.dark ? c.paper : c.ink} strokeWidth={q.f === 'floor' ? 1 : 1.4} strokeLinejoin="round" />)}
    </Svg>
  );
}
function Net({ cells, width }) {
  const { c } = useX();
  const w = Math.max(...cells.map((q) => q[0])) + 1, h = Math.max(...cells.map((q) => q[1])) + 1, u = Math.min(58, (width - 24) / w, 230 / h);
  return (
    <Svg width={w * u + 4} height={h * u + 4}>
      {cells.map(([x, y, s]) => (
        <G key={s}>
          <Rect x={x * u + 2} y={y * u + 2} width={u} height={u} fill={c.surface} stroke={c.ink} strokeWidth={2} />
          <SvgText x={(x + 0.5) * u + 2} y={(y + 0.5) * u + 2 + u * 0.16} fontSize={u * 0.46} fontFamily={font.b} fill={c.ink} textAnchor="middle">{s}</SvgText>
        </G>
      ))}
    </Svg>
  );
}
export function Poly({ cells, size = 62 }) {
  const { c } = useX();
  const w = Math.max(...cells.map((q) => q[0])) + 1, h = Math.max(...cells.map((q) => q[1])) + 1, u = (size - 4) / 4, ox = (size - w * u) / 2, oy = (size - h * u) / 2;
  return (
    <Svg width={size} height={size}>
      {cells.map(([x, y, dot]) => (
        <G key={`${x},${y}`}>
          <Rect x={ox + x * u} y={oy + y * u} width={u} height={u} fill={dot ? c.surface : c.deep} stroke={c.dark ? c.paper : c.surface} strokeWidth={1.2} />
          {dot ? <Rect x={ox + x * u + 0.8} y={oy + y * u + 0.8} width={u - 1.6} height={u - 1.6} fill="none" stroke={c.deep} strokeWidth={1.6} /> : null}
          {dot ? <Circle cx={ox + (x + 0.5) * u} cy={oy + (y + 0.5) * u} r={u * 0.2} fill={c.deep} /> : null}
        </G>
      ))}
    </Svg>
  );
}
function Die({ d }) {
  const { c } = useX();
  // חזית מולך, צד ימין ולמעלה בהטיה
  const s = 96, k = 40, P = (a) => a.map((q) => q.join()).join(' '), y = k + 4, L = (x, yy, t, sk) => <SvgText x={x} y={yy} fontSize={34} fontFamily={font.b} fill={c.ink} textAnchor="middle" transform={sk}>{t}</SvgText>;
  const st = { stroke: c.ink, strokeWidth: 2.2, strokeLinejoin: 'round' };
  return (
    <Svg width={s + k + 8} height={s + k + 8}>
      <Rect x={4} y={y} width={s} height={s} fill={c.surface} {...st} />
      <Polygon points={P([[4, y], [4 + k, 4], [4 + s + k, 4], [4 + s, y]])} fill={c.accentSoft || c.deepSoft} {...st} />
      <Polygon points={P([[4 + s, y], [4 + s + k, 4], [4 + s + k, 4 + s], [4 + s, y + s]])} fill={c.deepSoft} {...st} />
      {L(4 + s / 2, y + s / 2 + 12, d.front)}
      <SvgText x={4 + s / 2 + k / 2} y={4 + k / 2 + 10} fontSize={27} fontFamily={font.b} fill={c.ink} textAnchor="middle">{d.top}</SvgText>
      <SvgText x={4 + s + k / 2} y={4 + k / 2 + s / 2 + 10} fontSize={27} fontFamily={font.b} fill={c.ink} textAnchor="middle">{d.right}</SvgText>
    </Svg>
  );
}
function Grid({ g, width }) {
  const { c } = useX();
  const u = Math.min(56, (width - 24) / g[0].length);
  return (
    <View style={{ borderWidth: 1, borderColor: c.steel }}>
      {g.map((row, i) => (
        <View key={i} style={{ flexDirection: LTR_ROW }}>
          {row.map((v, j) => <View key={j} style={{ width: u, height: u * 0.86, alignItems: 'center', justifyContent: 'center', borderWidth: 0.5, borderColor: c.steel }}><Text style={{ fontFamily: font.m, fontSize: 19, color: c.ink }}>{v}</Text></View>)}
        </View>
      ))}
    </View>
  );
}
export function SpatialFigure({ d, width }) {
  const { c } = useX();
  const body = d.t === 'cubes' ? <Cubes h={d.h} width={width} /> : d.t === 'net' ? <Net cells={d.cells} width={width} /> : d.t === 'poly' ? <Poly cells={d.c} size={132} /> : d.t === 'die' ? <Die d={d} /> : <Grid g={d.g} width={width} />;
  return <View style={{ ...c.card, paddingVertical: 18, paddingHorizontal: 12, alignItems: 'center' }}>{body}</View>;
}

// ---------- זריזות ודיוק ----------
// שני צדדים של שורה, כל אחד בתיבה משלו כדי שלא יתערבבו
export function PairRow({ a, b, ltr, size = 18, sep }) {
  const { c } = useX();
  const T = (s) => <Text style={[{ flex: 1, fontFamily: font.m, fontSize: size, color: c.ink, textAlign: 'center' }, ltr && NUM]} numberOfLines={1} adjustsFontSizeToFit>{ltr ? iso(s) : s}</Text>;
  return <View style={{ flex: 1, flexDirection: LTR_ROW, alignItems: 'center', gap: 6 }}>{T(a)}<View style={{ width: 1.5, height: size + 8, backgroundColor: sep || c.steel }} />{T(b)}</View>;
}
export function SpeedTable({ q, width }) {
  const { c } = useX();
  const { rows, key, lines } = q.table;
  if (rows) {
    return (
      <View style={{ ...c.card, paddingVertical: 6, paddingHorizontal: 12 }}>
        {rows.map(([a, b], i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40, borderTopWidth: i ? 1 : 0, borderColor: c.mist }}>
            <Text style={{ width: 16, fontFamily: font.m, fontSize: 14, color: c.steel, textAlign: 'center' }}>{i + 1}</Text>
            <PairRow a={a} b={b} ltr={q.ltr} size={width < 340 ? 15.5 : 17} />
          </View>
        ))}
      </View>
    );
  }
  if (key) {
    return (
      <View style={{ ...c.card, paddingVertical: 10, paddingHorizontal: 10, flexDirection: 'row', flexWrap: 'wrap' }}>
        {key.map(([w, k]) => (
          <View key={w} style={{ width: '33.33%', paddingVertical: 7, alignItems: 'center' }}>
            <Text style={{ fontFamily: font.b, fontSize: 16, color: c.ink }}>{w}</Text>
            <Text style={[{ fontFamily: font.m, fontSize: 17, color: c.slate }, NUM]}>{iso(k)}</Text>
          </View>
        ))}
      </View>
    );
  }
  const n = lines[0].length, u = Math.min(30, (width - 24) / n);
  return (
    <View style={{ ...c.card, paddingVertical: 14, alignItems: 'center', gap: 4 }}>
      {lines.map((l, i) => <View key={i} style={{ flexDirection: LTR_ROW }}>{l.map((s, j) => <Text key={j} style={{ width: u, textAlign: 'center', fontFamily: font.m, fontSize: 21, lineHeight: 30, color: c.ink }}>{s}</Text>)}</View>)}
    </View>
  );
}
