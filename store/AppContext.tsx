import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from 'react';
import { storageGet, storageSet } from '@/lib/storage';
import type { UserProfile, GardenState, PlantedSeed } from '@/types';
import type { StoreItem } from '@/constants/mock-store';
import type { EnergyTag } from '@/constants/mock-exercises';

// ─────────────────────────────────────────────────────────────────────────────
// State
// ─────────────────────────────────────────────────────────────────────────────

interface AppState {
  userProfile:        UserProfile | null;
  isLoading:          boolean;
  onboardingComplete: boolean;
  activeSessionId:    string | null;
  coins:              number;
  purchasedFlowers:   StoreItem[];
  savedExerciseIds:   string[];        // visual-only, not persisted
  /** Set once per app launch; null = check-in not yet done this session */
  dailyEnergy:        EnergyTag | null;
  /** Running count of completed exercises, drives local consistency score */
  sessionCount:       number;
  /** IDs of exercises completed this app session (non-persisted, resets on launch) */
  completedExerciseIds: string[];
}

type AppAction =
  | { type: 'SET_PROFILE';          payload: UserProfile }
  | { type: 'SET_LOADING';          payload: boolean }
  | { type: 'SET_ACTIVE_SESSION';   payload: string | null }
  | { type: 'COMPLETE_ONBOARDING';  payload: UserProfile }
  | { type: 'COMPLETE_SESSION' }
  | { type: 'SYNC_GARDEN';          payload: GardenState }
  | { type: 'EARN_COINS';           payload: { coins: number; exerciseId?: string } }
  | { type: 'PURCHASE_ITEM';        payload: StoreItem }
  | { type: 'TOGGLE_SAVE_EXERCISE'; payload: string }    // exerciseId
  | { type: 'SET_DAILY_ENERGY';     payload: EnergyTag | null };

const STORAGE_KEY = '@growforward:profile';

const initialState: AppState = {
  userProfile:          null,
  isLoading:            true,
  onboardingComplete:   false,
  activeSessionId:      null,
  coins:                0,
  purchasedFlowers:     [],
  savedExerciseIds:     [],
  dailyEnergy:          null,
  sessionCount:         0,
  completedExerciseIds: [],
};

// ─────────────────────────────────────────────────────────────────────────────
// Reducer
// ─────────────────────────────────────────────────────────────────────────────

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_PROFILE':
      return {
        ...state,
        userProfile:        action.payload,
        onboardingComplete: action.payload.onboardingComplete,
      };

    case 'COMPLETE_ONBOARDING':
      return {
        ...state,
        userProfile:        { ...action.payload, onboardingComplete: true },
        onboardingComplete: true,
      };

    case 'SET_ACTIVE_SESSION':
      return { ...state, activeSessionId: action.payload };

    case 'COMPLETE_SESSION': {
      if (!state.userProfile) return state;
      const seed: PlantedSeed = {
        id: Date.now().toString(),
        x: 0.1 + Math.random() * 0.8,
        y: 0.55 + Math.random() * 0.35,
        bloomedAt: new Date().toISOString(),
      };
      const updatedGarden: GardenState = {
        ...state.userProfile.gardenState,
        totalBlooms:  state.userProfile.gardenState.totalBlooms + 1,
        lastUpdated:  new Date().toISOString(),
        plantedSeeds: [...state.userProfile.gardenState.plantedSeeds, seed],
      };
      return {
        ...state,
        activeSessionId: null,
        userProfile: { ...state.userProfile, gardenState: updatedGarden },
      };
    }

    case 'SYNC_GARDEN': {
      if (!state.userProfile) return state;
      return {
        ...state,
        userProfile: { ...state.userProfile, gardenState: action.payload },
      };
    }

    /**
     * EARN_COINS
     * Also increments sessionCount and immediately updates the consistency
     * score in gardenState so the home screen reflects progress right away.
     * Visual formula: each completed exercise = 1/10 of the bar (capped at 1).
     */
    case 'EARN_COINS': {
      const { coins, exerciseId } = action.payload;
      const isNewExercise = Boolean(
        exerciseId && !state.completedExerciseIds.includes(exerciseId),
      );
      const newSessionCount = state.sessionCount + 1;
      const newScore        = Math.min(newSessionCount / 10, 1);

      const newCompleted = isNewExercise
        ? [...state.completedExerciseIds, exerciseId!]
        : state.completedExerciseIds;

      let updatedProfile = state.userProfile;
      if (updatedProfile) {
        updatedProfile = {
          ...updatedProfile,
          gardenState: {
            ...updatedProfile.gardenState,
            consistencyScore: newScore,
            lastUpdated:      new Date().toISOString(),
            // totalBlooms tracks exercises done (shown as a stat), but
            // plantedSeeds (visible garden flowers) only grow from shop purchases.
            totalBlooms: isNewExercise
              ? updatedProfile.gardenState.totalBlooms + 1
              : updatedProfile.gardenState.totalBlooms,
          },
        };
      }

      return {
        ...state,
        coins:                state.coins + coins,
        sessionCount:         newSessionCount,
        userProfile:          updatedProfile,
        completedExerciseIds: newCompleted,
      };
    }

    case 'PURCHASE_ITEM': {
      if (state.coins < action.payload.price) return state;
      return {
        ...state,
        coins:            state.coins - action.payload.price,
        purchasedFlowers: [...state.purchasedFlowers, action.payload],
      };
    }

    case 'TOGGLE_SAVE_EXERCISE': {
      const id  = action.payload;
      const ids = state.savedExerciseIds;
      return {
        ...state,
        savedExerciseIds: ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id],
      };
    }

    case 'SET_DAILY_ENERGY':
      return { ...state, dailyEnergy: action.payload };

    default:
      return state;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Context + Provider
// ─────────────────────────────────────────────────────────────────────────────

interface AppContextValue {
  state:    AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Rehydrate profile from storage
  useEffect(() => {
    (async () => {
      try {
        const stored = await storageGet(STORAGE_KEY);
        if (stored) dispatch({ type: 'SET_PROFILE', payload: JSON.parse(stored) });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    })();
  }, []);

  // Persist profile on change
  useEffect(() => {
    if (state.userProfile) {
      storageSet(STORAGE_KEY, JSON.stringify(state.userProfile));
    }
  }, [state.userProfile]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Hooks
// ─────────────────────────────────────────────────────────────────────────────

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

export function useGardenState(): GardenState {
  const { state } = useApp();
  return state.userProfile?.gardenState ?? {
    totalBlooms: 0, consistencyScore: 0, lastUpdated: null, plantedSeeds: [],
  };
}

export function useUserProfile(): UserProfile | null {
  return useApp().state.userProfile;
}
