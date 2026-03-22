/**
 * Session Runner — "Do All" flow.
 * description → animated timer → break → next exercise → … → complete
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import ExerciseAnimation from '@/components/exercise/ExerciseAnimation';
import { COIN_REWARDS, MOCK_EXERCISES, type MockExercise } from '@/constants/mock-exercises';
import { T, ENERGY_THEME, Fonts } from '@/constants/theme';
import { useApp } from '@/store/AppContext';

const BREAK_SECS = 30;
type Phase = 'description' | 'active' | 'break' | 'complete';

function formatTime(s: number) {
  const m   = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

// ── Progress dots ─────────────────────────────────────────────────────────────

function ProgressDots({
  total, current, color,
}: { total: number; current: number; color: string }) {
  return (
    <View style={styles.progressDots}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor:
                i === current ? color :
                i < current   ? color + '60' : T.border,
            },
          ]}
        />
      ))}
    </View>
  );
}

// ── Steps list ───────────────────────────────────────────────────────────────

function StepsList({ exercise, color }: { exercise: MockExercise; color: string }) {
  return (
    <View style={styles.stepsList}>
      {exercise.steps.map((step, i) => (
        <View key={i} style={styles.stepRow}>
          <View style={[styles.stepDot, { backgroundColor: color }]}>
            <Text style={styles.stepDotText}>{i + 1}</Text>
          </View>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}
      {exercise.tip && (
        <View style={[styles.tipBox, { borderLeftColor: color }]}>
          <Text style={[styles.tipLabel, { color }]}>💬  Tip</Text>
          <Text style={styles.tipText}>{exercise.tip}</Text>
        </View>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────

export default function SessionRunnerScreen() {
  const { ids } = useLocalSearchParams<{ ids: string }>();
  const { dispatch } = useApp();

  const exercises: MockExercise[] = (ids ?? '')
    .split(',').filter(Boolean)
    .map(id => MOCK_EXERCISES.find(e => e.id === id))
    .filter((e): e is MockExercise => Boolean(e));

  const [phase, setPhase]           = useState<Phase>('description');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft]     = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const timerRef                    = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneRef                     = useRef(false);

  const exercise = exercises[currentIdx];
  const isLast   = currentIdx === exercises.length - 1;

  const color = exercise ? ENERGY_THEME[exercise.energyTag].main : T.amber;

  // ── Timer tick ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'active' && phase !== 'break') return;

    doneRef.current = false;
    setTimeLeft(phase === 'active' ? (exercise?.durationSeconds ?? 60) : BREAK_SECS);

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          if (phase === 'active') handleActiveComplete();
          else handleBreakComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current!);
  }, [phase, currentIdx]);

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleActiveComplete = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearInterval(timerRef.current!);

    if (exercise) {
      const coins = COIN_REWARDS[exercise.energyTag];
      dispatch({ type: 'EARN_COINS', payload: { coins, exerciseId: exercise.id } });
      setTotalCoins(prev => prev + coins);
    }

    if (isLast) setPhase('complete');
    else        setPhase('break');
  }, [exercise, isLast]);

  function handleBreakComplete() {
    clearInterval(timerRef.current!);
    setCurrentIdx(prev => prev + 1);
    setPhase('description');
  }

  function handleSkipExercise() {
    clearInterval(timerRef.current!);
    if (isLast) setPhase('complete');
    else { setCurrentIdx(prev => prev + 1); setPhase('description'); }
  }

  if (!exercise && phase !== 'complete') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>No exercises to run.</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.linkText}>← Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ── Complete ──────────────────────────────────────────────────────────────
  if (phase === 'complete') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.completeEmoji}>🌳</Text>
          <Text style={styles.completeTitle}>Session complete!</Text>
          <Text style={styles.completeSub}>
            {exercises.length} exercise{exercises.length !== 1 ? 's' : ''} — your garden is blooming.
          </Text>
          {totalCoins > 0 && (
            <View style={[styles.coinBanner, { backgroundColor: T.amberGlow, borderColor: T.amber }]}>
              <Text style={[styles.coinBannerText, { color: T.amber }]}>
                🪙  {totalCoins} coins earned
              </Text>
            </View>
          )}
          <Pressable
            style={[styles.primaryButton, { backgroundColor: T.amber }]}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.primaryButtonText}>Back to Garden  🌿</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ── Break ─────────────────────────────────────────────────────────────────
  if (phase === 'break') {
    const nextEx = exercises[currentIdx + 1];
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ProgressDots total={exercises.length} current={currentIdx} color={color} />
          <Text style={styles.breakEmoji}>☕</Text>
          <Text style={styles.breakTitle}>Rest up</Text>
          {nextEx && <Text style={styles.breakSub}>Next: {nextEx.name}</Text>}
          <Text style={[styles.breakTimer, { color: ENERGY_THEME.low.main }]}>
            {formatTime(timeLeft)}
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round((1 - timeLeft / BREAK_SECS) * 100)}%` as any,
                  backgroundColor: ENERGY_THEME.low.main,
                },
              ]}
            />
          </View>
          <Pressable
            style={[styles.skipButton, { borderColor: T.border }]}
            onPress={handleBreakComplete}
          >
            <Text style={[styles.skipButtonText, { color: T.amber }]}>Skip Break →</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const totalSecs     = exercise!.durationSeconds;
  const timerProgress = 1 - timeLeft / totalSecs;

  // ── Description ──────────────────────────────────────────────────────────
  if (phase === 'description') {
    const { light } = ENERGY_THEME[exercise!.energyTag];
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ProgressDots total={exercises.length} current={currentIdx} color={color} />
          <Text style={styles.stepCounter}>
            Exercise {currentIdx + 1} of {exercises.length}
          </Text>

          <View style={[styles.illustrationPanel, { backgroundColor: light }]}>
            <Text style={styles.illustrationEmoji}>{exercise!.illustrationEmojis[0]}</Text>
            {exercise!.illustrationEmojis[1] && (
              <Text style={styles.illustrationEmoji2}>{exercise!.illustrationEmojis[1]}</Text>
            )}
          </View>

          <Text style={styles.exerciseName}>{exercise!.name}</Text>
          <Text style={styles.exerciseDesc}>{exercise!.description}</Text>

          <View style={styles.metaRow}>
            <View style={[styles.metaBadge, { backgroundColor: T.surface }]}>
              <Text style={styles.metaText}>⏱  {exercise!.duration}</Text>
            </View>
            <View style={[styles.metaBadge, { backgroundColor: T.amberGlow }]}>
              <Text style={[styles.metaText, { color: T.amber }]}>🪙  {COIN_REWARDS[exercise!.energyTag]} coins</Text>
            </View>
          </View>

          <Text style={styles.howToTitle}>How to do it</Text>
          <StepsList exercise={exercise!} color={color} />

          <Pressable
            style={[styles.beginButton, { backgroundColor: color }]}
            onPress={() => setPhase('active')}
          >
            <Text style={styles.beginButtonText}>Begin Exercise →</Text>
          </Pressable>
          <Pressable style={styles.skipEx} onPress={handleSkipExercise}>
            <Text style={styles.skipExText}>Skip this exercise</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Active ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.activeContainer}>
        <ProgressDots total={exercises.length} current={currentIdx} color={color} />
        <Text style={styles.stepCounter}>Exercise {currentIdx + 1} of {exercises.length}</Text>
        <Text style={styles.exerciseName}>{exercise!.name}</Text>

        <View style={styles.animWrapper}>
          <ExerciseAnimation
            animType={exercise!.animationType}
            emoji={exercise!.emoji}
            emojis={exercise!.illustrationEmojis}
            color={color}
          />
        </View>

        <Text style={[styles.timer, { color }]}>{formatTime(timeLeft)}</Text>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(timerProgress * 100)}%` as any, backgroundColor: color },
            ]}
          />
        </View>

        <Pressable
          style={[styles.doneButton, { backgroundColor: color }]}
          onPress={() => handleActiveComplete()}
        >
          <Text style={styles.doneButtonText}>Mark Done  🌿</Text>
        </Pressable>

        <Text style={styles.encouragement}>Move at whatever pace feels right for you.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: T.bg },

  centered: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    gap: 16, padding: 32,
  },
  errorText: { fontSize: 18, color: T.inkMuted, textAlign: 'center' },
  linkText:  { fontSize: 16, color: T.amber, marginTop: 8 },

  scroll: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 48 },

  progressDots: {
    flexDirection: 'row', gap: 6, alignSelf: 'center', marginBottom: 10,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },

  stepCounter: {
    fontSize: 12, color: T.inkMuted, fontWeight: '700',
    textAlign: 'center', letterSpacing: 0.8,
    textTransform: 'uppercase', marginBottom: 16,
  },

  illustrationPanel: {
    width: '100%', height: 160, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 12, marginBottom: 20,
    borderWidth: 1, borderColor: T.border,
  },
  illustrationEmoji:  { fontSize: 70 },
  illustrationEmoji2: { fontSize: 48, opacity: 0.65 },

  exerciseName: {
    fontSize: 26, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif, lineHeight: 30, marginBottom: 4,
  },
  exerciseDesc: { fontSize: 14, color: T.inkSub, lineHeight: 20, marginBottom: 16 },

  metaRow:   { flexDirection: 'row', gap: 10, marginBottom: 20, flexWrap: 'wrap' },
  metaBadge: {
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderColor: T.border,
  },
  metaText: { fontSize: 13, color: T.ink, fontWeight: '600' },

  howToTitle: {
    fontSize: 13, fontWeight: '800', color: T.ink,
    letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 14,
  },

  stepsList: { gap: 12, marginBottom: 28 },
  stepRow:   { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepDot: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2,
  },
  stepDotText: { fontSize: 11, fontWeight: '800', color: '#fff' },
  stepText:    { fontSize: 14, color: T.ink, lineHeight: 20, flex: 1 },

  tipBox: {
    backgroundColor: T.surface, borderRadius: 14,
    padding: 14, marginTop: 4, borderLeftWidth: 3,
    borderWidth: 1, borderColor: T.border,
  },
  tipLabel: { fontSize: 11, fontWeight: '700', marginBottom: 4, letterSpacing: 0.5 },
  tipText:  { fontSize: 13, color: T.inkSub, lineHeight: 18 },

  beginButton: {
    borderRadius: 20, paddingVertical: 24, alignItems: 'center',
    shadowColor: T.shadow, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2, shadowRadius: 14, elevation: 6,
  },
  beginButtonText: { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },

  skipEx:   { alignSelf: 'center', paddingVertical: 14 },
  skipExText: { fontSize: 14, color: T.inkMuted },

  // Active phase
  activeContainer: {
    flex: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32,
  },
  animWrapper: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 180 },

  timer: {
    fontSize: 64, fontWeight: '900', textAlign: 'center',
    fontFamily: Fonts?.mono ?? undefined,
    letterSpacing: 2, marginBottom: 18,
  },
  progressTrack: {
    height: 6, backgroundColor: T.border, borderRadius: 3,
    overflow: 'hidden', marginBottom: 24,
  },
  progressFill: { height: '100%', borderRadius: 3 },

  doneButton: {
    borderRadius: 20, paddingVertical: 24, alignItems: 'center',
    shadowColor: T.shadow, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2, shadowRadius: 14, elevation: 6,
  },
  doneButtonText: { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },

  encouragement: {
    textAlign: 'center', color: T.inkMuted, fontSize: 13, marginTop: 14,
  },

  // Break phase
  breakEmoji:  { fontSize: 72, marginBottom: 4 },
  breakTitle:  { fontSize: 32, fontWeight: '900', color: T.ink, fontFamily: Fonts?.serif },
  breakSub:    { fontSize: 15, color: T.inkSub, textAlign: 'center' },
  breakTimer:  { fontSize: 60, fontWeight: '900', textAlign: 'center', letterSpacing: 2 },

  skipButton: {
    backgroundColor: T.surface, borderRadius: 18,
    paddingVertical: 18, paddingHorizontal: 40,
    borderWidth: 1.5, marginTop: 4,
  },
  skipButtonText: { fontSize: 17, fontWeight: '700' },

  // Complete phase
  completeEmoji: { fontSize: 80 },
  completeTitle: {
    fontSize: 34, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif,
  },
  completeSub: { fontSize: 15, color: T.inkSub, textAlign: 'center', lineHeight: 22 },
  coinBanner: {
    paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 20, borderWidth: 1.5, marginTop: 4,
  },
  coinBannerText: { fontSize: 20, fontWeight: '800' },

  primaryButton: {
    borderRadius: 20, paddingVertical: 22, paddingHorizontal: 48,
    marginTop: 8, alignItems: 'center',
    shadowColor: T.amber, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
  },
  primaryButtonText: { fontSize: 18, fontWeight: '800', color: '#fff' },
});
