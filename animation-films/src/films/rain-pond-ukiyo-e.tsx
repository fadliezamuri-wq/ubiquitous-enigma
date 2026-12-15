// Rain filling a small pond, in the 33 Ukiyo-e style: bokashi sky, sumi keyline,
// carved repeat patterns, flat colour, stepped on threes like the original.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Rough, Stage, region } from "../kit";
import { H, POUR_TILT, W, storyAt } from "../story";
import { rng, spiral } from "../styles/print-and-abstract/util";
import {
  AFTERMATH, CLOUD, CLOUD_Y, LOTUS_PAD, LOTUS_PETAL, POND, RAIN_BOTTOM, RAIN_TOP, cloudX, pondRim, waterAt,
} from "./rain-pond-shapes";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const UK = {
  sumi: "#1d1a17", indigo: "#20406b", deep: "#172f52", ver: "#c6452c", rose: "#e7a79a", ochre: "#d7ad63",
  cream: "#efe2c5", tan: "#b9824a", sage: "#71906f", moss: "#4f6e55", earth: "#8a6440", iris: "#4a3f86", storm: "#56606c",
};

const MIST = [
  "M-20,520 H250 q22,0 22,-22 q0,-22 22,-22 H520 q24,0 24,24 q0,24 -24,24 H440 q-22,0 -22,22 q0,22 22,22 H-20 Z",
  "M1100,440 H820 q-22,0 -22,22 q0,22 -22,22 H640 q-24,0 -24,24 q0,24 24,24 H820 q22,0 22,22 q0,22 22,22 H1100 Z",
];
const HILLS = [
  { d: "M-20,720 C90,640 200,600 320,630 C420,655 470,700 560,720 Z", fill: "#6f8aa0" },
  { d: "M440,720 C560,650 700,590 840,610 C960,628 1040,670 1100,700 V720 Z", fill: "#5d7a92" },
];

// Rain: long thin slanted lines, a fixed set moved down each step.
const RAIN = (() => {
  const r = rng(33);
  return Array.from({ length: 150 }, () => ({
    x: -330 + r() * 700,
    y0: r() * 700,
    len: 90 + r() * 90,
    gate: r(),
    light: r() < 0.25,
  }));
})();

// Ripple rings that land on the water while it rains.
const RIPPLES = (() => {
  const r = rng(71);
  return Array.from({ length: 9 }, (_, i) => ({ u: r() * 1.6 - 0.8, v: r() * 1.4 - 0.7, off: i * 5 + Math.floor(r() * 4) }));
})();

const GRASS = (() => {
  const r = rng(5);
  return Array.from({ length: 46 }, () => {
    const x = r() * W;
    const y = 760 + r() * 420;
    return { x, y, h: 14 + r() * 16, lean: r() * 10 - 5 };
  }).filter((g) => {
    const dx = (g.x - POND.cx) / (POND.rx + 40);
    const dy = (g.y - POND.cy) / (POND.ry + 30);
    return dx * dx + dy * dy > 1;
  });
})();

