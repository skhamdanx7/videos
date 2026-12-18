import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Brain, Code2, FlaskConical, Globe, Laptop, Search, Smartphone, Sparkles } from 'lucide-react';
import brandKit from '../data/brandKit.json';

const SPRING_CFG = { damping: 200, mass: 0.9 };
const ENTRANCE_FRAMES = 9;

const enter = (
  frame: number,
  fps: number,
  delay = 0,
  config = SPRING_CFG,
  durationInFrames = ENTRANCE_FRAMES,
) => spring({ frame: Math.max(0, frame - delay), fps, config, durationInFrames });

const HighlightHeadline: React.FC<{
  text: string;
  highlight?: string;
  fontSize?: number;
}> = ({ text, highlight, fontSize = 86 }) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        fontFamily: `'${brandKit.fonts.heading}', serif`,
        fontSize,
        fontWeight: 700,
        lineHeight: 1.08,
        letterSpacing: '-0.02em',
        color: brandKit.colors.textPrimary,
      }}
    >
      {words.map((w, i) => {
        const clean = w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const isMatch = highlight && clean === highlight.toLowerCase();
        return (
          <span
            key={i}
            style={{
              color: isMatch ? brandKit.colors.accent : brandKit.colors.textPrimary,
              marginRight: '0.24em',
              display: 'inline-block',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Eyebrow: React.FC<{ text?: string; progress: number }> = ({ text, progress }) => {
  if (!text) return null;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 20px',
        borderRadius: 999,
        backgroundColor: brandKit.colors.accentSoft,
        border: `1px solid ${brandKit.colors.cardBorder}`,
        fontFamily: `'${brandKit.fonts.mono}', monospace`,
        fontSize: 22,
        fontWeight: 600,
        letterSpacing: '0.16em',
        color: brandKit.colors.accent,
        marginBottom: 28,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [12, 0])}px)`,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: brandKit.colors.accent,
        }}
      />
      {text}
    </div>
  );
};

const IconByName: React.FC<{ name: string }> = ({ name }) => {
  const props = { size: 34, color: brandKit.colors.accent, strokeWidth: 2 };
  switch (name) {
    case 'code': return <Code2 {...props} />;
    case 'search': return <Search {...props} />;
    case 'flask': return <FlaskConical {...props} />;
    case 'brain': return <Brain {...props} />;
    case 'globe': return <Globe {...props} />;
    case 'smartphone': return <Smartphone {...props} />;
    case 'laptop': return <Laptop {...props} />;
    default: return <Sparkles {...props} />;
  }
};

export const HeroText: React.FC<{ props: any }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = enter(frame, fps);
  const p2 = enter(frame, fps, 4);
  const p3 = enter(frame, fps, 9);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%' }}>
      <Eyebrow progress={p1} text={props.eyebrow} />
      <div
        style={{
          opacity: p2,
          transform: `translateY(${interpolate(p2, [0, 1], [24, 0])}px)`,
        }}
      >
        <HighlightHeadline fontSize={94} highlight={props.highlightWord} text={props.headline} />
      </div>
      <div
        style={{
          width: interpolate(p2, [0, 1], [0, 160]),
          height: 3,
          backgroundColor: brandKit.colors.accent,
          marginTop: 30,
          marginBottom: 28,
        }}
      />
      {props.subtext && (
        <div
          style={{
            fontFamily: `'${brandKit.fonts.body}', sans-serif`,
            fontSize: 36,
            lineHeight: 1.42,
            color: brandKit.colors.textMuted,
            opacity: p3,
            transform: `translateY(${interpolate(p3, [0, 1], [16, 0])}px)`,
            maxWidth: 780,
          }}
        >
          {props.subtext}
        </div>
      )}
    </div>
  );
};

export const QuoteCard: React.FC<{ props: any }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardP = enter(frame, fps);
  const textP = enter(frame, fps, 5);

  return (
    <div style={{ width: '100%' }}>
      <Eyebrow progress={cardP} text={props.eyebrow} />
      <div
        style={{
          backgroundColor: brandKit.colors.cardSurface,
          border: `1px solid ${brandKit.colors.cardBorder}`,
          borderLeft: `6px solid ${brandKit.colors.accent}`,
          borderRadius: 28,
          padding: '52px 46px',
          backdropFilter: 'blur(16px)',
          opacity: cardP,
          transform: `scale(${interpolate(cardP, [0, 1], [0.97, 1])}) translateY(${interpolate(cardP, [0, 1], [20, 0])}px)`,
          boxShadow: '0 24px 70px rgba(0,0,0,0.48)',
        }}
      >
        <div
          style={{
            fontFamily: `'${brandKit.fonts.heading}', serif`,
            fontSize: 78,
            color: brandKit.colors.accent,
            lineHeight: 0.7,
            marginBottom: 24,
          }}
        >
          “
        </div>
        <HighlightHeadline fontSize={78} highlight={props.highlightWord} text={props.headline} />
        {props.subtext && (
          <div
            style={{
              marginTop: 28,
              fontFamily: `'${brandKit.fonts.body}', sans-serif`,
              fontSize: 33,
              lineHeight: 1.45,
              color: brandKit.colors.textMuted,
              opacity: textP,
            }}
          >
            {props.subtext}
          </div>
        )}
      </div>
    </div>
  );
};

export const IconCallout: React.FC<{ props: any }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headP = enter(frame, fps);

  return (
    <div style={{ width: '100%' }}>
      <Eyebrow progress={headP} text={props.eyebrow} />
      <div
        style={{
          opacity: headP,
          transform: `translateY(${interpolate(headP, [0, 1], [20, 0])}px)`,
          marginBottom: 38,
        }}
      >
        <HighlightHeadline fontSize={76} highlight={props.highlightWord} text={props.headline} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {(props.items || []).map((item: any, idx: number) => {
          const itemDelays = [5, 9, 14, 19];
          const itemP = enter(frame, fps, itemDelays[idx] ?? 19 + idx * 3);
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '26px 32px',
                borderRadius: 22,
                backgroundColor: brandKit.colors.cardSurface,
                border: `1px solid ${brandKit.colors.cardBorder}`,
                opacity: itemP,
                transform: `translateX(${interpolate(itemP, [0, 1], [-24, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  backgroundColor: brandKit.colors.accentSoft,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconByName name={item.icon} />
              </div>
              <div
                style={{
                  fontFamily: `'${brandKit.fonts.body}', sans-serif`,
                  fontSize: 34,
                  fontWeight: 600,
                  color: brandKit.colors.textPrimary,
                }}
              >
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const StatCard: React.FC<{ props: any }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame, fps);
  const countP = interpolate(frame, [4, 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const statStart = (props.statStart ?? 0) as number;
  const statEnd = (props.statEnd ?? 1) as number;
  const val: number = statStart + countP * (statEnd - statStart);
  const formatted = (props.statDecimals ?? 0) > 0 ? val.toFixed(props.statDecimals) : Math.round(val).toString();

  return (
    <div style={{ width: '100%' }}>
      <Eyebrow progress={p} text={props.eyebrow} />
      <div
        style={{
          backgroundColor: brandKit.colors.cardSurface,
          border: `1px solid ${brandKit.colors.cardBorder}`,
          borderRadius: 30,
          padding: '54px 48px',
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
          boxShadow: '0 24px 70px rgba(0,0,0,0.45)',
        }}
      >
        <div
          style={{
            fontFamily: `'${brandKit.fonts.mono}', monospace`,
            fontSize: 168,
            fontWeight: 700,
            lineHeight: 0.95,
            color: brandKit.colors.accent,
            marginBottom: 22,
          }}
        >
          {formatted}
          {props.statSuffix || ''}
        </div>
        <HighlightHeadline fontSize={64} highlight={props.highlightWord} text={props.headline} />
        {props.subtext && (
          <div
            style={{
              marginTop: 22,
              fontFamily: `'${brandKit.fonts.body}', sans-serif`,
              fontSize: 32,
              lineHeight: 1.4,
              color: brandKit.colors.textMuted,
            }}
          >
            {props.subtext}
          </div>
        )}
      </div>
    </div>
  );
};

export const ComparisonCard: React.FC<{ props: any }> = ({ props }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headP = enter(frame, fps);

  return (
    <div style={{ width: '100%' }}>
      <Eyebrow progress={headP} text={props.eyebrow} />
      <div
        style={{
          opacity: headP,
          transform: `translateY(${interpolate(headP, [0, 1], [20, 0])}px)`,
          marginBottom: 34,
        }}
      >
        <HighlightHeadline fontSize={74} highlight={props.highlightWord} text={props.headline} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {(props.rows || []).map((row: any, idx: number) => {
          const isActive = Boolean(row.active);
          const rowDelays = [5, 10, 16];
          const delay = rowDelays[idx] ?? 16 + idx * 3;
          const rp = isActive
            ? enter(frame, fps, delay, { damping: 14, mass: 0.8 }, 14)
            : enter(frame, fps, delay);
          return (
            <div
              key={idx}
              style={{
                padding: '28px 34px',
                borderRadius: 24,
                backgroundColor: isActive ? 'rgba(245, 158, 11, 0.14)' : brandKit.colors.cardSurface,
                border: isActive
                  ? `2px solid ${brandKit.colors.accent}`
                  : `1px solid ${brandKit.colors.cardBorder}`,
                opacity: rp,
                transform: `translateY(${interpolate(rp, [0, 1], [20, 0])}px) scale(${isActive ? interpolate(rp, [0, 1], [0.96, 1.02]) : 1})`,
              }}
            >
              <div
                style={{
                  fontFamily: `'${brandKit.fonts.mono}', monospace`,
                  fontSize: 20,
                  letterSpacing: '0.14em',
                  color: isActive ? brandKit.colors.accent : brandKit.colors.textMuted,
                  marginBottom: 8,
                  fontWeight: 700,
                }}
              >
                {row.badge}
              </div>
              <div
                style={{
                  fontFamily: `'${brandKit.fonts.body}', sans-serif`,
                  fontSize: 38,
                  fontWeight: 700,
                  color: brandKit.colors.textPrimary,
                  marginBottom: 6,
                }}
              >
                {row.title}
              </div>
              <div
                style={{
                  fontFamily: `'${brandKit.fonts.body}', sans-serif`,
                  fontSize: 27,
                  color: brandKit.colors.textMuted,
                }}
              >
                {row.desc}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
