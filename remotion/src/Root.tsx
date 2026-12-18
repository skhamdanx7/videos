import React from "react";
import { Composition, AbsoluteFill, Sequence, Audio, staticFile } from "remotion";
import { Background, Chrome } from "./Background";
import {
  SceneHook, SceneTitle, SceneWrite, SceneCode, SceneOrganize, SceneLearn, SceneCTA, FadeSlide,
} from "./scenes";
import {
  GHook, GTitle, GIndex, GSecurity, GAgentic, GPrice, GCTA, GFadeSlide,
} from "./gemini_scenes";
import { DURATION, SCENE_STARTS, DISPLAY, MONO } from "./theme";
import { SCENE_STARTS_G, DURATION_G } from "./gemini_timing_cfg";

const FONTS = `
@font-face {
  font-family: 'Inter';
  src: url('${staticFile("fonts/InterVariable.ttf")}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}
@font-face {
  font-family: 'Instrument Serif';
  src: url('${staticFile("fonts/InstrumentSerif-Italic.ttf")}') format('truetype');
  font-weight: 400;
  font-style: italic;
}
@font-face {
  font-family: 'Anton';
  src: url('${staticFile("fonts/Anton.ttf")}') format('truetype');
}
@font-face {
  font-family: 'Bebas Neue';
  src: url('${staticFile("fonts/BebasNeue.ttf")}') format('truetype');
}
@font-face {
  font-family: 'Space Grotesk';
  src: url('${staticFile("fonts/SpaceGrotesk.ttf")}') format('truetype');
  font-weight: 300 700;
}
@font-face {
  font-family: 'Archivo Black';
  src: url('${staticFile("fonts/ArchivoBlack.ttf")}') format('truetype');
}
@font-face {
  font-family: 'JetBrains Mono';
  src: url('${staticFile("fonts/JetBrainsMono-Regular.ttf")}') format('truetype');
  font-weight: 400;
}
:root { --sans: 'Inter', sans-serif; --mono: 'JetBrains Mono', monospace; --bebas: 'Bebas Neue', sans-serif; }
`;

const SceneSlot: React.FC<{
  from: number; dur: number; pad?: string; center?: boolean; children: React.ReactNode;
}> = ({ from, dur, pad = "0 90px", center = false, children }) => (
  <Sequence from={from} durationInFrames={dur}>
    <FadeSlide enter={0} leave={dur}>
      <AbsoluteFill
        style={{
          padding: pad,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: center ? "center" : "stretch",
        }}
      >
        {children}
      </AbsoluteFill>
    </FadeSlide>
  </Sequence>
);

const s = SCENE_STARTS;
const Main: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05070d", fontFamily: DISPLAY }}>
    <style>{FONTS}</style>
    <Background />
    <SceneSlot from={0} dur={s[1]} center>
      <SceneHook />
    </SceneSlot>
    <SceneSlot from={s[1]} dur={s[2] - s[1]} center>
      <SceneTitle />
    </SceneSlot>
    <SceneSlot from={s[2]} dur={s[3] - s[2]}>
      <SceneWrite />
    </SceneSlot>
    <SceneSlot from={s[3]} dur={s[4] - s[3]}>
      <SceneCode />
    </SceneSlot>
    <SceneSlot from={s[4]} dur={s[5] - s[4]}>
      <SceneOrganize />
    </SceneSlot>
    <SceneSlot from={s[5]} dur={s[6] - s[5]}>
      <SceneLearn />
    </SceneSlot>
    <SceneSlot from={s[6]} dur={DURATION - s[6]} center>
      <SceneCTA />
    </SceneSlot>
    <Chrome total={DURATION} />
    <Sequence from={9}>
      <Audio src={staticFile("voice.mp3")} />
    </Sequence>
    <Audio src={staticFile("pad.wav")} volume={0.9} />
  </AbsoluteFill>
);


const sg = SCENE_STARTS_G;
const MainGemini: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F4F1EA", fontFamily: DISPLAY }}>
    <style>{FONTS}</style>
    <Background />
    <SceneSlotG from={0} dur={sg[1]} center><GHook /></SceneSlotG>
    <SceneSlotG from={sg[1]} dur={sg[2] - sg[1]} center><GTitle /></SceneSlotG>
    <SceneSlotG from={sg[2]} dur={sg[3] - sg[2]} center><GIndex /></SceneSlotG>
    <SceneSlotG from={sg[3]} dur={sg[4] - sg[3]}><GSecurity /></SceneSlotG>
    <SceneSlotG from={sg[4]} dur={sg[5] - sg[4]}><GAgentic /></SceneSlotG>
    <SceneSlotG from={sg[5]} dur={sg[6] - sg[5]} center><GPrice /></SceneSlotG>
    <SceneSlotG from={sg[6]} dur={DURATION_G - sg[6]} center><GCTA /></SceneSlotG>
    <Chrome total={DURATION_G} label="GEMINI · RACE" />
    <Sequence from={9}>
      <Audio src={staticFile("voice2.mp3")} />
    </Sequence>
    <Audio src={staticFile("pad.wav")} volume={0.9} />
  </AbsoluteFill>
);

const SceneSlotG: React.FC<{
  from: number; dur: number; center?: boolean; children: React.ReactNode;
}> = ({ from, dur, center = false, children }) => (
  <Sequence from={from} durationInFrames={dur}>
    <GFadeSlide enter={0} leave={dur}>
      <AbsoluteFill
        style={{
          padding: "0 90px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: center ? "center" : "stretch",
        }}
      >
        {children}
      </AbsoluteFill>
    </GFadeSlide>
  </Sequence>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="AIForYou"
      component={Main}
      durationInFrames={DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="GeminiCarbon"
      component={MainGemini}
      durationInFrames={DURATION_G}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
