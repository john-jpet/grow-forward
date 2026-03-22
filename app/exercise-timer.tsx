/**
 * Exercise Timer Screen
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import ExerciseAnimation from '@/components/exercise/ExerciseAnimation';
import { COIN_REWARDS, MOCK_EXERCISES } from '@/constants/mock-exercises';
import { T, ENERGY_THEME, Fonts } from '@/constants/theme';
import { useApp } from '@/store/AppContext';

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function ExerciseTimerScreen() {
  const { id }        = useLocalSearchParams<{ id: string }>();
  const { dispatch }  = useApp();
  const exercise      = MOCK_EXERCISES.find(e => e.id === id);
  const total         = exercise?.durationSeconds ?? 60;

  const [timeLeft, setTimeLeft] = useState(total);
  const [done, setDone]         = useState(false);
  const timerRef                = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneRef                 = useRef(false);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current!); triggerDone(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, []);

  function triggerDone() {
    if (doneRef.current) return;
    doneRef.current = true;
    clearInterval(timerRef.current!);
    if (exercise) dispatch({
      type: 'EARN_COINS',
      payload: { coins: COIN_REWARDS[exercise.energyTag], exerciseId: exercise.id },
    });
    setDone(true);
  }

  if (!exercise) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.errText}>Exercise not found.</Text>
        <Pressable onPress={() => router.back()} style={{ alignItems: 'center', marginTop: 16 }}>
          <Text style={styles.link}>← Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const { main: color, light } = ENERGY_THEME[exercise.energyTag];
  const coins    = COIN_REWARDS[exercise.energyTag];
  const progress = 1 - timeLeft / total;

  // Done screen
  if (done) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.doneWrap}>
          <View style={[styles.doneRing, { backgroundColor: light, borderColor: color + '50' }]}>
            <Text style={styles.doneEmoji}>🌿</Text>
          </View>
          <Text style={styles.doneTitle}>Well done!</Text>
          <Text style={styles.doneSub}>{exercise.name} complete</Text>
          <View style={[styles.coinPill, { backgroundColor: T.amberGlow, borderColor: T.amber + '80' }]}>
            <Text style={[styles.coinPillText, { color: T.amber }]}>
              🪙  +{coins} coins earned
            </Text>
          </View>
          <Pressable
            style={styles.gardenBtn}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.gardenBtnText}>Back to Garden  🌿</Text>
          </Pressable>
          <Pressable style={styles.moreBtn} onPress={() => router.back()}>
            <Text style={styles.moreBtnText}>Try another movement</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>

        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        <Text style={styles.exerciseName}>{exercise.name}</Text>
        <Text style={styles.exerciseSub}>{exercise.description}</Text>

        {/* Animation */}
        <View style={styles.animWrap}>
          <ExerciseAnimation
            animType={exercise.animationType}
            emoji={exercise.emoji}
            emojis={exercise.illustrationEmojis}
            color={color}
          />
        </View>

        {/* Countdown */}
        <Text style={[styles.timer, { color }]}>{formatTime(timeLeft)}</Text>

        {/* Progress */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, {
            width: `${Math.round(progress * 100)}%` as any,
            backgroundColor: color,
            shadowColor: color, shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8, shadowRadius: 6,
          }]} />
        </View>

        {/* Done button */}
        <Pressable
          style={[styles.doneBtn, { backgroundColor: color }]}
          onPress={triggerDone}
        >
          <Text style={styles.doneBtnText}>Mark Done  🌿</Text>
        </Pressable>

        <Text style={styles.encouragement}>
          Move at whatever pace feels right for you today.
        </Text>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: T.bg },

  container: { flex: 1, paddingHorizontal: 28, paddingTop: 16, paddingBottom: 36 },

  backBtn:  { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', marginBottom: 6 },
  backText: { fontSize: 16, color: T.amber, fontWeight: '700' },

  exerciseName: {
    fontSize: 30, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif, lineHeight: 34, marginBottom: 6,
  },
  exerciseSub: { fontSize: 14, color: T.inkSub, marginBottom: 4 },

  animWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 200 },

  timer: {
    fontSize: 76, fontWeight: '900', textAlign: 'center',
    fontFamily: Fonts?.mono ?? undefined,
    letterSpacing: 3, marginBottom: 18,
  },

  progressTrack: {
    height: 6, backgroundColor: T.border, borderRadius: 3,
    overflow: 'hidden', marginBottom: 28,
  },
  progressFill: { height: '100%', borderRadius: 3 },

  doneBtn: {
    borderRadius: 22, paddingVertical: 26, alignItems: 'center',
    shadowColor: T.amber, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
  },
  doneBtnText: { fontSize: 20, fontWeight: '900', color: T.bg, letterSpacing: 0.3 },

  encouragement: { textAlign: 'center', color: T.inkMuted, fontSize: 13, marginTop: 14 },

  // Done state
  doneWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 36,
  },
  doneRing: {
    width: 120, height: 120, borderRadius: 60,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, marginBottom: 8,
  },
  doneEmoji: { fontSize: 64 },
  doneTitle: {
    fontSize: 38, fontWeight: '900', color: T.ink, fontFamily: Fonts?.serif,
  },
  doneSub:   { fontSize: 16, color: T.inkSub },
  coinPill:  {
    paddingHorizontal: 22, paddingVertical: 12,
    borderRadius: 24, borderWidth: 1.5,
  },
  coinPillText:  { fontSize: 18, fontWeight: '900' },

  gardenBtn: {
    backgroundColor: T.amber, borderRadius: 22,
    paddingVertical: 24, paddingHorizontal: 52, marginTop: 8, alignItems: 'center',
    shadowColor: T.amber, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 8,
  },
  gardenBtnText: { fontSize: 18, fontWeight: '900', color: T.bg },
  moreBtn:       { paddingVertical: 14 },
  moreBtnText:   { fontSize: 15, color: T.inkMuted },

  errText: { fontSize: 18, color: T.inkMuted, textAlign: 'center', marginTop: 60 },
  link:    { fontSize: 16, color: T.amber },
});
