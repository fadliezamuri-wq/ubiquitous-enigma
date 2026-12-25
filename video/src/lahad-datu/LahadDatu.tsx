import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  Boat,
  Box,
  Ground,
  hash,
  House,
  makeIso,
  Palm,
  Person,
  pts,
  rect,
  shade,
  Tile,
  Tree,
} from "./iso";

const FONT = "Inter";
loadFont({ family: FONT, url: staticFile("fonts/Inter-Regular.otf"), weight: "400" });
loadFont({ family: FONT, url: staticFile("fonts/Inter-ExtraBold.otf"), weight: "800" });

const NAVY = "#1B2B4B";
const RED = "#E0483E";
const GOLD = "#F2B33D";
const POLICE = "#2F5DA8";
const ARMY = "#5E7A3A";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const pop = (f: number, a: number, dur = 18) =>
  interpolate(f, [a, a + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });

// ---------- Scene list ----------
export const SCENES = [
  { id: "title", dur: 200, vo: "vo/s1.mp3" },
  { id: "lokasi", dur: 405, vo: "vo/s2.mp3" },
  { id: "darat", dur: 520, vo: "vo/s3.mp3" },
  { id: "kebuntuan", dur: 565, vo: "vo/s4.mp3" },
  { id: "tempur", dur: 490, vo: "vo/s5.mp3" },
  { id: "daulat", dur: 460, vo: "vo/s6.mp3" },
  { id: "angka", dur: 405, vo: "vo/s7.mp3" },
  { id: "esscom", dur: 405, vo: "vo/s8.mp3" },
  { id: "wira", dur: 330, vo: "vo/s9.mp3" },
] as const;
// Rakaman suara sendiri dalam public/vo (lihat video/NASKHAH-SUARA.md).
// Tambah laluan fail di sini selepas rakaman dimasukkan, contoh "vo/s1.mp3".
const VO_AVAILABLE = new Set<string>(
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `vo/s${n}.mp3`),
);
// Recorded narration lengths (seconds), used to duck the music under the voice.
const VO_SECONDS = [5.14, 12.14, 15.94, 17.33, 14.93, 13.82, 12.02, 12.02, 7.73];
const VO_OFFSET = 12;

// Sound effects: [frame within scene, file in public/sfx, volume]
type Cue = [number, string, number];
const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const CUES: Record<string, Cue[]> = {
  title: [
    [0, "whoosh-soft", 0.5],
    [25, "impact", 0.5],
    [45, "rise", 0.3],
  ],
  lokasi: [
    [0, "whoosh", 0.35],
    [60, "pop", 0.45],
    [80, "pop", 0.45],
    [100, "pop-low", 0.55],
    [120, "whoosh-soft", 0.35],
  ],
  darat: [
    [0, "whoosh", 0.35],
    [30, "boat", 0.3],
    [75, "boat", 0.22],
    [105, "pop", 0.35],
    ...range(110, 218, 6).map((f): Cue => [f, "tick", 0.12]),
  ],
  kebuntuan: [
    [0, "whoosh", 0.35],
    [30, "engine", 0.28],
    [62, "engine", 0.2],
    [90, "alert", 0.22],
    ...range(60, 230, 10).map((f): Cue => [f, "tick", 0.15]),
  ],
  tempur: [
    [0, "whoosh", 0.35],
    [65, "alert", 0.35],
    [72, "pop-low", 0.35],
    [175, "alert", 0.35],
    [182, "pop-low", 0.35],
  ],
  daulat: [
    [0, "whoosh", 0.35],
    [38, "jet", 0.55],
    [52, "jet", 0.45],
    [66, "jet", 0.45],
    [90, "boom", 0.4],
    [98, "boom", 0.35],
    [106, "boom", 0.35],
    [114, "boom", 0.3],
    [168, "engine", 0.3],
  ],
  angka: [[0, "whoosh", 0.35], ...range(30, 102, 18).map((f): Cue => [f, "rise", 0.3])],
  esscom: [[0, "whoosh", 0.35], [10, "boat", 0.18], ...range(25, 370, 45).map((f): Cue => [f, "radar", 0.18])],
  wira: [
    [0, "whoosh-soft", 0.4],
    ...range(20, 92, 8).map((f): Cue => [f, "chime", 0.1]),
    [120, "bell", 0.45],
  ],
};

export const TOTAL = SCENES.reduce((s, x) => s + x.dur, 0);

