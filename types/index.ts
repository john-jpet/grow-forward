// ─────────────────────────────────────────────────────────
// GrowForward – Shared Type Definitions
// ─────────────────────────────────────────────────────────

export type DiagnosisSubtype =
  | 'DMD'          // Duchenne Muscular Dystrophy
  | 'BMD'          // Becker Muscular Dystrophy
  | 'LGMD'         // Limb-Girdle Muscular Dystrophy
  | 'FSHD'         // Facioscapulohumeral Muscular Dystrophy
  | 'DM1'          // Myotonic Dystrophy Type 1
  | 'DM2'          // Myotonic Dystrophy Type 2
  | 'OTHER'        // Other / unique case
  | 'PREFER_NOT';  // Prefer not to say

export type WeaknessZone =
  | 'proximal_hips'
  | 'proximal_shoulders'
  | 'distal_hands'
  | 'distal_feet'
  | 'face_neck'
  | 'core'
  | 'lower_leg';

// ── Garden ──────────────────────────────────────────────

export interface PlantedSeed {
  id: string;
  /** Normalised 0-1 canvas position */
  x: number;
  y: number;
  bloomedAt: string; // ISO timestamp
}

export interface GardenState {
  /** One bloom per completed session */
  totalBlooms: number;
  /** 0–1 rolling 30-day consistency score (no streaks, no decay) */
  consistencyScore: number;
  lastUpdated: string | null;
  plantedSeeds: PlantedSeed[];
}

// ── User ────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  displayName: string | null;
  diagnosisSubtype: DiagnosisSubtype;
  weaknessZones: WeaknessZone[];
  coachId: string;
  gardenState: GardenState;
  onboardingComplete: boolean;
}

// ── Exercises ───────────────────────────────────────────

export interface Exercise {
  id: string;
  name: string;
  /** Empathetic, non-clinical label shown in UI */
  friendlyName: string;
  category: string;
  subtypes: DiagnosisSubtype[];
  muscleGroups: string[];
  /** HARD BLOCK flag – eccentrics are never included */
  isEccentric: boolean;
  tags: string[];
  /** [minFatigue, maxFatigue] Borg scale */
  intensityRange: [number, number];
  defaultReps: number;
  defaultSets: number;
  // Filled in by SessionGenerator
  scaledReps?: number;
  scaledSets?: number;
  intensityNote?: string;
}

// ── Session ─────────────────────────────────────────────

export interface Session {
  id: string;
  userId: string;
  diagnosisSubtype: DiagnosisSubtype;
  fatigueLevel: number;
  exercises: Exercise[];
  isComplete: boolean;
  createdAt: string;
  completedAt: string | null;
  durationSeconds: number | null;
}

export interface GeneratedSessionResult {
  session: Exercise[];
  warnings: string[];
}

// ── Coach Characters ─────────────────────────────────────

export interface CoachCharacter {
  id: string;
  name: string;
  emoji: string;
  description: string;
  accentColor: string;
}
