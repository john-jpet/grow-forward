-- ============================================================
-- StepForward – Supabase / PostgreSQL Schema
-- Run this in the Supabase SQL editor to bootstrap the DB.
-- ============================================================

-- ── 1. User Profiles ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id                  UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  display_name        TEXT,
  diagnosis_subtype   TEXT        NOT NULL
      CHECK (diagnosis_subtype IN ('LGMD', 'FSHD', 'DM1', 'DM2')),
  weakness_zones      TEXT[]      NOT NULL DEFAULT '{}',
  coach_id            TEXT        NOT NULL DEFAULT 'sprout',
  -- JSON shape: { totalBlooms, consistencyScore, lastUpdated, plantedSeeds[] }
  garden_state        JSONB       NOT NULL DEFAULT jsonb_build_object(
      'totalBlooms',      0,
      'consistencyScore', 0,
      'lastUpdated',      NULL,
      'plantedSeeds',     '[]'::jsonb
  ),
  onboarding_complete BOOLEAN     NOT NULL DEFAULT FALSE
);

-- ── 2. Sessions ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sessions (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID        NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at      TIMESTAMPTZ,
  diagnosis_subtype TEXT        NOT NULL,
  -- Borg Scale 1–10 captured before session generation
  fatigue_level     SMALLINT    NOT NULL CHECK (fatigue_level BETWEEN 1 AND 10),
  -- Snapshot of the generated exercise list (with scaled reps/sets)
  exercises         JSONB       NOT NULL DEFAULT '[]',
  is_complete       BOOLEAN     NOT NULL DEFAULT FALSE,
  duration_seconds  INTEGER
);

-- ── 3. Row-Level Security ────────────────────────────────────
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions      ENABLE ROW LEVEL SECURITY;

-- user_profiles
CREATE POLICY "own_profile_select" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "own_profile_insert" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "own_profile_update" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- sessions
CREATE POLICY "own_sessions_select" ON public.sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "own_sessions_insert" ON public.sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "own_sessions_update" ON public.sessions
  FOR UPDATE USING (auth.uid() = user_id);

-- ── 4. Helper: 30-day consistency score (0.00 – 1.00) ───────
-- Returns the fraction of the last 30 calendar days
-- that had at least one completed session.
-- No streaks, no decay – just honest consistency.
CREATE OR REPLACE FUNCTION public.get_consistency_score(p_user_id UUID)
RETURNS NUMERIC
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT ROUND(
    COUNT(DISTINCT DATE(completed_at))::NUMERIC / 30, 2
  )
  FROM public.sessions
  WHERE user_id    = p_user_id
    AND is_complete = TRUE
    AND completed_at >= NOW() - INTERVAL '30 days';
$$;

-- ── 5. Trigger: sync garden_state after session completes ────
CREATE OR REPLACE FUNCTION public.sync_garden_after_session()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_blooms   INT;
  v_score    NUMERIC;
BEGIN
  -- Only act when a session transitions to complete
  IF NEW.is_complete = TRUE AND (OLD.is_complete IS DISTINCT FROM TRUE) THEN
    -- Count all completed sessions for this user
    SELECT COUNT(*) INTO v_blooms
    FROM public.sessions
    WHERE user_id = NEW.user_id AND is_complete = TRUE;

    -- Compute fresh consistency score
    SELECT public.get_consistency_score(NEW.user_id) INTO v_score;

    UPDATE public.user_profiles
    SET garden_state = jsonb_set(
          jsonb_set(
            jsonb_set(garden_state, '{totalBlooms}',      to_jsonb(v_blooms)),
                                   '{consistencyScore}', to_jsonb(v_score)
          ),
          '{lastUpdated}', to_jsonb(NOW()::TEXT)
        )
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_garden
  AFTER UPDATE ON public.sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_garden_after_session();
