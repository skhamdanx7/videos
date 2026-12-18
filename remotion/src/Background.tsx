import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { C, W, H } from "./theme";

const NOISE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
  );

const BLOBS = [
  { col: "rgba(14,116,144,0.55)", size: 900, x0: -150, y0: -100, dx: 90, dy: 60, sp: 0.006, ph: 0.0 },
  { col: "rgba(76,29,149,0.55)", size: 1000, x0: 500, y0: 500, dx: -110, dy: 80, sp: 0.005, ph: 2.1 },
  { col: "rgba(8,47,73,0.65)", size: 850, x0: -100, y0: 1250, dx: 100, dy: -70, sp: 0.0045, ph: 4.0 },
  { col: "rgba(30,64,175,0.40)", size: 700, x0: 600, y0: 1600, dx: -80, dy: -60, sp: 0.0055, ph: 1.2 },
];

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: "blur(90px)", transform: "scale(1.25)" }}>
        {BLOBS.map((b, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: b.size,
              height: b.size,
              left: b.x0 + Math.sin(frame * b.sp + b.ph) * b.dx,
              top: b.y0 + Math.cos(frame * b.sp * 0.8 + b.ph) * b.dy,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${b.col} 0%, rgba(0,0,0,0) 65%)`,
            }}
          />
        ))}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          maskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 78%)",
        }}
      />

      {Array.from({ length: 22 }).map((_, i) => {
        const seed = (i * 137.508) % 1;
        const x = ((i * 491.7) % W);
        const y0 = ((i * 761.3) % (H + 120));
        const sp = 0.35 + ((i * 97.1) % 1) * 0.75;
        const y = ((y0 - frame * sp) % (H + 120) + (H + 120)) % (H + 120) - 60;
        const r = 1.6 + ((i * 31.7) % 1) * 2.2;
        const col = i % 3 === 0 ? C.cyan : i % 3 === 1 ? C.violet : "#5eead4";
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: col,
              opacity: 0.16 + seed * 0.22,
              boxShadow: `0 0 ${r * 5}px ${col}`,
            }}
          />
        );
      })}

      <AbsoluteFill
        style={{
          backgroundImage: `url("${NOISE}")`,
          opacity: 0.045,
          mixBlendMode: "overlay",
        }}
      />

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.5) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Chrome: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.45 * Math.sin(frame / 5);
  const t = frame / 30;
  const pw = interpolate(frame, [0, total], [0, W - 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 88, display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            width: 20, height: 20, borderRadius: 10, background: C.red,
            opacity: 0.45 + pulse * 0.55,
            boxShadow: `0 0 18px ${C.red}`,
          }}
        />
        <div style={{ fontFamily: "var(--mono)", fontSize: 30, letterSpacing: 6, color: C.dim }}>
          AI · FOR YOU
        </div>
      </div>
      <div
        style={{
          position: "absolute", right: 80, top: 88,
          fontFamily: "var(--mono)", fontSize: 30, color: C.dim,
        }}
      >
        {String(Math.floor(t / 60)).padStart(2, "0")}:{String(Math.floor(t % 60)).padStart(2, "0")}
      </div>

      <div
        style={{
          position: "absolute", left: 80, bottom: 60, width: W - 160, height: 12,
          borderRadius: 6, background: "rgba(148,163,184,0.14)", overflow: "hidden",
        }}
      >
        <div
          style={{
            width: Math.max(pw, 12), height: "100%", borderRadius: 6,
            background: `linear-gradient(90deg, ${C.cyan}, ${C.violet})`,
            boxShadow: `0 0 16px rgba(34,211,238,0.55)`,
          }}
        />
      </div>
    </>
  );
};
