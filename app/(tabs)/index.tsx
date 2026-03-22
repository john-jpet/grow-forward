/**
 * Home Tab – Garden Screen
 */

import GardenCanvas from '@/components/garden/GardenCanvas';
import type { StoreItem } from '@/constants/mock-store';
import { Fonts, T } from '@/constants/theme';
import { useTabSwipe } from '@/hooks/use-tab-swipe';
import { useApp, useGardenState, useUserProfile } from '@/store/AppContext';
import { router } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

function groupFlowers(flowers: StoreItem[]): { item: StoreItem; count: number }[] {
  const map = new Map<string, { item: StoreItem; count: number }>();
  for (const f of flowers) {
    if (map.has(f.id)) map.get(f.id)!.count += 1;
    else               map.set(f.id, { item: f, count: 1 });
  }
  return Array.from(map.values());
}

export default function GardenScreen() {
  const { state }   = useApp();
  const gardenState = useGardenState();
  const profile     = useUserProfile();
  const swipe       = useTabSwipe();

  const { coins, purchasedFlowers } = state;
  const pct    = Math.round(gardenState.consistencyScore * 100);
  const grouped = groupFlowers(purchasedFlowers);

  const consistencyLabel =
    pct >= 80 ? 'Flourishing 🌳' :
    pct >= 40 ? 'Growing well' : 'Budding';

  return (
    <GestureDetector gesture={swipe}>
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Header ────────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>
              {profile?.name && profile.name !== 'Friend'
                ? `${profile.name}'s Garden`
                : 'Your Garden'}
            </Text>
          </View>
          <Pressable
            style={styles.coinBadge}
            onPress={() => router.push('/store')}
            accessibilityLabel={`${coins} coins. Open store.`}
            accessibilityRole="button"
          >
            <Text style={styles.coinIcon}>🪙</Text>
            <Text style={styles.coinAmount}>{coins}</Text>
          </Pressable>
        </View>

        {/* ── Garden (full width, no card wrapper) ───────────────── */}
        <GardenCanvas gardenState={gardenState} purchasedFlowers={purchasedFlowers} />

        {/* ── Stats row ─────────────────────────────────────────── */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{gardenState.totalBlooms}</Text>
            <Text style={styles.statLabel}>Blooms</Text>
            <Text style={styles.statSub}>total exercises</Text>
          </View>
          <View style={[styles.statCard, styles.statCardAmber]}>
            <Text style={[styles.statNum, { color: T.amber }]}>{pct}%</Text>
            <Text style={styles.statLabel}>{consistencyLabel}</Text>
            <Text style={styles.statSub}>consistency</Text>
          </View>
        </View>

        {/* ── Collection (grouped) ──────────────────────────────── */}
        {grouped.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Collection</Text>
            <View style={styles.collectionRow}>
              {grouped.map(({ item, count }) => (
                <View key={item.id} style={styles.flowerChip}>
                  <Text style={styles.flowerEmoji}>{item.emoji}</Text>
                  {count > 1 && (
                    <View style={styles.countBadge}>
                      <Text style={styles.countText}>×{count}</Text>
                    </View>
                  )}
                  <Text style={styles.flowerName}>{item.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── CTAs ──────────────────────────────────────────────── */}
        <View style={styles.ctaGroup}>
          <Pressable
            style={styles.primaryCta}
            onPress={() => router.push('/(tabs)/session')}
            accessibilityRole="button"
          >
            <Text style={styles.primaryCtaText}>Tend Your Garden  🌿</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryCta}
            onPress={() => router.push('/store')}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryCtaText}>🌸  Visit the Store</Text>
          </Pressable>
        </View>

       

      </ScrollView>
    </SafeAreaView>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: T.bg },
  scroll: { paddingBottom: 48 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: 28, paddingTop: 28, paddingBottom: 20,
  },
  headerLeft: { flex: 1 },
  greeting:   {
    fontSize: 30, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif,
    letterSpacing: -0.5, lineHeight: 34,
  },

  coinBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: T.amberGlow, borderRadius: 18,
    paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1.5, borderColor: T.amber + '70',
  },
  coinIcon:   { fontSize: 18 },
  coinAmount: { fontSize: 20, fontWeight: '900', color: T.amber, fontFamily: Fonts?.mono ?? undefined },

  statsRow: {
    flexDirection: 'row', gap: 12,
    paddingHorizontal: 24, marginTop: 20, marginBottom: 24,
  },
  statCard: {
    flex: 1, backgroundColor: T.surface, borderRadius: 20,
    padding: 20, alignItems: 'center',
    borderWidth: 1.5, borderColor: T.border,
  },
  statCardAmber: { borderColor: T.amber + '40' },
  statNum: {
    fontSize: 44, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.mono ?? Fonts?.serif,
    lineHeight: 48,
  },
  statLabel: { fontSize: 13, fontWeight: '700', color: T.inkSub, marginTop: 2 },
  statSub:   { fontSize: 11, color: T.inkMuted, marginTop: 2 },

  section:      { paddingHorizontal: 24, marginBottom: 24 },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: T.inkMuted,
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 12,
  },
  collectionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  flowerChip: {
    backgroundColor: T.surface, borderRadius: 16, borderWidth: 1.5,
    borderColor: T.border, paddingHorizontal: 16, paddingVertical: 12,
    alignItems: 'center', position: 'relative',
  },
  flowerEmoji: { fontSize: 32 },
  flowerName:  { fontSize: 11, color: T.inkMuted, marginTop: 5 },
  countBadge: {
    position: 'absolute', top: -5, right: -5,
    backgroundColor: T.amber, borderRadius: 10,
    paddingHorizontal: 5, paddingVertical: 1,
    minWidth: 22, alignItems: 'center',
  },
  countText: { fontSize: 11, fontWeight: '900', color: T.bg },

  ctaGroup: { paddingHorizontal: 24, gap: 12, marginBottom: 20 },
  primaryCta: {
    backgroundColor: T.amber, borderRadius: 22, paddingVertical: 24,
    alignItems: 'center',
    shadowColor: T.amber, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 8,
  },
  primaryCtaText: { fontSize: 19, fontWeight: '900', color: T.bg, letterSpacing: 0.3 },

  secondaryCta: {
    backgroundColor: T.surface, borderRadius: 22, paddingVertical: 18,
    alignItems: 'center', borderWidth: 1.5, borderColor: T.border,
  },
  secondaryCtaText: { fontSize: 16, fontWeight: '700', color: T.inkSub },

  footerNote: {
    fontSize: 13, color: T.inkMuted, textAlign: 'center',
    lineHeight: 20, paddingHorizontal: 40, paddingBottom: 8,
  },
});
