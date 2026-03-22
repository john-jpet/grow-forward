/**
 * useTabSwipe — horizontal swipe gesture that navigates between the three
 * main tabs.  Designed for low-dexterity users: requires a decisive swipe
 * (≥70 px translation AND ≥200 px/s velocity) so that accidental touches
 * and vertical scrolls never misfire.
 *
 * Usage:
 *   const swipe = useTabSwipe();
 *   <GestureDetector gesture={swipe}><SafeAreaView ...>
 */

import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';
import { router, usePathname } from 'expo-router';

// Tab order must match the (tabs) file names
const TABS = ['/', '/session', '/profile'] as const;
type TabPath = typeof TABS[number];

function navigate(path: TabPath) {
  router.navigate(path);
}

export function useTabSwipe() {
  const pathname   = usePathname();
  const currentIdx = useSharedValue(0);

  // Sync the shared value every render (cheap, no effect needed)
  const idx = TABS.indexOf(pathname as TabPath);
  currentIdx.value = idx >= 0 ? idx : 0;

  const gesture = Gesture.Pan()
    // Only activate after a clear horizontal movement
    .activeOffsetX([-30, 30])
    // Give up immediately if vertical scroll is detected first
    .failOffsetY([-25, 25])
    .onEnd((e) => {
      'worklet';
      const i = currentIdx.value;
      const leftSwipe  = e.translationX < -70 && e.velocityX < -200;
      const rightSwipe = e.translationX >  70 && e.velocityX >  200;

      if (leftSwipe  && i < TABS.length - 1) runOnJS(navigate)(TABS[i + 1]);
      if (rightSwipe && i > 0)               runOnJS(navigate)(TABS[i - 1]);
    });

  return gesture;
}
