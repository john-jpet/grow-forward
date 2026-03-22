/**
 * StepForward – Session Generator Service
 *
 * Filters and scales an exercise session for a given user profile + fatigue level.
 *
 * Pipeline:
 *   1. Clinical HARD BLOCK  – strip ALL eccentrics, no exceptions
 *   2. Subtype filter        – keep only exercises listed for this diagnosis
 *   3. Tag exclusions        – subtype-specific clinical restrictions (e.g. FSHD shoulder elevation)
 *   4. Intensity range check – skip exercises outside the user's Borg fatigue range
 *   5. Priority sort         – diagnosis-relevant exercises surface first
 *   6. Volume cap            – limit to maxExercises for the subtype
 *   7. Fatigue scaling       – adjust reps/sets based on Borg input
 */

const EXERCISES = require('../data/exercises');

// ── Subtype-specific clinical configuration ──────────────────────────────────
const SUBTYPE_CONFIG = {
  LGMD: {
    // Hip and proximal lower-body work is the clinical priority
    priorityTags:   ['hip_stability', 'proximal', 'lower_body'],
    excludeTags:    [],
    maxExercises:   5,
  },
  FSHD: {
    // Scapular stability without overhead/elevation – strict clinical rule
    priorityTags:   ['scapular', 'no_elevation', 'seated', 'core'],
    excludeTags:    ['shoulder_elevation'],  // Clinical FSHD constraint
    maxExercises:   5,
  },
  DM1: {
    // Distal weakness + respiratory involvement
    priorityTags:   ['distal', 'hands', 'seated', 'breathing', 'core'],
    excludeTags:    [],
    maxExercises:   4,
  },
  DM2: {
    // Both proximal and distal; fatigue more prominent
    priorityTags:   ['proximal', 'distal', 'seated', 'breathing'],
    excludeTags:    [],
    maxExercises:   4,
  },
};

// ── Fatigue scaling ───────────────────────────────────────────────────────────
/**
 * Adjusts reps and sets based on Borg Scale input (1–10).
 *
 * Borg 1–3  → low fatigue  → +20% volume
 * Borg 4–6  → moderate     → standard volume
 * Borg 7–8  → high fatigue → –25% volume, single sets
 * Borg 9–10 → very high    → –50% volume, single sets, rest cue added
 *
 * @param {import('../../types').Exercise} exercise
 * @param {number} fatigueLevel
 * @returns {import('../../types').Exercise}
 */
function scaleForFatigue(exercise, fatigueLevel) {
  let repScale, forceSingleSet, intensityNote;

  if (fatigueLevel <= 3) {
    repScale       = 1.2;
    forceSingleSet = false;
  } else if (fatigueLevel <= 6) {
    repScale       = 1.0;
    forceSingleSet = false;
  } else if (fatigueLevel <= 8) {
    repScale       = 0.75;
    forceSingleSet = true;
    intensityNote  = 'Take extra rest between movements today. Your body knows best.';
  } else {
    repScale       = 0.5;
    forceSingleSet = true;
    intensityNote  = 'Gentle movements only today – rest whenever you need to.';
  }

  return {
    ...exercise,
    scaledReps: Math.max(4, Math.round(exercise.defaultReps * repScale)),
    scaledSets: forceSingleSet ? 1 : exercise.defaultSets,
    ...(intensityNote ? { intensityNote } : {}),
  };
}

// ── Main entry point ──────────────────────────────────────────────────────────
/**
 * Generate a session for a user.
 *
 * @param {object} params
 * @param {import('../../types').DiagnosisSubtype} params.diagnosisSubtype
 * @param {number}   params.fatigueLevel    – Borg Scale 1–10
 * @param {string[]} [params.weaknessZones] – from onboarding body-map
 * @returns {{ session: import('../../types').Exercise[], warnings: string[] }}
 */
function generateSession({ diagnosisSubtype, fatigueLevel, weaknessZones = [] }) {
  const config = SUBTYPE_CONFIG[diagnosisSubtype];
  if (!config) {
    throw new Error(`Unknown diagnosis subtype: "${diagnosisSubtype}"`);
  }
  if (fatigueLevel < 1 || fatigueLevel > 10) {
    throw new Error('fatigueLevel must be between 1 and 10 (Borg Scale)');
  }

  const warnings = [];

  // ── Step 1: Clinical HARD BLOCK – eccentrics out, always ─────────────
  const nonEccentric = EXERCISES.filter(ex => {
    if (ex.isEccentric) {
      warnings.push(
        `[HARD BLOCK] Excluded "${ex.name}" – eccentric movement, clinically contraindicated.`
      );
      return false;
    }
    return true;
  });

  // ── Step 2: Subtype filter ────────────────────────────────────────────
  const subtypeFiltered = nonEccentric.filter(ex =>
    ex.subtypes.includes(diagnosisSubtype)
  );

  // ── Step 3: Subtype tag exclusions ────────────────────────────────────
  const tagFiltered = subtypeFiltered.filter(ex => {
    const blockedTag = ex.tags.find(t => config.excludeTags.includes(t));
    if (blockedTag) {
      warnings.push(
        `[SUBTYPE RULE] Excluded "${ex.name}" – tag "${blockedTag}" restricted for ${diagnosisSubtype}.`
      );
      return false;
    }
    return true;
  });

  // ── Step 4: Intensity-range gating ───────────────────────────────────
  const intensityFiltered = tagFiltered.filter(ex => {
    const [min, max] = ex.intensityRange;
    const inRange = fatigueLevel >= min && fatigueLevel <= max;
    if (!inRange) {
      warnings.push(
        `[INTENSITY] Skipped "${ex.name}" – outside Borg range [${min}–${max}] for fatigue=${fatigueLevel}.`
      );
    }
    return inRange;
  });

  // ── Step 5: Priority sort ─────────────────────────────────────────────
  // Exercises with more overlapping priority tags come first.
  const sorted = [...intensityFiltered].sort((a, b) => {
    const scoreA = a.tags.filter(t => config.priorityTags.includes(t)).length;
    const scoreB = b.tags.filter(t => config.priorityTags.includes(t)).length;
    return scoreB - scoreA;
  });

  // Ensure diaphragmatic breathing anchors every session (warm-up / cool-down feel)
  const breathing = sorted.find(ex => ex.id === 'diaphragmatic-breathing');
  const rest      = sorted.filter(ex => ex.id !== 'diaphragmatic-breathing');
  const pool      = breathing ? [breathing, ...rest] : rest;

  // ── Step 6: Volume cap ────────────────────────────────────────────────
  const selected = pool.slice(0, config.maxExercises);

  if (selected.length === 0) {
    warnings.push('[WARN] No exercises passed all filters – returning breathing only.');
    const fallback = EXERCISES.find(ex => ex.id === 'diaphragmatic-breathing');
    if (fallback) selected.push(fallback);
  }

  // ── Step 7: Fatigue scaling ───────────────────────────────────────────
  const session = selected.map(ex => scaleForFatigue(ex, fatigueLevel));

  return { session, warnings };
}

module.exports = { generateSession };
