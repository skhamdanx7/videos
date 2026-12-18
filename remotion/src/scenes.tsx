import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, DISPLAY, SERIF } from "./theme";

const ci = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

export const FadeSlide: React.FC<{
  enter: number; leave: number; children: React.ReactNode;
}> = ({ enter, leave, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(ci(f, enter, enter + 8), 1 - ci(f, leave - 8, leave));
  return (
    <div style={{ width: "100%", opacity: o, transform: `translateY(${(1 - ci(f, enter, enter + 12)) * 28}px)` }}>
      {children}
    </div>
  );
};

type Tok = { t: string; serif?: boolean; accent?: boolean; underline?: boolean };

const Word: React.FC<{ tok: Tok; delay: number; size: number; dimAfter?: number }> = ({ tok, delay, size }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 16 });
  const ul = ci(f, delay + 10, delay + 22);
  const style: React.CSSProperties = tok.serif
    ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: size * 1.18, color: tok.accent ? C.accent : C.ink }
    : { fontFamily: DISPLAY, fontWeight: 900, fontSize: size, color: tok.accent ? C.accent : C.ink };
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}>
        <span style={{ display: "inline-block", ...style, transform: `translateY(${(1 - p) * 112}%)`, lineHeight: 1.08 }}>
          {tok.t}
        </span>
      </span>
      {tok.underline && (
        <span
          style={{
            position: "absolute", left: 0, right: 0, bottom: "-0.06em", height: "0.07em",
            background: C.accent, transform: `scaleX(${ul})`, transformOrigin: "left center", borderRadius: 2,
          }}
        />
      )}
    </span>
  );
};

const Line: React.FC<{ toks: Tok[]; start: number; size: number; gap?: number }> = ({ toks, start, size, gap = 0.26 }) => (
  <div style={{ display: "flex", justifyContent: "center", flexWrap: "nowrap", gap: `${(gap * size).toFixed(1)}px` }}>
    {toks.map((tok, i) => (
      <Word key={i} tok={tok} delay={start + i * 2.5} size={size} />
    ))}
  </div>
);

const OutlineNum: React.FC<{ n: string; label: string; delay?: number }> = ({ n, label, delay = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 200, mass: 0.8 }, durationInFrames: 20 });
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 30, marginBottom: 40 }}>
      <div
        style={{
          fontFamily: DISPLAY, fontWeight: 900, fontSize: 170, lineHeight: 0.85,
          color: "transparent", WebkitTextStroke: `3px ${C.accent}`,
          opacity: p, transform: `translateX(${(1 - p) * -40}px)`,
        }}
      >
        {n}
      </div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 92, color: C.ink, letterSpacing: -2, lineHeight: 0.95, opacity: ci(f, delay + 6, delay + 20) }}>
        {label}
      </div>
    </div>
  );
};

const CheckRow: React.FC<{ label: string; i: number; enter: number; checkAt: number }> = ({ label, i, enter, checkAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - enter - i * 10, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 18 });
  const check = ci(f, checkAt + i * 10, checkAt + i * 10 + 12);
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 32,
        borderBottom: `2px solid ${C.line}`, padding: "34px 6px",
        opacity: p, transform: `translateX(${(1 - p) * 50}px)`,
      }}
    >
      <svg width="46" height="46" viewBox="0 0 46 46" style={{ flexShrink: 0 }}>
        <circle cx="23" cy="23" r="20" fill="none" stroke={check > 0.9 ? C.accent : C.faint} strokeWidth="3.5" />
        <path d="M14 23.5 L21 30 L32 16.5" fill="none" stroke={C.accent} strokeWidth="4.5"
          strokeLinecap="round" strokeLinejoin="round" strokeDasharray="34" strokeDashoffset={34 * (1 - check)} />
      </svg>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, color: check > 0.9 ? C.ink : C.muted, letterSpacing: -1 }}>
        {label}
      </div>
    </div>
  );
};

