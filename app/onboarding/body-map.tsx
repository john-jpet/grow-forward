/**
 * Onboarding – Screen 2: Body Map
 *
 * Users tap weakness zones on an interactive body diagram.
 * No dragging. Large tap targets.
 */

import BodyMap from '@/components/onboarding/BodyMap';
import { useApp } from '@/store/AppContext';
import type { DiagnosisSubtype, UserProfile, WeaknessZone } from '@/types';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BodyMapScreen() {
  const params    = useLocalSearchParams<{ diagnosis: DiagnosisSubtype; name: string }>();
  const diagnosis = (params.diagnosis ?? 'LGMD') as DiagnosisSubtype;
  const name      = params.name ?? '';
  const { dispatch } = useApp();

  const [weaknessZones, setWeaknessZones] = useState<WeaknessZone[]>([]);

  function finishOnboarding(zones: WeaknessZone[]) {
    const newProfile: UserProfile = {
      id:                 `local-${Date.now()}`,
      name:               name || 'Friend',
      displayName:        name || null,
      diagnosisSubtype:   diagnosis,
      weaknessZones:      zones,
      coachId:            'sprout',
      onboardingComplete: true,
      gardenState: {
        totalBlooms:      0,
        consistencyScore: 0,
        lastUpdated:      null,
        plantedSeeds:     [],
      },
    };
    dispatch({ type: 'COMPLETE_ONBOARDING', payload: newProfile });
    router.replace('/(tabs)');
  }

  function handleContinue() { finishOnboarding(weaknessZones); }
  function handleSkip()     { finishOnboarding([]); }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Back ─────────────────────────────────────────────── */}
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        {/* ── Header ──────────────────────────────────────────── */}
        <Text style={styles.stepLabel}>Step 2 of 2</Text>
        <Text style={styles.title}>Where do you notice{'\n'}the most difference?</Text>
        <Text style={styles.subtitle}>
          We'll focus your sessions on movements that support these areas.
          There's no wrong answer here.
        </Text>

        {/* ── Body Map ─────────────────────────────────────────── */}
        <BodyMap
          selected={weaknessZones}
          onChange={setWeaknessZones}
          accentColor="#E9A020"
        />

        {/* ── Actions ──────────────────────────────────────────── */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={styles.continueButton}
            onPress={handleContinue}
            accessibilityLabel="Continue with selected areas"
            accessibilityRole="button"
          >
            <Text style={styles.continueButtonText}>
              {weaknessZones.length > 0 ? 'Start my garden →' : 'Start without selecting →'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.skipButton}
            onPress={handleSkip}
            accessibilityLabel="Skip this step"
          >
            <Text style={styles.skipText}>I'd rather not specify</Text>
          </Pressable>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#131E11' },
  scroll: { paddingHorizontal: 28, paddingTop: 24, paddingBottom: 52 },

  backButton: {
    paddingVertical:   12,
    paddingHorizontal: 4,
    marginBottom:      8,
    alignSelf:         'flex-start',
    minHeight:         44,
    justifyContent:    'center',
  },
  backText: { fontSize: 16, color: '#E9A020', fontWeight: '700' },

  stepLabel: { fontSize: 13, color: '#68775E', marginBottom: 10, fontWeight: '700', letterSpacing: 0.8 },
  title: {
    fontSize:     30,
    fontWeight:   '900',
    color:        '#F2EDD5',
    lineHeight:   38,
    marginBottom: 10,
  },
  subtitle: {
    fontSize:     15,
    color:        '#A8B895',
    lineHeight:   22,
    marginBottom: 28,
  },

  actionsContainer: {
    marginTop: 32,
    gap:       12,
  },
  continueButton: {
    backgroundColor: '#E9A020',
    borderRadius:    22,
    paddingVertical: 24,
    alignItems:      'center',
    shadowColor:     '#E9A020',
    shadowOffset:    { width: 0, height: 8 },
    shadowOpacity:   0.35,
    shadowRadius:    16,
    elevation:       8,
  },
  continueButtonText: { fontSize: 18, fontWeight: '900', color: '#131E11', letterSpacing: 0.2 },

  skipButton: {
    alignSelf:         'center',
    paddingVertical:   12,
    paddingHorizontal: 20,
  },
  skipText: { fontSize: 14, color: '#68775E' },
});
