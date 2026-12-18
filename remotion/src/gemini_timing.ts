import raw from "./gemini_words.json";
import { SCENE_STARTS_G } from "./gemini_timing_cfg";

export const VOICE_DELAY_FRAMES = 9;

export type Cue = { frame: number; dur: number; text: string };

export const CUES: Cue[] = (raw as [number, number, string][]).map(([o, d, t]) => ({
  frame: Math.round(o * 30) + VOICE_DELAY_FRAMES,
  dur: Math.max(d * 30, 2),
  text: t,
}));

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");

export function cueFrame(text: string, occurrence = 1): number {
  const want = norm(text);
  let n = 0;
  for (const c of CUES) {
    if (norm(c.text) === want) {
      n++;
      if (n === occurrence) return c.frame;
    }
  }
  return 0;
}

export function cueEnd(text: string, occurrence = 1): number {
  const want = norm(text);
  let n = 0;
  for (const c of CUES) {
    if (norm(c.text) === want) {
      n++;
      if (n === occurrence) return c.frame + c.dur;
    }
  }
  return 0;
}

export const rel = (sceneIdx: number, globalFrame: number) => globalFrame - SCENE_STARTS_G[sceneIdx];
