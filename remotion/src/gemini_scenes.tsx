import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, DISPLAY, SERIF, GROTESK, BLACK, BEBAS, gradientFill } from "./theme";
import { cueFrame, cueEnd, rel } from "./gemini_timing";
import { staticFile } from "remotion";

const ci = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

export const GFadeSlide: React.FC<{ enter: number; leave: number; children: React.ReactNode }> = ({ enter, leave, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(ci(f, enter, enter + 6), 1 - ci(f, leave - 6, leave));
  return (
    <div style={{ width: "100%", opacity: o, transform: `translateY(${(1 - ci(f, enter, enter + 9)) * 18}px)` }}>
      {children}
    </div>
  );
};

const usePop = (at: number, dur = 9) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: dur });
};

const MaskUp: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const p = usePop(at);
  return (
    <div style={{ overflow: "hidden" }}>
      <div style={{ ...style, transform: `translateY(${(1 - p) * 112}%)` }}>{children}</div>
    </div>
  );
};

const PopScale: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const p = usePop(at);
  return (
    <div style={{ ...style, opacity: p, transform: `scale(${0.55 + 0.45 * p}) rotate(${(1 - p) * -3}deg)`, transformOrigin: "left bottom" }}>
      {children}
    </div>
  );
};

const BlurIn: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const p = usePop(at, 10);
  return (
    <div style={{ ...style, opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `scale(${0.96 + 0.04 * p})` }}>
      {children}
    </div>
  );
};

const InlineWord: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const p = usePop(at);
  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}>
      <span style={{ display: "inline-block", ...style, transform: `translateY(${(1 - p) * 114}%)` }}>{children}</span>
    </span>
  );
};

const IconBox: React.FC<{ icon: string; at: number; size?: number; tint?: string }> = ({ icon, at, size = 92, tint = C.ink }) => {
  const p = usePop(at, 12);
  return (
    <div
      style={{
        width: size + 44, height: size + 44, borderRadius: 28,
        border: `2px solid ${C.line}`, background: "rgba(255,255,255,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        opacity: p, transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - p) * -6}deg)`,
        boxShadow: "0 18px 40px rgba(20,20,20,0.08)",
      }}
    >
      <img src={staticFile(`img/${icon}.svg`)} style={{ width: size, height: size, color: tint }} />
    </div>
  );
};

