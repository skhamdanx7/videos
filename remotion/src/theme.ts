import type React from "react";
export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 1275;

export const SCENE_STARTS = [12, 187, 274, 449, 651, 842, 1021];

export const C = {
  bg: "#F4F1EA",
  ink: "#141414",
  muted: "rgba(20,20,20,0.55)",
  faint: "rgba(20,20,20,0.32)",
  line: "rgba(20,20,20,0.16)",
  accent: "#FF4400",
  soft: "rgba(255,68,0,0.08)",
};

export const DISPLAY = "'Inter', sans-serif";
export const SERIF = "'Instrument Serif', Georgia, serif";
export const GROTESK = "'Anton', 'Inter', sans-serif";
export const BLACK = "'Anton', 'Inter', sans-serif";
export const BEBAS = "'Bebas Neue', 'Inter', sans-serif";
export const GRAD = "linear-gradient(92deg, #FF4400 5%, #FF7A00 55%, #FFB800 100%)";

export const gradientFill: React.CSSProperties = {
  backgroundImage: GRAD,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
