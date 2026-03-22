/**
 * Shared animated visuals used in exercise-timer and session-runner.
 * Each animation type loops continuously until unmounted.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { AnimationType } from '@/constants/mock-exercises';

// ─────────────────────────────────────────────────────────────────────────────
// Breathe
// ─────────────────────────────────────────────────────────────────────────────

const BREATHE_PHASES = ['Breathe in…', 'Hold…', 'Breathe out…'];

function BreatheAnimation({ color }: { color: string }) {
  const scale = useRef(new Animated.Value(0.8)).current;
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    function runCycle() {
      if (cancelled) return;
      setPhaseIndex(0);
      Animated.timing(scale, {
        toValue: 1.35, duration: 4000, useNativeDriver: true,
      }).start(() => {
        if (cancelled) return;
        setPhaseIndex(1);
        const holdTimer = setTimeout(() => {
          if (cancelled) return;
          setPhaseIndex(2);
          Animated.timing(scale, {
            toValue: 0.8, duration: 6000, useNativeDriver: true,
          }).start(() => runCycle());
        }, 1000);
        return () => clearTimeout(holdTimer);
      });
    }

    runCycle();
    return () => { cancelled = true; scale.stopAnimation(); };
  }, []);

  return (
    <View style={styles.animContainer}>
      <Animated.View
        style={[
          styles.breatheCircle,
          { backgroundColor: color + '25', borderColor: color, transform: [{ scale }] },
        ]}
      >
        <Text style={styles.animEmoji}>🧘</Text>
      </Animated.View>
      <Text style={[styles.phaseLabel, { color }]}>{BREATHE_PHASES[phaseIndex]}</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Up / Down
// ─────────────────────────────────────────────────────────────────────────────

function UpDownAnimation({ emoji, color }: { emoji: string; color: string }) {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, { toValue: -32, duration: 1400, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0,   duration: 1400, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View style={styles.animContainer}>
      <Animated.Text style={[styles.bigEmoji, { transform: [{ translateY }] }]}>
        {emoji}
      </Animated.Text>
      <Text style={[styles.phaseLabel, { color }]}>Gentle movement</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Side Open
// ─────────────────────────────────────────────────────────────────────────────

function SideOpenAnimation({ emojis, color }: { emojis: string[]; color: string }) {
  const spread = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(spread, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.delay(400),
        Animated.timing(spread, { toValue: 0, duration: 1800, useNativeDriver: true }),
        Animated.delay(400),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const leftX  = spread.interpolate({ inputRange: [0, 1], outputRange: [0, -44] });
  const rightX = spread.interpolate({ inputRange: [0, 1], outputRange: [0,  44] });

  return (
    <View style={styles.animContainer}>
      <View style={styles.sideOpenRow}>
        <Animated.Text style={[styles.bigEmoji, { transform: [{ translateX: leftX }] }]}>
          {emojis[0]}
        </Animated.Text>
        <Animated.Text style={[styles.bigEmoji, { transform: [{ translateX: rightX }] }]}>
          {emojis[1] ?? emojis[0]}
        </Animated.Text>
      </View>
      <Text style={[styles.phaseLabel, { color }]}>Open and release</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Pulse
// ─────────────────────────────────────────────────────────────────────────────

function PulseAnimation({ emoji, color }: { emoji: string; color: string }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.28, duration: 900, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.0,  duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View style={styles.animContainer}>
      <Animated.Text style={[styles.bigEmoji, { transform: [{ scale }] }]}>
        {emoji}
      </Animated.Text>
      <Text style={[styles.phaseLabel, { color }]}>Hold and release</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

export default function ExerciseAnimation({
  animType,
  emoji,
  emojis,
  color,
}: {
  animType: AnimationType;
  emoji:    string;
  emojis:   string[];
  color:    string;
}) {
  if (animType === 'breathe')  return <BreatheAnimation color={color} />;
  if (animType === 'updown')   return <UpDownAnimation emoji={emoji} color={color} />;
  if (animType === 'sideopen') return <SideOpenAnimation emojis={emojis} color={color} />;
  return <PulseAnimation emoji={emoji} color={color} />;
}

const styles = StyleSheet.create({
  animContainer: { alignItems: 'center', gap: 24 },

  breatheCircle: {
    width: 160, height: 160, borderRadius: 80,
    alignItems: 'center', justifyContent: 'center', borderWidth: 3,
  },
  animEmoji:    { fontSize: 72 },
  bigEmoji:     { fontSize: 80 },
  sideOpenRow:  { flexDirection: 'row', gap: 20 },
  phaseLabel:   { fontSize: 18, fontWeight: '700', letterSpacing: 0.3 },
});