const Strike: React.FC<{ children: React.ReactNode; at: number; size: number }> = ({ children, at, size }) => {
  const f = useCurrentFrame();
  const s = ci(f, at, at + 12);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span style={{
        position: "absolute", left: "-3%", right: "-3%", top: "50%", height: "0.075em",
        background: C.accent, transform: `scaleX(${s})`, transformOrigin: "left center", borderRadius: 3,
      }} />
    </span>
  );
};

export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.15em" }}>
      <Line start={6} size={72} toks={[{ t: "Ever" }, { t: "wished" }, { t: "you" }, { t: "had" }]} />
      <Line start={14} size={72} toks={[{ t: "an" }, { t: "assistant" }, { t: "that" }]} />
      <Line start={24} size={56} toks={[{ t: "never", underline: true }, { t: "sleeps," }, { t: "never", underline: true }, { t: "forgets," }]} />
      <Line start={36} size={56} toks={[{ t: "and" }, { t: "works" }, { t: "at" }, { t: "the" }, { t: "speed" }, { t: "of" }]} />
      <Line start={48} size={84} toks={[{ t: "light?", serif: true, accent: true }]} />
      <div style={{ height: 60 }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 52, color: C.muted, opacity: ci(f, 86, 104) }}>
        what if it worked for you?
      </div>
    </div>
  );
};

export const SceneTitle: React.FC = () => {
  const f = useCurrentFrame();
  const ways = ["write", "code", "organize", "learn"];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 27, letterSpacing: 11, color: C.muted, opacity: ci(f, 2, 16) }}>
        A 45-SECOND GUIDE
      </div>
      <div style={{ height: 56 }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={{ overflow: "hidden" }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 112, lineHeight: 1.02, letterSpacing: -3, color: C.ink, transform: `translateY(${(1 - ci(f, 4, 20)) * 110}%)` }}>
            HOW AI CAN
          </div>
        </div>
        <div style={{ overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.24em", fontFamily: DISPLAY, fontWeight: 900, fontSize: 100, lineHeight: 1.06, letterSpacing: -3, transform: `translateY(${(1 - ci(f, 10, 26)) * 110}%)` }}>
            <span style={{ color: C.ink }}>WORK</span>
            <span style={{ color: C.accent }}>FOR</span>
            <span style={{ color: C.accent }}>YOU.</span>
          </div>
        </div>
      </div>
      <div style={{ height: 64 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {ways.map((w, i) => (
          <React.Fragment key={w}>
            {i > 0 && <div style={{ width: 8, height: 8, borderRadius: 4, background: C.accent, opacity: ci(f, 26 + i * 5, 34 + i * 5) }} />}
            <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 34, color: C.muted, opacity: ci(f, 26 + i * 5, 34 + i * 5) }}>
              {w}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const ListRow: React.FC<{ label: string; i: number; enter: number }> = ({ label, i, enter }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - enter - i * 10, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 18 });
  const bar = ci(f, enter + 8 + i * 10, enter + 20 + i * 10);
  return (
    <div style={{ borderBottom: `2px solid ${C.line}`, padding: "36px 6px", display: "flex", alignItems: "center", gap: 34 }}>
      <div style={{ width: 16, height: 16, background: C.accent, opacity: p }} />
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 76, letterSpacing: -2, color: C.ink, opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
        {label}
      </div>
    </div>
  );
};

export const SceneWrite: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: "100%" }}>
      <OutlineNum n="01" label="Writes" />
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <ListRow label="Emails" i={0} enter={18} />
        <ListRow label="Reports" i={1} enter={18} />
        <ListRow label="Posts" i={2} enter={18} />
      </div>
      <div style={{ height: 70 }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 66, color: C.accent, textAlign: "right", opacity: ci(f, 80, 98) }}>
        done in seconds.
      </div>
    </div>
  );
};

const KineticWord: React.FC<{ word: string; at: number; dimAt: number; active: boolean }> = ({ word, at, dimAt, active }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 16 });
  const dim = ci(f, dimAt, dimAt + 12);
  return (
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, letterSpacing: -3, lineHeight: 1.12,
          color: C.ink,
          opacity: p * (active ? 1 : 1 - dim * 0.78),
          transform: `translateY(${(1 - p) * 110}%) scale(${active ? 1 : 1 - dim * 0.03})`,
          transformOrigin: "left center",
        }}
      >
        {word}
      </div>
    </div>
  );
};

