import { Palette } from '../core/constants.js';

/**
 * Metadata and atmospheric presets for the two playable levels.
 * Gameplay entities and bolometer targets will attach here in Phase 02+.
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
  },
];
