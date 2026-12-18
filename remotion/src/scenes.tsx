import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring, Easing } from "remotion";
import { C, DISPLAY, MONO, W } from "./theme";

const clampInterp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

export const FadeSlide: React.FC<{
  enter: number; leave: number; children: React.ReactNode;
}> = ({ enter, leave, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(clampInterp(f, enter, enter + 9), 1 - clampInterp(f, leave - 9, leave));
  return (
    <div style={{ width: "100%", opacity: o, transform: `translateY(${(1 - clampInterp(f, enter, enter + 12)) * 36}px)` }}>
      {children}
    </div>
  );
};

export const GlassCard: React.FC<{
  children: React.ReactNode; style?: React.CSSProperties; delay?: number;
}> = ({ children, style, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - delay, fps, config: { damping: 200, mass: 0.7 } });
  return (
    <div
      style={{
        background: C.glass,
        border: `1.5px solid ${C.glassBorder}`,
        borderRadius: 36,
        boxShadow: "0 40px 90px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)",
        backdropFilter: "blur(18px)",
        transform: `scale(${0.955 + pop * 0.045})`,
        opacity: pop,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Chip: React.FC<{ label: string; color: string; delay?: number }> = ({ label, color, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - delay, fps, config: { damping: 200, mass: 0.6 } });
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: DISPLAY, fontWeight: 800, fontSize: 34, letterSpacing: 2,
        color, padding: "20px 34px", borderRadius: 20,
        border: `1.5px solid ${color}66`,
        background: `linear-gradient(120deg, ${color}1f, rgba(255,255,255,0.02))`,
        boxShadow: `0 12px 40px ${color}22`,
        transform: `translateY(${(1 - pop) * 24}px)`,
        opacity: pop,
      }}
    >
      {label}
    </div>
  );
};

export const GhostNumber: React.FC<{ n: string }> = ({ n }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 40) * 14;
  return (
    <div
      style={{
        position: "absolute", right: -30, top: 120,
        fontFamily: DISPLAY, fontWeight: 900, fontSize: 430, lineHeight: 1,
        color: "rgba(148,163,184,0.09)",
        textShadow: "0 30px 80px rgba(0,0,0,0.35)",
        transform: `translateY(${drift}px)`,
        userSelect: "none",
      }}
    >
      {n}
    </div>
  );
};

const KW = new Set(["while", "def", "return", "import", "from", "for", "in", "not", "if", "else", "const", "let"]);
type Tok = { t: string; c: string };
const tokenize = (line: string): Tok[] => {
  const out: Tok[] = [];
  const re = /("[^"]*"|'[^']*'|#.*$|\/\/.*$|\w+|\s+|.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const t = m[0];
    let c = C.ink;
    if (t.startsWith("#") || t.startsWith("//")) c = "rgba(148,163,184,0.7)";
    else if (t.startsWith('"') || t.startsWith("'")) c = C.green;
    else if (KW.has(t)) c = C.violet;
    else if (/^\d+$/.test(t)) c = C.amber;
    else if (/^[a-z_]\w*$/.test(t)) c = "#7dd3fc";
    out.push({ t, c });
  }
  return out;
};

export const TypedCode: React.FC<{
  lines: string[]; start: number; dur: number; size?: number; lh?: number; bold?: boolean;
}> = ({ lines, start, dur, size = 40, lh = 62 }) => {
  const f = useCurrentFrame();
  const total = lines.join("").length;
  const shown = Math.floor(clampInterp(f, start, start + dur) * total);
  let count = 0;
  return (
    <div style={{ fontFamily: MONO, fontSize: size, lineHeight: `${lh}px`, whiteSpace: "pre" }}>
      {lines.map((line, li) => {
        const toks: React.ReactNode[] = [];
        for (const tok of tokenize(line)) {
          if (count >= shown) break;
          const seg = tok.t.slice(0, Math.max(0, shown - count));
          count += tok.t.length;
          toks.push(<span key={toks.length} style={{ color: tok.c }}>{seg}</span>);
        }
        const atEnd = count >= shown && li === Math.floor((shown / total) * (lines.length - 0.001));
        return (
          <div key={li}>
            {toks}
            {atEnd && <Cursor />}
          </div>
        );
      })}
    </div>
  );
};

export const Cursor: React.FC<{ color?: string }> = ({ color = C.cyan }) => {
  const f = useCurrentFrame();
  const on = f % 16 < 10;
  return (
    <span
      style={{
        display: "inline-block", width: 5, height: 40, marginLeft: 6,
        background: color, verticalAlign: "-6px", opacity: on ? 1 : 0,
        boxShadow: `0 0 10px ${color}`,
      }}
    />
  );
};

