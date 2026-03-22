/**
 * Garden Store
 */

import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { STORE_ITEMS, type StoreItem } from '@/constants/mock-store';
import { T, Fonts } from '@/constants/theme';
import { useApp } from '@/store/AppContext';

function StoreCard({
  item, coins, onBuy,
}: { item: StoreItem; coins: number; onBuy: (item: StoreItem) => void }) {
  const [feedback, setFeedback] = useState<'bought' | 'broke' | null>(null);
  const canAfford = coins >= item.price;

  function handleBuy() {
    if (!canAfford) {
      setFeedback('broke');
      setTimeout(() => setFeedback(null), 2000);
      return;
    }
    onBuy(item);
    setFeedback('bought');
    setTimeout(() => setFeedback(null), 2200);
  }

  return (
    <View style={styles.card}>
      <View style={styles.cardIconWrap}>
        <Text style={styles.cardEmoji}>{item.emoji}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.cardCoin}>🪙</Text>
          <Text style={styles.cardPrice}>{item.price} coins</Text>
        </View>
        {feedback === 'bought' && (
          <Text style={styles.feedbackBought}>Added to your garden ✓</Text>
        )}
        {feedback === 'broke' && (
          <Text style={styles.feedbackBroke}>Not enough coins</Text>
        )}
      </View>
      <Pressable
        style={[
          styles.buyButton,
          { backgroundColor: canAfford ? T.amber : T.border },
        ]}
        onPress={handleBuy}
        accessibilityLabel={`Buy ${item.name} for ${item.price} coins`}
        accessibilityRole="button"
      >
        <Text style={[styles.buyButtonText, !canAfford && styles.buyButtonTextDisabled]}>
          Buy
        </Text>
      </Pressable>
    </View>
  );
}

export default function StoreScreen() {
  const { state, dispatch } = useApp();
  const { coins } = state;

  return (
    <SafeAreaView style={styles.safe}>

      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title}>Garden Store</Text>
          <Text style={styles.subtitle}>Spend your coins on new blooms</Text>
        </View>
        <View style={[styles.coinBadge, { backgroundColor: T.amberGlow, borderColor: T.amber }]}>
          <Text style={[styles.coinBadgeText, { color: T.amber }]}>🪙 {coins}</Text>
        </View>
      </View>

      {/* Intro banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          Flowers you buy appear in your garden 🌸
        </Text>
      </View>

      <FlatList
        data={STORE_ITEMS}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <StoreCard
            item={item}
            coins={coins}
            onBuy={it => dispatch({ type: 'PURCHASE_ITEM', payload: it })}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: T.bg },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16, gap: 8,
  },
  backButton:  { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backText:    { fontSize: 28, color: T.amber, lineHeight: 32 },
  headerText:  { flex: 1 },
  title:       {
    fontSize: 24, fontWeight: '900', color: T.ink,
    fontFamily: Fonts?.serif,
  },
  subtitle:    { fontSize: 13, color: T.inkSub, marginTop: 2 },
  coinBadge:   { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5 },
  coinBadgeText: { fontSize: 15, fontWeight: '800' },

  banner: {
    marginHorizontal: 16, marginBottom: 12,
    backgroundColor: T.surfaceHi, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1, borderColor: T.borderBrt,
  },
  bannerText: { fontSize: 13, color: T.inkSub, fontWeight: '600', textAlign: 'center' },

  list: { paddingHorizontal: 16, paddingBottom: 40 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: T.surface, borderRadius: 20,
    borderWidth: 1.5, borderColor: T.border,
    overflow: 'hidden', gap: 0,
    shadowColor: T.shadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardIconWrap: {
    width: 72, alignSelf: 'stretch',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: T.bgAlt, padding: 12,
  },
  cardEmoji: { fontSize: 36 },
  cardBody:  { flex: 1, paddingVertical: 18, paddingHorizontal: 14, gap: 4 },
  cardName:  { fontSize: 18, fontWeight: '700', color: T.ink },
  priceRow:  { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardCoin:  { fontSize: 14 },
  cardPrice: { fontSize: 14, color: T.inkSub },

  feedbackBought: { fontSize: 12, color: T.sage, fontWeight: '700', marginTop: 2 },
  feedbackBroke:  { fontSize: 12, color: '#C0392B', fontWeight: '700', marginTop: 2 },

  buyButton: {
    borderRadius: 14, paddingHorizontal: 20, paddingVertical: 16,
    margin: 16, minWidth: 72, alignItems: 'center',
  },
  buyButtonText:        { fontSize: 15, fontWeight: '800', color: '#fff' },
  buyButtonTextDisabled:{ color: T.inkMuted },
});