/* ---------- Scene 1 · HOOK ---------- */
const S = 0;
export const GHook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spin = f * 0.4;
  const pulse = 1 + Math.sin(f / 9) * 0.02;
  const logoP = spring({ frame: f - rel(S, cueFrame("Google")), fps, config: { damping: 16, mass: 0.9 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 60 }}>
      <div style={{ position: "relative", width: 340, height: 340, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          position: "absolute", width: 400, height: 400, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255,68,0,0.14) 0%, rgba(255,68,0,0) 65%)`,
          opacity: logoP,
        }} />
        <img
          src={staticFile("img/gemini.svg")}
          style={{
            width: 240, height: 240,
            transform: `rotate(${spin}deg) scale(${pulse})`,
            opacity: logoP,
            filter: `drop-shadow(0 24px 50px rgba(255,68,0,0.3))`,
          }}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", gap: 14, fontFamily: GROTESK, fontWeight: 400, fontSize: 66, letterSpacing: 0, color: C.ink }}>
          {["changes", "the"].map((w, i) => (
            <InlineWord key={w} at={rel(S, cueFrame(w, 1))} style={{ lineHeight: 1.1 }}>{w}</InlineWord>
          ))}
          <span style={{ ...gradientFill, display: "inline-block" }}>
            <InlineWord at={rel(S, cueFrame("AI", 2))} style={{ lineHeight: 1.1 }}>AI race</InlineWord>
          </span>
        </div>
        <MaskUp at={rel(S, cueFrame("forever"))} style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 88, color: C.ink, whiteSpace: "nowrap" }}>
          forever.
        </MaskUp>
        <div style={{ height: 30 }} />
        <SlideChip at={rel(S, cueFrame("Google"))} icon="google_g" label="Google" />
      </div>
    </div>
  );
};

const SlideChip: React.FC<{ at: number; icon: string; label: string }> = ({ at, icon, label }) => {
  const p = usePop(at, 12);
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 20,
        border: `2px solid ${C.line}`, borderRadius: 999, padding: "18px 40px",
        background: "rgba(255,255,255,0.55)",
        opacity: p, transform: `translateY(${(1 - p) * 30}px)`,
      }}
    >
      <img src={staticFile(`img/${icon}.svg`)} style={{ width: 40, height: 40 }} />
      <div style={{ fontFamily: BEBAS, fontWeight: 400, fontSize: 40, letterSpacing: 3, color: C.ink }}>{label}</div>
    </div>
  );
};

/* ---------- Scene 2 · TITLE ---------- */
const T = 1;
export const GTitle: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: ci(f, 2, 14) }}>
        <img src={staticFile("img/gemini.svg")} style={{ width: 56, height: 56 }} />
        <div style={{ fontFamily: BEBAS, fontWeight: 400, fontSize: 38, letterSpacing: 10, color: C.muted }}>
          GOOGLE DEEPMIND PRESENTS
        </div>
      </div>
      <div style={{ height: 50 }} />
      <MaskUp at={rel(T, cueFrame("Gemini"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 130, lineHeight: 1.0, color: C.ink, whiteSpace: "nowrap" }}>
        GEMINI 4
      </MaskUp>
      <PopScale at={rel(T, cueFrame("Carbon", 1))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 170, lineHeight: 1.04, ...gradientFill, whiteSpace: "nowrap" }}>
        CARBON
      </PopScale>
      <div style={{ height: 56 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <SlideChip at={rel(T, cueFrame("Google", 2))} icon="google_g" label="Google DeepMind" />
        <div
          style={{
            transform: `rotate(-4deg) scale(${ci(f, rel(T, cueFrame("frontier")), rel(T, cueFrame("frontier")) + 12)})`,
            opacity: ci(f, rel(T, cueFrame("frontier")), rel(T, cueFrame("frontier")) + 12),
            border: `3px solid ${C.ink}`, borderRadius: 18, padding: 12, background: "#fff",
            boxShadow: "0 30px 60px rgba(20,20,20,0.18)",
          }}
        >
          <img src={staticFile("img/carbon_blog.png")} style={{ width: 320, borderRadius: 10, display: "block" }} />
          <div style={{ fontFamily: BEBAS, fontWeight: 400, fontSize: 26, letterSpacing: 3, color: C.muted, textAlign: "center", paddingTop: 10 }}>
            ANNOUNCED · OCT 28
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- Scene 3 · #1 INDEX ---------- */
const I = 2;
export const GIndex: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const countStart = rel(I, cueFrame("number"));
  const score = Math.round(interpolate(f, [countStart, countStart + 24], [0, 59], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  }));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <IconBox icon="trophy" at={rel(I, cueFrame("already"))} size={96} />
      <div style={{ height: 46 }} />
      <PopScale at={rel(I, cueFrame("number"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 260, lineHeight: 0.95, ...gradientFill }}>
        #1
      </PopScale>
      <div style={{ height: 30 }} />
      <MaskUp at={rel(I, cueFrame("Artificial"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 78, color: C.ink, whiteSpace: "nowrap" }}>
        ARTIFICIAL ANALYSIS
      </MaskUp>
      <MaskUp at={rel(I, cueFrame("Intelligence"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 78, color: C.ink, whiteSpace: "nowrap" }}>
        INTELLIGENCE INDEX
      </MaskUp>
      <div style={{ height: 50 }} />
      <div
        style={{
          fontFamily: BEBAS, fontWeight: 400, fontSize: 52, letterSpacing: 4, color: C.ink,
          border: `2.5px solid ${C.ink}`, borderRadius: 999, padding: "16px 48px",
          opacity: ci(f, countStart + 16, countStart + 30),
          display: "flex", alignItems: "center", gap: 20,
        }}
      >
        SCORE
        <span style={{ fontFamily: BLACK, fontSize: 60, ...gradientFill }}>{score}</span>
        <span style={{ color: C.muted, fontSize: 40 }}>· v5.0</span>
      </div>
    </div>
  );
};

/* ---------- Scene 4 · SECURITY ---------- */
const SE = 3;
const StatRow: React.FC<{ label: string; value: string; at: number }> = ({ label, value, at }) => {
  const p = usePop(at, 12);
  const f = useCurrentFrame();
  const barW = ci(f, at + 6, at + 22);
  return (
    <div style={{ borderBottom: `2px solid ${C.line}`, padding: "30px 6px", opacity: p, transform: `translateX(${(1 - p) * 26}px)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 54, color: C.ink }}>{label}</div>
        <div style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 60, ...gradientFill }}>{value}</div>
      </div>
      <div style={{ marginTop: 18, height: 10, borderRadius: 5, background: "rgba(20,20,20,0.08)", overflow: "hidden" }}>
        <div style={{ width: `${barW * 100}%`, height: "100%", borderRadius: 5, background: C.accent }} />
      </div>
    </div>
  );
};

export const GSecurity: React.FC = () => {
  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 44 }}>
        <PopScale at={rel(SE, cueFrame("dominates"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 88, lineHeight: 1, color: C.ink }}>
          CYBERSECURITY,
        </PopScale>
        <IconBox icon="shield" at={rel(SE, cueFrame("dominates"))} size={76} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <StatRow label="SEC-bench Pro" value="88.2%" at={rel(SE, cueFrame("Finding"))} />
        <StatRow label="ExploitGym" value="54.8%" at={rel(SE, cueFrame("exploiting"))} />
        <StatRow label="CWE-bench" value="71.0%" at={rel(SE, cueFrame("patching"))} />
      </div>
      <div style={{ height: 60 }} />
      <BlurIn at={rel(SE, cueFrame("state"))} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 64, ...gradientFill, textAlign: "right" }}>
        state of the art, across the board.
      </BlurIn>
    </div>
  );
};

