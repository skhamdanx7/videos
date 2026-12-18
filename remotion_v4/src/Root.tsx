import React from 'react';
import { Composition } from 'remotion';
import brandKit from './data/brandKit.json';
import storyboard from './data/storyboard.json';
import { GeminiCarbonShort } from './GeminiCarbonShort';

export const RemotionRoot: React.FC = () => {
  const fps = storyboard.meta.fps || brandKit.canvas.fps;
  const durationInFrames = Math.ceil(storyboard.meta.durationInSeconds * fps);

  return (
    <Composition
      id="GeminiCarbonShort"
      component={GeminiCarbonShort}
      durationInFrames={durationInFrames}
      fps={fps}
      width={brandKit.canvas.width}
      height={brandKit.canvas.height}
    />
  );
};
