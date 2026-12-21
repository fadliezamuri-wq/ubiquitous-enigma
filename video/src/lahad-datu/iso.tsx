import React from "react";

// Isometric projection helpers (2:1 iso, 30°).
export const COS30 = Math.cos(Math.PI / 6);
export type Pt = [number, number];

export const makeIso =
  (U: number) =>
  (x: number, y: number, z = 0): Pt => [
    (x - y) * COS30 * U,
    (x + y) * 0.5 * U - z * U,
  ];

export const pts = (a: Pt[]) => a.map((p) => `${p[0]},${p[1]}`).join(" ");

export const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  const r = c((n >> 16) & 255);
  const g = c((n >> 8) & 255);
  const b = c(n & 255);
  return `rgb(${r},${g},${b})`;
};

export const hash = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

type BoxProps = {
  U: number;
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  color: string;
  topColor?: string;
  opacity?: number;
};

export const Box: React.FC<BoxProps> = ({
  U,
  x,
  y,
  z = 0,
  w,
  d,
  h,
  color,
  topColor,
  opacity = 1,
}) => {
  const P = makeIso(U);
  const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
  return (
    <g opacity={opacity}>
      <polygon points={pts(left)} fill={shade(color, 0.84)} />
      <polygon points={pts(right)} fill={shade(color, 0.68)} />
      <polygon points={pts(top)} fill={topColor ?? color} />
    </g>
  );
};

export const Pyramid: React.FC<{
  U: number;
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
}> = ({ U, x, y, z, w, d, h, color }) => {
  const P = makeIso(U);
  const a = P(x + w / 2, y + d / 2, z + h);
  const c00 = P(x, y, z);
  const c10 = P(x + w, y, z);
  const c11 = P(x + w, y + d, z);
  const c01 = P(x, y + d, z);
  return (
    <g>
      <polygon points={pts([c00, c10, a])} fill={shade(color, 1.1)} />
      <polygon points={pts([c00, c01, a])} fill={shade(color, 1.0)} />
      <polygon points={pts([c01, c11, a])} fill={shade(color, 0.85)} />
      <polygon points={pts([c10, c11, a])} fill={shade(color, 0.7)} />
    </g>
  );
};

export const House: React.FC<{ U: number; x: number; y: number; color?: string; roof?: string; s?: number }> = ({
  U,
  x,
  y,
  color = "#F4E3C1",
  roof = "#C4553F",
  s = 1,
}) => (
  <g>
    <Box U={U} x={x} y={y} z={0.3} w={0.8 * s} d={0.8 * s} h={0.6 * s} color={color} />
    <Pyramid U={U} x={x - 0.08} y={y - 0.08} z={0.3 + 0.6 * s} w={0.96 * s} d={0.96 * s} h={0.5 * s} color={roof} />
  </g>
);

export const Palm: React.FC<{ U: number; x: number; y: number; z?: number }> = ({ U, x, y, z = 0.3 }) => {
  const P = makeIso(U);
  const [tx, ty] = P(x + 0.06, y + 0.06, z + 1.25);
  return (
    <g>
      <Box U={U} x={x} y={y} z={z} w={0.12} d={0.12} h={1.2} color="#8B6B4A" />
      <ellipse cx={tx - U * 0.25} cy={ty + 4} rx={U * 0.32} ry={U * 0.12} fill="#3E9B57" />
      <ellipse cx={tx + U * 0.25} cy={ty + 4} rx={U * 0.32} ry={U * 0.12} fill="#2F8547" />
      <ellipse cx={tx} cy={ty - 2} rx={U * 0.22} ry={U * 0.16} fill="#4DB368" />
    </g>
  );
};

export const Tree: React.FC<{ U: number; x: number; y: number; z?: number }> = ({ U, x, y, z = 0.3 }) => {
  const P = makeIso(U);
  const [tx, ty] = P(x + 0.05, y + 0.05, z + 0.75);
  return (
    <g>
      <Box U={U} x={x} y={y} z={z} w={0.1} d={0.1} h={0.45} color="#7A5A3A" />
      <circle cx={tx} cy={ty} r={U * 0.3} fill="#3E9B57" />
      <circle cx={tx - U * 0.08} cy={ty - U * 0.08} r={U * 0.16} fill="#5BBF73" />
    </g>
  );
};

export const Person: React.FC<{ U: number; x: number; y: number; z?: number; color: string; s?: number }> = ({
  U,
  x,
  y,
  z = 0.3,
  color,
  s = 1,
}) => {
  const P = makeIso(U);
  const [hx, hy] = P(x + 0.06 * s, y + 0.06 * s, z + 0.5 * s);
  return (
    <g>
      <Box U={U} x={x} y={y} z={z} w={0.12 * s} d={0.12 * s} h={0.38 * s} color={color} />
      <circle cx={hx} cy={hy - U * 0.06 * s} r={U * 0.075 * s} fill="#E9C3A0" />
    </g>
  );
};

export const Boat: React.FC<{ U: number; x: number; y: number; z?: number; color?: string; cabin?: string }> = ({
  U,
  x,
  y,
  z = 0.22,
  color = "#F2F2F2",
  cabin = "#8A97A8",
}) => (
  <g>
    <Box U={U} x={x} y={y} z={z} w={1.3} d={0.45} h={0.22} color={color} />
    <Box U={U} x={x + 0.7} y={y + 0.1} z={z + 0.22} w={0.35} d={0.25} h={0.2} color={cabin} />
  </g>
);

// Ground built from tiles. kind: "land" | "sand" | "sea"
export type Tile = { x: number; y: number; kind: "land" | "sand" | "sea" | "road" };

const TILE_COLORS: Record<Tile["kind"], string> = {
  land: "#86C77A",
  sand: "#EBD8A6",
  sea: "#4FB3D9",
  road: "#B9C0C8",
};

export const Ground: React.FC<{ U: number; tiles: Tile[]; frame: number; reveal?: number }> = ({
  U,
  tiles,
  frame,
  reveal = 1,
}) => {
  const sorted = [...tiles].sort((a, b) => a.x + a.y - (b.x + b.y));
  const maxD = Math.max(...tiles.map((t) => t.x + t.y));
  return (
    <g>
      {sorted.map((t) => {
        const local = Math.max(0, Math.min(1, reveal * 1.6 - ((t.x + t.y) / maxD) * 0.6));
        const sea = t.kind === "sea";
        const wave = sea ? Math.sin(frame / 14 + (t.x + t.y) * 0.9) * 0.03 : 0;
        const h = sea ? 0.18 + wave : 0.3;
        const c =
          t.kind === "land" ? (hash(t.x, t.y) > 0.6 ? "#7DBF72" : TILE_COLORS.land) : TILE_COLORS[t.kind];
        return (
          <g
            key={`${t.x}-${t.y}`}
            opacity={local}
            transform={`translate(0 ${(1 - local) * -80})`}
          >
            <Box U={U} x={t.x} y={t.y} w={1} d={1} h={h} color={c} />
          </g>
        );
      })}
    </g>
  );
};

export const rect = (
  x0: number,
  y0: number,
  w: number,
  d: number,
  kind: (x: number, y: number) => Tile["kind"],
) => {
  const out: Tile[] = [];
  for (let x = x0; x < x0 + w; x++) for (let y = y0; y < y0 + d; y++) out.push({ x, y, kind: kind(x, y) });
  return out;
};
