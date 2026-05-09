// FLARE Node - XP Formula and Difficulty Constants
// Based on spec v3.0

export const DIFFICULTY_XP_TABLE = {
  E: { xp: 50, coins: 10, label: 'Easy' },
  D: { xp: 100, coins: 20, label: 'D' },
  C: { xp: 200, coins: 35, label: 'C' },
  B: { xp: 350, coins: 55, label: 'B' },
  A: { xp: 500, coins: 80, label: 'A' },
  S: { xp: 750, coins: 120, label: 'Legendary' },
} as const;

export type DifficultyLevel = keyof typeof DIFFICULTY_XP_TABLE;

export function getRewardsByDifficulty(difficulty: DifficultyLevel) {
  return DIFFICULTY_XP_TABLE[difficulty] || DIFFICULTY_XP_TABLE.C;
}

// Gamification scoring formula
export function calculateQuestXP(baseScore: number): { xpEarned: number; coinsEarned: number } {
  let xpEarned = baseScore;
  let coinsEarned = Math.floor(baseScore / 2); // 0-50 based on 0-100 score
  
  // On-Time Bonus (assuming all are on time for demo)
  if (baseScore >= 40) xpEarned += 150;
  
  // Perfect Score Bonus
  if (baseScore === 100) {
    xpEarned += 25;
    coinsEarned += 25;
  }

  // Cap XP at 285 per quest as per the rules
  xpEarned = Math.min(xpEarned, 285);
  
  return { xpEarned, coinsEarned };
}
