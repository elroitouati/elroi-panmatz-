import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import lottie from 'lottie-web/build/player/lottie_light';
import { useReducedMotion } from 'react-native-reanimated';

// הגרסה לדפדפן של Moment.js — אותם קבצים, נגן SVG של lottie-web.
export default function Moment({ source, size, play = true, style }) {
  const reduced = useReducedMotion();
  const run = play && !reduced;
  const el = useRef(null);
  useEffect(() => {
    // הנגן משנה את הנתונים שהוא מקבל, ולכן עותק
    const a = lottie.loadAnimation({ container: el.current, renderer: 'svg', loop: false, autoplay: run, animationData: JSON.parse(JSON.stringify(source)) });
    if (!run) a.goToAndStop(a.totalFrames - 1, true);
    return () => a.destroy();
  }, [source, run]);
  return <View ref={el} aria-hidden pointerEvents="none" style={[{ width: size, height: size }, style]} />;
}
