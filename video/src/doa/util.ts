import { Easing, interpolate } from "remotion";

export const FPS = 30;
export const BABAK = 334; // ~11.1 saat setiap babak, sama macam video rujukan
export const OUTRO = 120;
export const JUMLAH_BABAK = 6;
export const JUMLAH = BABAK * JUMLAH_BABAK + OUTRO;

export const W = 1080;
export const H = 1920;

export const NAMA_SALURAN = "Anak Soleh";
export const HANDLE = "@anaksoleh.tv";

// Fail audio dalam public/. Tukar kepada "suara-asal.m4a" untuk guna suara video rujukan (tidak di-commit).
export const LAGU = "langkah-pulang.mp3";

export const julat = (
  f: number,
  input: number[],
  output: number[],
  ease: (t: number) => number = Easing.inOut(Easing.cubic),
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

// kelip mata secara semula jadi
export const kelip = (f: number, offset = 0) => {
  const p = (f + offset) % 97;
  return p < 4;
};

// mulut menyanyi: buka-tutup ikut rentak
export const nyanyi = (f: number, laju = 0.33) =>
  0.15 + 0.55 * Math.abs(Math.sin(f * laju)) * (0.6 + 0.4 * Math.sin(f * 0.07));

// nombor rawak yang tetap (deterministik)
export const rawak = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
