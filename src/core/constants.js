export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;
export const ASPECT_RATIO = LOGICAL_WIDTH / LOGICAL_HEIGHT;

export const MAX_DT = 0.05; // Clamp delta time to 50ms to prevent physics/animation spikes

export const GameState = Object.freeze({
  BOOT: 'BOOT',
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
});

export const Palette = Object.freeze({
  skyTop: '#08111d',
  skyMid: '#12263a',
  skyHorizon: '#1e3f52',
  moonGlow: '#d7f4ee',
  waterDeep: '#091826',
  waterSurface: '#133145',
  waterShimmer: 'rgba(130, 232, 218, 0.22)',
  cliffFar: '#0e1d2b',
  cliffNear: '#09131d',
  amberLantern: '#f6b86a',
  tealRune: '#6fe7db',
  textPrimary: '#eaf4f6',
  textMuted: '#8da9b8',
});
