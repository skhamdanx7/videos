import React from 'react';
import { Composition } from 'remotion';
import { TechEvolutionVideo } from './TechEvolutionVideo';
import { VIDEO_CONFIG } from './data/storyboard';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={VIDEO_CONFIG.id}
      component={TechEvolutionVideo}
      durationInFrames={VIDEO_CONFIG.durationInFrames}
      fps={VIDEO_CONFIG.fps}
      width={VIDEO_CONFIG.width}
      height={VIDEO_CONFIG.height}
    />
  );
};
