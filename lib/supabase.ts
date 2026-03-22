/**
 * GrowForward – Supabase Client
 *
 * Reads URL + anon key from Expo's Constants (app.config.js extra field).
 * Never commit real keys; use .env + app.config.js:
 *
 *   // app.config.js
 *   export default {
 *     extra: {
 *       supabaseUrl:  process.env.SUPABASE_URL,
 *       supabaseKey:  process.env.SUPABASE_ANON_KEY,
 *     }
 *   };
 */

import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import type { UserProfile, GardenState, Session, DiagnosisSubtype, WeaknessZone } from '@/types';

const { supabaseUrl, supabaseKey } = Constants.expoConfig?.extra ?? {};

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    '[supabase] Missing config – running in local-only mode. ' +
    'Add supabaseUrl and supabaseKey to app.config.js extra when ready.'
  );
}

// Safe to call createClient with placeholder strings while in skeleton mode;
// actual network calls will simply fail until real keys are provided.
export const supabase = createClient(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseKey ?? 'placeholder-key',
);

// ─────────────────────────────────────────────────────────────────────────────
// Typed helper functions
// ─────────────────────────────────────────────────────────────────────────────

/** Create or update a user profile after onboarding. */
export async function upsertProfile(profile: {
  id: string;
  displayName: string | null;
  diagnosisSubtype: DiagnosisSubtype;
  weaknessZones: WeaknessZone[];
  coachId: string;
}): Promise<UserProfile> {
  const { data, error } = await supabase
    .from('user_profiles')
    .upsert({
      id:                 profile.id,
      display_name:       profile.displayName,
      diagnosis_subtype:  profile.diagnosisSubtype,
      weakness_zones:     profile.weaknessZones,
      coach_id:           profile.coachId,
      onboarding_complete: true,
    })
    .select()
    .single();

  if (error) throw error;
  return dbRowToProfile(data);
}

/** Fetch the current user's profile. */
export async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error?.code === 'PGRST116') return null; // row not found
  if (error) throw error;
  return dbRowToProfile(data);
}

/** Insert a new session record and return the session id. */
export async function insertSession(params: {
  userId: string;
  diagnosisSubtype: DiagnosisSubtype;
  fatigueLevel: number;
  exercises: Session['exercises'];
}): Promise<string> {
  const { data, error } = await supabase
    .from('sessions')
    .insert({
      user_id:           params.userId,
      diagnosis_subtype: params.diagnosisSubtype,
      fatigue_level:     params.fatigueLevel,
      exercises:         params.exercises,
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id as string;
}

/** Mark a session as complete – triggers garden_state sync via DB trigger. */
export async function completeSession(
  sessionId: string,
  durationSeconds: number
): Promise<void> {
  const { error } = await supabase
    .from('sessions')
    .update({
      is_complete:      true,
      completed_at:     new Date().toISOString(),
      duration_seconds: durationSeconds,
    })
    .eq('id', sessionId);

  if (error) throw error;
}

/** Fetch the latest garden_state for a user (after a session completes). */
export async function fetchGardenState(userId: string): Promise<GardenState | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('garden_state')
    .eq('id', userId)
    .single();

  if (error) return null;
  return data.garden_state as GardenState;
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal row mapper (snake_case DB → camelCase TS)
// ─────────────────────────────────────────────────────────────────────────────
function dbRowToProfile(row: Record<string, unknown>): UserProfile {
  return {
    id:                  row.id as string,
    displayName:         row.display_name as string | null,
    diagnosisSubtype:    row.diagnosis_subtype as DiagnosisSubtype,
    weaknessZones:       (row.weakness_zones as WeaknessZone[]) ?? [],
    coachId:             row.coach_id as string,
    gardenState:         row.garden_state as GardenState,
    onboardingComplete:  row.onboarding_complete as boolean,
  };
}