// ---------- Shared UI ----------
const Fade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, dur - 12, dur], [0, 1, 1, 0], clamp);
  // Slow camera push-in, plus a small lift as the scene enters.
  const zoom = interpolate(f, [0, dur], [1, 1.04], clamp);
  const lift = interpolate(f, [0, 18], [24, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translateY(${lift}px) scale(${zoom})` }}>{children}</AbsoluteFill>
  );
};

const Panel: React.FC<{
  step: string;
  date: string;
  title: string;
  body: string[];
  width?: number;
}> = ({ step, date, title, body, width = 640 }) => {
  const f = useCurrentFrame();
  const a = ease(f, 6, 30);
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        top: 150,
        width,
        fontFamily: FONT,
        color: NAVY,
        opacity: a,
        transform: `translateX(${(1 - a) * -40}px)`,
      }}
    >
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 24 }}>
        <div
          style={{
            background: NAVY,
            color: "white",
            fontWeight: 800,
            fontSize: 26,
            padding: "8px 16px",
            borderRadius: 10,
          }}
        >
          {step}
        </div>
        <div
          style={{
            background: GOLD,
            color: NAVY,
            fontWeight: 800,
            fontSize: 26,
            padding: "8px 16px",
            borderRadius: 10,
            letterSpacing: 1,
          }}
        >
          {date}
        </div>
      </div>
      <div style={{ fontWeight: 800, fontSize: 62, lineHeight: 1.05, marginBottom: 28 }}>{title}</div>
      {body.map((b, i) => {
        const p = ease(f, 26 + i * 14, 50 + i * 14);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 16,
              fontSize: 31,
              lineHeight: 1.35,
              marginBottom: 18,
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
            }}
          >
            <div
              style={{
                minWidth: 14,
                height: 14,
                marginTop: 14,
                background: RED,
                transform: "rotate(45deg)",
              }}
            />
            <div>{b}</div>
          </div>
        );
      })}
    </div>
  );
};

const Stage: React.FC<{ ox: number; oy: number; children: React.ReactNode }> = ({ ox, oy, children }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, fontFamily: FONT }}>
    <g transform={`translate(${ox} ${oy})`}>{children}</g>
  </svg>
);

const Pin: React.FC<{
  U: number;
  x: number;
  y: number;
  z?: number;
  label: string;
  color?: string;
  t: number;
  side?: "left" | "right";
}> = ({ U, x, y, z = 0.3, label, color = RED, t, side = "right" }) => {
  const P = makeIso(U);
  const [px, py] = P(x, y, z);
  const s = Math.max(0, t);
  const h = 70 * s;
  const tw = label.length * 15 + 30;
  const lx = side === "right" ? px + 18 : px - 18 - tw;
  return (
    <g opacity={Math.min(1, s * 2)}>
      <ellipse cx={px} cy={py} rx={14 * s} ry={7 * s} fill="rgba(0,0,0,0.25)" />
      <line x1={px} y1={py} x2={px} y2={py - h} stroke={NAVY} strokeWidth={3} />
      <circle cx={px} cy={py - h} r={13 * s} fill={color} stroke="white" strokeWidth={4} />
      <g opacity={interpolate(s, [0.6, 1], [0, 1], clamp)}>
        <rect x={lx} y={py - h - 22} width={tw} height={44} rx={10} fill="white" stroke={NAVY} strokeWidth={2} />
        <text x={lx + tw / 2} y={py - h + 9} fontSize={26} fontWeight={800} fill={NAVY} textAnchor="middle">
          {label}
        </text>
      </g>
    </g>
  );
};

const Pulse: React.FC<{ U: number; x: number; y: number; z?: number; frame: number; start: number; color?: string }> = ({
  U,
  x,
  y,
  z = 0.3,
  frame,
  start,
  color = RED,
}) => {
  if (frame < start) return null;
  const P = makeIso(U);
  const [px, py] = P(x, y, z);
  const rings = [0, 15, 30].map((o) => {
    const t = ((frame - start + o) % 45) / 45;
    return (
      <ellipse
        key={o}
        cx={px}
        cy={py}
        rx={10 + t * U * 1.1}
        ry={(10 + t * U * 1.1) / 2}
        fill="none"
        stroke={color}
        strokeWidth={4}
        opacity={1 - t}
      />
    );
  });
  const b = pop(frame, start, 14);
  return (
    <g>
      {rings}
      <g transform={`translate(${px} ${py - 60}) scale(${b})`}>
        <path d="M0,-26 L24,16 L-24,16 Z" fill={color} stroke="white" strokeWidth={4} strokeLinejoin="round" />
        <text x={0} y={11} fontSize={24} fontWeight={800} fill="white" textAnchor="middle">
          !
        </text>
      </g>
    </g>
  );
};

type Item = { depth: number; node: React.ReactNode };
const draw = (items: Item[]) =>
  [...items].sort((a, b) => a.depth - b.depth).map((it, i) => <React.Fragment key={i}>{it.node}</React.Fragment>);

// Coastal village diorama tiles: land x<4, sand x=4, sea x>=5
const coastTiles = (w: number, d: number, landTo = 4): Tile[] =>
  rect(0, 0, w, d, (x) => (x < landTo ? "land" : x === landTo ? "sand" : "sea"));

// ---------- Scene 1: Title ----------
const TitleScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 46;
  const tiles = rect(0, 0, 8, 8, (x, y) => {
    const r = Math.hypot(x - 3.5, y - 3.5);
    return r < 2.6 ? "land" : r < 3.3 ? "sand" : "sea";
  });
  const reveal = ease(f, 0, 50);
  const t = ease(f, 25, 55);
  const t2 = ease(f, 45, 75);
  const rise = interpolate(f, [0, 60], [60, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Stage ox={1360} oy={300 + rise}>
        <Ground U={U} tiles={tiles} frame={f} reveal={reveal} />
        <g opacity={ease(f, 30, 50)}>
          {draw([
            { depth: 4, node: <House U={U} x={2} y={2} /> },
            { depth: 6, node: <House U={U} x={3.4} y={2.6} roof="#2F5DA8" /> },
            { depth: 7, node: <House U={U} x={2.2} y={4} roof="#E0A23D" /> },
            { depth: 3, node: <Palm U={U} x={1.4} y={1.6} /> },
            { depth: 9, node: <Palm U={U} x={4.6} y={4.4} /> },
            { depth: 8, node: <Tree U={U} x={1.5} y={4.6} /> },
            { depth: 10, node: <Boat U={U} x={5.6 + Math.sin(f / 30) * 0.2} y={5.6} /> },
          ])}
        </g>
      </Stage>
      <div style={{ position: "absolute", left: 110, top: 300, fontFamily: FONT, color: NAVY, width: 820 }}>
        <div
          style={{
            display: "inline-block",
            background: GOLD,
            fontWeight: 800,
            fontSize: 28,
            padding: "8px 18px",
            borderRadius: 10,
            letterSpacing: 2,
            opacity: t,
          }}
        >
          SABAH · 2013
        </div>
        <div
          style={{
            fontSize: 108,
            fontWeight: 800,
            lineHeight: 0.98,
            marginTop: 24,
            opacity: t,
            transform: `translateY(${(1 - t) * 30}px)`,
          }}
        >
          PENCEROBOHAN
          <br />
          <span style={{ color: RED }}>LAHAD DATU</span>
        </div>
        <div style={{ fontSize: 36, marginTop: 28, opacity: t2 }}>
          Kisah kebuntuan, pertempuran &amp; <b>Ops Daulat</b>
        </div>
        <div style={{ fontSize: 26, marginTop: 14, opacity: t2 * 0.75 }}>Sebuah infografik isometrik</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 2: Lokasi ----------
const coast = (y: number) => (y <= 4 ? 10 : y <= 6 ? 4 : y <= 9 ? 8 : 6);
const MapScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 40;
  const tiles: Tile[] = rect(0, 0, 14, 12, (x, y) => (x < coast(y) ? "land" : "sea"));
  const reveal = ease(f, 0, 45);
  const P = makeIso(U);
  // route from Tawi-Tawi (off map, east) to Tanduo
  const rt = ease(f, 120, 200);
  const A = P(16, 7, 0.2);
  const B = P(10.4, 2.6, 0.25);
  const Cc = P(15, 1, 0.2);
  const route: [number, number][] = [];
  for (let i = 0; i <= 40 * rt; i++) {
    const t = i / 40;
    route.push([
      (1 - t) ** 2 * A[0] + 2 * (1 - t) * t * Cc[0] + t * t * B[0],
      (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * Cc[1] + t * t * B[1],
    ]);
  }
  const landItems: Item[] = [];
  for (let x = 0; x < 14; x++)
    for (let y = 0; y < 12; y++) {
      if (x < coast(y) - 1 && hash(x, y) > 0.72)
        landItems.push({ depth: x + y, node: <Tree U={U} x={x + 0.45} y={y + 0.45} /> });
    }
  return (
    <AbsoluteFill>
      <Panel
        step="01"
        date="LOKASI"
        title="Pantai timur Sabah"
        body={[
          "Lahad Datu terletak di pantai timur Sabah, berhadapan Laut Sulawesi.",
          "Kampung Tanduo terletak di kawasan Felda Sahabat, daerah Lahad Datu.",
          "Kepulauan Tawi-Tawi di selatan Filipina terletak tidak jauh di seberang laut.",
        ]}
        width={600}
      />
      <Stage ox={1290} oy={250}>
        <Ground U={U} tiles={tiles} frame={f} reveal={reveal} />
        <g opacity={ease(f, 40, 70)}>{draw(landItems)}</g>
        <polyline
          points={pts(route)}
          fill="none"
          stroke={RED}
          strokeWidth={5}
          strokeDasharray="14 10"
          strokeDashoffset={-f * 1.5}
        />
        {rt > 0.05 && (
          <g opacity={ease(f, 120, 140)}>
            <rect x={A[0] - 270} y={A[1] + 20} width={300} height={74} rx={12} fill={NAVY} />
            <text x={A[0] - 120} y={A[1] + 52} fontSize={22} fontWeight={800} fill="white" textAnchor="middle">
              Simunul, Tawi-Tawi
            </text>
            <text x={A[0] - 120} y={A[1] + 80} fontSize={20} fill="white" textAnchor="middle">
              (selatan Filipina)
            </text>
          </g>
        )}
        <Pin U={U} x={3.5} y={5.5} label="Lahad Datu" color={NAVY} t={pop(f, 60)} side="left" />
        <Pin U={U} x={7.5} y={8.5} label="Semporna" color={NAVY} t={pop(f, 80)} />
        <Pin U={U} x={9.5} y={2.5} label="Kg. Tanduo" t={pop(f, 100)} />
        <text {...{ x: P(11, 7)[0], y: P(11, 7)[1] }} fontSize={26} fontWeight={800} fill="white" opacity={0.85}>
          LAUT SULAWESI
        </text>
        <text {...{ x: P(0, 0)[0] - 40, y: P(0, 0)[1] - 30 }} fontSize={30} fontWeight={800} fill={shade("#2F6B3A", 1)} opacity={ease(f, 40, 60)}>
          SABAH
        </text>
      </Stage>
    </AbsoluteFill>
  );
};

// ---------- Scene 3: Pendaratan ----------
const LandingScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 58;
  const tiles = coastTiles(10, 8);
  const count = Math.round(interpolate(f, [110, 220], [0, 235], clamp));
  const items: Item[] = [
    { depth: 2, node: <House U={U} x={0.6} y={1.1} /> },
    { depth: 5, node: <House U={U} x={1.2} y={3.4} roof="#E0A23D" /> },
    { depth: 8, node: <House U={U} x={0.7} y={5.8} /> },
    { depth: 4.2, node: <Palm U={U} x={3.3} y={0.8} /> },
    { depth: 10, node: <Palm U={U} x={3.4} y={6.6} /> },
    { depth: 6, node: <Tree U={U} x={2.4} y={2.2} /> },
  ];
  [1.3, 2.8, 4.3, 5.8].forEach((y, i) => {
    const t = ease(f, 30 + i * 12, 130 + i * 12);
    const x = 10.5 - t * 5.2;
    const bob = Math.sin(f / 9 + i) * 0.03;
    items.push({ depth: x + y + 0.5, node: <Boat U={U} x={x} y={y} z={0.22 + bob} color="#E9E4DA" cabin="#6B7380" /> });
  });
  // figures on the beach
  for (let i = 0; i < 24; i++) {
    const appear = 120 + i * 4;
    if (f < appear) continue;
    const gx = 4.05 + (i % 3) * 0.3;
    const gy = 0.6 + Math.floor(i / 3) * 0.85 + (i % 3) * 0.12;
    const p = pop(f, appear, 12);
    items.push({
      depth: gx + gy + 0.3,
      node: (
        <g opacity={p}>
          <Person U={U} x={gx} y={gy} color="#5A5A5A" s={0.9} />
        </g>
      ),
    });
  }
  return (
    <AbsoluteFill>
      <Panel
        step="02"
        date="11 FEB 2013"
        title="Pendaratan di Kampung Tanduo"
        body={[
          "Kira-kira 235 individu, sebahagiannya bersenjata, tiba dengan bot.",
          "Mereka pengikut Jamalul Kiram III, yang mendakwa sebagai Sultan Sulu.",
          "Diketuai adiknya, Agbimuddin Kiram.",
        ]}
      />
      <Stage ox={1280} oy={340}>
        <Ground U={U} tiles={tiles} frame={f} reveal={ease(f, 0, 30)} />
        {draw(items)}
      </Stage>
      <div
        style={{
          position: "absolute",
          right: 110,
          bottom: 150,
          fontFamily: FONT,
          background: "white",
          border: `3px solid ${NAVY}`,
          borderRadius: 18,
          padding: "16px 30px",
          color: NAVY,
          opacity: ease(f, 105, 125),
          boxShadow: `8px 8px 0 ${NAVY}`,
        }}
      >
        <div style={{ fontSize: 84, fontWeight: 800, color: RED, lineHeight: 1 }}>±{count}</div>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 1 }}>PENCEROBOH MENDARAT</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scene 4: Kebuntuan ----------
const StandoffScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 58;
  const P = makeIso(U);
  const tiles = coastTiles(10, 8);
  const items: Item[] = [
    { depth: 2, node: <House U={U} x={1.6} y={2.2} /> },
    { depth: 5, node: <House U={U} x={2.2} y={4.0} roof="#E0A23D" /> },
    { depth: 4.2, node: <Palm U={U} x={3.4} y={1.0} /> },
  ];
  // intruder group in the village
  for (let i = 0; i < 12; i++) {
    const gx = 2.6 + (i % 4) * 0.3;
    const gy = 2.6 + Math.floor(i / 4) * 0.35;
    items.push({ depth: gx + gy, node: <Person U={U} x={gx} y={gy} color="#5A5A5A" s={0.85} /> });
  }
  // police / army vehicles move to cordon positions
  const ring: [number, number][] = [
    [0.1, 0.4],
    [0.1, 3.6],
    [0.1, 6.6],
    [2.2, 6.9],
    [3.6, 6.9],
    [2.0, 0.1],
    [3.6, 0.1],
  ];
  ring.forEach(([x, y], i) => {
    const t = ease(f, 30 + i * 8, 90 + i * 8);
    const sx = x - (1 - t) * 3;
    items.push({
      depth: sx + y + 0.6,
      node: (
        <g opacity={t}>
          <Box U={U} x={sx} y={y} z={0.3} w={0.7} d={0.42} h={0.3} color={i % 2 ? ARMY : POLICE} />
          <Box U={U} x={sx + 0.08} y={y + 0.06} z={0.6} w={0.35} d={0.3} h={0.18} color={i % 2 ? ARMY : POLICE} topColor="#DDE6F2" />
        </g>
      ),
    });
  });
  // navy boats patrolling at sea
  [1.5, 5.5].forEach((y, i) => {
    const x = 7 + Math.sin(f / 40 + i * 2) * 1.2;
    items.push({ depth: x + y, node: <Boat U={U} x={x} y={y} color="#9AA6B4" cabin={NAVY} /> });
  });
  const cordonT = ease(f, 90, 130);
  const corners = [P(-0.2, -0.2, 0.32), P(4.9, -0.2, 0.32), P(4.9, 7.6, 0.32), P(-0.2, 7.6, 0.32)];
  const day = Math.min(18, Math.max(1, Math.floor(interpolate(f, [60, 240], [1, 18], clamp))));
  return (
    <AbsoluteFill>
      <Panel
        step="03"
        date="11 FEB – 1 MAC"
        title="Kebuntuan 18 hari"
        body={[
          "Kumpulan itu menuntut Sabah sebagai wilayah Kesultanan Sulu.",
          "Polis & tentera mengepung kawasan; laluan laut dikawal.",
          "Rundingan diadakan, tarikh akhir untuk berundur dilanjutkan berkali-kali.",
        ]}
      />
      <Stage ox={1280} oy={340}>
        <Ground U={U} tiles={tiles} frame={f} reveal={1} />
        <polygon
          points={pts(corners)}
          fill={`rgba(224,72,62,${0.08 * cordonT})`}
          stroke={RED}
          strokeWidth={4}
          strokeDasharray="16 10"
          strokeDashoffset={-f}
          opacity={cordonT}
        />
        {draw(items)}
      </Stage>
      <div
        style={{
          position: "absolute",
          right: 110,
          bottom: 140,
          fontFamily: FONT,
          display: "flex",
          gap: 14,
          alignItems: "flex-end",
          opacity: ease(f, 50, 70),
        }}
      >
        <div
          style={{
            background: NAVY,
            color: "white",
            borderRadius: 16,
            padding: "14px 26px",
            textAlign: "center",
            boxShadow: `8px 8px 0 ${GOLD}`,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 2, color: GOLD }}>HARI</div>
          <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1 }}>{day}</div>
        </div>
      </div>
      <Legend
        items={[
          [POLICE, "PDRM"],
          [ARMY, "ATM"],
          ["#5A5A5A", "Penceroboh"],
        ]}
        opacity={ease(f, 80, 100)}
      />
    </AbsoluteFill>
  );
};

const Legend: React.FC<{ items: [string, string][]; opacity: number }> = ({ items, opacity }) => (
  <div
    style={{
      position: "absolute",
      left: 110,
      bottom: 150,
      display: "flex",
      gap: 28,
      fontFamily: FONT,
      fontSize: 24,
      fontWeight: 800,
      color: NAVY,
      opacity,
    }}
  >
    {items.map(([c, l]) => (
      <div key={l} style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div style={{ width: 22, height: 22, background: c, borderRadius: 4 }} />
        {l}
      </div>
    ))}
  </div>
);

// ---------- Scene 5: Pertempuran ----------
const MiniVillage: React.FC<{ f: number; ox: number; oy: number; start: number; seaSide?: boolean }> = ({
  f,
  ox,
  oy,
  start,
  seaSide,
}) => {
  const U = 42;
  const tiles = rect(0, 0, 6, 6, (x) => (seaSide && x >= 5 ? "sea" : seaSide && x === 4 ? "sand" : "land"));
  const items: Item[] = [
    { depth: 1, node: <House U={U} x={0.6} y={0.6} /> },
    { depth: 4, node: <House U={U} x={2.2} y={1.2} roof="#E0A23D" /> },
    { depth: 6, node: <House U={U} x={1.0} y={3.4} /> },
    { depth: 7, node: <Palm U={U} x={3.5} y={3.6} /> },
    { depth: 3, node: <Tree U={U} x={3.4} y={0.3} /> },
  ];
  if (seaSide) items.push({ depth: 9, node: <Boat U={U} x={5} y={2 + Math.sin(f / 30) * 0.3} /> });
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${ox} ${oy})`}>
        <Ground U={U} tiles={tiles} frame={f} reveal={ease(f, start - 20, start + 10)} />
        <g opacity={ease(f, start, start + 15)}>{draw(items)}</g>
        <Pulse U={U} x={2.6} y={2.8} frame={f} start={start + 25} />
      </g>
    </svg>
  );
};

