/**
 * Onboarding – Screen 1: Diagnosis Selection
 *
 * Large tap targets, no dragging, plain empathetic language.
 * Stores selection in-memory via router params; saved to Supabase on Screen 3.
 */

import type { DiagnosisSubtype } from '@/types';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─────────────────────────────────────────────────────────────────────────────
// Diagnosis options
// ─────────────────────────────────────────────────────────────────────────────

interface DiagnosisOption {
  id:          DiagnosisSubtype;
  label:       string;
  sublabel:    string;
  emoji:       string;
  accentColor: string;
}

const DIAGNOSIS_OPTIONS: DiagnosisOption[] = [
  {
    id:          'DMD',
    label:       'DMD',
    sublabel:    'Duchenne Muscular Dystrophy',
    emoji:       '',
    accentColor: '#EF5350',
  },
  {
    id:          'BMD',
    label:       'BMD',
    sublabel:    'Becker Muscular Dystrophy',
    emoji:       '',
    accentColor: '#FF7043',
  },
  {
    id:          'LGMD',
    label:       'LGMD',
    sublabel:    'Limb-Girdle Muscular Dystrophy',
    emoji:       '',
    accentColor: '#66BB6A',
  },
  {
    id:          'FSHD',
    label:       'FSHD',
    sublabel:    'Facioscapulohumeral Muscular Dystrophy',
    emoji:       '',
    accentColor: '#29B6F6',
  },
  {
    id:          'DM1',
    label:       'DM1',
    sublabel:    'Myotonic Dystrophy Type 1',
    emoji:       '',
    accentColor: '#FFA726',
  },
  {
    id:          'DM2',
    label:       'DM2',
    sublabel:    'Myotonic Dystrophy Type 2',
    emoji:       '',
    accentColor: '#FFB74D',
  },
  {
    id:          'OTHER',
    label:       'Other',
    sublabel:    'A different or unique diagnosis',
    emoji:       '',
    accentColor: '#AB47BC',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────

export default function DiagnosisScreen() {
  const [name, setName]       = useState('');
  const [selected, setSelected] = useState<DiagnosisSubtype | null>(null);

  function handleContinue() {
    if (!selected) return;
    router.push({
      pathname: '/onboarding/body-map',
      params: { diagnosis: selected, name: name.trim() },
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────── */}
        <Text style={styles.stepLabel}>Step 1 of 2</Text>
        <Text style={styles.title}>Welcome to{'\n'}GrowForward 🌿</Text>
        <Text style={styles.subtitle}>
          Your movements, your pace, your garden.{'\n'}
          Let's personalise things for you.
        </Text>

        {/* Name input */}
        <Text style={styles.question}>What should we call you?</Text>
        <TextInput
          style={styles.nameInput}
          value={name}
          onChangeText={setName}
          placeholder="Your name or nickname"
          placeholderTextColor="#68775E"
          autoCapitalize="words"
          returnKeyType="done"
          accessibilityLabel="Enter your name"
        />

        <Text style={[styles.question, { marginTop: 20 }]}>What's your diagnosis?</Text>
        <Text style={styles.hint}>
          This helps us suggest movements that fit your body.
          You can update this any time.
        </Text>

        {/* ── Diagnosis cards ──────────────────────────────────── */}
        <View style={styles.optionsGrid}>
          {DIAGNOSIS_OPTIONS.map(opt => {
            const isSelected = selected === opt.id;
            return (
              <Pressable
                key={opt.id}
                style={[
                  styles.optionCard,
                  isSelected && {
                    borderColor:     opt.accentColor,
                    backgroundColor: opt.accentColor + '15',
                  },
                ]}
                onPress={() => setSelected(opt.id)}
                accessibilityLabel={`${opt.label}: ${opt.sublabel}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                <Text style={[styles.optionLabel, isSelected && { color: opt.accentColor }]}>
                  {opt.label}
                </Text>
                <Text style={styles.optionSublabel}>{opt.sublabel}</Text>
                {isSelected && (
                  <View style={[styles.selectedRing, { borderColor: opt.accentColor }]} />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* ── "Prefer not to say" ──────────────────────────────── */}
        <Pressable
          style={[
            styles.skipDiagnosis,
            selected === 'PREFER_NOT' && styles.skipDiagnosisSelected,
          ]}
          onPress={() => setSelected('PREFER_NOT')}
          accessibilityLabel="Prefer not to specify a diagnosis"
          accessibilityRole="radio"
          accessibilityState={{ selected: selected === 'PREFER_NOT' }}
        >
          <Text style={[
            styles.skipText,
            selected === 'PREFER_NOT' && styles.skipTextSelected,
          ]}>
            Prefer not to say
          </Text>
        </Pressable>

        {/* ── Continue ─────────────────────────────────────────── */}
        <Pressable
          style={[styles.continueButton, !selected && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={!selected}
          accessibilityLabel="Continue to next step"
          accessibilityRole="button"
        >
          <Text style={styles.continueButtonText}>Continue →</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#131E11' },
  scroll: { paddingHorizontal: 28, paddingTop: 40, paddingBottom: 48 },

  stepLabel: { fontSize: 13, color: '#68775E', marginBottom: 10, fontWeight: '700', letterSpacing: 0.8 },
  title: {
    fontSize:     34,
    fontWeight:   '900',
    color:        '#F2EDD5',
    lineHeight:   42,
    marginBottom: 10,
  },
  subtitle: {
    fontSize:     16,
    color:        '#A8B895',
    lineHeight:   24,
    marginBottom: 32,
  },
  question: {
    fontSize:     20,
    fontWeight:   '800',
    color:        '#F2EDD5',
    marginBottom: 10,
  },
  hint: {
    fontSize:     14,
    color:        '#68775E',
    lineHeight:   20,
    marginBottom: 24,
  },

  optionsGrid: {
    flexDirection:  'row',
    flexWrap:       'wrap',
    gap:            14,
    justifyContent: 'space-between',
    marginBottom:   20,
  },
  optionCard: {
    width:           '47%',
    backgroundColor: '#243321',
    borderRadius:    20,
    borderWidth:     1.5,
    borderColor:     '#2D4028',
    padding:         22,
    alignItems:      'center',
    minHeight:       140,
    justifyContent:  'center',
    shadowColor:     '#0A1009',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.4,
    shadowRadius:    8,
    elevation:       2,
    position:        'relative',
    overflow:        'visible',
  },
  optionEmoji:    { fontSize: 36, marginBottom: 10 },
  optionLabel:    { fontSize: 22, fontWeight: '800', color: '#F2EDD5', marginBottom: 4 },
  optionSublabel: { fontSize: 11, color: '#68775E', textAlign: 'center', lineHeight: 16 },
  selectedRing: {
    position:     'absolute',
    inset:        -2,
    borderRadius: 22,
    borderWidth:  2.5,
  },

  skipDiagnosis: {
    alignSelf:         'center',
    paddingVertical:   12,
    paddingHorizontal: 20,
    marginBottom:      20,
    borderRadius:      12,
  },
  skipDiagnosisSelected: {
    backgroundColor: '#2D1A38',
  },
  skipText: { fontSize: 14, color: '#68775E' },
  skipTextSelected: { color: '#AB47BC', fontWeight: '700' },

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
  continueButtonDisabled: {
    backgroundColor: '#3D2C08',
    elevation: 0, shadowOpacity: 0,
  },
  continueButtonText: { fontSize: 20, fontWeight: '900', color: '#131E11', letterSpacing: 0.3 },

  nameInput: {
    backgroundColor: '#243321', borderRadius: 16, borderWidth: 1.5,
    borderColor: '#2D4028', paddingHorizontal: 18, paddingVertical: 16,
    fontSize: 18, color: '#F2EDD5', marginBottom: 4,
  },
});
