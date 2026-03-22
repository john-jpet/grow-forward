/**
 * Exercise Detail Screen
 */

import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { COIN_REWARDS, MOCK_EXERCISES } from '@/constants/mock-exercises';
import { T, ENERGY_THEME, Fonts } from '@/constants/theme';

export default function ExerciseDetailScreen() {
  const { id }     = useLocalSearchParams<{ id: string }>();
  const exercise   = MOCK_EXERCISES.find(e => e.id === id);

  if (!exercise) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.errText}>Exercise not found.</Text>
        <Pressable onPress={() => router.back()}><Text style={styles.link}>← Back</Text></Pressable>
      </SafeAreaView>
    );
  }

  const coins = COIN_REWARDS[exercise.energyTag];
  const { main: color, light, label } = ENERGY_THEME[exercise.energyTag];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Back */}
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        {/* Illustration */}
        <View style={[styles.illustration, { backgroundColor: light }]}>
          <Text style={styles.illusMain}>{exercise.illustrationEmojis[0]}</Text>
          {exercise.illustrationEmojis[1] && (
            <Text style={styles.illusSub}>{exercise.illustrationEmojis[1]}</Text>
          )}
          {/* Energy label overlaid on illustration */}
          <View style={[styles.energyOverlay, { backgroundColor: color + 'CC' }]}>
            <Text style={[styles.energyOverlayText]}>{label}</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.name}>{exercise.name}</Text>
        <Text style={styles.desc}>{exercise.description}</Text>

        {/* Meta chips */}
        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>⏱  {exercise.duration}</Text>
          </View>
          <View style={[styles.metaChip, styles.metaChipGold]}>
            <Text style={[styles.metaChipText, { color: T.amber }]}>🪙  {coins} coins</Text>
          </View>
        </View>

        {/* Steps */}
        <Text style={styles.sectionHead}>How to do it</Text>
        {exercise.steps.map((step, i) => (
          <View key={i} style={styles.stepRow}>
            <View style={[styles.stepBullet, { backgroundColor: color }]}>
              <Text style={styles.stepBulletText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}

        {/* Tip */}
        {exercise.tip && (
          <View style={[styles.tipBox, { borderLeftColor: color }]}>
            <Text style={[styles.tipHead, { color }]}>💬  Your guide says</Text>
            <Text style={styles.tipText}>{exercise.tip}</Text>
          </View>
        )}

        {/* CTA */}
        <Pressable
          style={[styles.beginBtn, { backgroundColor: color }]}
          onPress={() => router.push({ pathname: '/exercise-timer', params: { id: exercise.id } })}
          accessibilityRole="button"
        >
          <Text style={styles.beginBtnText}>Begin Exercise →</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: T.bg },
  scroll: { paddingHorizontal: 28, paddingBottom: 52 },

  backBtn:  { paddingVertical: 18, alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  backText: { fontSize: 16, color: T.amber, fontWeight: '700' },

  illustration: {
    width: '100%', height: 200, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 16, marginBottom: 28,
    overflow: 'hidden', position: 'relative',
  },
  illusMain: { fontSize: 96 },
  illusSub:  { fontSize: 64, opacity: 0.55 },
  energyOverlay: {
    position: 'absolute', bottom: 0, right: 0,
    paddingHorizontal: 14, paddingVertical: 7,
    borderTopLeftRadius: 14,
  },
  energyOverlayText: { fontSize: 12, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },

  name: {
    fontSize: 30, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif, lineHeight: 34, marginBottom: 8,
  },
  desc: { fontSize: 15, color: T.inkSub, lineHeight: 22, marginBottom: 20 },

  metaRow: { flexDirection: 'row', gap: 10, marginBottom: 32, flexWrap: 'wrap' },
  metaChip: {
    backgroundColor: T.surface, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1.5, borderColor: T.border,
  },
  metaChipGold:  { borderColor: T.amber + '50', backgroundColor: T.amberGlow },
  metaChipText:  { fontSize: 14, color: T.inkSub, fontWeight: '600' },

  sectionHead: {
    fontSize: 12, fontWeight: '800', color: T.inkMuted,
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 18,
  },

  stepRow:        { flexDirection: 'row', gap: 16, marginBottom: 16, alignItems: 'flex-start' },
  stepBullet:     {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1,
  },
  stepBulletText: { fontSize: 13, fontWeight: '900', color: '#fff' },
  stepText:       { fontSize: 15, color: T.ink, lineHeight: 22, flex: 1 },

  tipBox: {
    backgroundColor: T.surfaceHi, borderRadius: 18,
    padding: 20, marginBottom: 32, marginTop: 8,
    borderLeftWidth: 4, borderWidth: 1, borderColor: T.border,
  },
  tipHead: { fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 0.5 },
  tipText: { fontSize: 14, color: T.inkSub, lineHeight: 22 },

  beginBtn: {
    borderRadius: 22, paddingVertical: 26, alignItems: 'center',
    shadowColor: T.amber, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 8,
  },
  beginBtnText: { fontSize: 20, fontWeight: '900', color: T.bg, letterSpacing: 0.3 },

  errText: { fontSize: 18, color: T.inkMuted, textAlign: 'center', marginTop: 60 },
  link:    { fontSize: 16, color: T.amber, textAlign: 'center', marginTop: 16 },
});
