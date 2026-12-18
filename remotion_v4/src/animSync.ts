import wordTimings from './data/wordTimings.json';

export interface WordCue {
  sceneId: string;
  word: string;
  start: number;
  end: number;
}

export const normalizeWord = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

export const sceneCues = (sceneId?: string): WordCue[] => {
  if (!sceneId) return [];
  return (wordTimings as WordCue[]).filter((w) => w.sceneId === sceneId);
};

export const cueLocalFrame = (cue: WordCue, startSec: number, fps: number) =>
  Math.round(cue.start * fps) - Math.round(startSec * fps);

export const findCue = (cues: WordCue[], keyword?: string): WordCue | undefined => {
  if (!keyword) return undefined;
  const k = normalizeWord(keyword);
  return cues.find((c) => normalizeWord(c.word) === k);
};
