import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import brandKit from './data/brandKit.json';
import storyboard from './data/storyboard.json';
import { AnimatedBackground } from './components/AnimatedBackground';
import { ComparisonCard, HeroText, IconCallout, QuoteCard, StatCard } from './components/SceneComponents';
import { KineticCaptions } from './components/KineticCaptions';

const fontFaces = `
@font-face {
  font-family: 'Playfair Display';
  src: url('${staticFile('fonts/PlayfairDisplay.ttf')}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}
@font-face {
  font-family: 'Plus Jakarta Sans';
  src: url('${staticFile('fonts/PlusJakartaSans.ttf')}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}
@font-face {
  font-family: 'JetBrains Mono';
  src: url('${staticFile('fonts/JetBrainsMono.ttf')}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}
`;

const SceneWrapper: React.FC<{ durationInFrames: number; children: React.ReactNode }> = ({
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sweepP = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sweepOpacity = interpolate(frame, [0, 2, 8, 11], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        top: brandKit.safeZone.top,
        bottom: brandKit.safeZone.bottom,
        left: brandKit.safeZone.left,
        right: brandKit.safeZone.right,
        display: 'flex',
        alignItems: 'center',
        opacity: fadeOut,
      }}
    >
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: '14%',
            left: `${interpolate(sweepP, [0, 1], [-20, 110])}%`,
            background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.16), transparent)',
            transform: 'skewX(-12deg)',
            opacity: sweepOpacity,
          }}
        />
      </div>
      {children}
    </div>
  );
};

const renderSceneComponent = (scene: any) => {
  const shared = { sceneId: scene.id as string, startSec: scene.startSec as number };
  switch (scene.component) {
    case 'HeroText': return <HeroText props={scene.props} {...shared} />;
    case 'QuoteCard': return <QuoteCard props={scene.props} {...shared} />;
    case 'IconCallout': return <IconCallout props={scene.props} {...shared} />;
    case 'StatCard': return <StatCard props={scene.props} {...shared} />;
    case 'ComparisonCard': return <ComparisonCard props={scene.props} {...shared} />;
    default: return <HeroText props={scene.props} {...shared} />;
  }
};

export const GeminiCarbonShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(durationInFrames - 1, 1));
  const [fontHandle] = useState(() => delayRender('Loading fonts'));

  useEffect(() => {
    Promise.all([
      document.fonts.load('700 94px "Playfair Display"'),
      document.fonts.load('400 36px "Plus Jakarta Sans"'),
      document.fonts.load('600 34px "Plus Jakarta Sans"'),
      document.fonts.load('700 20px "JetBrains Mono"'),
    ])
      .then(() => document.fonts.ready)
      .then(() => continueRender(fontHandle))
      .catch(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill>
      <style>{fontFaces}</style>
      <AnimatedBackground />

      <Audio src={staticFile(storyboard.meta.audio.masterMixFile)} />

      <div
        style={{
          position: 'absolute',
          top: 90,
          left: brandKit.safeZone.left,
          right: brandKit.safeZone.right,
          height: 4,
          backgroundColor: 'rgba(250,247,242,0.12)',
          borderRadius: 99,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            backgroundColor: brandKit.colors.accent,
          }}
        />
      </div>

      {storyboard.scenes.map((scene) => {
        const from = Math.round(scene.startSec * fps);
        const end = Math.round(scene.endSec * fps);
        const dur = Math.max(15, end - from);
        return (
          <Sequence durationInFrames={dur} from={from} key={scene.id}>
            <SceneWrapper durationInFrames={dur}>
              {renderSceneComponent(scene)}
            </SceneWrapper>
          </Sequence>
        );
      })}

      <KineticCaptions />
    </AbsoluteFill>
  );
};
