import React from 'react';
import { View } from 'react-native';
import LottieView from 'lottie-react-native';
import { useReducedMotion } from 'react-native-reanimated';

// ============================================================================
//  רגע מונפש (Lottie). הקבצים נוצרים ב-scripts/animations ונמצאים ב-assets/anim.
//  play=false או הפחתת תנועה: הפריים האחרון, כתמונה נחה.
//  הטקסט אף פעם לא בתוך האנימציה — ולכן היא מוסתרת מקורא המסך ולא תופסת לחיצות.
//  בדפדפן: Moment.web.js.
// ============================================================================
export default function Moment({ source, size, play = true, style }) {
  const reduced = useReducedMotion();
  const run = play && !reduced;
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[{ width: size, height: size }, style]}>
      <LottieView key={run ? 'run' : 'still'} source={source} loop={false} style={{ width: size, height: size }} {...(run ? { autoPlay: true } : { autoPlay: false, progress: 1 })} />
    </View>
  );
}
