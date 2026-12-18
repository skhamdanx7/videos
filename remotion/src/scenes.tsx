import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, DISPLAY, SERIF, GROTESK, BLACK, BEBAS, gradientFill } from "./theme";
import { cueFrame, cueEnd, rel } from "./timing";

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

/* --- reveal styles: every line gets its own --- */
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

const SlideX: React.FC<{ at: number; dir?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dir = 1, children, style }) => {
  const p = usePop(at, 9);
  return (
    <div style={{ ...style, opacity: p, transform: `translateX(${(1 - p) * dir * 26}px)` }}>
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

const Underline: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame();
  const s = ci(f, at, at + 10);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span style={{ position: "absolute", left: 0, right: 0, bottom: "-0.07em", height: "0.07em", background: C.accent, transform: `scaleX(${s})`, transformOrigin: "left center", borderRadius: 2 }} />
    </span>
  );
};

/* ---------------- Scene 1 · HOOK (word-synced) ---------------- */
type Tok = { t: string; serif?: boolean; accent?: boolean; underline?: boolean; at: number; end?: number };

const SyncLine: React.FC<{ toks: Tok[]; size: number; gap?: number }> = ({ toks, size, gap = 0.26 }) => (
  <div style={{ display: "flex", justifyContent: "center", flexWrap: "nowrap", gap: `${(gap * size).toFixed(1)}px` }}>
    {toks.map((tok, i) => {
      const base: React.CSSProperties = tok.serif
        ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: size * 1.22, ...(tok.accent ? gradientFill : { color: C.ink }) }
        : { fontFamily: GROTESK, fontWeight: 700, fontSize: size, color: tok.accent ? C.accent : C.ink, lineHeight: 1.12 };
      const wordEl = <span style={base}>{tok.t}</span>;
      const inner = tok.underline && tok.end !== undefined ? <Underline at={tok.end + 2}>{wordEl}</Underline> : wordEl;
      return (
        <span key={i} style={{ display: "inline-block" }}>
          <InlineWord at={tok.at}>{inner}</InlineWord>
        </span>
      );
    })}
  </div>
);

const S = 0; // hook = scene 0

export const SceneHook: React.FC = () => {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <SyncLine size={72} toks={[
        { t: "Ever", at: rel(S, cueFrame("Ever")) },
        { t: "wished", at: rel(S, cueFrame("wished")) },
        { t: "you", at: rel(S, cueFrame("you", 1)) },
        { t: "had", at: rel(S, cueFrame("had")) },
      ]} />
      <SyncLine size={72} toks={[
        { t: "an", at: rel(S, cueFrame("an")) },
        { t: "assistant", at: rel(S, cueFrame("assistant")) },
        { t: "that", at: rel(S, cueFrame("that", 1)) },
      ]} />
      <SyncLine size={56} toks={[
        { t: "never", at: rel(S, cueFrame("never", 1)), underline: true, end: rel(S, cueEnd("never", 1)) },
        { t: "sleeps,", at: rel(S, cueFrame("sleeps")) },
        { t: "never", at: rel(S, cueFrame("never", 2)), underline: true, end: rel(S, cueEnd("never", 2)) },
        { t: "forgets,", at: rel(S, cueFrame("forgets")) },
      ]} />
      <SyncLine size={56} toks={[
        { t: "and", at: rel(S, cueFrame("and", 1)) },
        { t: "works", at: rel(S, cueFrame("works")) },
        { t: "at", at: rel(S, cueFrame("at")) },
        { t: "the", at: rel(S, cueFrame("the", 1)) },
        { t: "speed", at: rel(S, cueFrame("speed")) },
        { t: "of", at: rel(S, cueFrame("of", 1)) },
      ]} />
      <SyncLine size={84} toks={[{ t: "light?", serif: true, accent: true, at: rel(S, cueFrame("light")) }]} />
    </div>
  );
};

