/**
 * Session Tab — energy check-in + shortcut to the feed.
 */

import type { EnergyTag } from '@/constants/mock-exercises';
import { ENERGY_THEME, Fonts, T } from '@/constants/theme';
import { useApp } from '@/store/AppContext';
import { useTabSwipe } from '@/hooks/use-tab-swipe';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureDetector } from 'react-native-gesture-handler';

const BORG_LABELS: Record<number, string> = {
  1:  'I feel great today — rested with full strength and energy.',
  2:  'I feel very good — mild awareness but easy to move.',
  3:  'I feel good — comfortable and stable with gentle activity.',
  4:  'I feel okay — I can move well but notice some effort.',
  5:  'I feel a bit tired — I need short breaks to stay comfortable.',
  6:  'I feel moderately fatigued — effort is noticeable and slowing me.',
  7:  'I feel quite tired — I need focus to keep going safely.',
  8:  'I feel very tired — muscles are strained and rest is needed soon.',
  9:  'I feel exhausted — endurance is low, only brief activity feels possible.',
  10: 'I feel maxed out — I cannot continue without rest.',
};

const ENERGY_LABEL: Record<EnergyTag, string> = {
  low: 'Low Energy', medium: 'Medium Energy', high: 'High Energy',
};

function borgToEnergy(borg: number): EnergyTag {
  if (borg <= 3) return 'high';
  if (borg <= 6) return 'medium';
  return 'low';
}

export default function SessionScreen() {
  const { state, dispatch } = useApp();
  const [fatigue, setFatigue] = useState(4);
  const { dailyEnergy } = state;
  const swipe = useTabSwipe();

  // Already checked in
  if (dailyEnergy !== null) {
    const { main: color, light } = ENERGY_THEME[dailyEnergy];
    return (
      <GestureDetector gesture={swipe}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.shortcutWrap}>
          <Text style={styles.shortcutTitle}>Ready when you are</Text>
          <Text style={styles.shortcutSub}>
            Today's movements are matched to your energy.
          </Text>
          <View style={[styles.energyPill, { backgroundColor: light, borderColor: color + '70' }]}>
            <View style={[styles.energyDot, { backgroundColor: color }]} />
            <Text style={[styles.energyPillText, { color }]}>{ENERGY_LABEL[dailyEnergy]}</Text>
          </View>
          <Pressable
            style={[styles.goButton, { backgroundColor: color }]}
            onPress={() => router.push({ pathname: '/exercise-feed', params: { energy: dailyEnergy } })}
            accessibilityRole="button"
            accessibilityLabel="See today's movements"
          >
            <Text style={styles.goButtonText}>See Today's Movements</Text>
          </Pressable>
          <Pressable
            style={styles.adjustBtn}
            onPress={() => dispatch({ type: 'SET_DAILY_ENERGY', payload: null })}
            accessibilityRole="button"
          >
            <Text style={styles.adjustText}>Adjust your fatigue level</Text>
          </Pressable>
        </View>
      </SafeAreaView>
      </GestureDetector>
    );
  }

  // Check-in
  function handleBegin() {
    const energy = borgToEnergy(fatigue);
    dispatch({ type: 'SET_DAILY_ENERGY', payload: energy });
    router.push({ pathname: '/exercise-feed', params: { energy } });
  }

  const energyForFatigue = borgToEnergy(fatigue);
  const { main: accentColor } = ENERGY_THEME[energyForFatigue];

  return (
    <GestureDetector gesture={swipe}>
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>How are you{'\n'}feeling today?</Text>
        <Text style={styles.subtitle}>
          Honest check-in — no wrong answer.{'\n'}
          We'll match movements to where you're at.
        </Text>

        {/* Two rows of 5 — each button fills available width equally */}
        <View style={styles.borgRow}>
          {[1, 2, 3, 4, 5].map(n => {
            const sel = fatigue === n;
            return (
              <Pressable
                key={n}
                style={[styles.borgBtn, sel && { backgroundColor: accentColor, borderColor: accentColor }]}
                onPress={() => setFatigue(n)}
                accessibilityLabel={`${n}: ${BORG_LABELS[n]}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: sel }}
                hitSlop={8}
              >
                <Text style={[styles.borgNum, sel && styles.borgNumSel]}>{n}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.borgRow, { marginBottom: 24 }]}>
          {[6, 7, 8, 9, 10].map(n => {
            const sel = fatigue === n;
            return (
              <Pressable
                key={n}
                style={[styles.borgBtn, sel && { backgroundColor: accentColor, borderColor: accentColor }]}
                onPress={() => setFatigue(n)}
                accessibilityLabel={`${n}: ${BORG_LABELS[n]}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: sel }}
                hitSlop={8}
              >
                <Text style={[styles.borgNum, sel && styles.borgNumSel]}>{n}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.descriptor, { borderColor: accentColor + '40' }]}>
          <View style={[styles.descriptorBadge, { backgroundColor: accentColor }]}>
            <Text style={styles.descriptorN}>{fatigue}</Text>
          </View>
          <Text style={styles.descriptorText}>{BORG_LABELS[fatigue]}</Text>
        </View>

        <Pressable
          style={[styles.goButton, { backgroundColor: accentColor }]}
          onPress={handleBegin}
          accessibilityRole="button"
          accessibilityLabel="Find my movements"
        >
          <Text style={styles.goButtonText}>Find My Movements →</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: T.bg },
  scroll: { paddingHorizontal: 28, paddingTop: 44, paddingBottom: 52 },

  title: {
    fontSize: 36, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif,
    lineHeight: 42, letterSpacing: -0.5, marginBottom: 12,
  },
  subtitle: { fontSize: 15, color: T.inkSub, lineHeight: 22, marginBottom: 32 },

  // Two rows of 5 buttons, each flex:1 so they fill the row equally
  borgRow: {
    flexDirection: 'row', gap: 8, marginBottom: 10,
  },
  borgBtn: {
    flex: 1, height: 64, borderRadius: 18,
    borderWidth: 1.5, borderColor: T.border,
    backgroundColor: T.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  borgNum:    { fontSize: 22, fontWeight: '700', color: T.inkSub },
  borgNumSel: { color: T.bg },

  descriptor: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: T.surface, borderRadius: 20, borderWidth: 1.5,
    padding: 20, marginBottom: 36,
  },
  descriptorBadge: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  descriptorN: {
    fontSize: 28, fontWeight: '900', color: T.bg,
    fontFamily: Fonts?.mono ?? Fonts?.serif,
  },
  descriptorText: { fontSize: 15, color: T.ink, flex: 1, lineHeight: 22 },

  goButton: {
    borderRadius: 22, paddingVertical: 26, paddingHorizontal: 32,
    alignItems: 'center', alignSelf: 'stretch',
    shadowColor: T.amber, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
  },
  goButtonText: { fontSize: 19, fontWeight: '900', color: T.bg, letterSpacing: 0.3 },

  shortcutWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 36, gap: 18,
  },
  shortcutTitle: {
    fontSize: 32, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif, textAlign: 'center',
  },
  shortcutSub: { fontSize: 15, color: T.inkSub, textAlign: 'center', lineHeight: 22 },

  energyPill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 22, paddingVertical: 14,
    borderRadius: 24, borderWidth: 1.5,
  },
  energyDot:      { width: 10, height: 10, borderRadius: 5 },
  energyPillText: { fontSize: 16, fontWeight: '700', color: T.ink },

  adjustBtn:  { paddingVertical: 16, paddingHorizontal: 24 },
  adjustText: { fontSize: 14, color: T.inkMuted, textDecorationLine: 'underline' },
});
