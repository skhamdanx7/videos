import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../data/storyboard';
import {
  FONTS,
  MaskedKineticText,
  PRO_SPRING,
  ScrambleReveal,
  SpecularGlassCard,
} from './MotionFX';

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const yearVal = Math.round(
    interpolate(frame, [4, 72], [1440, 2026], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.exp),
    })
  );
  const ringRot = frame * 1.1;
  const pulse = 1 + Math.sin(frame / 8) * 0.045;
  const ringDraw = interpolate(frame, [0, 34], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
      <ScrambleReveal text="HUMAN PROGRESS // REPLAY" startFrame={2} duration={18} />

      <MaskedKineticText text="Technology Never Walks." size={82} delay={4} />
      <MaskedKineticText text="It Leaps." highlight="Leaps" size={108} delay={16} />

      <div
        style={{
          position: 'relative',
          height: 360,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 14,
        }}
      >
        <svg width={360} height={360} viewBox="0 0 360 360" style={{ overflow: 'visible' }}>
          <circle
            cx={180}
            cy={180}
            r={150}
            fill="none"
            stroke="rgba(56,189,248,0.18)"
            strokeWidth={2}
            strokeDasharray="10 14"
            transform={`rotate(${ringRot} 180 180)`}
          />
          <circle
            cx={180}
            cy={180}
            r={118}
            fill="none"
            stroke={THEME.accent}
            strokeWidth={4}
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={ringDraw}
            strokeLinecap="round"
            transform={`rotate(-90 180 180)`}
          />
          <circle
            cx={180}
            cy={180}
            r={82 * pulse}
            fill="rgba(56,189,248,0.08)"
            stroke="rgba(125,211,252,0.4)"
            strokeWidth={1.5}
          />
        </svg>

        <div
          style={{
            position: 'absolute',
            textAlign: 'center',
            transform: `scale(${spring({ frame: frame - 8, fps, config: PRO_SPRING })})`,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 20,
              color: THEME.muted,
              letterSpacing: '0.22em',
            }}
          >
            TIMELINE
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 84,
              fontWeight: 700,
              color: THEME.text,
              letterSpacing: '-0.04em',
              textShadow: '0 0 34px rgba(56,189,248,0.5)',
            }}
          >
            {yearVal}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Scene2Timeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lineOffset = interpolate(frame, [4, 72], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const nodes = [
    { year: '3500 BC', title: 'The Wheel', sub: 'Mechanical motion unlocked', delay: 12 },
    { year: '1440', title: 'Printing Press', sub: 'Knowledge scales globally', delay: 32 },
    { year: '1760', title: 'Steam Engine', sub: 'Machines multiply muscle', delay: 52 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <ScrambleReveal text="LINEAR ERA // 10,000 YEARS" startFrame={0} />
      <MaskedKineticText text="Slow Centuries First" highlight="Slow" size={74} delay={3} />

      <div style={{ position: 'relative', marginTop: 18, paddingLeft: 76 }}>
        <svg
          width={40}
          height={540}
          viewBox="0 0 40 540"
          style={{ position: 'absolute', left: 10, top: 10 }}
        >
          <line
            x1={20}
            y1={10}
            x2={20}
            y2={520}
            stroke="rgba(148,163,184,0.2)"
            strokeWidth={3}
          />
          <line
            x1={20}
            y1={10}
            x2={20}
            y2={520}
            stroke={THEME.accent}
            strokeWidth={4}
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={lineOffset}
            strokeLinecap="round"
          />
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          {nodes.map((item, i) => {
            const p = spring({ frame: frame - item.delay, fps, config: PRO_SPRING });
            const dotScale = interpolate(p, [0, 1], [0.5, 1]);
            return (
              <div key={i} style={{ position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: -58,
                    top: 44,
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    backgroundColor: THEME.accent,
                    boxShadow: `0 0 22px ${THEME.accent}`,
                    border: '4px solid #05080F',
                    transform: `scale(${dotScale})`,
                    opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                  }}
                />
                <SpecularGlassCard delay={item.delay} accentBorder={i === 2} style={{ padding: '26px 30px' }}>
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 22,
                      color: THEME.accent,
                      letterSpacing: '0.16em',
                    }}
                  >
                    {item.year}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 44,
                      fontWeight: 700,
                      color: THEME.text,
                      marginTop: 4,
                    }}
                  >
                    {item.title}
                  </div>
                  <div style={{ fontFamily: FONTS.body, fontSize: 26, color: THEME.muted, marginTop: 4 }}>
                    {item.sub}
                  </div>
                </SpecularGlassCard>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Scene3Graph: React.FC = () => {
  const frame = useCurrentFrame();

  const t = interpolate(frame, [10, 92], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const x = (1 - t) * (1 - t) * 30 + 2 * (1 - t) * t * 540 + t * t * 760;
  const y = (1 - t) * (1 - t) * 410 + 2 * (1 - t) * t * 405 + t * t * 45;

  const powerMult = Math.round(Math.pow(10, t * 6));
  const formattedMult = powerMult.toLocaleString('en-US') + 'x';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <ScrambleReveal text="MOORE'S LAW // EXPONENTIAL" startFrame={0} />
      <MaskedKineticText text="Silicon Broke The Curve" highlight="Curve" size={74} delay={4} />

      <SpecularGlassCard delay={6} accentBorder style={{ padding: 28, marginTop: 12 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 16,
          }}
        >
          <span style={{ fontFamily: FONTS.mono, fontSize: 22, color: THEME.muted }}>
            COMPUTE DENSITY
          </span>
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 64,
              fontWeight: 700,
              color: THEME.accentBright,
              textShadow: '0 0 24px rgba(56,189,248,0.55)',
            }}
          >
            {formattedMult}
          </span>
        </div>

        <svg width="100%" height={450} viewBox="0 0 800 450" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="curveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="65%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id="fillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(56,189,248,0.34)" />
              <stop offset="100%" stopColor="rgba(56,189,248,0)" />
            </linearGradient>
          </defs>

          {[110, 210, 310, 410].map((gy) => (
            <line
              key={gy}
              x1={20}
              y1={gy}
              x2={780}
              y2={gy}
              stroke="rgba(148,163,184,0.16)"
              strokeDasharray="6 8"
            />
          ))}

          <path
            d="M 30 410 Q 540 405 760 45 L 760 410 Z"
            fill="url(#fillGrad)"
            style={{ clipPath: `inset(0 ${100 - t * 100}% 0 0)` }}
          />

          <path
            d="M 30 410 Q 540 405 760 45"
            fill="none"
            stroke="url(#curveGrad)"
            strokeWidth={8}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={(1 - t) * 100}
          />

          <circle cx={x} cy={y} r={24} fill="rgba(56,189,248,0.28)" />
          <circle cx={x} cy={y} r={10} fill="#FFFFFF" />
        </svg>
      </SpecularGlassCard>
    </div>
  );
};

export const Scene4Exploded3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const explode = spring({
    frame: frame - 10,
    fps,
    config: { damping: 17, stiffness: 95, mass: 0.9 },
  });

  const floatY = Math.sin(frame / 14) * 8;

  const layers = [
    { name: '04 // NEURAL AI', color: '#38BDF8', bg: 'rgba(56,189,248,0.28)' },
    { name: '03 // GLOBAL CLOUD', color: '#818CF8', bg: 'rgba(129,140,248,0.22)' },
    { name: '02 // MICROCHIP', color: '#2DD4BF', bg: 'rgba(45,212,191,0.20)' },
    { name: '01 // SILICON BASE', color: '#94A3B8', bg: 'rgba(148,163,184,0.16)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <ScrambleReveal text="ARCHITECTURE // LAYERED" startFrame={0} />
      <MaskedKineticText text="Each Era Stacks Higher" highlight="Stacks" size={74} delay={3} />

      <div
        style={{
          position: 'relative',
          height: 580,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 10,
        }}
      >
        {layers.map((layer, idx) => {
          const offset = (idx - 1.5) * interpolate(explode, [0, 1], [16, 118]);
          const calloutOp = interpolate(frame, [24 + idx * 8, 38 + idx * 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isTop = idx === 0;

          return (
            <div
              key={layer.name}
              style={{
                position: 'absolute',
                top: 235 + offset + floatY * (isTop ? 1.4 : 0.7),
                left: 55,
                width: 740,
                display: 'flex',
                alignItems: 'center',
                gap: 42,
                zIndex: 10 - idx,
              }}
            >
              <div
                style={{
                  width: 310,
                  height: 170,
                  borderRadius: 24,
                  backgroundColor: layer.bg,
                  border: `2px solid ${layer.color}`,
                  boxShadow: isTop
                    ? `0 22px 45px rgba(56,189,248,0.35), inset 0 1px 0 rgba(255,255,255,0.5)`
                    : '0 18px 34px rgba(0,0,0,0.45)',
                  transform: 'perspective(850px) rotateX(58deg) rotateZ(-32deg)',
                  backdropFilter: 'blur(8px)',
                }}
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  opacity: calloutOp,
                  transform: `translateX(${interpolate(calloutOp, [0, 1], [24, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 2,
                    background: `linear-gradient(90deg, ${layer.color}, transparent)`,
                  }}
                />
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 24,
                    fontWeight: 700,
                    color: isTop ? '#FFFFFF' : '#CBD5E1',
                    backgroundColor: 'rgba(8,14,26,0.85)',
                    border: `1px solid ${layer.color}`,
                    padding: '10px 18px',
                    borderRadius: 12,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {layer.name}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Scene5RaceBars: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rows = [
    { label: 'Telephone', value: '75 YEARS', pct: 100, delay: 8, isHero: false },
    { label: 'Internet', value: '7 YEARS', pct: 34, delay: 22, isHero: false },
    { label: 'AI Models', value: '2 MONTHS', pct: 12, delay: 38, isHero: true },
  ];

  const spotlightDim = interpolate(frame, [46, 62], [1, 0.42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <ScrambleReveal text="ADOPTION SPEED // 100M USERS" startFrame={0} />
      <MaskedKineticText text="Time Is Compressing" highlight="Compressing" size={74} delay={4} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28, marginTop: 18 }}>
        {rows.map((row) => {
          const p = spring({ frame: frame - row.delay, fps, config: PRO_SPRING });
          const widthPct = interpolate(p, [0, 1], [0, row.pct]);

          return (
            <SpecularGlassCard
              key={row.label}
              delay={row.delay}
              accentBorder={row.isHero}
              style={{
                padding: '28px 30px',
                opacity: row.isHero ? 1 : spotlightDim,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 16,
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 38,
                    fontWeight: 700,
                    color: row.isHero ? '#FFFFFF' : '#CBD5E1',
                  }}
                >
                  {row.label}
                </span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 30,
                    fontWeight: 700,
                    color: row.isHero ? THEME.accentBright : THEME.muted,
                  }}
                >
                  {row.value}
                </span>
              </div>

              <div
                style={{
                  height: 22,
                  width: '100%',
                  backgroundColor: 'rgba(148,163,184,0.14)',
                  borderRadius: 99,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${widthPct}%`,
                    borderRadius: 99,
                    background: row.isHero
                      ? `linear-gradient(90deg, ${THEME.accent}, #FFFFFF)`
                      : 'linear-gradient(90deg, #475569, #94A3B8)',
                    boxShadow: row.isHero ? `0 0 22px ${THEME.accent}` : 'none',
                  }}
                />
              </div>
            </SpecularGlassCard>
          );
        })}
      </div>
    </div>
  );
};

export const Scene6NeuralNet: React.FC = () => {
  const frame = useCurrentFrame();

  const center = { x: 400, y: 270 };
  const outer = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + frame * 0.008;
    const radius = i % 2 === 0 ? 220 : 170;
    return {
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius,
    };
  });

  const pulseScale = 1 + Math.sin(frame / 6) * 0.08;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      <ScrambleReveal text="REAL-TIME // INTELLIGENCE" startFrame={0} />
      <MaskedKineticText text="Billions Of Live Signals" highlight="Signals" size={74} delay={3} />

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}>
        <svg width={800} height={540} viewBox="0 0 800 540" style={{ overflow: 'visible' }}>
          {outer.map((pt, i) => {
            const dashOffset = -((frame * 3.4 + i * 19) % 100);
            return (
              <g key={i}>
                <line
                  x1={center.x}
                  y1={center.y}
                  x2={pt.x}
                  y2={pt.y}
                  stroke="rgba(56,189,248,0.22)"
                  strokeWidth={2}
                />
                <line
                  x1={center.x}
                  y1={center.y}
                  x2={pt.x}
                  y2={pt.y}
                  stroke={THEME.accentBright}
                  strokeWidth={4}
                  pathLength={100}
                  strokeDasharray="16 84"
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={12}
                  fill="#0B162C"
                  stroke={THEME.accent}
                  strokeWidth={3}
                />
              </g>
            );
          })}

          <circle
            cx={center.x}
            cy={center.y}
            r={86}
            fill="none"
            stroke="rgba(125,211,252,0.45)"
            strokeWidth={2}
            strokeDasharray="8 10"
            transform={`rotate(${-frame * 1.4} ${center.x} ${center.y})`}
          />

          <circle
            cx={center.x}
            cy={center.y}
            r={54 * pulseScale}
            fill="rgba(56,189,248,0.26)"
          />
          <circle cx={center.x} cy={center.y} r={34} fill="#FFFFFF" />
          <text
            x={center.x}
            y={center.y + 9}
            textAnchor="middle"
            fill="#03131E"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={26}
          >
            AI
          </text>
        </svg>
      </div>
    </div>
  );
};

export const Scene7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const halo = interpolate(frame, [0, 50], [0.82, 1.15], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 32,
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 460,
          height: 460,
          borderRadius: '50%',
          border: '1.5px solid rgba(56,189,248,0.28)',
          transform: `scale(${halo})`,
          pointerEvents: 'none',
        }}
      />

      <ScrambleReveal text="THE NEXT CHAPTER" startFrame={2} />

      <MaskedKineticText text="First, Humans Built Tools." size={72} delay={6} align="center" />
      <MaskedKineticText
        text="Now, Tools Think."
        highlight="Think"
        size={96}
        delay={24}
        align="center"
      />

      <SpecularGlassCard
        delay={42}
        accentBorder
        style={{
          padding: '18px 42px',
          borderRadius: 99,
          marginTop: 22,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: THEME.accentBright,
          }}
        >
          FOLLOW FOR MORE
        </span>
      </SpecularGlassCard>
    </div>
  );
};
