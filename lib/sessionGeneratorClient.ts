/**
 * Client-side session generator – mirrors the backend logic for local dev.
 * No network request needed. Swap back to the API call when deploying.
 */

import type { DiagnosisSubtype, Exercise, WeaknessZone } from '@/types';

// ── Exercise library ──────────────────────────────────────────────────────────

const EXERCISES: Exercise[] = [
  {
    id: 'diaphragmatic-breathing', name: 'Diaphragmatic Breathing',
    friendlyName: 'Belly Breathing', category: 'respiratory',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2', 'DMD', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['diaphragm'],
    isEccentric: false, tags: ['breathing', 'supine', 'core'],
    intensityRange: [1, 10], defaultReps: 10, defaultSets: 1,
  },
  {
    id: 'hip-bridge-supported', name: 'Supported Hip Bridge',
    friendlyName: 'Gentle Bridge', category: 'hip_stability',
    subtypes: ['LGMD', 'DM1', 'DM2', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['glutes', 'hamstrings'],
    isEccentric: false, tags: ['proximal', 'lower_body', 'supine', 'hip_stability'],
    intensityRange: [1, 8], defaultReps: 8, defaultSets: 2,
  },
  {
    id: 'clamshell-supported', name: 'Side-Lying Clamshell',
    friendlyName: 'Gentle Shell Opener', category: 'hip_stability',
    subtypes: ['LGMD', 'DM1', 'DM2', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['glutes', 'hip_abductors'],
    isEccentric: false, tags: ['proximal', 'lower_body', 'supine', 'hip_stability'],
    intensityRange: [1, 7], defaultReps: 10, defaultSets: 2,
  },
  {
    id: 'seated-hip-abduction', name: 'Seated Hip Abduction',
    friendlyName: 'Seated Butterfly', category: 'hip_stability',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2', 'DMD', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['hip_abductors'],
    isEccentric: false, tags: ['proximal', 'lower_body', 'seated', 'hip_stability'],
    intensityRange: [1, 6], defaultReps: 12, defaultSets: 2,
  },
  {
    id: 'scapular-retraction', name: 'Seated Scapular Retraction',
    friendlyName: 'Shoulder Hug', category: 'scapular_stability',
    subtypes: ['FSHD', 'DMD', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['rhomboids', 'mid_trapezius'],
    isEccentric: false, tags: ['scapular', 'upper_body', 'seated', 'no_elevation'],
    intensityRange: [1, 7], defaultReps: 10, defaultSets: 2,
  },
  {
    id: 'low-row-seated', name: 'Seated Low Row',
    friendlyName: 'Gentle Row', category: 'scapular_stability',
    subtypes: ['FSHD', 'DM1', 'DM2', 'DMD', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['rhomboids', 'lats'],
    isEccentric: false, tags: ['scapular', 'upper_body', 'seated', 'no_elevation'],
    intensityRange: [1, 6], defaultReps: 10, defaultSets: 2,
  },
  {
    id: 'finger-extension-towel', name: 'Towel Finger Extension',
    friendlyName: 'Flower Bloom Hand', category: 'hand_function',
    subtypes: ['DM1', 'DM2', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['finger_extensors'],
    isEccentric: false, tags: ['distal', 'hands', 'seated'],
    intensityRange: [1, 6], defaultReps: 15, defaultSets: 2,
  },
  {
    id: 'grip-release-soft', name: 'Soft Grip & Release',
    friendlyName: 'Cloud Squeeze', category: 'hand_function',
    subtypes: ['DM1', 'DM2', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['finger_flexors'],
    isEccentric: false, tags: ['distal', 'hands', 'seated'],
    intensityRange: [1, 4], defaultReps: 20, defaultSets: 2,
  },
  {
    id: 'ankle-dorsiflexion-seated', name: 'Seated Ankle Pump',
    friendlyName: 'Ankle Wave', category: 'ankle_mobility',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2', 'DMD', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['tibialis_anterior'],
    isEccentric: false, tags: ['distal', 'lower_leg', 'seated'],
    intensityRange: [1, 5], defaultReps: 15, defaultSets: 1,
  },
  {
    id: 'supported-abdominal-brace', name: 'Supported Abdominal Brace',
    friendlyName: 'Core Candle', category: 'core_stability',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2', 'DMD', 'BMD', 'OTHER', 'PREFER_NOT'],
    muscleGroups: ['transverse_abdominis'],
    isEccentric: false, tags: ['core', 'seated', 'breathing'],
    intensityRange: [1, 7], defaultReps: 8, defaultSets: 2,
  },
];

const SUBTYPE_CONFIG: Record<DiagnosisSubtype, { priorityTags: string[]; excludeTags: string[]; maxExercises: number }> = {
  DMD:        { priorityTags: ['breathing', 'core', 'seated', 'upper_body'], excludeTags: [], maxExercises: 4 },
  BMD:        { priorityTags: ['hip_stability', 'proximal', 'seated', 'breathing'], excludeTags: [], maxExercises: 5 },
  LGMD:       { priorityTags: ['hip_stability', 'proximal', 'lower_body'], excludeTags: [], maxExercises: 5 },
  FSHD:       { priorityTags: ['scapular', 'no_elevation', 'seated', 'core'], excludeTags: ['shoulder_elevation'], maxExercises: 5 },
  DM1:        { priorityTags: ['distal', 'hands', 'seated', 'breathing', 'core'], excludeTags: [], maxExercises: 4 },
  DM2:        { priorityTags: ['proximal', 'distal', 'seated', 'breathing'], excludeTags: [], maxExercises: 4 },
  OTHER:      { priorityTags: ['seated', 'breathing', 'core', 'lower_body'], excludeTags: [], maxExercises: 5 },
  PREFER_NOT: { priorityTags: ['seated', 'breathing', 'core', 'lower_body'], excludeTags: [], maxExercises: 5 },
};

function scaleForFatigue(ex: Exercise, fatigue: number): Exercise {
  const repScale     = fatigue <= 3 ? 1.2 : fatigue <= 6 ? 1.0 : fatigue <= 8 ? 0.75 : 0.5;
  const singleSet    = fatigue >= 7;
  const intensityNote =
    fatigue >= 9 ? 'Gentle movements only today – rest whenever you need to.' :
    fatigue >= 7 ? 'Take extra rest between movements today. Your body knows best.' :
    undefined;
  return {
    ...ex,
    scaledReps: Math.max(4, Math.round(ex.defaultReps * repScale)),
    scaledSets: singleSet ? 1 : ex.defaultSets,
    ...(intensityNote ? { intensityNote } : {}),
  };
}

export function generateSessionLocally(
  diagnosisSubtype: DiagnosisSubtype,
  fatigueLevel: number,
  _weaknessZones: WeaknessZone[] = [],
): Exercise[] {
  const config = SUBTYPE_CONFIG[diagnosisSubtype];

  const pool = EXERCISES
    .filter(ex => !ex.isEccentric)
    .filter(ex => ex.subtypes.includes(diagnosisSubtype))
    .filter(ex => !ex.tags.some(t => config.excludeTags.includes(t)))
    .filter(ex => fatigueLevel >= ex.intensityRange[0] && fatigueLevel <= ex.intensityRange[1])
    .sort((a, b) => {
      const sA = a.tags.filter(t => config.priorityTags.includes(t)).length;
      const sB = b.tags.filter(t => config.priorityTags.includes(t)).length;
      return sB - sA;
    });

  const breathing = pool.find(ex => ex.id === 'diaphragmatic-breathing');
  const rest      = pool.filter(ex => ex.id !== 'diaphragmatic-breathing');
  const selected  = (breathing ? [breathing, ...rest] : rest).slice(0, config.maxExercises);

  return selected.map(ex => scaleForFatigue(ex, fatigueLevel));
}
