import { Palette } from '../core/constants.js';

/**
 * Metadata, atmospheric presets, and Phase 02 environment layouts
 * for the two playable levels.
 */
export const LEVELS = [
  {
    id: 'lantern_pier',
    index: 1,
    name: 'Lantern Pier',
    subtitle: 'Outer Cove Anchorage',
    description: 'Calibrate the bolometer along the quiet timber pier.',
    waterY: 470,
    moonX: 940,
    moonY: 155,
    skyTop: '#08111d',
    skyMid: '#12263a',
    skyHorizon: '#1e3f52',
    accentGlow: Palette.tealRune,
    secondaryGlow: Palette.amberLantern,
    chambers: [
      { x: 40, y: 310, width: 170, height: 170, archRadius: 85, depthColor: '#04080f' },
      { x: 1060, y: 330, width: 185, height: 155, archRadius: 90, depthColor: '#04080f' },
    ],
    platforms: [
      { x: 95, y: 455, width: 220, height: 34, mossColor: '#1f4e52' },
      { x: 375, y: 425, width: 175, height: 28, mossColor: '#215759' },
      { x: 615, y: 445, width: 210, height: 32, mossColor: '#1f4e52' },
      { x: 905, y: 415, width: 230, height: 36, mossColor: '#235c5c' },
    ],
    tidepools: [
      { x: 205, y: 457, width: 92, height: 12, glowColor: '#6fe7db' },
      { x: 715, y: 447, width: 104, height: 13, glowColor: '#6fe7db' },
    ],
    plants: [
      { x: 145, y: 456, count: 4, height: 42, color: '#58e2c9' },
      { x: 420, y: 426, count: 3, height: 36, color: '#6fe7db' },
      { x: 650, y: 446, count: 5, height: 46, color: '#58e2c9' },
      { x: 960, y: 416, count: 4, height: 40, color: '#7af0df' },
    ],
    crystals: [
      { x: 118, y: 455, scale: 1.0, color: '#6fe7db', shards: 3 },
      { x: 495, y: 425, scale: 0.85, color: '#f6b86a', shards: 2 },
      { x: 1035, y: 415, scale: 1.15, color: '#6fe7db', shards: 4 },
    ],
    nodes: [
      { id: 'eddy_west', x: 250, y: 432, radius: 18, detectionRange: 72, label: 'West Eddy' },
      { id: 'eddy_east', x: 765, y: 422, radius: 18, detectionRange: 72, label: 'East Eddy' },
    ],
    heatSources: [
      { id: 'vent_west', x: 115, y: 385, intensity: 0.85, detectionRange: 260, label: 'Thermal Vent I' },
      { id: 'vent_east', x: 1145, y: 395, intensity: 1.0, detectionRange: 260, label: 'Thermal Vent II' },
    ],
  },
  {
    id: 'sunken_observatory',
    index: 2,
    name: 'Sunken Observatory',
    subtitle: 'Inner Tide Basin',
    description: 'Trace thermal echoes beneath the flooded astrolabe.',
    waterY: 450,
    moonX: 340,
    moonY: 145,
    skyTop: '#060c18',
    skyMid: '#15203b',
    skyHorizon: '#233b56',
    accentGlow: Palette.amberLantern,
    secondaryGlow: '#8b7dff',
    chambers: [
      { x: 25, y: 270, width: 200, height: 195, archRadius: 100, depthColor: '#03060c' },
      { x: 520, y: 315, width: 240, height: 150, archRadius: 115, depthColor: '#040812' },
      { x: 1045, y: 290, width: 200, height: 175, archRadius: 95, depthColor: '#03060c' },
    ],
    platforms: [
      { x: 70, y: 438, width: 210, height: 34, mossColor: '#283f59' },
      { x: 340, y: 398, width: 190, height: 28, mossColor: '#2e4966' },
      { x: 590, y: 426, width: 225, height: 32, mossColor: '#283f59' },
      { x: 880, y: 388, width: 250, height: 36, mossColor: '#314f6e' },
    ],
    tidepools: [
      { x: 165, y: 440, width: 96, height: 12, glowColor: '#f6b86a' },
      { x: 675, y: 428, width: 110, height: 13, glowColor: '#8b7dff' },
      { x: 985, y: 390, width: 90, height: 12, glowColor: '#f6b86a' },
    ],
    plants: [
      { x: 110, y: 439, count: 4, height: 44, color: '#8b7dff' },
      { x: 395, y: 399, count: 3, height: 38, color: '#f6b86a' },
      { x: 630, y: 427, count: 5, height: 48, color: '#8b7dff' },
      { x: 925, y: 389, count: 4, height: 42, color: '#f6b86a' },
    ],
    crystals: [
      { x: 245, y: 438, scale: 1.05, color: '#f6b86a', shards: 3 },
      { x: 470, y: 398, scale: 0.9, color: '#8b7dff', shards: 3 },
      { x: 780, y: 426, scale: 1.15, color: '#f6b86a', shards: 4 },
      { x: 1085, y: 388, scale: 1.2, color: '#8b7dff', shards: 4 },
    ],
    nodes: [
      { id: 'basin_alpha', x: 215, y: 414, radius: 18, detectionRange: 76, label: 'Alpha Basin' },
      { id: 'basin_beta', x: 730, y: 402, radius: 18, detectionRange: 76, label: 'Beta Basin' },
    ],
    heatSources: [
      { id: 'core_west', x: 110, y: 355, intensity: 0.9, detectionRange: 270, label: 'Chamber Core I' },
      { id: 'core_mid', x: 640, y: 375, intensity: 1.0, detectionRange: 270, label: 'Chamber Core II' },
      { id: 'core_east', x: 1135, y: 365, intensity: 0.95, detectionRange: 270, label: 'Chamber Core III' },
    ],
  },
];