/* ---------------- Scene 2 · TITLE ---------------- */
const T = 1;
export const SceneTitle: React.FC = () => {
  const f = useCurrentFrame();
  const ways = ["write", "code", "organize", "learn"];
  const wStart = rel(T, cueFrame("work"));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <div style={{ fontFamily: BEBAS, fontWeight: 400, fontSize: 34, letterSpacing: 12, color: C.muted, opacity: ci(f, 2, 16) }}>
        A 45-SECOND GUIDE
      </div>
      <div style={{ height: 56 }} />
      <MaskUp at={rel(T, cueFrame("how"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 106, lineHeight: 1.02, letterSpacing: 0, color: C.ink, whiteSpace: "nowrap" }}>
        HOW AI CAN
      </MaskUp>
      <div style={{ display: "flex", justifyContent: "center", gap: `${(0.24 * 100).toFixed(0)}px`, overflow: "hidden" }}>
        {["WORK", "FOR", "YOU."].map((w, i) => (
          <PopScale
            key={w}
            at={wStart + [0, 2, 5][i]}
            style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 106, lineHeight: 1.02, letterSpacing: 0, ...(i === 0 ? { color: C.ink } : gradientFill) }}
          >
            {w}
          </PopScale>
        ))}
      </div>
      <div style={{ height: 64 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {ways.map((w, i) => (
          <React.Fragment key={w}>
            {i > 0 && <div style={{ width: 8, height: 8, borderRadius: 4, background: C.accent, opacity: ci(f, [26, 33, 38, 45][i], [34, 41, 46, 53][i]) }} />}
            <div style={{ fontFamily: BEBAS, fontWeight: 400, fontSize: 38, letterSpacing: 2, color: C.muted, opacity: ci(f, [26, 33, 38, 45][i], [34, 41, 46, 53][i]) }}>
              {w}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/* ---------------- Scene 3 · WRITES ---------------- */
const WR = 2;
const ListRow: React.FC<{ label: string; at: number }> = ({ label, at }) => {
  const p = usePop(at, 16);
  const f = useCurrentFrame();
  const bar = ci(f, at + 8, at + 20);
  return (
    <div style={{ borderBottom: `2px solid ${C.line}`, padding: "36px 6px", display: "flex", alignItems: "center", gap: 34, opacity: p, transform: `translateX(${(1 - p) * 26}px)` }}>
      <div style={{ width: 16, height: 16, background: C.accent }} />
      <div style={{ fontFamily: GROTESK, fontWeight: 700, fontSize: 74, letterSpacing: -1, color: C.ink }}>
        {label}
      </div>
    </div>
  );
};

export const SceneWrite: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: "100%" }}>
      <PopScale at={rel(WR, cueFrame("One"))} style={{ display: "flex", alignItems: "flex-end", gap: 30, marginBottom: 40 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 170, lineHeight: 0.85, color: "transparent", WebkitTextStroke: `3px ${C.accent}` }}>01</div>
        <div style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 96, color: C.ink, letterSpacing: 0, lineHeight: 0.95 }}>Writes</div>
      </PopScale>
      <SlideX at={rel(WR, cueFrame("Emails"))} dir={1} style={{ borderBottom: `2px solid ${C.line}`, padding: "36px 6px", display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ width: 16, height: 16, background: C.accent }} />
        <div style={{ fontFamily: GROTESK, fontWeight: 700, fontSize: 74, letterSpacing: -1, color: C.ink }}>Emails</div>
      </SlideX>
      <ListRow label="Reports" at={rel(WR, cueFrame("reports"))} />
      <ListRow label="Posts" at={rel(WR, cueFrame("posts"))} />
      <div style={{ height: 70 }} />
      <SlideX at={rel(WR, cueFrame("done"))} dir={-1} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 68, ...gradientFill, textAlign: "right" }}>
        done in seconds.
      </SlideX>
    </div>
  );
};

/* ---------------- Scene 4 · CODES ---------------- */
const CD = 3;
const KineticWord: React.FC<{ word: string; at: number; dimAt: number; active: boolean }> = ({ word, at, dimAt, active }) => {
  const p = usePop(at, 10);
  const f = useCurrentFrame();
  const dim = ci(f, dimAt, dimAt + 9);
  return (
    <div style={{ opacity: p * (active ? 1 : 1 - dim * 0.78), filter: `blur(${(1 - p) * 14}px)`, transform: `scale(${(0.94 + 0.06 * p) * (active ? 1 : 1 - dim * 0.03)})`, transformOrigin: "left center" }}>
      <div style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 112, letterSpacing: 0, lineHeight: 1.08, color: C.ink }}>
        {word}
      </div>
    </div>
  );
};

