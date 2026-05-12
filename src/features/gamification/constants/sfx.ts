// FLARE Node - Sound Effects Constants

export const SFX = {
  MESSAGE: 'https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3',
  COIN: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
  SUCCESS: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
  EQUIP: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  PURCHASE: 'https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3',
  CLICK: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
} as const;

export function playSound(url: string) {
  try {
    const audio = new Audio(url);
    audio.volume = 0.3;
    audio.play().catch(() => {}); // Handle browser autoplay restrictions
  } catch (e) {
    console.warn('Audio playback failed', e);
  }
}