const BattleScene: React.FC = () => {
  const f = useCurrentFrame();
  const Card: React.FC<{ left: number; start: number; date: string; place: string; text: string; n: string }> = ({
    left,
    start,
    date,
    place,
    text,
    n,
  }) => {
    const a = ease(f, start + 30, start + 55);
    return (
      <div
        style={{
          position: "absolute",
          left,
          top: 700,
          width: 760,
          fontFamily: FONT,
          color: NAVY,
          opacity: a,
          transform: `translateY(${(1 - a) * 20}px)`,
          background: "white",
          border: `3px solid ${NAVY}`,
          borderRadius: 18,
          padding: "20px 28px",
          boxShadow: `8px 8px 0 ${NAVY}`,
          display: "flex",
          gap: 24,
          alignItems: "center",
        }}
      >
        <div style={{ textAlign: "center", minWidth: 120 }}>
          <div style={{ fontSize: 76, fontWeight: 800, color: RED, lineHeight: 1 }}>{n}</div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>GUGUR</div>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: RED, letterSpacing: 1 }}>{date}</div>
          <div style={{ fontSize: 30, fontWeight: 800 }}>{place}</div>
          <div style={{ fontSize: 24, marginTop: 6 }}>{text}</div>
        </div>
      </div>
    );
  };
  const h = ease(f, 0, 25);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 110, fontFamily: FONT, color: NAVY, opacity: h }}>
        <div style={{ display: "flex", gap: 14 }}>
          <span style={{ background: NAVY, color: "white", fontWeight: 800, fontSize: 26, padding: "8px 16px", borderRadius: 10 }}>
            04
          </span>
          <span style={{ background: GOLD, fontWeight: 800, fontSize: 26, padding: "8px 16px", borderRadius: 10 }}>
            1 – 2 MAC 2013
          </span>
        </div>
        <div style={{ fontWeight: 800, fontSize: 62, marginTop: 18 }}>Kebuntuan bertukar menjadi pertempuran</div>
      </div>
      <MiniVillage f={f} ox={500} oy={400} start={40} />
      <MiniVillage f={f} ox={1420} oy={400} start={150} seaSide />
      <Card
        left={110}
        start={40}
        date="1 MAC 2013"
        place="Kampung Tanduo, Lahad Datu"
        text="Tembak-menembak pertama. 2 komando VAT 69 PDRM terkorban."
        n="2"
      />
      <Card
        left={1050}
        start={150}
        date="2 MAC 2013"
        place="Kg. Sri Jaya Simunul, Semporna"
        text="Serang hendap oleh kumpulan bersenjata. 6 anggota polis terkorban."
        n="6"
      />
    </AbsoluteFill>
  );
};

