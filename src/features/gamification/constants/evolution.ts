// FLARE Node - Evolution Stages Constants

export const EVOLUTION_STAGES = [
  { id: 'egg', label: 'Ancient Egg', emoji: '🥚', minXP: 0 },
  { id: 'baby', label: 'Hatchling', emoji: '🐣', minXP: 500 },
  { id: 'teen', label: 'Drake', emoji: '🐲', minXP: 1500 },
  { id: 'adult', label: 'Guardian', emoji: '🐉', minXP: 3000 },
  { id: 'legendary', label: 'Flare Sovereign', emoji: '✨', minXP: 5000 },
] as const;

export type EvolutionStageId = (typeof EVOLUTION_STAGES)[number]['id'];

export function getEvolutionStageByXP(xp: number) {
  return [...EVOLUTION_STAGES].reverse().find((s) => xp >= s.minXP) || EVOLUTION_STAGES[0];
}
