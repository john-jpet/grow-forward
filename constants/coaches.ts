import type { CoachCharacter } from '@/types';

/**
 * Available coach characters.
 * Keep descriptions warm and non-clinical.
 * accentColor is used for UI highlights and coach animation tints.
 */
export const COACHES: CoachCharacter[] = [
  {
    id:          'sprout',
    name:        'Sprout',
    emoji:       '🌱',
    description: 'Calm and encouraging. Celebrates every small step.',
    accentColor: '#4CAF50',
  },
  {
    id:          'sunny',
    name:        'Sunny',
    emoji:       '🌻',
    description: 'Bright and cheerful. Loves a good deep breath.',
    accentColor: '#FFC107',
  },
  {
    id:          'river',
    name:        'River',
    emoji:       '🌊',
    description: 'Steady and flowing. Helps you find your rhythm.',
    accentColor: '#29B6F6',
  },
  {
    id:          'moss',
    name:        'Moss',
    emoji:       '🍃',
    description: 'Quiet and grounded. Always patient, never rushes.',
    accentColor: '#66BB6A',
  },
];

export const DEFAULT_COACH_ID = 'sprout';

export function getCoach(id: string): CoachCharacter {
  return COACHES.find(c => c.id === id) ?? COACHES[0];
}
