import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { C, W, H } from "./theme";

const NOISE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
  );

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 90) * 0.015;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 82% 12%, rgba(255,68,0,${0.05 + breathe}) 0%, rgba(255,68,0,0) 42%),
                       radial-gradient(circle at 10% 92%, rgba(20,20,20,0.045) 0%, rgba(20,20,20,0) 45%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `url("${NOISE}")`,
          opacity: 0.05,
          mixBlendMode: "multiply",
        }}
      />
    </AbsoluteFill>
  );
};

export const Chrome: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const pw = interpolate(frame, [0, total], [0, W - 160], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 84, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: C.accent }} />
        <div style={{ fontFamily: "var(--bebas)", fontWeight: 400, fontSize: 36, letterSpacing: 8, color: "rgba(20,20,20,0.75)" }}>
          AI · FOR YOU
        </div>
      </div>
      <div
        style={{
          position: "absolute", right: 80, top: 88,
          fontFamily: "var(--bebas)", fontWeight: 400, fontSize: 34, letterSpacing: 2, color: "rgba(20,20,20,0.55)",
        }}
      >
        {String(Math.floor(t / 60)).padStart(2, "0")}:{String(Math.floor(t % 60)).padStart(2, "0")}
      </div>

      <div
        style={{
          position: "absolute", left: 80, bottom: 60, width: W - 160, height: 6,
          borderRadius: 3, background: "rgba(20,20,20,0.12)", overflow: "hidden",
        }}
      >
        <div style={{ width: Math.max(pw, 8), height: "100%", borderRadius: 3, background: C.ink }} />
      </div>
    </>
  );
};