/* ---------- Scene 5 · AGENTIC ---------- */
const AG = 4;
export const GAgentic: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const float = Math.sin(f / 12) * 10;
  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 36, marginBottom: 50 }}>
        <div style={{ transform: `translateY(${float}px)` }}>
          <IconBox icon="rocket" at={rel(AG, cueFrame("codes"))} size={84} />
        </div>
        <div style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 92, lineHeight: 1.05, color: C.ink }}>
          <MaskUp at={rel(AG, cueFrame("days"))} style={{ whiteSpace: "nowrap" }}>
            RUNS FOR{" "}
            <span style={{ ...gradientFill }}>DAYS.</span>
          </MaskUp>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <SlideX at={rel(AG, cueFrame("Long"))} dir={1} style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 14, height: 14, background: C.accent }} />
          <div style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 58, color: C.ink }}>long-horizon agents</div>
        </SlideX>
        <SlideX at={rel(AG, cueFrame("root", 1))} dir={1} style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 14, height: 14, background: C.accent }} />
          <div style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 58, color: C.ink }}>root-cause bugs at scale</div>
        </SlideX>
        <SlideX at={rel(AG, cueFrame("massive"))} dir={1} style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 14, height: 14, background: C.accent }} />
          <div style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 58, color: C.ink }}>across massive codebases</div>
        </SlideX>
      </div>
      <div style={{ height: 70 }} />
      <BlurIn at={rel(AG, cueFrame("without"))} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 62, ...gradientFill, textAlign: "right" }}>
        without giving up.
      </BlurIn>
    </div>
  );
};

const SlideX: React.FC<{ at: number; dir?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dir = 1, children, style }) => {
  const p = usePop(at, 9);
  return (
    <div style={{ ...style, opacity: p, transform: `translateX(${(1 - p) * dir * 26}px)` }}>
      {children}
    </div>
  );
};

/* ---------- Scene 6 · PRICE ---------- */
const PR = 5;
export const GPrice: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const compP = spring({ frame: f - rel(PR, cueFrame("half")), fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 14 });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <IconBox icon="zap" at={rel(PR, cueFrame("price"))} size={88} />
      <div style={{ height: 40 }} />
      <MaskUp at={rel(PR, cueFrame("two"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 250, lineHeight: 1, ...gradientFill, whiteSpace: "nowrap" }}>
        $2
      </MaskUp>
      <MaskUp at={rel(PR, cueFrame("million"))} style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 62, color: C.ink, whiteSpace: "nowrap" }}>
        per million input tokens
      </MaskUp>
      <div style={{ height: 44 }} />
      <MaskUp at={rel(PR, cueFrame("charges"))} style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 54, color: C.muted, whiteSpace: "nowrap" }}>
        $10 / M output · cached input 95% off
      </MaskUp>
      <div style={{ height: 60 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 40, opacity: compP, transform: `translateY(${(1 - compP) * 30}px)` }}>
        <img src={staticFile("img/openai.svg")} style={{ width: 88, opacity: 0.45, filter: "grayscale(1)" }} />
        <img src={staticFile("img/anthropic.svg")} style={{ width: 200, opacity: 0.45, filter: "grayscale(1)" }} />
        <div style={{ fontFamily: BEBAS, fontWeight: 400, fontSize: 40, letterSpacing: 3, color: C.accent }}>
          HALF THE PRICE
        </div>
      </div>
    </div>
  );
};

/* ---------- Scene 7 · CTA ---------- */
const CT = 6;
export const GCTA: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - rel(CT, cueEnd("more")), fps, config: { damping: 14, mass: 0.8 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <img
        src={staticFile("img/gemini.svg")}
        style={{ width: 110, height: 110, marginBottom: 50, transform: `rotate(${f * 0.6}deg)` }}
      />
      <MaskUp at={rel(CT, cueFrame("race", 2))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 96, lineHeight: 1.05, color: C.ink, whiteSpace: "nowrap" }}>
        THE AI RACE HAS
      </MaskUp>
      <PopScale at={rel(CT, cueFrame("leader"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 120, lineHeight: 1.08, ...gradientFill, whiteSpace: "nowrap" }}>
        A NEW LEADER.
      </PopScale>
      <div style={{ height: 50 }} />
      <MaskUp at={rel(CT, cueFrame("slowing"))} style={{ fontFamily: GROTESK, fontWeight: 400, fontSize: 56, color: C.muted, whiteSpace: "nowrap" }}>
        and it's not slowing down.
      </MaskUp>
      <div
        style={{
          marginTop: 60, fontFamily: BEBAS, fontWeight: 400, fontSize: 44, letterSpacing: 3,
          color: "#F4F1EA", background: C.accent, borderRadius: 999, padding: "26px 64px",
          transform: `scale(${pop})`, opacity: pop,
          boxShadow: `0 20px 50px rgba(255,68,0,0.3)`,
        }}
      >
        FOLLOW FOR MORE
      </div>
    </div>
  );
};