const Iris: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g filter="url(#rp-line)"><g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M0,0 Q${-40 + i * 34},-60 ${-34 + i * 30},-120`} fill="none" stroke={UK.iris} strokeWidth={20} strokeLinecap="round" />
    ))}
    <path d="M-30,-118 Q-64,-112 -60,-84 Q-40,-96 -26,-104 Z" fill={UK.iris} stroke={UK.sumi} strokeWidth={3} />
    <path d="M30,-118 Q64,-112 60,-84 Q40,-96 26,-104 Z" fill={UK.iris} stroke={UK.sumi} strokeWidth={3} />
    <path d="M0,-150 Q-22,-128 0,-104 Q22,-128 0,-150 Z" fill={UK.iris} stroke={UK.sumi} strokeWidth={3} />
    <path d="M-8,-110 L0,-96 L8,-110" fill="none" stroke={UK.ochre} strokeWidth={5} />
  </g></g>
);

const Blades: React.FC<{ x: number; y: number; flip?: number }> = ({ x, y, flip = 1 }) => (
  <g filter="url(#rp-line)"><g transform={`translate(${x} ${y}) scale(${flip} 1)`}>
    {[[-40, -230], [-10, -290], [22, -250], [50, -180], [-62, -150]].map(([tx, ty], i) => (
      <path key={i} d={`M${i * 6 - 14},0 Q${tx * 0.4},${ty * 0.55} ${tx},${ty} Q${tx * 0.4 + 12},${ty * 0.5} ${i * 6 + 2},0 Z`}
        fill={i % 2 ? UK.moss : UK.sage} stroke={UK.sumi} strokeWidth={3.5} strokeLinejoin="round" />
    ))}
  </g></g>
);

export const RainPondUkiyoe: React.FC = () => {
  const f = useCurrentFrame();
  const sf = Math.floor(f / 3) * 3;
  const s = storyAt(sf);
  const seed = (Math.floor(sf / 3) % 3) + 1;
  const ink = { fill: "none", stroke: UK.sumi, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  const ready = s.tilt / POUR_TILT; // 0..1: the cloud gathers itself, then lets go
  const storm = interpolate(sf, [18, 42, 96, 126], [0, 1, 1, 0], cl);
  const rain = interpolate(sf, [42, 51, 90, 101], [0, 1, 1, 0], cl);
  const cx = cloudX(s.kx);
  const cs = 1 + 0.07 * ready;
  const water = waterAt(s.level);

  return (
    <Stage bg={UK.cream} defs={
      <>
        <linearGradient id="rp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={UK.deep} />
          <stop offset="0.18" stopColor={UK.indigo} />
          <stop offset="0.38" stopColor="#8fa8b4" stopOpacity={0.55} />
          <stop offset="0.54" stopColor={UK.cream} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="rp-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={UK.rose} stopOpacity={0} />
          <stop offset="1" stopColor={UK.rose} stopOpacity={0.75} />
        </linearGradient>
        <linearGradient id="rp-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9b98c" />
          <stop offset="0.5" stopColor={UK.sage} />
          <stop offset="1" stopColor={UK.moss} />
        </linearGradient>
        <linearGradient id="rp-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d96a0" />
          <stop offset="1" stopColor={UK.storm} />
        </linearGradient>
        <linearGradient id="rp-cloud-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4b5562" />
          <stop offset="1" stopColor="#262d38" />
        </linearGradient>
        <radialGradient id="rp-hollow" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#6b4a2c" />
          <stop offset="1" stopColor={UK.earth} />
        </radialGradient>
        <pattern id="rp-sei" width={64} height={32} patternUnits="userSpaceOnUse">
          <rect width={64} height={32} fill={UK.indigo} />
          {[[0, 32], [64, 32], [32, 16], [0, 0], [64, 0]].map(([x, y], i) => (
            <g key={i} fill={UK.indigo} stroke="#a9c1cf" strokeWidth={2}>
              <circle cx={x} cy={y} r={32} />
              <circle cx={x} cy={y} r={23} />
              <circle cx={x} cy={y} r={14} />
              <circle cx={x} cy={y} r={5} />
            </g>
          ))}
        </pattern>
        <filter id="rp-grain" {...region}>
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.16" numOctaves={3} seed={11} />
          <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.11  0 0 0 0 0.07  0 0 0 1.2 -0.5" />
        </filter>
        <filter id="rp-paper" {...region}>
          <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={3} seed={3} />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0 0.14  0 0 0 0.7 -0.3" />
        </filter>
        <Rough id="rp-line" seed={seed} freq={0.018} scale={3.5} />
        <clipPath id="rp-rim"><path d={pondRim} /></clipPath>
        <clipPath id="rp-rain"><rect x={0} y={RAIN_TOP} width={W} height={RAIN_BOTTOM - RAIN_TOP} /></clipPath>
      </>
    }>
      {/* Sky, dimmed by the storm */}
      <rect width={W} height={760} fill="url(#rp-sky)" />
      <rect y={480} width={W} height={280} fill="url(#rp-dusk)" opacity={1 - 0.7 * storm} />
      <rect width={W} height={760} fill={UK.deep} opacity={0.38 * storm} />
      {MIST.map((d, i) => (
        <g key={i} filter="url(#rp-line)">
          <path d={d} fill={UK.cream} opacity={0.94 - 0.25 * storm} />
          <path d={d} {...ink} strokeWidth={2.5} opacity={0.6} />
        </g>
      ))}

      {/* Invented low hills */}
      <g filter="url(#rp-line)">
        {HILLS.map((h, i) => (
          <g key={i}>
            <path d={h.d} fill={h.fill} />
            <path d={h.d} {...ink} strokeWidth={4} />
          </g>
        ))}
      </g>

      {/* Ground */}
      <rect y={720} width={W} height={H - 720} fill="url(#rp-ground)" />
      <path d="M0,720 H1080" stroke={UK.sumi} strokeWidth={5} />
      <g stroke={UK.moss} strokeWidth={3.5} strokeLinecap="round" fill="none">
        {GRASS.map((g, i) => (
          <path key={i} d={`M${g.x - 6},${g.y} l${g.lean - 4},${-g.h} M${g.x + 6},${g.y} l${g.lean + 4},${-g.h}`} />
        ))}
      </g>

      {/* Pond hollow and water */}
      <path d={pondRim} fill="url(#rp-hollow)" />
      <g clipPath="url(#rp-rim)">
        <path d="M200,880 Q540,950 880,880" stroke="#5a3d23" strokeWidth={4} fill="none" opacity={0.6 * (1 - s.level)} />
        {s.level > 0 ? (
          <>
            <ellipse cx={water.cx} cy={water.cy} rx={water.rx} ry={water.ry} fill="url(#rp-sei)" />
            <ellipse cx={water.cx} cy={water.cy} rx={water.rx} ry={water.ry} fill="none" stroke={UK.sumi} strokeWidth={4} />
            {rain > 0 && s.level > 0.08
              ? RIPPLES.map((r, i) => {
                  const ph = ((sf + r.off * 3) % 27) / 27;
                  const rx = 12 + 46 * ph;
                  return (
                    <ellipse key={i} cx={water.cx + r.u * water.rx * 0.7} cy={water.cy + r.v * water.ry * 0.6}
                      rx={rx} ry={rx * 0.3} fill="none" stroke={UK.cream} strokeWidth={3.5} opacity={(1 - ph) * rain} />
                  );
                })
              : null}
          </>
        ) : null}
      </g>
      <g filter="url(#rp-line)">
        <path d={pondRim} {...ink} strokeWidth={7} />
        {/* Stones on the bank */}
        {[[232, 930, 34], [290, 968, 26], [820, 946, 36], [872, 900, 24], [640, 1002, 28]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.62} fill={i % 2 ? "#7e8785" : "#666e70"} stroke={UK.sumi} strokeWidth={4} />
        ))}
      </g>

      {/* Aftermath: lotus pads unfurl, a flower opens */}
      {AFTERMATH.map((a, i) => {
        const p = s.steam[i];
        if (p <= 0) return null;
        if (a.kind === "pad") {
          return (
            <g key={i} filter="url(#rp-line)"><g transform={`translate(${a.x} ${a.y}) scale(${a.scale * p} ${a.scale * p})`}>
              <path d={LOTUS_PAD} fill={UK.sage} stroke={UK.sumi} strokeWidth={4} strokeLinejoin="round" />
              <path d="M0,0 L-50,-12 M0,0 L-44,14 M0,0 L-8,-22 M0,0 L-6,22 M0,0 L40,-18 M0,0 L38,18" stroke={UK.moss} strokeWidth={3} />
            </g></g>
          );
        }
        const open = p;
        return (
          <g key={i} filter="url(#rp-line)"><g transform={`translate(${a.x} ${a.y})`}>
            <ellipse cx={0} cy={6} rx={78 * p} ry={22 * p} fill={UK.moss} stroke={UK.sumi} strokeWidth={4} />
            <g transform={`scale(${(0.35 + 0.65 * p) * 1.35})`}>
              {[-2, 2, -1, 1, 0].map((k) => (
                <g key={k} transform={`rotate(${k * 22 * open})`}>
                  <path d={LOTUS_PETAL} fill={k === 0 ? "#f3cfc6" : UK.rose} stroke={UK.sumi} strokeWidth={3.5} strokeLinejoin="round" />
                  <path d="M0,-78 Q-6,-66 0,-56 Q6,-66 0,-78 Z" fill={UK.ver} />
                </g>
              ))}
              <circle cx={0} cy={-8} r={9 * open} fill={UK.ochre} stroke={UK.sumi} strokeWidth={2.5} />
            </g>
          </g></g>
        );
      })}

      {/* Rain: slanted keyed lines */}
      {rain > 0 ? (
        <g clipPath="url(#rp-rain)" strokeLinecap="round">
          {RAIN.map((r, i) => {
            if (r.gate > rain) return null;
            const span = RAIN_BOTTOM - RAIN_TOP + 200;
            const y = RAIN_TOP - 120 + ((r.y0 + sf * 46) % span);
            const x = cx + r.x - (y - RAIN_TOP) * 0.18;
            return (
              <line key={i} x1={x} y1={y} x2={x - r.len * 0.18} y2={y + r.len}
                stroke={r.light ? UK.cream : UK.sumi} strokeWidth={r.light ? 2.4 : 3} opacity={r.light ? 0.9 : 0.78} />
            );
          })}
        </g>
      ) : null}

      {/* The storm cloud */}
      <g filter="url(#rp-line)">
        <g transform={`translate(${cx} ${CLOUD_Y}) scale(${cs})`}>
          <path d={CLOUD} fill="url(#rp-cloud)" />
          <path d={CLOUD} fill="url(#rp-cloud-dark)" opacity={storm} />
          <path d={CLOUD} {...ink} strokeWidth={7} />
          <path d={spiral(-150, 8, 30, 1.3, 0, 1)} {...ink} strokeWidth={5} stroke={UK.cream} opacity={0.7} />
          <path d={spiral(40, -18, 38, 1.4, Math.PI, -1)} {...ink} strokeWidth={5} stroke={UK.cream} opacity={0.7} />
          <path d={spiral(190, 14, 24, 1.2, 0, 1)} {...ink} strokeWidth={5} stroke={UK.cream} opacity={0.7} />
          <path d="M-250,44 H-90 M-40,44 H120 M160,44 H260" {...ink} strokeWidth={4} stroke={UK.cream} opacity={0.55} />
        </g>
      </g>

      {/* Foreground irises and reeds */}
      <g>
        <Blades x={120} y={1300} />
        <Iris x={150} y={1220} s={1} />
        <Iris x={60} y={1170} s={0.75} />
        <Blades x={930} y={1300} flip={-1} />
        <Iris x={880} y={1250} s={0.85} />
      </g>

      {/* Red seal with a little cloud-and-drops mark, no lettering */}
      <g transform="translate(990 1120)">
        <rect x={-36} y={-48} width={72} height={96} rx={8} fill={UK.ver} />
        <path d="M-20,-6 A10,10 0 0 1 -8,-20 A14,14 0 0 1 14,-16 A9,9 0 0 1 20,-6 Z M-10,8 l-4,12 M2,8 l-4,12 M14,8 l-4,12"
          fill="none" stroke={UK.cream} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      </g>

      <rect width={W} height={H} filter="url(#rp-grain)" opacity={0.3} style={{ mixBlendMode: "multiply" }} />
      <rect width={W} height={H} filter="url(#rp-paper)" opacity={0.42} style={{ mixBlendMode: "multiply" }} />
      <rect x={0} y={0} width={W} height={H} fill="none" stroke={UK.cream} strokeWidth={44} />
      <rect x={22} y={22} width={W - 44} height={H - 44} fill="none" stroke={UK.sumi} strokeWidth={6} />
    </Stage>
  );
};
