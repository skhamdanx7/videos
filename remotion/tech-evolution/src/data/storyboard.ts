export const VIDEO_CONFIG = {
  id: 'TechEvolution',
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 900,
};

export const THEME = {
  bg: '#05080F',
  bgDeep: '#091224',
  surface: 'rgba(13, 21, 38, 0.72)',
  border: 'rgba(148, 163, 184, 0.22)',
  borderAccent: 'rgba(56, 189, 248, 0.55)',
  text: '#F8FAFC',
  muted: '#94A3B8',
  accent: '#38BDF8',
  accentBright: '#7DD3FC',
  accentAmber: '#F59E0B',
};

export interface SceneSlot {
  id: string;
  startSec: number;
  endSec: number;
  eraTag: string;
  sfx: 'sfx_impact.wav' | 'sfx_whip.wav' | 'sfx_swell.wav' | 'sfx_chime.wav';
}

export const SCENES: SceneSlot[] = [
  { id: 'hook', startSec: 0.0, endSec: 3.8, eraTag: 'ERA // 01', sfx: 'sfx_impact.wav' },
  { id: 'timeline', startSec: 3.8, endSec: 8.4, eraTag: 'ERA // 1440-1760', sfx: 'sfx_whip.wav' },
  { id: 'graph', startSec: 8.4, endSec: 13.0, eraTag: 'SCALE // 10^6x', sfx: 'sfx_swell.wav' },
  { id: 'exploded', startSec: 13.0, endSec: 17.6, eraTag: 'STACK // 3D', sfx: 'sfx_whip.wav' },
  { id: 'bars', startSec: 17.6, endSec: 22.0, eraTag: 'SPEED // 100M', sfx: 'sfx_whip.wav' },
  { id: 'neural', startSec: 22.0, endSec: 26.2, eraTag: 'NET // LIVE', sfx: 'sfx_chime.wav' },
  { id: 'outro', startSec: 26.2, endSec: 30.0, eraTag: 'NOW // 2026', sfx: 'sfx_impact.wav' },
];
