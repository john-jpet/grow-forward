/**
 * BodyMap – Interactive weakness zone selector
 *
 * Displays a stylised human silhouette using absolutely-positioned
 * TouchableOpacity zones. No dragging required – single large taps only.
 *
 * Each zone toggles on/off. Selected zones are sent back via onChange.
 */

import type { WeaknessZone } from '@/types';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

// ─────────────────────────────────────────────────────────────────────────────
// Zone definitions – position is a percentage of the silhouette container
// ─────────────────────────────────────────────────────────────────────────────

interface ZoneDefinition {
  id:    WeaknessZone;
  label: string;
  /** Empathetic UI label */
  friendlyLabel: string;
  /** Percentage-based position within the 240 × 420 silhouette area */
  style: ViewStyle;
}

const ZONE_DEFINITIONS: ZoneDefinition[] = [
  {
    id:            'face_neck',
    label:         'Face & Neck',
    friendlyLabel: 'Face & neck',
    style: { top: 8, left: '30%', width: '40%', height: 50 },
  },
  {
    id:            'proximal_shoulders',
    label:         'Shoulder Area',
    friendlyLabel: 'Shoulders',
    style: { top: 70, left: '5%', width: '90%', height: 52 },
  },
  {
    id:            'core',
    label:         'Core / Trunk',
    friendlyLabel: 'Core & trunk',
    style: { top: 136, left: '18%', width: '64%', height: 64 },
  },
  {
    id:            'proximal_hips',
    label:         'Hips & Upper Legs',
    friendlyLabel: 'Hips & upper legs',
    style: { top: 210, left: '12%', width: '76%', height: 56 },
  },
  {
    id:            'lower_leg',
    label:         'Lower Legs',
    friendlyLabel: 'Lower legs',
    style: { top: 280, left: '18%', width: '64%', height: 52 },
  },
  {
    id:            'distal_hands',
    label:         'Hands & Wrists',
    friendlyLabel: 'Hands & wrists',
    style: { top: 164, left: '-15%', width: '30%', height: 48 },
  },
  {
    id:            'distal_feet',
    label:         'Feet & Ankles',
    friendlyLabel: 'Feet & ankles',
    style: { top: 342, left: '18%', width: '64%', height: 46 },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface BodyMapProps {
  selected:  WeaknessZone[];
  onChange:  (zones: WeaknessZone[]) => void;
  accentColor?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function BodyMap({
  selected,
  onChange,
  accentColor = '#4CAF50',
}: BodyMapProps) {

  function toggleZone(id: WeaknessZone) {
    if (selected.includes(id)) {
      onChange(selected.filter(z => z !== id));
    } else {
      onChange([...selected, id]);
    }
  }

  return (
    <View style={styles.container}>
      {/* ── Instruction ─────────────────────────────────────────── */}
      <Text style={styles.instruction}>
        Tap the areas where you notice the most difference in strength.
        You can choose as many as feel right.
      </Text>

      {/* ── Silhouette + tap zones ───────────────────────────────── */}
      <View style={styles.silhouetteWrapper}>

        {/* Simple geometric silhouette drawn with Views */}
        <View style={styles.silhouette}>
          {/* Head */}
          <View style={styles.silHead} />
          {/* Torso */}
          <View style={styles.silTorso} />
          {/* Left arm */}
          <View style={[styles.silArm, styles.silArmLeft]} />
          {/* Right arm */}
          <View style={[styles.silArm, styles.silArmRight]} />
          {/* Left leg */}
          <View style={[styles.silLeg, styles.silLegLeft]} />
          {/* Right leg */}
          <View style={[styles.silLeg, styles.silLegRight]} />
        </View>

        {/* Tap zones overlaid on silhouette */}
        {ZONE_DEFINITIONS.map(zone => {
          const isSelected = selected.includes(zone.id);
          return (
            <Pressable
              key={zone.id}
              style={[
                styles.zone,
                zone.style,
                isSelected && {
                  backgroundColor: accentColor + '55',
                  borderColor:     accentColor,
                  borderWidth:     2,
                },
              ]}
              onPress={() => toggleZone(zone.id)}
              accessibilityLabel={`${isSelected ? 'Deselect' : 'Select'} ${zone.label}`}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isSelected }}
            >
              {isSelected && (
                <View style={[styles.checkBadge, { backgroundColor: accentColor }]}>
                  <Text style={styles.checkMark}>✓</Text>
                </View>
              )}
              <Text
                style={[
                  styles.zoneLabel,
                  isSelected && { color: accentColor, fontWeight: '700' },
                ]}
                numberOfLines={2}
              >
                {zone.friendlyLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ── Selected summary ────────────────────────────────────── */}
      {selected.length > 0 && (
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            {selected.length === 1
              ? `1 area selected`
              : `${selected.length} areas selected`}
          </Text>
        </View>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    alignItems:        'center',
    paddingHorizontal: 16,
  },
  instruction: {
    fontSize:          15,
    color:             '#A8B895',
    textAlign:         'center',
    lineHeight:        22,
    marginBottom:      28,
    paddingHorizontal: 8,
  },
  silhouetteWrapper: {
    width:    240,
    height:   420,
    position: 'relative',
  },

  // ── Silhouette shapes (passive, non-interactive) ──────────────
  silhouette: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
  },
  silHead: {
    width:           54,
    height:          54,
    borderRadius:    27,
    backgroundColor: '#2E4029',
    marginTop:       8,
  },
  silTorso: {
    width:           90,
    height:          140,
    backgroundColor: '#2E4029',
    borderRadius:    16,
    marginTop:       2,
  },
  silArm: {
    position:        'absolute',
    width:           28,
    height:          130,
    backgroundColor: '#2E4029',
    borderRadius:    14,
    top:             64,
  },
  silArmLeft:  { left:  40, rotate: '10deg' },
  silArmRight: { right: 40, rotate: '-10deg' },
  silLeg: {
    position:        'absolute',
    width:           38,
    height:          155,
    backgroundColor: '#2E4029',
    borderRadius:    16,
    top:             200,
  },
  silLegLeft:  { left:  75 },
  silLegRight: { right: 75 },

  // ── Tap zones ─────────────────────────────────────────────────
  zone: {
    position:        'absolute',
    borderRadius:    12,
    backgroundColor: 'rgba(45,64,40,0.5)',
    borderWidth:     1.5,
    borderColor:     'rgba(61,85,53,0.6)',
    alignItems:      'center',
    justifyContent:  'center',
    minHeight:       44,
    padding:         6,
  },
  zoneLabel: {
    fontSize:  11,
    color:     '#68775E',
    textAlign: 'center',
  },
  checkBadge: {
    position:      'absolute',
    top:           -8,
    right:         -8,
    width:         20,
    height:        20,
    borderRadius:  10,
    alignItems:    'center',
    justifyContent:'center',
  },
  checkMark: { color: '#131E11', fontSize: 12, fontWeight: '800' },

  summaryRow: {
    marginTop:         20,
    paddingHorizontal: 20,
    paddingVertical:   10,
    backgroundColor:   '#3D2C08',
    borderRadius:      12,
    borderWidth:       1,
    borderColor:       '#E9A020' + '40',
  },
  summaryText: { fontSize: 15, color: '#E9A020', fontWeight: '700' },
});