export const SceneCode: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: "100%" }}>
      <OutlineNum n="02" label="Codes with you" />
      <div style={{ height: 40 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <KineticWord word="Debugging." at={22} dimAt={52} active={f < 55} />
        <KineticWord word="Testing." at={40} dimAt={70} active={f >= 40 && f < 73} />
        <KineticWord word="Building." at={58} dimAt={99999} active={f >= 58} />
      </div>
      <div style={{ height: 80 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: ci(f, 96, 114) }}>
        <div style={{ width: 60, height: 4, background: C.accent }} />
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 62, color: C.ink }}>
          you focus on the ideas.
        </div>
      </div>
    </div>
  );
};

export const SceneOrganize: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: "100%" }}>
      <OutlineNum n="03" label="Organizes" />
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <CheckRow label="Meetings, summarized" i={0} enter={14} checkAt={38} />
        <CheckRow label="Data, sorted" i={1} enter={14} checkAt={38} />
        <CheckRow label="Questions, answered" i={2} enter={14} checkAt={38} />
      </div>
      <div style={{ height: 70 }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 66, color: C.accent, textAlign: "right", opacity: ci(f, 92, 110) }}>
        zero chaos.
      </div>
    </div>
  );
};

export const SceneLearn: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bars = [
    { h: 0.3, label: "v1" }, { h: 0.46, label: "v2" }, { h: 0.62, label: "v3" },
    { h: 0.8, label: "v4" }, { h: 0.97, label: "v5" },
  ];
  return (
    <div style={{ width: "100%" }}>
      <OutlineNum n="04" label="Learns you" />
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 60, color: C.ink, letterSpacing: -1, marginBottom: 70 }}>
        every task gets <span style={{ color: C.accent }}>faster</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 30, width: "100%", height: 440 }}>
        {bars.map((b, i) => {
          const grow = spring({ frame: f - 20 - i * 8, fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 22 });
          const last = i === bars.length - 1;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <div style={{ width: "100%", height: b.h * 360 * grow, borderRadius: 10, background: last ? C.accent : C.ink }} />
              <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: C.muted }}>{b.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{ width: "100%", height: 3, background: C.line, marginTop: 2 }} />
      <div style={{ height: 70 }} />
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 66, color: C.accent, opacity: ci(f, 84, 102) }}>
        smarter over time.
      </div>
    </div>
  );
};

export const SceneCTA: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 96, fps, config: { damping: 14, mass: 0.8 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: 30 }}>
      <div style={{ overflow: "hidden" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 82, letterSpacing: -3, color: C.muted, whiteSpace: "nowrap", transform: `translateY(${(1 - ci(f, 4, 20)) * 110}%)` }}>
          Stop <Strike at={20} size={82}>working harder.</Strike>
        </div>
      </div>
      <div style={{ height: 30 }} />
      <div style={{ overflow: "hidden" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, letterSpacing: -3, color: C.ink, transform: `translateY(${(1 - ci(f, 38, 54)) * 110}%)` }}>
          Start working
        </div>
      </div>
      <div style={{ overflow: "hidden" }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 150, color: C.accent, lineHeight: 1.05, transform: `translateY(${(1 - ci(f, 48, 66)) * 110}%)` }}>
          smarter.
        </div>
      </div>
      <div style={{ height: 60 }} />
      <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 44, color: C.muted, opacity: ci(f, 76, 92) }}>
        the future is already here.
      </div>
      <div
        style={{
          marginTop: 50, fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, letterSpacing: 1,
          color: "#F4F1EA", background: C.accent, borderRadius: 999,
          padding: "26px 60px",
          transform: `scale(${pop})`, opacity: pop,
          boxShadow: `0 20px 50px rgba(255,68,0,0.3)`,
        }}
      >
        follow for more
      </div>
    </div>
  );
};