export const SceneCode: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: "100%" }}>
      <PopScale at={rel(CD, cueFrame("Two"))} style={{ display: "flex", alignItems: "flex-end", gap: 30, marginBottom: 40 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 170, lineHeight: 0.85, color: "transparent", WebkitTextStroke: `3px ${C.accent}` }}>02</div>
        <div style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 96, color: C.ink, letterSpacing: 0, lineHeight: 0.95 }}>Codes with you</div>
      </PopScale>
      <div style={{ height: 40 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <KineticWord word="Debugging." at={rel(CD, cueFrame("Debugging"))} dimAt={rel(CD, cueFrame("testing"))} active={f < rel(CD, cueFrame("testing"))} />
        <KineticWord word="Testing." at={rel(CD, cueFrame("testing"))} dimAt={rel(CD, cueFrame("building"))} active={f >= rel(CD, cueFrame("testing")) && f < rel(CD, cueFrame("building"))} />
        <KineticWord word="Building." at={rel(CD, cueFrame("building"))} dimAt={99999} active={f >= rel(CD, cueFrame("building"))} />
      </div>
      <div style={{ height: 80 }} />
      <SlideX at={rel(CD, cueFrame("while"))} dir={1} style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 60, height: 4, background: C.accent }} />
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 62, color: C.ink }}>you focus on the ideas.</div>
      </SlideX>
    </div>
  );
};

/* ---------------- Scene 5 · ORGANIZES ---------------- */
const OR = 4;
const CheckRow: React.FC<{ label: string; at: number; checkAt: number }> = ({ label, at, checkAt }) => {
  const p = usePop(at, 16);
  const f = useCurrentFrame();
  const check = ci(f, checkAt, checkAt + 12);
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 32, borderBottom: `2px solid ${C.line}`, padding: "34px 6px",
        opacity: p, transform: `translateY(${(1 - p) * 44}px)`,
      }}
    >
      <svg width="46" height="46" viewBox="0 0 46 46" style={{ flexShrink: 0 }}>
        <circle cx="23" cy="23" r="20" fill="none" stroke={check > 0.9 ? C.accent : C.faint} strokeWidth="3.5" />
        <path d="M14 23.5 L21 30 L32 16.5" fill="none" stroke={C.accent} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="34" strokeDashoffset={34 * (1 - check)} />
      </svg>
      <div style={{ fontFamily: GROTESK, fontWeight: 700, fontSize: 58, color: check > 0.9 ? C.ink : C.muted, letterSpacing: -1 }}>
        {label}
      </div>
    </div>
  );
};

export const SceneOrganize: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: "100%" }}>
      <PopScale at={rel(OR, cueFrame("Three"))} style={{ display: "flex", alignItems: "flex-end", gap: 30, marginBottom: 40 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 170, lineHeight: 0.85, color: "transparent", WebkitTextStroke: `3px ${C.accent}` }}>03</div>
        <div style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 96, color: C.ink, letterSpacing: 0, lineHeight: 0.95 }}>Organizes</div>
      </PopScale>
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <CheckRow label="Meetings, summarized" at={rel(OR, cueFrame("Meetings"))} checkAt={rel(OR, cueEnd("summarized"))} />
        <CheckRow label="Data, sorted" at={rel(OR, cueFrame("data"))} checkAt={rel(OR, cueEnd("sorted"))} />
        <CheckRow label="Questions, answered" at={rel(OR, cueFrame("questions"))} checkAt={rel(OR, cueEnd("answered"))} />
      </div>
      <div style={{ height: 70 }} />
      <BlurIn at={rel(OR, cueFrame("chaos"))} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 68, ...gradientFill, textAlign: "right" }}>
        zero chaos.
      </BlurIn>
    </div>
  );
};

