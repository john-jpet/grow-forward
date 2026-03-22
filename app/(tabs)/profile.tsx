/**
 * Profile Tab
 */

import { Fonts, T } from '@/constants/theme';
import { useApp, useUserProfile } from '@/store/AppContext';
import { useTabSwipe } from '@/hooks/use-tab-swipe';
import type { WeaknessZone } from '@/types';
import { router } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureDetector } from 'react-native-gesture-handler';

const DIAGNOSIS_INFO: Record<string, { label: string; description: string }> = {
  DMD:        { label: 'DMD',   description: 'Duchenne Muscular Dystrophy' },
  BMD:        { label: 'BMD',   description: 'Becker Muscular Dystrophy' },
  LGMD:       { label: 'LGMD',  description: 'Limb-Girdle Muscular Dystrophy' },
  FSHD:       { label: 'FSHD',  description: 'Facioscapulohumeral Muscular Dystrophy' },
  DM1:        { label: 'DM1',   description: 'Myotonic Dystrophy Type 1' },
  DM2:        { label: 'DM2',   description: 'Myotonic Dystrophy Type 2' },
  OTHER:      { label: 'Other', description: 'Other / Unique diagnosis' },
  PREFER_NOT: { label: '—',     description: 'Not specified' },
};

const ZONE_LABELS: Record<WeaknessZone, string> = {
  proximal_hips:      'Hips & upper legs',
  proximal_shoulders: 'Shoulders',
  distal_hands:       'Hands & wrists',
  distal_feet:        'Feet & ankles',
  face_neck:          'Face & neck',
  core:               'Core & trunk',
  lower_leg:          'Lower legs',
};

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

// ── Consistency bar ──────────────────────────────────────────────────────────

function ConsistencyBar({ pct }: { pct: number }) {
  const label =
    pct === 0   ? 'Just getting started' :
    pct < 40    ? 'Building momentum' :
    pct < 80    ? 'Growing steadily' :
                  'Flourishing';

  return (
    <View style={styles.consistencyWrap}>
      <View style={styles.consistencyHeader}>
        <Text style={styles.rowLabel}>Consistency</Text>
        <Text style={[styles.consistencyPct, { color: T.amber }]}>{pct}%</Text>
      </View>
      <View style={styles.consistencyTrack}>
        <View style={[styles.consistencyFill, { width: `${pct}%` as any }]} />
      </View>
      <Text style={styles.consistencyLabel}>{label}</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const { state } = useApp();
  const profile   = useUserProfile();
  const swipe     = useTabSwipe();

  if (!profile) {
    return (
      <GestureDetector gesture={swipe}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No profile found.</Text>
          <Pressable onPress={() => router.replace('/onboarding')}>
            <Text style={styles.emptyLink}>Restart onboarding</Text>
          </Pressable>
        </View>
      </SafeAreaView>
      </GestureDetector>
    );
  }

  const diagnosisInfo  = DIAGNOSIS_INFO[profile.diagnosisSubtype];
  const consistencyPct = Math.round((profile.gardenState.consistencyScore ?? 0) * 100);

  return (
    <GestureDetector gesture={swipe}>
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Hero banner ──────────────────────────────────────── */}
        <View style={[styles.hero, { backgroundColor: T.surfaceHi }]}>
          <View style={styles.heroText}>
            <Text style={styles.heroName}>
              {profile.name && profile.name !== 'Friend' ? profile.name : 'Your Profile'}
            </Text>
          </View>
          <View style={[styles.heroCoinBadge, { backgroundColor: T.amberGlow, borderColor: T.amber }]}>
            <Text style={[styles.heroCoinText, { color: T.amber }]}>🪙 {state.coins}</Text>
          </View>
        </View>

        {/* ── About me ─────────────────────────────────────────── */}
        <SectionCard title="About me">
          {profile.name && profile.name !== 'Friend' && (
            <Row label="Name" value={profile.name} />
          )}
          {profile.diagnosisSubtype !== 'PREFER_NOT' && (
            <Row label="Diagnosis" value={`${diagnosisInfo.label} · ${diagnosisInfo.description}`} />
          )}
        </SectionCard>

        {/* ── Focus areas ──────────────────────────────────────── */}
        {profile.weaknessZones.length > 0 && (
          <SectionCard title="My focus areas">
            <View style={styles.tagsWrap}>
              {profile.weaknessZones.map(z => (
                <View key={z} style={styles.tag}>
                  <Text style={styles.tagText}>{ZONE_LABELS[z] ?? z}</Text>
                </View>
              ))}
            </View>
          </SectionCard>
        )}

        {/* ── Progress ─────────────────────────────────────────── */}
        <SectionCard title="My progress">
          <Row label="Exercises completed" value={String(state.sessionCount)} />
          <ConsistencyBar pct={consistencyPct} />
          <Row label="Coins" value={`🪙 ${state.coins}`} />
          {state.purchasedFlowers.length > 0 && (
            <Row
              label="Garden collection"
              value={[...new Set(state.purchasedFlowers.map(f => f.emoji))].join('  ')}
            />
          )}
        </SectionCard>

        <Pressable
          style={styles.resetButton}
          onPress={() => router.replace('/onboarding')}
        >
          <Text style={styles.resetText}>Update my profile</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: T.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 48, gap: 16 },

  hero: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    borderRadius: 22, borderWidth: 1, borderColor: T.borderBrt,
    padding: 20, marginBottom: 4,
  },
  heroText:  { flex: 1 },
  heroName:  {
    fontSize: 24, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif,
  },
  heroSub:   { fontSize: 13, color: T.inkSub, marginTop: 2 },
  heroCoinBadge: {
    borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1.5,
  },
  heroCoinText: { fontSize: 14, fontWeight: '800' },

  sectionCard: {
    backgroundColor: T.surface, borderRadius: 20, padding: 20, gap: 14,
    borderWidth: 1.5, borderColor: T.border,
    shadowColor: T.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  sectionTitle: {
    fontSize: 12, fontWeight: '800', color: T.inkMuted,
    letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 2,
  },

  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: 14, color: T.inkSub },
  rowValue: { fontSize: 14, color: T.ink, fontWeight: '600', flex: 1, textAlign: 'right' },

  consistencyWrap: { gap: 6 },
  consistencyHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  consistencyPct:  { fontSize: 14, fontWeight: '800' },
  consistencyTrack: {
    height: 6, backgroundColor: T.border, borderRadius: 3, overflow: 'hidden',
  },
  consistencyFill: { height: '100%', backgroundColor: T.amber, borderRadius: 3 },
  consistencyLabel: { fontSize: 12, color: T.inkMuted },

  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, backgroundColor: T.surface,
    borderWidth: 1, borderColor: T.borderBrt,
  },
  tagText: { fontSize: 13, fontWeight: '600', color: T.sage },

  resetButton: { alignSelf: 'center', paddingVertical: 14, paddingHorizontal: 24 },
  resetText:   { fontSize: 14, color: T.inkMuted, textDecorationLine: 'underline' },

  empty:     { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 16, color: T.inkMuted },
  emptyLink: { fontSize: 15, color: T.amber, fontWeight: '600' },
});
