// FLARE Node - Mascot/Character Constants

export const CHARACTERS = [
  { id: 'dragon', name: 'Flare Dragon', emoji: '🐉', description: 'Powerful and wise.' },
  { id: 'bear', name: 'Iron Bear', emoji: '🐻', description: 'Strong and resilient.' },
  { id: 'fox', name: 'Cunning Fox', emoji: '🦊', description: 'Quick and clever.' },
  { id: 'robot', name: 'Cyber Bot', emoji: '🤖', description: 'Logical and precise.' },
] as const;

export const MASCOT_COLORS = [
  { name: 'Violet', value: 'from-violet-500 to-sky-400' },
  { name: 'Emerald', value: 'from-emerald-500 to-teal-400' },
  { name: 'Amber', value: 'from-amber-500 to-orange-400' },
  { name: 'Rose', value: 'from-rose-500 to-pink-400' },
  { name: 'Cyan', value: 'from-cyan-500 to-blue-400' },
] as const;

export type CharacterId = (typeof CHARACTERS)[number]['id'];
export type MascotColorValue = (typeof MASCOT_COLORS)[number]['value'];

export function getCharacterById(id: string | undefined) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

export function getMascotColorByValue(value: string | undefined) {
  return MASCOT_COLORS.find((c) => c.value === value) || MASCOT_COLORS[0];
}
