export type EnergyTag   = 'low' | 'medium' | 'high';
export type AnimationType = 'breathe' | 'updown' | 'sideopen' | 'pulse';

export interface MockExercise {
  id:                string;
  name:              string;
  description:       string;
  duration:          string;
  /** Duration in seconds for the timer screen */
  durationSeconds:   number;
  energyTag:         EnergyTag;
  /** Animation type shown during the timer screen */
  animationType:     AnimationType;
  emoji:             string;
  /** Step-by-step instructions shown on the detail screen */
  steps:             string[];
  /** Optional encouraging tip */
  tip?:              string;
  /** Emojis arranged in the illustration panel */
  illustrationEmojis: string[];
  /** Background colour for the illustration panel */
  illustrationBg:    string;
}

export const MOCK_EXERCISES: MockExercise[] = [
  {
    id: '1', name: 'Belly Breathing',
    description: 'Calm, centring breath work using the diaphragm.',
    duration: '90 sec', durationSeconds: 90, energyTag: 'low', animationType: 'breathe', emoji: '🌬️',
    illustrationEmojis: ['🧘', '💨'], illustrationBg: '#E3F2FD',
    steps: [
      'Sit comfortably or lie on your back with knees bent.',
      'Place one hand lightly on your belly, one on your chest.',
      'Breathe in slowly through your nose for 4 counts — feel your belly rise.',
      'Hold gently for 1 count.',
      'Breathe out slowly through pursed lips for 6 counts — feel your belly fall.',
      'Repeat 10 times at your own pace.',
    ],
    tip: 'If your mind wanders, that\'s fine — just return to the breath.',
  },
  {
    id: '2', name: 'Seated Butterfly',
    description: 'Gentle hip abduction from a supported seat.',
    duration: '2 min', durationSeconds: 120, energyTag: 'low', animationType: 'sideopen', emoji: '🦋',
    illustrationEmojis: ['💺', '🦋'], illustrationBg: '#F3E5F5',
    steps: [
      'Sit upright in a sturdy chair with feet flat on the floor, hip-width apart.',
      'Rest your hands lightly on your thighs.',
      'Slowly let both knees drift outward as far as is comfortable.',
      'Hold for 2 counts, then gently bring them back together.',
      'Aim for 12 repetitions, moving at whatever speed feels right.',
    ],
    tip: 'Keep your back tall — imagine a string gently lifting the top of your head.',
  },
  {
    id: '3', name: 'Ankle Wave',
    description: 'Seated ankle pumps to keep the lower legs moving.',
    duration: '90 sec', durationSeconds: 90, energyTag: 'low', animationType: 'updown', emoji: '🌊',
    illustrationEmojis: ['🦶', '↕️'], illustrationBg: '#E0F7FA',
    steps: [
      'Sit in a chair with your feet resting flat on the floor.',
      'Lift your toes upward toward your shin as far as comfortable (dorsiflexion).',
      'Hold for 1 count, then point your toes gently downward (plantarflexion).',
      'Hold for 1 count. That\'s one rep.',
      'Complete 15 repetitions on each foot, or both together.',
    ],
    tip: 'This is a great one to do in the morning before getting up.',
  },
  {
    id: '4', name: 'Flower Bloom Hand',
    description: 'Gentle finger extension using a soft towel roll.',
    duration: '2 min', durationSeconds: 120, energyTag: 'low', animationType: 'pulse', emoji: '🌸',
    illustrationEmojis: ['✋', '🌸'], illustrationBg: '#FCE4EC',
    steps: [
      'Sit at a table with a loosely rolled soft towel in front of you.',
      'Place your hand flat on top of the towel, palm down.',
      'Slowly spread your fingers as wide as is comfortable — like a flower opening.',
      'Hold the open position for 2 counts.',
      'Gently bring your fingers back together.',
      'Complete 15 repetitions, then switch hands.',
    ],
    tip: 'Move slowly — there\'s no need to force the stretch.',
  },
  {
    id: '5', name: 'Shoulder Hug',
    description: 'Seated scapular retraction for upper-back stability.',
    duration: '3 min', durationSeconds: 180, energyTag: 'medium', animationType: 'pulse', emoji: '🫂',
    illustrationEmojis: ['🤗', '🪑'], illustrationBg: '#E8F5E9',
    steps: [
      'Sit upright in a chair, arms hanging relaxed at your sides.',
      'Gently squeeze your shoulder blades together as if you\'re trying to hold a pencil between them.',
      'Hold the squeeze for 3 counts.',
      'Slowly release and let your shoulders relax fully.',
      'Repeat 10 times. Rest for 30 seconds, then do a second round.',
    ],
    tip: 'Keep your shoulders away from your ears throughout — no shrugging needed.',
  },
  {
    id: '6', name: 'Gentle Bridge',
    description: 'Supported hip bridge to activate glutes and hips.',
    duration: '3 min', durationSeconds: 180, energyTag: 'medium', animationType: 'updown', emoji: '🌉',
    illustrationEmojis: ['🛌', '⬆️'], illustrationBg: '#F9FBE7',
    steps: [
      'Lie on your back on a firm surface with knees bent, feet flat, hip-width apart.',
      'Place your arms alongside your body for support.',
      'Take a breath in. As you breathe out, gently press your feet into the floor and slowly lift your hips.',
      'Rise only as high as feels comfortable — even a small lift counts.',
      'Hold for 2 counts, then slowly lower back down.',
      'Complete 8 repetitions. Rest, then try a second set.',
    ],
    tip: 'If your hips won\'t lift far, that\'s completely okay — the muscle work is still happening.',
  },
  {
    id: '7', name: 'Core Candle',
    description: 'Supported abdominal brace to build core stability.',
    duration: '4 min', durationSeconds: 240, energyTag: 'medium', animationType: 'breathe', emoji: '🕯️',
    illustrationEmojis: ['🕯️', '💪'], illustrationBg: '#FFF8E1',
    steps: [
      'Sit or lie comfortably with your back supported.',
      'Take a normal breath in.',
      'As you breathe out, gently draw your navel inward toward your spine — as if bracing for a light tap on the tummy.',
      'Hold the brace for 5 counts while continuing to breathe lightly.',
      'Release fully. That\'s one rep.',
      'Complete 8 repetitions with a full breath between each.',
    ],
    tip: 'This should feel like a gentle inner tightening — not a big "suck in". Keep it subtle.',
  },
  {
    id: '8', name: 'Shell Opener',
    description: 'Side-lying clamshell for hip abductor strengthening.',
    duration: '5 min', durationSeconds: 300, energyTag: 'high', animationType: 'sideopen', emoji: '🐚',
    illustrationEmojis: ['🦀', '🦵'], illustrationBg: '#E8EAF6',
    steps: [
      'Lie on your side with your hips and knees bent at roughly 45 degrees.',
      'Keep your feet together throughout the movement.',
      'Slowly lift your top knee upward, rotating from the hip — like a clamshell opening.',
      'Lift only as far as you can without your pelvis rolling backward.',
      'Hold for 2 counts at the top, then slowly lower.',
      'Complete 10 repetitions, then turn to the other side.',
    ],
    tip: 'Place your hand on your top hip to check it doesn\'t rock backward — that\'s the cheat to avoid.',
  },
];

/** Coin reward per energy tag */
export const COIN_REWARDS: Record<EnergyTag, number> = {
  low:    10,
  medium: 20,
  high:   30,
};

/**
 * Hard-filter exercises to only those appropriate for the user's energy.
 * low    → low only
 * medium → low + medium
 * high   → all
 */
export function filterByEnergy(
  exercises: MockExercise[],
  userEnergy: EnergyTag,
): MockExercise[] {
  if (userEnergy === 'low')    return exercises.filter(e => e.energyTag === 'low');
  if (userEnergy === 'medium') return exercises.filter(e => e.energyTag !== 'high');
  return exercises;
}
