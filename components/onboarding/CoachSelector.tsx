/**
 * CoachSelector – Coach character selection grid
 *
 * Large tap targets, no dragging, empathetic copy.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COACHES } from '@/constants/coaches';
import type { CoachCharacter } from '@/types';

interface CoachSelectorProps {
  selectedId: string;
  onChange:   (coach: CoachCharacter) => void;
}

export default function CoachSelector({ selectedId, onChange }: CoachSelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.instruction}>
        Your guide will cheer you on during every tending session.
        {'\n'}You can always change them later.
      </Text>

      <View style={styles.grid}>
        {COACHES.map(coach => {
          const isSelected = coach.id === selectedId;
          return (
            <Pressable
              key={coach.id}
              style={[
                styles.card,
                isSelected && {
                  borderColor:     coach.accentColor,
                  backgroundColor: coach.accentColor + '18',
                },
              ]}
              onPress={() => onChange(coach)}
              accessibilityLabel={`Choose ${coach.name} as your guide`}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <Text style={styles.emoji}>{coach.emoji}</Text>
              <Text style={[styles.name, isSelected && { color: coach.accentColor }]}>
                {coach.name}
              </Text>
              <Text style={styles.description}>{coach.description}</Text>

              {isSelected && (
                <View style={[styles.selectedBadge, { backgroundColor: coach.accentColor }]}>
                  <Text style={styles.selectedBadgeText}>✓ Chosen</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width:      '100%',
  },
  instruction: {
    fontSize:          15,
    color:             '#A8B895',
    textAlign:         'center',
    lineHeight:        22,
    marginBottom:      24,
    paddingHorizontal: 8,
  },
  grid: {
    width:          '100%',
    flexDirection:  'row',
    flexWrap:       'wrap',
    gap:            14,
    justifyContent: 'center',
  },
  card: {
    width:           '46%',
    backgroundColor: '#243321',
    borderRadius:    20,
    borderWidth:     1.5,
    borderColor:     '#2D4028',
    padding:         20,
    alignItems:      'center',
    shadowColor:     '#0A1009',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.4,
    shadowRadius:    8,
    elevation:       3,
    minHeight:       160,
  },
  emoji:       { fontSize: 42, marginBottom: 8 },
  name:        { fontSize: 18, fontWeight: '700', color: '#F2EDD5', marginBottom: 6 },
  description: { fontSize: 13, color: '#68775E', textAlign: 'center', lineHeight: 18 },

  selectedBadge: {
    marginTop:         10,
    paddingHorizontal: 14,
    paddingVertical:   6,
    borderRadius:      20,
  },
  selectedBadgeText: { color: '#131E11', fontSize: 13, fontWeight: '800' },
});
