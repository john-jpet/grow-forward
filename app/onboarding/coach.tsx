/**
 * Onboarding – Screen 3: Coach Character Selection
 *
 * Final onboarding step. On completion, writes the UserProfile to Supabase
 * (if authenticated) and AsyncStorage, then navigates to the main app.
 */

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import CoachSelector from '@/components/onboarding/CoachSelector';
import { DEFAULT_COACH_ID, getCoach } from '@/constants/coaches';
import { useApp } from '@/store/AppContext';
import type { DiagnosisSubtype, UserProfile, WeaknessZone } from '@/types';

export default function CoachScreen() {
  const { dispatch } = useApp();
  const params = useLocalSearchParams<{ diagnosis: string; weaknessZones: string; name: string }>();

  const diagnosis     = (params.diagnosis ?? 'LGMD') as DiagnosisSubtype;
  const name          = params.name ?? '';
  const weaknessZones = params.weaknessZones
    ? (params.weaknessZones.split(',').filter(Boolean) as WeaknessZone[])
    : [];

  const [selectedCoachId, setSelectedCoachId] = useState(DEFAULT_COACH_ID);
  const [isSaving, setIsSaving]               = useState(false);

  async function handleFinishOnboarding() {
    if (isSaving) return;
    setIsSaving(true);

    const coach = getCoach(selectedCoachId);

    const newProfile: UserProfile = {
      id:                 `local-${Date.now()}`,
      name:               name || 'Friend',
      displayName:        name || null,
      diagnosisSubtype:   diagnosis,
      weaknessZones,
      coachId:            selectedCoachId,
      onboardingComplete: true,
      gardenState: {
        totalBlooms:      0,
        consistencyScore: 0,
        lastUpdated:      null,
        plantedSeeds:     [],
      },
    };

    try {
      // TODO: when Supabase auth is wired up, call upsertProfile(newProfile) here
      dispatch({ type: 'COMPLETE_ONBOARDING', payload: newProfile });
      router.replace('/(tabs)');
    } catch (e) {
      console.error('[onboarding/coach] Failed to save profile:', e);
      setIsSaving(false);
    }
  }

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
        <Text style={styles.stepLabel}>Step 3 of 3</Text>
        <Text style={styles.title}>Choose your{'\n'}guide 🌿</Text>
        <Text style={styles.subtitle}>
          They'll be with you every step of the way –
          cheering you on without pressure.
        </Text>

        {/* ── Coach selector ───────────────────────────────────── */}
        <CoachSelector
          selectedId={selectedCoachId}
          onChange={c => setSelectedCoachId(c.id)}
        />

        {/* ── Summary strip ────────────────────────────────────── */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Your GrowForward profile</Text>
          {name.trim() !== '' && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Name</Text>
              <Text style={styles.summaryValue}>{name}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Diagnosis</Text>
            <Text style={styles.summaryValue}>{diagnosis}</Text>
          </View>
          {weaknessZones.length > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Focus areas</Text>
              <Text style={styles.summaryValue}>{weaknessZones.length} selected</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Guide</Text>
            <Text style={styles.summaryValue}>
              {getCoach(selectedCoachId).emoji} {getCoach(selectedCoachId).name}
            </Text>
          </View>
        </View>

        {/* ── Finish ───────────────────────────────────────────── */}
        <Pressable
          style={[styles.finishButton, isSaving && styles.finishButtonDisabled]}
          onPress={handleFinishOnboarding}
          disabled={isSaving}
          accessibilityLabel="Start tending your garden"
          accessibilityRole="button"
        >
          {isSaving
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.finishButtonText}>Start Tending 🌱</Text>
          }
        </Pressable>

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

  summaryCard: {
    marginTop:       28,
    backgroundColor: '#243321',
    borderRadius:    20,
    padding:         22,
    gap:             12,
    borderWidth:     1.5,
    borderColor:     '#2D4028',
    shadowColor:     '#0A1009',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.4,
    shadowRadius:    8,
    elevation:       2,
    marginBottom:    28,
  },
  summaryTitle: { fontSize: 13, fontWeight: '800', color: '#68775E', marginBottom: 4,
    letterSpacing: 1.2, textTransform: 'uppercase' },
  summaryRow:   { flexDirection: 'row', justifyContent: 'space-between' },
  summaryKey:   { fontSize: 14, color: '#68775E' },
  summaryValue: { fontSize: 14, color: '#F2EDD5', fontWeight: '600' },

  finishButton: {
    backgroundColor: '#E9A020',
    borderRadius:    22,
    paddingVertical: 26,
    alignItems:      'center',
    shadowColor:     '#E9A020',
    shadowOffset:    { width: 0, height: 8 },
    shadowOpacity:   0.4,
    shadowRadius:    16,
    elevation:       8,
  },
  finishButtonDisabled: { backgroundColor: '#3D2C08', elevation: 0, shadowOpacity: 0 },
  finishButtonText: { fontSize: 22, fontWeight: '900', color: '#131E11', letterSpacing: 0.3 },
});