const gradientText: React.CSSProperties = {
  backgroundImage: `linear-gradient(100deg, ${C.cyan} 0%, #e0f2fe 45%, ${C.violet} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

const StatRow: React.FC<{ label: string; i: number; enter: number; color: string }> = ({ label, i, enter, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - enter - i * 9, fps, config: { damping: 200, mass: 0.7 } });
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 34,
        background: C.glass, border: `1.5px solid ${C.glassBorder}`,
        borderRadius: 26, padding: "30px 40px",
        transform: `translateY(${(1 - pop) * 44}px)`,
        opacity: pop,
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: 9, background: color,
        boxShadow: `0 0 18px ${color}`,
      }} />
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 66, color: C.ink }}>{label}</div>
    </div>
  );
};

const CheckItem: React.FC<{ label: string; i: number; enter: number; checkAt: number }> = ({ label, i, enter, checkAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - enter - i * 11, fps, config: { damping: 200, mass: 0.7 } });
  const check = clampInterp(frame, checkAt + i * 11, checkAt + i * 11 + 10);
  const done = check > 0.9;
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 34,
        background: done ? "rgba(74,222,128,0.06)" : C.glass,
        border: `1.5px solid ${done ? "rgba(74,222,128,0.35)" : C.glassBorder}`,
        borderRadius: 26, padding: "28px 40px",
        transform: `translateY(${(1 - pop) * 44}px)`, opacity: pop,
        transition: "none",
      }}
    >
      <svg width="52" height="52" viewBox="0 0 52 52">
        <rect x="3" y="3" width="46" height="46" rx="14" fill="none"
          stroke={done ? C.green : "rgba(148,163,184,0.5)"} strokeWidth="4" />
        <path d="M14 27 L23 36 L38 18" fill="none" stroke={C.green} strokeWidth="5"
          strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray="42" strokeDashoffset={42 * (1 - check)} />
      </svg>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: done ? C.ink : C.dim }}>
        {label}
      </div>
    </div>
  );
};

export const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = [
    "> hire_assistant({",
    '    sleep:   false,',
    '    forget:  false,',
    '    speed:   "light",',
    "});",
    "// status: FOUND",
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
      <GlassCard style={{ width: 880, padding: "46px 50px 60px" }}>
        <div style={{ display: "flex", gap: 18, marginBottom: 44 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 24, height: 24, borderRadius: 12, background: c }} />
          ))}
          <div style={{ fontFamily: MONO, fontSize: 26, color: C.dim, marginLeft: 14 }}>hire_assistant.ts</div>
        </div>
        <TypedCode lines={lines} start={14} dur={72} />
      </GlassCard>
      <div
        style={{
          fontFamily: DISPLAY, fontWeight: 800, fontSize: 60,
          color: C.ink, opacity: clampInterp(frame, 80, 100),
          transform: `translateY(${(1 - clampInterp(frame, 80, 100)) * 30}px)`,
        }}
      >
        what if it worked for <span style={gradientText}>YOU?</span>
      </div>
    </div>
  );
};

export const SceneTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 200, mass: 0.8 } });
  const ways = ["01 write", "02 code", "03 organize", "04 learn"];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 44, transform: `scale(${0.92 + pop * 0.08})` }}>
      <div style={{ fontFamily: MONO, fontSize: 32, letterSpacing: 10, color: C.cyan, opacity: clampInterp(frame, 4, 20) }}>
        A 45-SECOND GUIDE
      </div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 92, color: C.ink, letterSpacing: -2, textAlign: "center" }}>
        HOW AI CAN
      </div>
      <div style={{ ...gradientText, fontFamily: DISPLAY, fontWeight: 900, fontSize: 102, letterSpacing: -2, whiteSpace: "nowrap", filter: `drop-shadow(0 0 40px rgba(34,211,238,0.35))` }}>
        WORK FOR YOU
      </div>
      <div style={{ display: "flex", gap: 20, marginTop: 30 }}>
        {ways.map((w, i) => (
          <div
            key={w}
            style={{
              fontFamily: MONO, fontSize: 27, color: C.dim,
              border: `1.5px solid ${C.glassBorder}`, borderRadius: 16, padding: "16px 24px",
              background: C.glass,
              opacity: clampInterp(frame, 26 + i * 6, 40 + i * 6),
            }}
          >
            {w}
          </div>
        ))}
      </div>
    </div>
  );
};

export const SceneWrite: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 44, width: "100%" }}>
    <GhostNumber n="01" />
    <Chip label="01 · WRITES" color={C.cyan} />
    <div style={{ display: "flex", flexDirection: "column", gap: 34, width: "100%" }}>
      <StatRow label="Emails" i={0} enter={16} color={C.cyan} />
      <StatRow label="Reports" i={1} enter={16} color={C.violet} />
      <StatRow label="Posts" i={2} enter={16} color={C.green} />
    </div>
    <div style={{ fontFamily: MONO, fontSize: 48, color: C.green, marginTop: 16, opacity: clampInterp(frame, 62, 80) }}>
      done in seconds.
    </div>
  </div>
  );
};

export const SceneCode: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = [
    "while you.focus():",
    "    ai.debug(code)",
    "    ai.test(build)",
    "    ai.ship(v2)",
    "",
    "# you dream, it ships",
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 44, width: "100%" }}>
      <GhostNumber n="02" />
      <Chip label="02 · CODES WITH YOU" color={C.violet} />
      <GlassCard style={{ width: "100%", padding: "40px 46px 50px" }} delay={10}>
        <div style={{ display: "flex", gap: 18, marginBottom: 40 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 24, height: 24, borderRadius: 12, background: c }} />
          ))}
          <div style={{ fontFamily: MONO, fontSize: 26, color: C.dim, marginLeft: 14 }}>build.py</div>
        </div>
        <TypedCode lines={lines} start={22} dur={80} />
      </GlassCard>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 58, color: C.ink, opacity: clampInterp(frame, 88, 104) }}>
        you stay in the <span style={gradientText}>ideas.</span>
      </div>
    </div>
  );
};

export const SceneOrganize: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 44, width: "100%" }}>
    <GhostNumber n="03" />
    <Chip label="03 · ORGANIZES" color={C.green} />
    <div style={{ display: "flex", flexDirection: "column", gap: 34, width: "100%" }}>
      <CheckItem label="Meetings → summarized" i={0} enter={14} checkAt={40} />
      <CheckItem label="Data → sorted" i={1} enter={14} checkAt={40} />
      <CheckItem label="Questions → answered" i={2} enter={14} checkAt={40} />
    </div>
  </div>
);

export const SceneLearn: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bars = [
    { h: 0.3, label: "+32%" }, { h: 0.46, label: "+48%" }, { h: 0.62, label: "+61%" },
    { h: 0.8, label: "+79%" }, { h: 0.97, label: "+94%" },
  ];
  const base = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 40, width: "100%" }}>
      <GhostNumber n="04" />
      <Chip label="04 · LEARNS YOU" color={C.amber} />
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 62, color: C.ink }}>
        every task gets <span style={gradientText}>faster</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 34, width: "100%", height: 460, marginTop: 20 }}>
        {bars.map((b, i) => {
          const grow = spring({ frame: frame - 24 - i * 8, fps, config: { damping: 14, mass: 0.9 } });
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div style={{ fontFamily: MONO, fontSize: 30, color: C.dim, opacity: grow }}>{b.label}</div>
              <div
                style={{
                  width: "100%", height: b.h * 380 * grow,
                  borderRadius: 18,
                  background: `linear-gradient(180deg, ${i % 2 ? C.violet : C.cyan}, rgba(139,92,246,0.15))`,
                  boxShadow: `0 0 30px ${i % 2 ? "rgba(167,139,250,0.3)" : "rgba(34,211,238,0.3)"}`,
                }}
              />
            </div>
          );
        })}
      </div>
      <div style={{ width: "100%", height: 3, background: "rgba(148,163,184,0.25)", marginTop: base }} />
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, color: C.amber, opacity: clampInterp(frame, 86, 102) }}>
        smarter over time.
      </div>
    </div>
  );
};

export const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame: frame - 14, fps, config: { damping: 200, mass: 0.8 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 56, width: "100%" }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 96, color: "rgba(148,163,184,0.55)", textAlign: "center", lineHeight: 1.15 }}>
        STOP working
        <br />
        <span style={{ textDecoration: "line-through", textDecorationColor: C.red, textDecorationThickness: 8 }}>harder.</span>
      </div>
      <div
        style={{
          ...gradientText, fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, textAlign: "center", lineHeight: 1.15,
          letterSpacing: -2, filter: "drop-shadow(0 0 44px rgba(34,211,238,0.35))",
          transform: `scale(${0.9 + slam * 0.1})`, opacity: slam,
        }}
      >
        START working
        <br />
        smarter.
      </div>
      <div style={{ fontFamily: MONO, fontSize: 50, color: C.green, marginTop: 20 }}>
        <TypedCode lines={["> the future is already here"]} start={52} dur={34} size={50} lh={70} />
      </div>
      <div style={{
        fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: C.dim,
        border: `1.5px solid ${C.glassBorder}`, borderRadius: 20, padding: "20px 40px",
        background: C.glass, opacity: clampInterp(frame, 100, 116),
      }}>
        follow for more
      </div>
    </div>
  );
};