// ---------- Scene 6: Ops Daulat ----------
const JET_HALF: [number, number][] = [
  [1.2, 0],
  [0.35, 0.12],
  [0.05, 0.8],
  [-0.2, 0.8],
  [-0.15, 0.12],
  [-0.65, 0.1],
  [-0.85, 0.4],
  [-1, 0.4],
  [-0.92, 0],
];
const JET = [...JET_HALF, ...JET_HALF.slice(1, -1).reverse().map(([x, y]) => [x, -y] as [number, number])];

export const Jet: React.FC<{ U: number; x: number; y: number; z: number; shadow?: boolean }> = ({
  U,
  x,
  y,
  z,
  shadow: withShadow = true,
}) => {
  const P = makeIso(U);
  const shadow = JET.map(([jx, jy]) => P(x + jx, y + jy, 0.3));
  const body = JET.map(([jx, jy]) => P(x + jx, y + jy, z));
  return (
    <g>
      {withShadow && <polygon points={pts(shadow)} fill="rgba(0,0,0,0.18)" />}
      <polygon points={pts(body)} fill="#7D8794" stroke="#4B5563" strokeWidth={2} />
    </g>
  );
};

const DaulatScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 50;
  const P = makeIso(U);
  const tiles = rect(0, 0, 12, 9, (x) => (x >= 10 ? "sea" : x === 9 ? "sand" : "land"));
  const items: Item[] = [];
  for (let x = 0; x < 9; x++)
    for (let y = 0; y < 9; y++) {
      const inZone = x >= 5 && x <= 7 && y >= 2 && y <= 5;
      if (!inZone && hash(x, y) > 0.55) items.push({ depth: x + y, node: <Tree U={U} x={x + 0.4} y={y + 0.4} /> });
    }
  items.push({ depth: 12, node: <House U={U} x={6.1} y={3.2} s={0.9} /> });
  items.push({ depth: 13, node: <House U={U} x={6.6} y={4.6} s={0.8} roof="#E0A23D" /> });
  // ground troops (trucks) moving in from the west
  [1.2, 4.0, 6.8].forEach((y, i) => {
    const t = ease(f, 170 + i * 10, 280 + i * 10);
    const x = -1 + t * 4.2;
    items.push({
      depth: x + y + 0.5,
      node: (
        <g opacity={ease(f, 165 + i * 10, 180 + i * 10)}>
          <Box U={U} x={x} y={y} z={0.3} w={1.0} d={0.5} h={0.35} color={ARMY} />
          <Box U={U} x={x + 0.7} y={y + 0.05} z={0.65} w={0.3} d={0.4} h={0.2} color={shade(ARMY, 1.2)} />
        </g>
      ),
    });
  });
  const zone = [P(5, 2, 0.32), P(8, 2, 0.32), P(8, 6, 0.32), P(5, 6, 0.32)];
  const jets = [0, 1, 2].map((i) => {
    const t = interpolate(f, [40 + i * 14, 120 + i * 14], [0, 1], clamp);
    if (t <= 0 || t >= 1) return null;
    return <Jet key={i} U={U} x={-4 + t * 20} y={2.6 + i * 1.2} z={3.2} />;
  });
  const puffs = [
    [5.8, 2.8],
    [7.1, 3.6],
    [6.2, 5.0],
    [7.4, 5.4],
  ].map(([x, y], i) => {
    const s = 90 + i * 8;
    if (f < s) return null;
    const t = interpolate(f, [s, s + 60], [0, 1], clamp);
    const [px, py] = P(x, y, 0.4 + t * 1.2);
    return (
      <g key={i} opacity={1 - t}>
        <circle cx={px} cy={py} r={20 + t * 40} fill={GOLD} opacity={0.7} />
        <circle cx={px + 10} cy={py - 10} r={12 + t * 30} fill="#F7E0A8" />
      </g>
    );
  });
  return (
    <AbsoluteFill>
      <Panel
        step="05"
        date="5 MAC 2013"
        title="Ops Daulat dilancarkan"
        body={[
          "Serangan udara oleh jet pejuang TUDM: F/A-18D Hornet & BAE Hawk.",
          "Disusuli operasi darat bersepadu ATM & PDRM.",
          "Kawasan Tanduo dibersihkan secara berperingkat.",
        ]}
      />
      <Stage ox={1300} oy={330}>
        <Ground U={U} tiles={tiles} frame={f} reveal={ease(f, 0, 30)} />
        <polygon
          points={pts(zone)}
          fill="rgba(224,72,62,0.15)"
          stroke={RED}
          strokeWidth={4}
          strokeDasharray="14 10"
          opacity={ease(f, 20, 40)}
        />
        {draw(items)}
        {puffs}
        {jets}
      </Stage>
      <Legend
        items={[
          ["#7D8794", "Jet TUDM"],
          [ARMY, "Pasukan darat"],
          [RED, "Zon operasi"],
        ]}
        opacity={ease(f, 60, 80)}
      />
    </AbsoluteFill>
  );
};

