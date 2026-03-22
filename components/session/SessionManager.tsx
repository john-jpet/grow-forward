/**
 * SessionManager – "Hybrid" Session Controller
 *
 * Architecture:
 *   • Primary source of truth  → "Finish Tending" button (user-driven)
 *   • Soft signal only         → Accelerometer magnitude drives coach animation speed
 *   • Sensor data is NEVER used to block completion or affect rewards
 *
 * Requires: expo-sensors
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Accelerometer } from 'expo-sensors';
import type { Exercise } from '@/types';
import type { CoachCharacter } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface SessionManagerProps {
  exercises:   Exercise[];
  coach:       CoachCharacter;
  onComplete:  (durationSeconds: number) => void;
  onCancel:    () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Magnitude of a 3-axis acceleration vector. */
function magnitude(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}

/**
 * Map sensor magnitude to a coach animation duration (ms).
 *   Still  (~1 g)   → slow bounce: 1800ms
 *   Active (~2+ g)  → faster bounce: 600ms
 */
function magToAnimDuration(mag: number): number {
  const clamped = Math.min(Math.max(mag, 0.8), 2.5);
  return Math.round(1800 - ((clamped - 0.8) / 1.7) * 1200);
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function SessionManager({
  exercises,
  coach,
  onComplete,
  onCancel,
}: SessionManagerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFinishing,  setIsFinishing]  = useState(false);
  const startTimeRef   = useRef<number>(Date.now());

  // ── Coach bounce animation ──────────────────────────────────────────────
  const bounceAnim    = useRef(new Animated.Value(0)).current;
  const animDurationRef = useRef(1400);

  const runBounceLoop = useCallback(() => {
    Animated.sequence([
      Animated.timing(bounceAnim, {
        toValue:         -10,
        duration:        animDurationRef.current / 2,
        easing:          Easing.out(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(bounceAnim, {
        toValue:         0,
        duration:        animDurationRef.current / 2,
        easing:          Easing.in(Easing.sin),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) runBounceLoop();
    });
  }, [bounceAnim]);

  useEffect(() => {
    runBounceLoop();
  }, [runBounceLoop]);

  // ── Accelerometer (soft signal only) ────────────────────────────────────
  useEffect(() => {
    // expo-sensors is unavailable on web
    if (Platform.OS === 'web') return;

    Accelerometer.setUpdateInterval(400);

    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      const mag      = magnitude(x, y, z);
      const duration = magToAnimDuration(mag);
      // Update the ref so the next loop iteration picks up the new speed
      animDurationRef.current = duration;
    });

    return () => subscription.remove();
  }, []);

  // ── Session flow ─────────────────────────────────────────────────────────
  const currentExercise: Exercise | undefined = exercises[currentIndex];
  const isLastExercise  = currentIndex === exercises.length - 1;

  function handleNextExercise() {
    if (isLastExercise) return;
    setCurrentIndex(i => i + 1);
  }

  function handlePrevExercise() {
    if (currentIndex === 0) return;
    setCurrentIndex(i => i - 1);
  }

  /** Primary source of truth – tap to complete the session. */
  function handleFinishTending() {
    if (isFinishing) return;
    setIsFinishing(true);
    const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
    onComplete(duration);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>

      {/* ── Coach character ──────────────────────────────────────── */}
      <Animated.View
        style={[
          styles.coachContainer,
          { borderColor: coach.accentColor, transform: [{ translateY: bounceAnim }] },
        ]}
      >
        <Text style={styles.coachEmoji}>{coach.emoji}</Text>
        <Text style={[styles.coachName, { color: coach.accentColor }]}>{coach.name}</Text>
      </Animated.View>

      {/* ── Progress indicator ───────────────────────────────────── */}
      <View style={styles.progressRow}>
        {exercises.map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              {
                backgroundColor:
                  i < currentIndex
                    ? coach.accentColor
                    : i === currentIndex
                    ? coach.accentColor
                    : '#D4E6C3',
                opacity: i === currentIndex ? 1 : 0.45,
                width:   i === currentIndex ? 20 : 8,
              },
            ]}
          />
        ))}
      </View>

      {/* ── Exercise card ────────────────────────────────────────── */}
      {currentExercise ? (
        <View style={styles.exerciseCard}>
          <Text style={styles.exerciseNumber}>
            Movement {currentIndex + 1} of {exercises.length}
          </Text>
          <Text style={styles.exerciseName}>{currentExercise.friendlyName}</Text>
          <Text style={styles.exerciseTechnical}>{currentExercise.name}</Text>

          <View style={styles.repsRow}>
            <View style={styles.repsBadge}>
              <Text style={styles.repsNumber}>
                {currentExercise.scaledReps ?? currentExercise.defaultReps}
              </Text>
              <Text style={styles.repsLabel}>gentle reps</Text>
            </View>
            <View style={styles.repsBadge}>
              <Text style={styles.repsNumber}>
                {currentExercise.scaledSets ?? currentExercise.defaultSets}
              </Text>
              <Text style={styles.repsLabel}>
                {(currentExercise.scaledSets ?? currentExercise.defaultSets) === 1
                  ? 'round'
                  : 'rounds'}
              </Text>
            </View>
          </View>

          {currentExercise.intensityNote && (
            <View style={styles.noteBox}>
              <Text style={styles.noteText}>💬 {currentExercise.intensityNote}</Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.exerciseCard}>
          <Text style={styles.exerciseName}>All done – well tended! 🌱</Text>
        </View>
      )}

      {/* ── Navigation ───────────────────────────────────────────── */}
      <View style={styles.navRow}>
        <Pressable
          style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
          onPress={handlePrevExercise}
          disabled={currentIndex === 0}
          accessibilityLabel="Previous movement"
        >
          <Text style={styles.navButtonText}>← Back</Text>
        </Pressable>

        {!isLastExercise ? (
          <Pressable
            style={styles.navButton}
            onPress={handleNextExercise}
            accessibilityLabel="Next movement"
          >
            <Text style={styles.navButtonText}>Next →</Text>
          </Pressable>
        ) : null}
      </View>

      {/* ── PRIMARY CTA: Finish Tending ──────────────────────────── */}
      <Pressable
        style={[
          styles.completeButton,
          { backgroundColor: coach.accentColor },
          isFinishing && styles.completeButtonDisabled,
        ]}
        onPress={handleFinishTending}
        disabled={isFinishing}
        accessibilityLabel="Finish tending your garden"
        accessibilityRole="button"
      >
        <Text style={styles.completeButtonText}>
          {isFinishing ? 'Saving your garden… 🌿' : 'Finish Tending 🌸'}
        </Text>
      </Pressable>

      {/* Cancel (secondary, smaller target intentionally lower priority) */}
      <Pressable
        style={styles.cancelButton}
        onPress={onCancel}
        accessibilityLabel="Cancel this tending session"
      >
        <Text style={styles.cancelText}>Cancel session</Text>
      </Pressable>

    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: '#F1F8E9',
    alignItems:      'center',
    paddingHorizontal: 24,
    paddingTop:      24,
  },
  coachContainer: {
    alignItems:    'center',
    marginBottom:  20,
    padding:       16,
    borderRadius:  60,
    borderWidth:   3,
    backgroundColor: '#fff',
    width:         100,
    height:        100,
    justifyContent: 'center',
    // Shadow
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius:  8,
    elevation:     4,
  },
  coachEmoji:   { fontSize: 36 },
  coachName:    { fontSize: 12, fontWeight: '700', marginTop: 2 },

  progressRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            6,
    marginBottom:   20,
    height:         8,
  },
  progressDot: {
    height:       8,
    borderRadius: 4,
    backgroundColor: '#D4E6C3',
  },

  exerciseCard: {
    width:           '100%',
    backgroundColor: '#fff',
    borderRadius:    20,
    padding:         28,
    marginBottom:    24,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.07,
    shadowRadius:    10,
    elevation:       3,
  },
  exerciseNumber:   { fontSize: 13, color: '#888', marginBottom: 6 },
  exerciseName:     { fontSize: 26, fontWeight: '800', color: '#2E7D32', marginBottom: 4 },
  exerciseTechnical:{ fontSize: 14, color: '#9E9E9E', marginBottom: 20 },

  repsRow: {
    flexDirection: 'row',
    gap:           16,
    marginBottom:  8,
  },
  repsBadge: {
    flex:            1,
    backgroundColor: '#F1F8E9',
    borderRadius:    14,
    alignItems:      'center',
    paddingVertical: 14,
  },
  repsNumber: { fontSize: 32, fontWeight: '800', color: '#2E7D32' },
  repsLabel:  { fontSize: 13, color: '#666', marginTop: 2 },

  noteBox: {
    marginTop:       12,
    backgroundColor: '#FFFDE7',
    borderRadius:    12,
    padding:         12,
  },
  noteText: { fontSize: 14, color: '#795548', lineHeight: 20 },

  navRow: {
    flexDirection:   'row',
    width:           '100%',
    justifyContent:  'space-between',
    marginBottom:    16,
    gap:             12,
  },
  navButton: {
    flex:            1,
    backgroundColor: '#fff',
    borderRadius:    14,
    paddingVertical: 16,
    alignItems:      'center',
    borderWidth:     1.5,
    borderColor:     '#C8E6C9',
  },
  navButtonDisabled: { opacity: 0.3 },
  navButtonText:     { fontSize: 16, fontWeight: '600', color: '#388E3C' },

  completeButton: {
    width:           '100%',
    borderRadius:    18,
    paddingVertical: 22,
    alignItems:      'center',
    marginBottom:    12,
    // Shadow
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius:  8,
    elevation:     5,
  },
  completeButtonDisabled: { opacity: 0.7 },
  completeButtonText:     { fontSize: 20, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },

  cancelButton: {
    paddingVertical:   14,
    paddingHorizontal: 24,
  },
  cancelText: { fontSize: 14, color: '#BDBDBD' },
});
