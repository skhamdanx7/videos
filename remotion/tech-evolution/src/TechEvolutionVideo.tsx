import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SCENES } from './data/storyboard';
import captionsData from './data/captions.json';
import {
  CinematicBackdrop,
  ProKineticCaptions,
  SceneTransitionWrap,
  WordTiming,
} from './components/MotionFX';
import {
  Scene1Hook,
  Scene2Timeline,
  Scene3Graph,
  Scene4Exploded3D,
  Scene5RaceBars,
  Scene6NeuralNet,
  Scene7Outro,
} from './components/Scenes';

const SCENE_MAP: Record<string, React.FC> = {
  hook: Scene1Hook,
  timeline: Scene2Timeline,
  graph: Scene3Graph,
  exploded: Scene4Exploded3D,
  bars: Scene5RaceBars,
  neural: Scene6NeuralNet,
  outro: Scene7Outro,
};

export const TechEvolutionVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;

  const activeScene =
    SCENES.find((s) => currentSec >= s.startSec && currentSec < s.endSec) || SCENES[0];

  return (
    <AbsoluteFill>
      <CinematicBackdrop eraTag={activeScene.eraTag} />

      <Audio src={staticFile('audio/voiceover.mp3')} volume={1} />

      <Audio
        src={staticFile('audio/ambient_bed.mp3')}
        volume={(f) =>
          interpolate(f, [0, 30, durationInFrames - 40, durationInFrames], [0, 0.16, 0.16, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />

      {SCENES.map((slot) => {
        const from = Math.round(slot.startSec * fps);
        const dur = Math.round((slot.endSec - slot.startSec) * fps);
        const SceneComp = SCENE_MAP[slot.id];

        return (
          <Sequence key={slot.id} from={from} durationInFrames={dur}>
            <Audio src={staticFile(`audio/${slot.sfx}`)} volume={0.35} />
            <SceneTransitionWrap durationInFrames={dur}>
              <SceneComp />
            </SceneTransitionWrap>
          </Sequence>
        );
      })}

      <ProKineticCaptions words={captionsData as WordTiming[]} />
    </AbsoluteFill>
  );
};