// ---------- Scene 7: Angka ----------
const StatsScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 48;
  const P = makeIso(U);
  const data = [
    { v: 235, label: "Mendarat", c: "#6B7380" },
    { v: 149, label: "Ditahan", c: GOLD },
    { v: 56, label: "Penceroboh maut", c: "#4B5563" },
    { v: 10, label: "Wira gugur", c: POLICE },
    { v: 6, label: "Orang awam", c: RED },
  ];
  const floor = rect(0, 0, 12, 3, () => "road");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 110, fontFamily: FONT, color: NAVY, opacity: ease(f, 0, 20) }}>
        <div style={{ display: "flex", gap: 14 }}>
          <span style={{ background: NAVY, color: "white", fontWeight: 800, fontSize: 26, padding: "8px 16px", borderRadius: 10 }}>
            06
          </span>
          <span style={{ background: GOLD, fontWeight: 800, fontSize: 26, padding: "8px 16px", borderRadius: 10 }}>
            DALAM ANGKA
          </span>
        </div>
        <div style={{ fontWeight: 800, fontSize: 62, marginTop: 18 }}>Harga sebuah pencerobohan</div>
        <div style={{ fontSize: 26, marginTop: 8, opacity: 0.75, width: 760 }}>
          Anggaran bagi tempoh kebuntuan, 11 Feb – 24 Mac 2013. Angka sedikit berbeza mengikut sumber.
        </div>
      </div>
      <Stage ox={1000} oy={600}>
        <Ground U={U} tiles={floor} frame={f} reveal={ease(f, 0, 25)} />
        {data.map((d, i) => {
          const t = interpolate(f, [30 + i * 18, 90 + i * 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const h = Math.max(0.08, (d.v / 235) * 7) * t;
          const x = 0.6 + i * 2.25;
          const y = 0.8;
          const [tx, ty] = P(x + 0.6, y + 0.6, 0.3 + h);
          const [lx, ly] = P(x + 0.6, y + 2.7, 0);
          return (
            <g key={d.label}>
              <Box U={U} x={x} y={y} z={0.3} w={1.2} d={1.2} h={h} color={d.c} />
              <text x={tx} y={ty - 22} fontSize={46} fontWeight={800} fill={NAVY} textAnchor="middle" opacity={t}>
                {Math.round(d.v * t)}
              </text>
              <text x={lx - 20} y={ly + 30} fontSize={24} fontWeight={800} fill={NAVY} textAnchor="middle" opacity={t}>
                {d.label}
              </text>
            </g>
          );
        })}
      </Stage>
    </AbsoluteFill>
  );
};

