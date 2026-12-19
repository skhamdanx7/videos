import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { loadFont as loadDisplay } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as loadBody } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { THEME } from '../data/storyboard';

const { fontFamily: displayFont } = loadDisplay();
const { fontFamily: bodyFont } = loadBody();
const { fontFamily: monoFont } = loadMono();

export const FONTS = {
  display: displayFont,
  body: bodyFont,
  mono: monoFont,
};

export const PRO_SPRING = { damping: 16, stiffness: 165, mass: 0.8 };
export const CALM_SPRING = { damping: 19, stiffness: 120, mass: 0.9 };

export const CinematicBackdrop: React.FC<{ eraTag: string }> = ({ eraTag }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const gridScroll = (frame * 2.6) % 90;
  const glowX = 50 + Math.sin(frame / 45) * 18;
  const glowY = 28 + Math.cos(frame / 55) * 10;
  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const particles = React.useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: ((i * 137.5) % 96) + 2,
        y: ((i * 73.1) % 92) + 4,
        size: 2.5 + (i % 4) * 1.4,
        speed: 0.35 + (i % 5) * 0.16,
        alpha: 0.18 + (i % 4) * 0.12,
      })),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: -120,
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(56,189,248,0.22) 0%, rgba(14,35,72,0.16) 36%, rgba(5,8,15,0) 70%)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: '-30%',
          right: '-30%',
          bottom: '-18%',
          height: '58%',
          perspective: 750,
          opacity: 0.32,
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 92%)',
          WebkitMaskImage:
            'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 92%)',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '160%',
            transform: 'rotateX(68deg)',
            backgroundImage: `linear-gradient(to right, rgba(56,189,248,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.28) 1px, transparent 1px)`,
            backgroundSize: '90px 90px',
            backgroundPosition: `0px ${gridScroll}px`,
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '216px 100%',
        }}
      />

      {particles.map((p, idx) => {
        const yPos = (p.y - frame * p.speed * 0.12 + 120) % 105;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${yPos}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: idx % 3 === 0 ? THEME.accentBright : '#FFFFFF',
              opacity: p.alpha,
              boxShadow: `0 0 ${p.size * 3}px rgba(56,189,248,0.6)`,
            }}
          />
        );
      })}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(2,4,9,0.78) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 175,
          left: 84,
          right: 150,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: FONTS.mono,
          fontSize: 20,
          letterSpacing: '0.16em',
          color: THEME.muted,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: THEME.accent,
              boxShadow: `0 0 12px ${THEME.accent}`,
            }}
          />
          <span>{eraTag}</span>
        </div>
        <span>{String(Math.floor(frame / 30)).padStart(2, '0')}S // 30S</span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 220,
          left: 84,
          right: 150,
          height: 2,
          backgroundColor: 'rgba(148,163,184,0.18)',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${THEME.accent}, #FFFFFF)`,
            boxShadow: `0 0 14px ${THEME.accent}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const SceneTransitionWrap: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: PRO_SPRING,
  });

  const exitFrames = 9;
  const exitProgress = interpolate(
    frame,
    [durationInFrames - exitFrames, durationInFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    }
  );

  const scale =
    interpolate(enter, [0, 1], [0.92, 1]) +
    interpolate(exitProgress, [0, 1], [0, 0.06]);
  const translateY =
    interpolate(enter, [0, 1], [44, 0]) -
    interpolate(exitProgress, [0, 1], [0, 48]);
  const blurPx =
    interpolate(enter, [0, 1], [10, 0]) +
    interpolate(exitProgress, [0, 1], [0, 12]);
  const opacity =
    interpolate(enter, [0, 0.65], [0, 1], { extrapolateRight: 'clamp' }) *
    interpolate(exitProgress, [0, 1], [1, 0]);

  return (
    <AbsoluteFill
      style={{
        paddingTop: 265,
        paddingBottom: 510,
        paddingLeft: 84,
        paddingRight: 145,
        justifyContent: 'center',
        transform: `translateY(${translateY}px) scale(${scale})`,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        opacity,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const MaskedKineticText: React.FC<{
  text: string;
  highlight?: string;
  size?: number;
  delay?: number;
  align?: 'left' | 'center';
}> = ({ text, highlight, size = 82, delay = 0, align = 'left' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        columnGap: size * 0.24,
        rowGap: size * 0.08,
        fontFamily: FONTS.display,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.06,
        letterSpacing: '-0.035em',
        color: THEME.text,
      }}
    >
      {words.map((word, idx) => {
        const clean = word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const isHit = highlight && clean === highlight.toLowerCase();
        const wordStart = delay + idx * 3;
        const p = spring({
          frame: frame - wordStart,
          fps,
          config: PRO_SPRING,
        });

        const y = interpolate(p, [0, 1], [size * 1.15, 0]);
        const op = interpolate(p, [0, 0.6], [0, 1], { extrapolateRight: 'clamp' });
        const sweep = interpolate(frame, [wordStart + 6, wordStart + 20], [100, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });

        return (
          <span
            key={idx}
            style={{
              overflow: 'hidden',
              display: 'inline-block',
              paddingBottom: 6,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                position: 'relative',
                transform: `translateY(${y}px)`,
                opacity: op,
                color: isHit ? '#03131E' : THEME.text,
                padding: isHit ? '0 14px' : '0',
                zIndex: 1,
              }}
            >
              {isHit && (
                <span
                  style={{
                    position: 'absolute',
                    inset: '4px 0px',
                    background: `linear-gradient(90deg, ${THEME.accent}, #E0F2FE)`,
                    borderRadius: 12,
                    zIndex: -1,
                    clipPath: `inset(0 ${sweep}% 0 0)`,
                  }}
                />
              )}
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const GLYPHS = '01#X/>%$+=*';
export const ScrambleReveal: React.FC<{
  text: string;
  startFrame?: number;
  duration?: number;
  color?: string;
}> = ({ text, startFrame = 0, duration = 18, color = THEME.accent }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lockedCount = Math.floor(progress * text.length);

  const rendered = text
    .split('')
    .map((ch, i) => {
      if (ch === ' ') return ' ';
      if (i < lockedCount) return ch;
      if (frame < startFrame) return '';
      return GLYPHS[(frame * 3 + i * 7) % GLYPHS.length];
    })
    .join('');

  return (
    <div
      style={{
        fontFamily: FONTS.mono,
        fontSize: 23,
        fontWeight: 600,
        letterSpacing: '0.2em',
        color,
        textTransform: 'uppercase',
      }}
    >
      {rendered}
    </div>
  );
};

