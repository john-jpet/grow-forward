/**
 * StepForward – Exercise Library
 *
 * Each entry describes a single exercise movement.
 * Fields:
 *   subtypes      – which diagnoses may receive this exercise
 *   isEccentric   – HARD BLOCK: eccentrics are NEVER included in a session
 *   tags          – used for subtype-level includes / excludes
 *   intensityRange– [minBorg, maxBorg] – exercise is only offered if the user's
 *                   fatigue level falls within this range
 *   friendlyName  – non-clinical UI label ("Gentle Bridge" not "Hip Extension")
 */

/** @type {import('../../types').Exercise[]} */
module.exports = [

  // ── HIP STABILITY – LGMD priority ───────────────────────────────────
  {
    id: 'clamshell-supported',
    name: 'Side-Lying Clamshell',
    friendlyName: 'Gentle Shell Opener',
    category: 'hip_stability',
    subtypes: ['LGMD', 'DM1', 'DM2'],
    muscleGroups: ['glutes', 'hip_abductors'],
    isEccentric: false,
    tags: ['proximal', 'lower_body', 'supine', 'hip_stability'],
    intensityRange: [1, 7],
    defaultReps: 10,
    defaultSets: 2,
  },
  {
    id: 'hip-bridge-supported',
    name: 'Supported Hip Bridge',
    friendlyName: 'Gentle Bridge',
    category: 'hip_stability',
    subtypes: ['LGMD', 'DM1', 'DM2'],
    muscleGroups: ['glutes', 'hamstrings'],
    isEccentric: false,
    tags: ['proximal', 'lower_body', 'supine', 'hip_stability'],
    intensityRange: [1, 8],
    defaultReps: 8,
    defaultSets: 2,
  },
  {
    id: 'seated-hip-abduction',
    name: 'Seated Hip Abduction',
    friendlyName: 'Seated Butterfly',
    category: 'hip_stability',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2'],
    muscleGroups: ['hip_abductors'],
    isEccentric: false,
    tags: ['proximal', 'lower_body', 'seated', 'hip_stability'],
    intensityRange: [1, 6],
    defaultReps: 12,
    defaultSets: 2,
  },
  {
    id: 'standing-hip-abduction-supported',
    name: 'Supported Standing Hip Abduction',
    friendlyName: 'Side Star Lift',
    category: 'hip_stability',
    subtypes: ['LGMD'],
    muscleGroups: ['hip_abductors', 'glutes'],
    isEccentric: false,
    tags: ['proximal', 'lower_body', 'standing', 'hip_stability'],
    intensityRange: [1, 5],
    defaultReps: 8,
    defaultSets: 2,
  },

  // ── SCAPULAR / SHOULDER – FSHD (no elevation) ───────────────────────
  {
    id: 'scapular-retraction',
    name: 'Seated Scapular Retraction',
    friendlyName: 'Shoulder Hug',
    category: 'scapular_stability',
    subtypes: ['FSHD'],
    muscleGroups: ['rhomboids', 'mid_trapezius'],
    isEccentric: false,
    tags: ['scapular', 'upper_body', 'seated', 'no_elevation'],
    intensityRange: [1, 7],
    defaultReps: 10,
    defaultSets: 2,
  },
  {
    id: 'low-row-seated',
    name: 'Seated Low Row (band)',
    friendlyName: 'Gentle Row',
    category: 'scapular_stability',
    subtypes: ['FSHD', 'DM1', 'DM2'],
    muscleGroups: ['rhomboids', 'lats'],
    isEccentric: false,
    tags: ['scapular', 'upper_body', 'seated', 'no_elevation'],
    intensityRange: [1, 6],
    defaultReps: 10,
    defaultSets: 2,
  },
  {
    id: 'shoulder-elevation',  // intentionally listed – FSHD tag-excluded
    name: 'Shoulder Shrug',
    friendlyName: 'Shoulder Lift',
    category: 'shoulder_mobility',
    subtypes: ['DM1', 'DM2'],  // NOT FSHD – also caught by excludeTags
    muscleGroups: ['upper_trapezius'],
    isEccentric: false,
    tags: ['shoulder_elevation', 'upper_body', 'seated'],
    intensityRange: [1, 5],
    defaultReps: 8,
    defaultSets: 1,
  },

  // ── DISTAL / HANDS – DM priority ────────────────────────────────────
  {
    id: 'finger-extension-towel',
    name: 'Towel Finger Extension',
    friendlyName: 'Flower Bloom Hand',
    category: 'hand_function',
    subtypes: ['DM1', 'DM2'],
    muscleGroups: ['finger_extensors'],
    isEccentric: false,
    tags: ['distal', 'hands', 'seated'],
    intensityRange: [1, 6],
    defaultReps: 15,
    defaultSets: 2,
  },
  {
    id: 'wrist-flexion-active',
    name: 'Supported Wrist Curl',
    friendlyName: 'Gentle Wrist Wave',
    category: 'hand_function',
    subtypes: ['DM1', 'DM2'],
    muscleGroups: ['wrist_flexors'],
    isEccentric: false,
    tags: ['distal', 'hands', 'seated'],
    intensityRange: [1, 5],
    defaultReps: 12,
    defaultSets: 2,
  },
  {
    id: 'grip-release-soft',
    name: 'Soft Grip & Release',
    friendlyName: 'Cloud Squeeze',
    category: 'hand_function',
    subtypes: ['DM1', 'DM2'],
    muscleGroups: ['finger_flexors', 'finger_extensors'],
    isEccentric: false,
    tags: ['distal', 'hands', 'seated'],
    intensityRange: [1, 4],
    defaultReps: 20,
    defaultSets: 2,
  },

  // ── LOWER LEG / ANKLE ────────────────────────────────────────────────
  {
    id: 'ankle-dorsiflexion-seated',
    name: 'Seated Ankle Pump',
    friendlyName: 'Ankle Wave',
    category: 'ankle_mobility',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2'],
    muscleGroups: ['tibialis_anterior'],
    isEccentric: false,
    tags: ['distal', 'lower_leg', 'seated'],
    intensityRange: [1, 5],
    defaultReps: 15,
    defaultSets: 1,
  },

  // ── BREATHING / CORE ─────────────────────────────────────────────────
  {
    id: 'diaphragmatic-breathing',
    name: 'Diaphragmatic Breathing',
    friendlyName: 'Belly Breathing',
    category: 'respiratory',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2'],
    muscleGroups: ['diaphragm'],
    isEccentric: false,
    tags: ['breathing', 'supine', 'core'],
    intensityRange: [1, 10],
    defaultReps: 10,
    defaultSets: 1,
  },
  {
    id: 'supported-abdominal-brace',
    name: 'Supported Abdominal Brace',
    friendlyName: 'Core Candle',
    category: 'core_stability',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2'],
    muscleGroups: ['transverse_abdominis'],
    isEccentric: false,
    tags: ['core', 'seated', 'breathing'],
    intensityRange: [1, 7],
    defaultReps: 8,
    defaultSets: 2,
  },

  // ── ECCENTRIC EXAMPLES (ALWAYS HARD-BLOCKED) ─────────────────────────
  {
    id: 'eccentric-calf-raise',
    name: 'Eccentric Calf Lower',
    friendlyName: 'Slow Calf Lower',
    category: 'calf',
    subtypes: ['LGMD', 'FSHD', 'DM1', 'DM2'],
    muscleGroups: ['gastrocnemius'],
    isEccentric: true,  // ← HARD BLOCK
    tags: ['lower_body', 'standing', 'lower_leg'],
    intensityRange: [3, 10],
    defaultReps: 8,
    defaultSets: 3,
  },
  {
    id: 'nordic-hamstring',
    name: 'Nordic Hamstring Curl',
    friendlyName: 'Nordic Dip',
    category: 'hamstring',
    subtypes: ['LGMD'],
    muscleGroups: ['hamstrings'],
    isEccentric: true,  // ← HARD BLOCK
    tags: ['lower_body', 'prone'],
    intensityRange: [5, 10],
    defaultReps: 6,
    defaultSets: 3,
  },
];