// ---------- Scene 8: ESSCOM ----------
const EsscomScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 46;
  const P = makeIso(U);
  const tiles = rect(0, 0, 12, 12, (x, y) => {
    const r = Math.hypot(x - 5.5, y - 5.5);
    return r < 2.4 ? "land" : r < 3.1 ? "sand" : "sea";
  });
  const items: Item[] = [
    { depth: 9, node: <House U={U} x={4.4} y={4.2} /> },
    { depth: 11.5, node: <House U={U} x={5.6} y={5.4} roof="#E0A23D" /> },
    { depth: 8, node: <Palm U={U} x={3.8} y={4.6} /> },
    { depth: 12.6, node: <Palm U={U} x={6.4} y={6.4} /> },
  ];
  // watch tower
  items.push({
    depth: 10.5,
    node: (
      <g>
        <Box U={U} x={6.0} y={4.2} z={0.3} w={0.25} d={0.25} h={2.2} color="#C9CFD6" />
        <Box U={U} x={5.8} y={4.0} z={2.5} w={0.65} d={0.65} h={0.35} color={NAVY} />
      </g>
    ),
  });
  // radar sweep from tower
  const [rx, ry] = P(6.12, 4.32, 2.9);
  const ang = (f * 4) % 360;
  [0, 1, 2].forEach((i) => {
    const a = (f / 70) * Math.PI * 2 + (i * Math.PI * 2) / 3;
    const x = 5.5 + Math.cos(a) * 4.4 - 0.6;
    const y = 5.5 + Math.sin(a) * 4.4 - 0.2;
    items.push({ depth: x + y, node: <Boat U={U} x={x} y={y} color="#9AA6B4" cabin={NAVY} /> });
  });
  return (
    <AbsoluteFill>
      <Panel
        step="07"
        date="SELEPAS 2013"
        title="Perisai pantai timur"
        body={[
          "Kebuntuan berakhir 24 Mac; Ops Daulat ditamatkan 29 Jun 2013.",
          "ESSCOM & zon keselamatan ESSZONE ditubuhkan — dari Kudat hingga Tawau.",
          "Rondaan laut, perintah berkurung di perairan & kawalan sempadan diperketat.",
        ]}
      />
      <Stage ox={1300} oy={260}>
        <Ground U={U} tiles={tiles} frame={f} reveal={ease(f, 0, 30)} />
        <ellipse
          cx={P(5.5, 5.5, 0.2)[0]}
          cy={P(5.5, 5.5, 0.2)[1]}
          rx={4.4 * U * 1.22}
          ry={4.4 * U * 0.71}
          fill="none"
          stroke="white"
          strokeWidth={3}
          strokeDasharray="10 12"
          opacity={0.7}
        />
        {draw(items)}
        <g transform={`translate(${rx} ${ry})`} opacity={0.5}>
          <path
            d={`M0,0 L${Math.cos((ang * Math.PI) / 180) * 260},${Math.sin((ang * Math.PI) / 180) * 130} A260,130 0 0 1 ${
              Math.cos(((ang + 25) * Math.PI) / 180) * 260
            },${Math.sin(((ang + 25) * Math.PI) / 180) * 130} Z`}
            fill={GOLD}
          />
        </g>
      </Stage>
    </AbsoluteFill>
  );
};

