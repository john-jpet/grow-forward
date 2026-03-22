/**
 * Exercise Discovery Feed
 */

import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  MOCK_EXERCISES, filterByEnergy,
  type EnergyTag, type MockExercise,
} from '@/constants/mock-exercises';
import { T, ENERGY_THEME, Fonts } from '@/constants/theme';
import { useApp } from '@/store/AppContext';

// ─────────────────────────────────────────────────────────────────────────────

function ExerciseCard({
  item, isSaved, isDone, onToggleSave,
}: {
  item: MockExercise; isSaved: boolean; isDone: boolean;
  onToggleSave: (id: string) => void;
}) {
  const { main: color, light, label } = ENERGY_THEME[item.energyTag];

  return (
    <Pressable
      style={[styles.card, isDone && styles.cardDone]}
      onPress={() => router.push({ pathname: '/exercise-detail', params: { id: item.id } })}
      accessibilityRole="button"
    >
      {/* Coloured left rail */}
      <View style={[styles.cardRail, { backgroundColor: color }]} />

      {/* Emoji zone */}
      <View style={[styles.cardEmoji, { backgroundColor: light }]}>
        <Text style={styles.cardEmojiText}>{item.emoji}</Text>
      </View>

      {/* Text */}
      <View style={styles.cardBody}>
        <View style={styles.nameRow}>
          <Text style={[styles.cardName, isDone && styles.dimmed]} numberOfLines={1}>{item.name}</Text>
          {isDone && <Text style={[styles.doneCheck, { color: T.sage }]}>✓</Text>}
        </View>
        <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.duration}>⏱  {item.duration}</Text>
          <View style={[styles.energyBadge, { backgroundColor: light, borderColor: color + '50' }]}>
            <Text style={[styles.energyLabel, { color }]}>{label}</Text>
          </View>
        </View>
      </View>

      {/* Save toggle */}
      <Pressable
        style={styles.saveBtn}
        onPress={() => onToggleSave(item.id)}
        hitSlop={12}
      >
        <Text style={[styles.saveIcon, isSaved && styles.saveActive]}>
          {isSaved ? '🔖' : '🏷️'}
        </Text>
      </Pressable>
    </Pressable>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ExerciseFeedScreen() {
  const { energy } = useLocalSearchParams<{ energy: EnergyTag }>();
  const { state, dispatch } = useApp();

  const userEnergy: EnergyTag = (['low', 'medium', 'high'].includes(energy)
    ? energy : 'medium') as EnergyTag;

  const all       = filterByEnergy(MOCK_EXERCISES, userEnergy);
  const { completedExerciseIds, savedExerciseIds } = state;
  const available  = all.filter(e => !completedExerciseIds.includes(e.id));
  const done       = all.filter(e => completedExerciseIds.includes(e.id));

  const { main: color } = ENERGY_THEME[userEnergy];

  const ENERGY_LABEL: Record<EnergyTag, string> = {
    low: 'low energy', medium: 'medium energy', high: 'high energy',
  };

  return (
    <SafeAreaView style={styles.safe}>

      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title}>Today's Movements</Text>
          <Text style={styles.subtitle}>
            <Text style={{ color, fontWeight: '700' }}>{ENERGY_LABEL[userEnergy]}</Text>
            {'  ·  '}{available.length} remaining
          </Text>
        </View>
        <Pressable
          style={[styles.adjustChip, { borderColor: color + '70' }]}
          onPress={() => {
            dispatch({ type: 'SET_DAILY_ENERGY', payload: null });
            router.back();
          }}
        >
          <Text style={[styles.adjustText, { color }]}>Adjust</Text>
        </Pressable>
      </View>

      <FlatList
        data={available}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          available.length > 0 ? (
            <Pressable
              style={[styles.doAllBtn, { backgroundColor: color }]}
              onPress={() => router.push({
                pathname: '/session-runner',
                params: { ids: available.map(e => e.id).join(',') },
              })}
            >
              <Text style={styles.doAllText}>▶  Do All {available.length} Exercises</Text>
            </Pressable>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>🌳</Text>
            <Text style={styles.emptyTitle}>All done for today!</Text>
            <Text style={styles.emptyText}>
              Every movement has been tended to.{'\n'}Rest well — your garden is blooming.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ExerciseCard
            item={item}
            isSaved={savedExerciseIds.includes(item.id)}
            isDone={false}
            onToggleSave={id => dispatch({ type: 'TOGGLE_SAVE_EXERCISE', payload: id })}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListFooterComponent={done.length > 0 ? (
          <View style={styles.doneSection}>
            <Text style={styles.doneSectionLabel}>Completed today</Text>
            {done.map(item => (
              <ExerciseCard
                key={item.id}
                item={item}
                isSaved={savedExerciseIds.includes(item.id)}
                isDone={true}
                onToggleSave={id => dispatch({ type: 'TOGGLE_SAVE_EXERCISE', payload: id })}
              />
            ))}
          </View>
        ) : null}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: T.bg },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14, gap: 10,
  },
  backBtn:     { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backArrow:   { fontSize: 28, color: T.amber, lineHeight: 32 },
  headerText:  { flex: 1 },
  title:       { fontSize: 22, fontWeight: '900', color: T.ink, fontFamily: Fonts?.serif },
  subtitle:    { fontSize: 13, color: T.inkSub, marginTop: 2 },
  adjustChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 16, borderWidth: 1.5,
  },
  adjustText: { fontSize: 12, fontWeight: '700' },

  list: { paddingHorizontal: 20, paddingBottom: 52 },

  doAllBtn: {
    borderRadius: 20, paddingVertical: 20,
    alignItems: 'center', marginBottom: 16,
    shadowColor: T.amber, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
  },
  doAllText: { fontSize: 17, fontWeight: '900', color: T.bg, letterSpacing: 0.3 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: T.surface, borderRadius: 20,
    borderWidth: 1.5, borderColor: T.border,
    overflow: 'hidden', minHeight: 84,
  },
  cardDone:   { opacity: 0.45 },
  cardRail:   { width: 4, alignSelf: 'stretch' },
  cardEmoji:  {
    width: 68, alignSelf: 'stretch',
    alignItems: 'center', justifyContent: 'center', padding: 10,
  },
  cardEmojiText: { fontSize: 34 },
  cardBody:  { flex: 1, paddingVertical: 14, paddingRight: 4, gap: 4 },
  nameRow:   { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardName:  { fontSize: 16, fontWeight: '700', color: T.ink, flex: 1 },
  dimmed:    { color: T.inkMuted },
  doneCheck: { fontSize: 14, fontWeight: '900' },
  cardDesc:  { fontSize: 12, color: T.inkMuted },
  cardMeta:  { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  duration:  { fontSize: 11, color: T.inkMuted },
  energyBadge: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1,
  },
  energyLabel: { fontSize: 11, fontWeight: '700' },

  saveBtn:    { padding: 16 },
  saveIcon:   { fontSize: 20, opacity: 0.3 },
  saveActive: { opacity: 1 },

  emptyWrap:  { alignItems: 'center', paddingTop: 64, paddingBottom: 48, gap: 14 },
  emptyIcon:  { fontSize: 60 },
  emptyTitle: { fontSize: 24, fontWeight: '900', color: T.ink, fontFamily: Fonts?.serif },
  emptyText:  { fontSize: 15, color: T.inkSub, textAlign: 'center', lineHeight: 22, paddingHorizontal: 24 },

  doneSection:      { marginTop: 32, gap: 10 },
  doneSectionLabel: {
    fontSize: 11, fontWeight: '700', color: T.inkMuted,
    letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 4,
  },
});
