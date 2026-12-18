import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import brandKit from '../data/brandKit.json';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: ((i * 137) % 92) + 4,
  y: ((i * 79) % 88) + 6,
  size: 2.5 + (i % 4) * 1.4,
  speed: 0.18 + (i % 5) * 0.08,
  phase: i * 0.9,
}));

export const AnimatedBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const glowScale = 1 + Math.sin(t * 0.65) * 0.08;
  const beamX = interpolate(Math.sin(t * 0.35), [-1, 1], [-120, 120]);

  return (
    <AbsoluteFill style={{ backgroundColor: brandKit.colors.bgPrimary, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: -200,
          background: `radial-gradient(circle at 50% 42%, ${brandKit.colors.bgGlow} 0%, rgba(13,11,10,0.4) 52%, ${brandKit.colors.bgPrimary} 80%)`,
          transform: `scale(${glowScale})`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: -300,
          left: 160,
          width: 460,
          height: 2500,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.065) 48%, rgba(250,247,242,0.04) 54%, transparent 100%)',
          transform: `translateX(${beamX}px) rotate(-22deg)`,
        }}
      />

      <svg
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 1100,
          height: 1100,
          transform: `translate(-50%, -58%) rotate(${t * 5}deg)`,
        }}
        viewBox="0 0 1100 1100"
      >
        <circle cx="550" cy="550" r="480" fill="none" stroke="rgba(245,158,11,0.14)" strokeWidth="1.5" strokeDasharray="3 16" />
        <circle
          cx="550"
          cy="550"
          r="380"
          fill="none"
          stroke="rgba(250,247,242,0.07)"
          strokeWidth="1"
          strokeDasharray="2 22"
          transform={`rotate(${-t * 9} 550 550)`}
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(250,247,242,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(250,247,242,0.025) 1px, transparent 1px)',
          backgroundSize: '90px 90px',
          opacity: 0.55,
        }}
      />

      {PARTICLES.map((p) => {
        const yOffset = ((t * p.speed * 40) % 140) - 70;
        const opacity = 0.16 + 0.22 * (0.5 + 0.5 * Math.sin(t * 1.4 + p.phase));
        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: brandKit.colors.accent,
              opacity,
              transform: `translateY(${-yOffset}px)`,
              boxShadow: `0 0 ${p.size * 3}px rgba(245,158,11,0.45)`,
            }}
          />
        );
      })}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 48%, transparent 45%, rgba(0,0,0,0.68) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 44,
          right: 44,
          bottom: 44,
          border: '1px solid rgba(245, 158, 11, 0.16)',
          borderRadius: 28,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