// ---------- Scene 9: Wira ----------
const HeroesScene: React.FC = () => {
  const f = useCurrentFrame();
  const U = 52;
  const P = makeIso(U);
  const floor = rect(0, 0, 11, 2, () => "road");
  const a = ease(f, 120, 150);
  return (
    <AbsoluteFill>
      <Stage ox={960} oy={330}>
        <g transform={`translate(${-P(5.5, 1)[0]} 0)`}>
          <Ground U={U} tiles={floor} frame={f} reveal={ease(f, 0, 20)} />
          {Array.from({ length: 10 }).map((_, i) => {
            const t = ease(f, 20 + i * 8, 60 + i * 8);
            const [gx, gy] = P(0.75 + i + 0.2, 0.7 + 0.2, 0.3 + 2.2 * t + 0.3);
            return (
              <g key={i}>
                <Box U={U} x={0.75 + i} y={0.7} z={0.3} w={0.4} d={0.4} h={2.2 * t} color={NAVY} />
                <Box U={U} x={0.7 + i} y={0.65} z={0.3 + 2.2 * t} w={0.5} d={0.5} h={0.12 * t} color={GOLD} />
                <circle cx={gx} cy={gy - 6} r={8 + Math.sin(f / 6 + i) * 2} fill={GOLD} opacity={0.8 * t} />
              </g>
            );
          })}
        </g>
      </Stage>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 660,
          textAlign: "center",
          fontFamily: FONT,
          color: NAVY,
          opacity: a,
          transform: `translateY(${(1 - a) * 20}px)`,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, color: RED }}>MENGENANG</div>
        <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.05 }}>10 Wira Negara</div>
        <div style={{ fontSize: 32, marginTop: 14 }}>
          Anggota PDRM &amp; ATM yang gugur mempertahankan kedaulatan Sabah, Malaysia.
        </div>
        <div style={{ fontSize: 26, marginTop: 30, fontWeight: 800, opacity: ease(f, 180, 210) }}>
          PENCEROBOHAN LAHAD DATU · 2013
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Timeline bar ----------
const MARKS = [
  { label: "11 FEB", scene: 2 },
  { label: "1–2 MAC", scene: 4 },
  { label: "5 MAC", scene: 5 },
  { label: "24 MAC", scene: 7 },
  { label: "29 JUN", scene: 7 },
];
const Timeline: React.FC = () => {
  const f = useCurrentFrame();
  let acc = 0;
  let idx = 0;
  SCENES.forEach((s, i) => {
    if (f >= acc) idx = i;
    acc += s.dur;
  });
  const vis = interpolate(f, [150, 170, TOTAL - 280, TOTAL - 260], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        right: 110,
        bottom: 56,
        height: 40,
        fontFamily: FONT,
        opacity: vis,
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, height: 4, background: "#C5D3DD", borderRadius: 2 }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          width: `${(f / TOTAL) * 100}%`,
          top: 18,
          height: 4,
          background: NAVY,
          borderRadius: 2,
        }}
      />
      {MARKS.map((m, i) => {
        const left = (i / (MARKS.length - 1)) * 100;
        const active = idx >= m.scene;
        return (
          <div key={m.label} style={{ position: "absolute", left: `${left}%`, transform: "translateX(-50%)", textAlign: "center" }}>
            <div
              style={{
                width: 16,
                height: 16,
                margin: "12px auto 0",
                background: active ? RED : "#C5D3DD",
                transform: "rotate(45deg)",
              }}
            />
            <div style={{ fontSize: 18, fontWeight: 800, color: active ? NAVY : "#8DA0AF", marginTop: 6, whiteSpace: "nowrap" }}>{m.label}</div>
          </div>
        );
      })}
    </div>
  );
};

