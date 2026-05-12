// FLARE Node - Vault Items Constants

export const VAULT_ITEMS = [
  {
    id: 'frame_neon',
    name: 'Neon Frame',
    type: 'frame',
    price: 500,
    emoji: '🖼️',
    description: 'Glow like a legend.',
  },
  {
    id: 'theme_dark',
    name: 'Void Theme',
    type: 'theme',
    price: 1000,
    emoji: '🌑',
    description: 'Embrace the darkness.',
  },
  {
    id: 'title_sage',
    name: 'Title: Sage',
    type: 'title',
    price: 200,
    emoji: '📜',
    description: 'Show your wisdom.',
  },
  {
    id: 'skin_golden',
    name: 'Golden Dragon',
    type: 'skin',
    price: 2500,
    emoji: '🐉',
    description: 'The ultimate evolution.',
  },
] as const;

export type VaultItemId = (typeof VAULT_ITEMS)[number]['id'];