/* ---------------- Scene 6 · LEARNS ---------------- */
const LR = 5;
export const SceneLearn: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bars = [
    { h: 0.3, label: "v1" }, { h: 0.46, label: "v2" }, { h: 0.62, label: "v3" },
    { h: 0.8, label: "v4" }, { h: 0.97, label: "v5" },
  ];
  const faster = rel(LR, cueFrame("faster"));
  return (
    <div style={{ width: "100%" }}>
      <PopScale at={rel(LR, cueFrame("learns"))} style={{ display: "flex", alignItems: "flex-end", gap: 30, marginBottom: 36 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 170, lineHeight: 0.85, color: "transparent", WebkitTextStroke: `3px ${C.accent}` }}>04</div>
        <div style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 96, color: C.ink, letterSpacing: 0, lineHeight: 0.95 }}>Learns you</div>
      </PopScale>
      <div style={{ display: "flex", gap: 14, fontFamily: GROTESK, fontWeight: 700, fontSize: 56, color: C.ink, letterSpacing: -1, marginBottom: 60, flexWrap: "wrap" }}>
        <InlineWord at={rel(LR, cueFrame("every"))}>every</InlineWord>
        <InlineWord at={rel(LR, cueFrame("task"))}>task</InlineWord>
        <InlineWord at={rel(LR, cueFrame("gets"))}>gets</InlineWord>
        <span style={{ ...gradientFill, display: "inline-block" }}>
          <InlineWord at={rel(LR, cueFrame("faster"))}>faster</InlineWord>
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 30, width: "100%", height: 400 }}>
        {bars.map((b, i) => {
          const grow = spring({ frame: f - faster - [0, 4, 7, 12, 18][i], fps, config: { damping: 200, mass: 0.9 }, durationInFrames: 14 });
          const last = i === bars.length - 1;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <div style={{ width: "100%", height: b.h * 330 * grow, borderRadius: 10, background: last ? C.accent : C.ink }} />
              <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 28, color: C.muted, opacity: grow }}>{b.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{ width: "100%", height: 3, background: C.line, marginTop: 2 }} />
      <div style={{ height: 60 }} />
      <SlideX at={rel(LR, cueFrame("smarter", 2))} dir={-1} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 68, ...gradientFill }}>
        smarter over time.
      </SlideX>
    </div>
  );
};

/* ---------------- Scene 7 · CTA ---------------- */
const CT = 6;
const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const s = ci(f, at, at + 12);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span style={{ position: "absolute", left: "-3%", right: "-3%", top: "50%", height: "0.075em", background: C.accent, transform: `scaleX(${s})`, transformOrigin: "left center", borderRadius: 3 }} />
    </span>
  );
};

export const SceneCTA: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - rel(CT, cueEnd("here")), fps, config: { damping: 14, mass: 0.8 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: 30 }}>
      <MaskUp at={rel(CT, cueFrame("stop"))} style={{ fontFamily: GROTESK, fontWeight: 700, fontSize: 82, letterSpacing: -2, color: C.muted, whiteSpace: "nowrap" }}>
        Stop{" "}
        <Strike at={rel(CT, cueEnd("harder"))}>
          <span>working harder.</span>
        </Strike>
      </MaskUp>
      <div style={{ height: 30 }} />
      <PopScale at={rel(CT, cueFrame("start"))} style={{ fontFamily: BLACK, fontWeight: 400, fontSize: 108, letterSpacing: 0, color: C.ink, whiteSpace: "nowrap" }}>
        Start working
      </PopScale>
      <BlurIn at={rel(CT, cueFrame("smarter", 2))} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 156, ...gradientFill, lineHeight: 1.05 }}>
        smarter.
      </BlurIn>
      <div style={{ height: 50 }} />
      <div style={{ display: "flex", gap: 14, fontFamily: BEBAS, fontWeight: 400, fontSize: 48, letterSpacing: 1, color: C.muted, whiteSpace: "nowrap", flexWrap: "wrap", justifyContent: "center" }}>
        <InlineWord at={rel(CT, cueFrame("The", 3))}>The</InlineWord>
        <InlineWord at={rel(CT, cueFrame("future"))}>future</InlineWord>
        <InlineWord at={rel(CT, cueFrame("isn't"))}>isn't</InlineWord>
        <InlineWord at={rel(CT, cueFrame("coming"))}>coming.</InlineWord>
      </div>
      <MaskUp at={rel(CT, cueFrame("It's", 2))} style={{ fontFamily: GROTESK, fontWeight: 700, fontSize: 56, color: C.ink, whiteSpace: "nowrap" }}>
        It's already <span style={{ ...gradientFill }}>here.</span>
      </MaskUp>
      <div
        style={{
          marginTop: 46, fontFamily: BEBAS, fontWeight: 400, fontSize: 44, letterSpacing: 3,
          color: "#F4F1EA", background: C.accent, borderRadius: 999, padding: "26px 60px",
          transform: `scale(${pop})`, opacity: pop,
          boxShadow: `0 20px 50px rgba(255,68,0,0.3)`,
        }}
      >
        follow for more
      </div>
    </div>
  );
};