export const SpecularGlassCard: React.FC<{
  children: React.ReactNode;
  delay?: number;
  accentBorder?: boolean;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, accentBorder = false, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame: frame - delay, fps, config: PRO_SPRING });
  const scale = interpolate(enter, [0, 1], [0.94, 1]);
  const y = interpolate(enter, [0, 1], [24, 0]);
  const sweepX = interpolate(frame, [delay + 8, delay + 38], [-120, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: THEME.surface,
        border: `1.5px solid ${accentBorder ? THEME.borderAccent : THEME.border}`,
        borderRadius: 24,
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        boxShadow: accentBorder
          ? '0 24px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.22)'
          : '0 18px 44px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.12)',
        transform: `translateY(${y}px) scale(${scale})`,
        opacity: interpolate(enter, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-40%',
          bottom: '-40%',
          left: `${sweepX}%`,
          width: '32%',
          background:
            'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
          transform: 'rotate(22deg)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
};

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export const ProKineticCaptions: React.FC<{ words: WordTiming[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = frame / fps;

  const chunkSize = 4;
  const activeIdx = words.findIndex((w) => now >= w.start && now <= w.end + 0.14);
  if (activeIdx === -1) return null;

  const chunkStart = Math.floor(activeIdx / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 355,
        left: 80,
        right: 140,
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 12,
        zIndex: 40,
      }}
    >
      {chunk.map((item, i) => {
        const isCurrent = chunkStart + i === activeIdx;
        const wordFrame = Math.max(0, Math.round((now - item.start) * fps));
        const pop = isCurrent
          ? spring({ frame: wordFrame, fps, config: { damping: 14, stiffness: 260, mass: 0.5 } })
          : 0;
        const scale = isCurrent ? interpolate(pop, [0, 1], [0.95, 1.1]) : 1;

        return (
          <span
            key={`${item.word}-${chunkStart + i}`}
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: '-0.02em',
              padding: '6px 16px',
              borderRadius: 14,
              color: isCurrent ? '#03131E' : '#E2E8F0',
              backgroundColor: isCurrent ? THEME.accent : 'rgba(7, 12, 24, 0.72)',
              border: isCurrent
                ? '1px solid rgba(255,255,255,0.45)'
                : '1px solid rgba(148,163,184,0.2)',
              transform: `scale(${scale})`,
              boxShadow: isCurrent ? `0 8px 26px rgba(56,189,248,0.45)` : 'none',
            }}
          >
            {item.word}
          </span>
        );
      })}
    </div>
  );
};