const SCENE_COMPONENTS: Record<(typeof SCENES)[number]["id"], React.FC> = {
  title: TitleScene,
  lokasi: MapScene,
  darat: LandingScene,
  kebuntuan: StandoffScene,
  tempur: BattleScene,
  daulat: DaulatScene,
  angka: StatsScene,
  esscom: EsscomScene,
  wira: HeroesScene,
};

// Background music: louder between lines, ducked while the narrator speaks.
const VO_WINDOWS = (() => {
  let acc = 0;
  return SCENES.map((sc, i) => {
    const start = acc + VO_OFFSET;
    acc += sc.dur;
    return [start, start + VO_SECONDS[i] * 30] as const;
  });
})();
const musicVolume = (f: number) => {
  const duck = Math.max(
    ...VO_WINDOWS.map(([a, b]) => interpolate(f, [a - 10, a, b, b + 15], [0, 1, 1, 0], clamp)),
  );
  return interpolate(duck, [0, 1], [0.32, 0.11]);
};

export const LahadDatu: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 65% 40%, #F7FAFC 0%, #E3ECF2 60%, #D3E0E9 100%)",
        fontFamily: FONT,
      }}
    >
      {SCENES.map((s) => {
        const C = SCENE_COMPONENTS[s.id];
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={s.dur} name={s.id}>
            <Fade dur={s.dur}>
              <C />
            </Fade>
            {VO_AVAILABLE.has(s.vo) && (
              <Sequence from={12} layout="none">
                <Audio src={staticFile(s.vo)} />
              </Sequence>
            )}
            {(CUES[s.id] ?? []).map(([at, name, vol], i) => (
              <Sequence key={i} from={at} layout="none">
                <Audio src={staticFile(`sfx/${name}.mp3`)} volume={vol} />
              </Sequence>
            ))}
          </Sequence>
        );
        from += s.dur;
        return el;
      })}
      <Audio src={staticFile("music/latar.mp3")} volume={musicVolume} />
      <Timeline />
    </AbsoluteFill>
  );
};
