// FLARE Node - Rank System Constants
// Based on spec v3.0 - 7 threshold peringkat

export const RANKS = {
  COAL: { label: 'Coal', color: '#6B7280', threshold: 0, emoji: '🌑' },
  IRON: { label: 'Iron', color: '#9CA3AF', threshold: 500, emoji: '⚔️' },
  GOLD: { label: 'Gold', color: '#F59E0B', threshold: 1500, emoji: '🏆' },
  EMERALD: { label: 'Emerald', color: '#10B981', threshold: 3000, emoji: '💚' },
  DIAMOND: { label: 'Diamond', color: '#38BDF8', threshold: 4500, emoji: '💎' },
  NETHERITE: { label: 'Netherite', color: '#8B5CF6', threshold: 6000, emoji: '👑' },
} as const;

// New ranks based on spec v3.0 - to be migrated
export const RANKS_V3 = [
  { id: 'novice', label: 'Novice Adventurer', minXP: 0 },
  { id: 'apprentice', label: 'Apprentice', minXP: 500 },
  { id: 'journeyman', label: 'Journeyman', minXP: 1500 },
  { id: 'adept', label: 'Adept', minXP: 3000 },
  { id: 'expert', label: 'Expert', minXP: 5500 },
  { id: 'master', label: 'Master', minXP: 8500 },
  { id: 'legend', label: 'Flare Legend', minXP: 13000 },
] as const;

export type RankId = keyof typeof RANKS;
export type RankV3Id = (typeof RANKS_V3)[number]['id'];

export function getRankByXP(xp: number): {
  rank: string;
  next: string | null;
  min: number;
  max?: number;
} {
  if (xp >= 6000) return { rank: 'NETHERITE', next: null, min: 6000 };
  if (xp >= 4500) return { rank: 'DIAMOND', next: 'NETHERITE', min: 4500, max: 6000 };
  if (xp >= 3000) return { rank: 'EMERALD', next: 'DIAMOND', min: 3000, max: 4500 };
  if (xp >= 1500) return { rank: 'GOLD', next: 'EMERALD', min: 1500, max: 3000 };
  if (xp >= 500) return { rank: 'IRON', next: 'GOLD', min: 500, max: 1500 };
  return { rank: 'COAL', next: 'IRON', min: 0, max: 500 };
}
