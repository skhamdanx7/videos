import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { interpolate, spring } from 'remotion';
import brandKit from '../data/brandKit.json';
import wordTimings from '../data/wordTimings.json';

interface WordEntry {
  sceneId: string;
  word: string;
  start: number;
  end: number;
}

const CHUNK_SIZE = 4;

export const KineticCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = frame / fps;

  const words = wordTimings as WordEntry[];
  const activeIdx = words.findIndex((w, idx) => {
    const nextStart = words[idx + 1]?.start ?? w.end + 0.4;
    return now >= w.start && now < Math.max(w.end, nextStart);
  });

  if (activeIdx === -1) return null;

  const chunkStart = Math.floor(activeIdx / CHUNK_SIZE) * CHUNK_SIZE;
  const visible = words.slice(chunkStart, chunkStart + CHUNK_SIZE);
  const chunkWord = words[chunkStart];
  const chunkIn = spring({
    frame: Math.max(0, (now - chunkWord.start) * fps),
    fps,
    config: { damping: 200, mass: 0.9 },
    durationInFrames: 4,
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: brandKit.safeZone.left,
        right: brandKit.safeZone.right,
        bottom: brandKit.safeZone.bottom - 140,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(13, 11, 10, 0.78)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          borderRadius: 20,
          padding: '16px 28px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '10px 14px',
          boxShadow: '0 14px 40px rgba(0,0,0,0.55)',
          opacity: chunkIn,
          transform: `translateY(${interpolate(chunkIn, [0, 1], [8, 0])}px)`,
        }}
      >
        {visible.map((w, i) => {
          const globalIdx = chunkStart + i;
          const isCurrent = globalIdx === activeIdx;
          const popP = isCurrent
            ? spring({
                frame: Math.max(0, (now - w.start) * fps),
                fps,
                config: { damping: 200, mass: 0.9 },
                durationInFrames: 4,
              })
            : 1;
          return (
            <span
              key={`${globalIdx}-${w.word}`}
              style={{
                fontFamily: `'${brandKit.fonts.body}', sans-serif`,
                fontSize: 38,
                fontWeight: isCurrent ? 800 : 600,
                color: isCurrent ? brandKit.colors.accent : brandKit.colors.textPrimary,
                transform: isCurrent ? `scale(${interpolate(popP, [0, 1], [0.82, 1.08])})` : 'scale(1)',
                display: 'inline-block',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
