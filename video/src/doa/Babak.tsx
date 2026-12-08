import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { Budak } from "./Budak";
import { H, W, julat, kelip, nyanyi, rawak } from "./util";

// ---------- komponen umum ----------

const Kanvas: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

const Kamera: React.FC<{ s: number; fx: number; fy: number; dx?: number; dy?: number; children: React.ReactNode }> = ({
  s,
  fx,
  fy,
  dx = 0,
  dy = 0,
  children,
}) => <g transform={`translate(${fx + dx} ${fy + dy}) scale(${s}) translate(${-fx} ${-fy})`}>{children}</g>;

const Letak: React.FC<{ x: number; y: number; s: number; r?: number; px?: number; py?: number; children: React.ReactNode }> = ({
  x,
  y,
  s,
  r = 0,
  px = 0,
  py = 0,
  children,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${r} ${px} ${py})`}>{children}</g>
  </g>
);

const Teddy: React.FC<{ x: number; y: number; s?: number; warna?: string }> = ({ x, y, s = 1, warna = "#c98b55" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-32} cy={-92} r={16} fill={warna} />
    <circle cx={32} cy={-92} r={16} fill={warna} />
    <ellipse cx={0} cy={-25} rx={45} ry={42} fill={warna} />
    <circle cx={0} cy={-75} r={38} fill={warna} />
    <ellipse cx={0} cy={-65} rx={16} ry={12} fill="#f1d3b0" />
    <circle cx={-13} cy={-82} r={4} fill="#2b1a10" />
    <circle cx={13} cy={-82} r={4} fill="#2b1a10" />
    <circle cx={0} cy={-68} r={4} fill="#2b1a10" />
    <ellipse cx={0} cy={-20} rx={24} ry={22} fill="#f1d3b0" />
  </g>
);

const Awan: React.FC<{ x: number; y: number; s?: number; muka?: boolean; warna?: string }> = ({
  x,
  y,
  s = 1,
  muka = false,
  warna = "#ffffff",
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={90} ry={38} fill={warna} />
    <circle cx={-35} cy={-20} r={36} fill={warna} />
    <circle cx={25} cy={-32} r={46} fill={warna} />
    {muka && (
      <g>
        <circle cx={-18} cy={-8} r={5} fill="#3a4a66" />
        <circle cx={22} cy={-8} r={5} fill="#3a4a66" />
        <path d="M -8 6 Q 2 14 12 6" stroke="#3a4a66" strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx={-32} cy={6} r={7} fill="#ffb3c1" opacity={0.7} />
        <circle cx={36} cy={6} r={7} fill="#ffb3c1" opacity={0.7} />
      </g>
    )}
  </g>
);

const Bintang: React.FC<{ x: number; y: number; r: number; warna?: string; o?: number }> = ({ x, y, r, warna = "#ffe48a", o = 1 }) => {
  const pts = Array.from({ length: 10 })
    .map((_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
    })
    .join(" ");
  return <polygon points={pts} fill={warna} opacity={o} />;
};

const Bulan: React.FC<{ x: number; y: number; r: number; latar: string; warna?: string }> = ({ x, y, r, latar, warna = "#fff3b0" }) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.9} fill={warna} opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill={warna} />
    <circle cx={x + r * 0.45} cy={y - r * 0.2} r={r * 0.85} fill={latar} />
  </g>
);

const Masjid: React.FC<{ x: number; y: number; s?: number; warna: string; lampu?: string }> = ({ x, y, s = 1, warna, lampu }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-80} width={240} height={80} fill={warna} />
    <path d="M -80 -80 Q -80 -190 0 -200 Q 80 -190 80 -80 Z" fill={warna} />
    <rect x={-3} y={-235} width={6} height={40} fill={warna} />
    <circle cx={0} cy={-238} r={8} fill={warna} />
    {[-1, 1].map((s2) => (
      <g key={s2}>
        <rect x={s2 * 160 - 14} y={-260} width={28} height={260} fill={warna} />
        <path d={`M ${s2 * 160 - 18} -260 L ${s2 * 160} -300 L ${s2 * 160 + 18} -260 Z`} fill={warna} />
        <rect x={s2 * 160 - 20} y={-200} width={40} height={10} fill={warna} />
      </g>
    ))}
    {lampu &&
      [-60, -20, 20, 60].map((lx) => <path key={lx} d={`M ${lx - 8} -10 v -30 q 8 -12 16 0 v 30 Z`} fill={lampu} />)}
  </g>
);

const Pokok: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -18 0 L -12 -220 L 12 -220 L 18 0 Z" fill="#8a5a3c" />
    <g transform={`rotate(${Math.sin(t * 0.05) * 1.5} 0 -220)`}>
      <circle cx={0} cy={-300} r={110} fill="#5cb85c" />
      <circle cx={-90} cy={-240} r={80} fill="#4fa94f" />
      <circle cx={90} cy={-250} r={85} fill="#62c062" />
      <circle cx={-40} cy={-380} r={80} fill="#6cc96c" />
      <circle cx={50} cy={-370} r={75} fill="#58b558" />
    </g>
  </g>
);

const Bunga: React.FC<{ x: number; y: number; warna: string; s?: number }> = ({ x, y, warna, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 9} cy={Math.sin((a * Math.PI) / 180) * 9} r={8} fill={warna} />
    ))}
    <circle cx={0} cy={0} r={5} fill="#ffe27a" />
  </g>
);

const Pagar: React.FC<{ x1: number; x2: number; y: number; h: number }> = ({ x1, x2, y, h }) => {
  const n = Math.floor((x2 - x1) / 30);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={x1 + i * 30} y={y - h} width={20} height={h} rx={8} fill="#f3f0ea" stroke="#cfc8ba" strokeWidth={2} />
      ))}
      <rect x={x1} y={y - h * 0.7} width={x2 - x1} height={10} fill="#e6e0d4" />
    </g>
  );
};

const Lampu: React.FC<{ x1: number; x2: number; y: number; f: number }> = ({ x1, x2, y, f }) => {
  const n = 14;
  return (
    <g>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + 110} ${x2} ${y}`} stroke="#8a7a6a" strokeWidth={3} fill="none" />
      {Array.from({ length: n }).map((_, i) => {
        const t = (i + 0.5) / n;
        const bx = x1 + (x2 - x1) * t;
        const by = y + 4 * 110 * 0.5 * t * (1 - t) + 12;
        const o = 0.6 + 0.4 * Math.sin(f * 0.15 + i * 1.7);
        return (
          <g key={i}>
            <circle cx={bx} cy={by} r={22} fill="#fff1b8" opacity={o * 0.35} />
            <circle cx={bx} cy={by} r={9} fill="#ffe9a0" opacity={0.7 + o * 0.3} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- BABAK 1: Doa sebelum makan ----------

export const Babak1: React.FC = () => {
  const f = useCurrentFrame();
  const s = julat(f, [0, 334], [1, 1.16], Easing.inOut(Easing.quad));
  const pose =
    f < 170 ? "tadah" : f < 205 ? "sapuMuka" : f < 235 ? "riba" : "suap";
  const ayunSuap = Math.max(0, (f - 235) / 50);
  const tutupSuap = 0.5 - 0.5 * Math.cos(ayunSuap * Math.PI * 2);
  const mulut =
    f < 170 ? nyanyi(f) : f < 235 ? 0 : tutupSuap > 0.7 ? 0.9 : 0.15 + Math.abs(Math.sin(f * 0.4)) * 0.3;
  return (
    <Kanvas>
      <defs>
        <linearGradient id="d1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde3ec" />
          <stop offset="1" stopColor="#f7c9d8" />
        </linearGradient>
        <linearGradient id="l1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe6ff" />
          <stop offset="1" stopColor="#eaf7ff" />
        </linearGradient>
        <radialGradient id="cahaya1" cx="0.75" cy="0.25" r="0.6">
          <stop offset="0" stopColor="#fff7d6" stopOpacity={0.7} />
          <stop offset="1" stopColor="#fff7d6" stopOpacity={0} />
        </radialGradient>
      </defs>
      <Kamera s={s} fx={540} fy={860} dy={-170}>
        <rect width={W} height={1260} fill="url(#d1)" />
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={rawak(i) * W} cy={rawak(i + 50) * 1200} r={5} fill="#ffffff" opacity={0.5} />
        ))}
        {/* tingkap */}
        <rect x={640} y={170} width={370} height={600} rx={18} fill="#fff" />
        <rect x={662} y={192} width={326} height={556} fill="url(#l1)" />
        <circle cx={760} cy={620} r={90} fill="#8fd18f" />
        <circle cx={900} cy={650} r={110} fill="#7cc67c" />
        <Awan x={800} y={320} s={0.7} />
        <rect x={820} y={192} width={10} height={556} fill="#fff" />
        <rect x={662} y={460} width={326} height={10} fill="#fff" />
        {/* langsir */}
        {[620, 1000].map((cx, i) => (
          <path
            key={cx}
            d={`M ${cx - 50} 150 Q ${cx + Math.sin(f * 0.04 + i) * 15} 470 ${cx - 40} 800 L ${cx + 40} 800 Q ${cx + 60} 470 ${cx + 50} 150 Z`}
            fill="#fbe7d0"
            stroke="#ecd0b0"
            strokeWidth={3}
          />
        ))}
        <rect x={560} y={140} width={520} height={18} rx={9} fill="#d9b48a" />
        {/* pelangi */}
        {["#ff9aa8", "#ffc98a", "#fff09a", "#a8e6a3", "#9ccfff"].map((c, i) => (
          <path key={c} d={`M ${110 + i * 18} 470 A ${130 - i * 18} ${130 - i * 18} 0 0 1 ${370 - i * 18} 470`} stroke={c} strokeWidth={18} fill="none" />
        ))}
        <Awan x={110} y={470} s={0.45} />
        <Awan x={370} y={470} s={0.45} />
        {/* rak & teddy */}
        <rect x={40} y={640} width={420} height={22} rx={6} fill="#d9b48a" />
        {["#f28b82", "#81c995", "#8ab4f8", "#fdd663"].map((c, i) => (
          <rect key={c} x={70 + i * 34} y={560} width={28} height={80} rx={4} fill={c} />
        ))}
        <Teddy x={330} y={640} s={0.85} />
        <Lampu x1={0} x2={620} y={110} f={f} />
        <rect width={W} height={1260} fill="url(#cahaya1)" />
        {/* lantai */}
        <rect y={1250} width={W} height={H} fill="#e9c69e" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={0} y1={1300 + i * 85} x2={W} y2={1300 + i * 85} stroke="#d8b086" strokeWidth={4} />
        ))}
        <ellipse cx={540} cy={1650} rx={520} ry={180} fill="#f9c8d6" />
        {/* budak */}
        <Letak x={540} y={1440} s={1.5}>
          <Budak
            pose={pose}
            baju="#b7d4f4"
            bajuGelap="#8fb3df"
            mataTutup={f < 100 || kelip(f) || (f >= 170 && f < 205)}
            mulut={mulut}
            lihat={f >= 205 ? { x: 0, y: 0.9 } : { x: 0, y: -0.3 }}
            ayun={pose === "sapuMuka" ? (f - 170) / 35 : ayunSuap}
            senget={Math.sin(f * 0.05) * 4}
          />
        </Letak>
        {/* meja */}
        <ellipse cx={540} cy={1470} rx={500} ry={135} fill="#d8b183" />
        <ellipse cx={540} cy={1450} rx={500} ry={130} fill="#f0d2a8" />
        <rect x={120} y={1520} width={40} height={300} rx={14} fill="#e2bd8e" />
        <rect x={920} y={1520} width={40} height={300} rx={14} fill="#e2bd8e" />
        {/* alas pinggan */}
        <ellipse cx={540} cy={1480} rx={330} ry={85} fill="#cfe2f7" />
        {/* pinggan */}
        <ellipse cx={540} cy={1470} rx={240} ry={70} fill="#ffffff" stroke="#ffc1d0" strokeWidth={10} />
        <ellipse cx={470} cy={1445} rx={95} ry={45} fill="#fffaf0" stroke="#efe6d2" strokeWidth={3} />
        <circle cx={465} cy={1415} r={10} fill="#6fbf73" />
        <ellipse cx={620} cy={1455} rx={70} ry={30} fill="#fff" stroke="#e8d9c3" strokeWidth={3} />
        <ellipse cx={620} cy={1452} rx={55} ry={20} fill="#e39a3b" />
        {[600, 625, 645].map((x) => (
          <circle key={x} cx={x} cy={1448} r={9} fill="#c96b2a" />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={410 + i * 16} cy={1500 + (i % 2) * 6} r={10} fill="#6b3a7a" />
        ))}
        <path d="M 520 1505 q 12 -24 24 0 q -12 14 -24 0 Z" fill="#e8434b" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={575 + i * 22} y={1495} width={18} height={18} rx={3} fill="#ffb02e" />
        ))}
        {/* gelas susu */}
        <path d="M 200 1300 L 290 1300 L 280 1440 L 210 1440 Z" fill="#ffffff" stroke="#d9e3ee" strokeWidth={4} opacity={0.95} />
        <path d="M 205 1335 L 285 1335 L 280 1440 L 210 1440 Z" fill="#fbfbff" />
        {/* sudu garpu */}
        <rect x={820} y={1420} width={14} height={110} rx={7} fill="#c9ced6" transform="rotate(-20 827 1475)" />
        <rect x={850} y={1420} width={14} height={110} rx={7} fill="#ffb7c8" transform="rotate(-20 857 1475)" />
      </Kamera>
    </Kanvas>
  );
};

// ---------- BABAK 2: Doa sebelum tidur (malam, atas sejadah) ----------

export const Babak2: React.FC = () => {
  const f = useCurrentFrame();
  const s = julat(f, [0, 334], [1.02, 1.14], Easing.inOut(Easing.quad));
  const pose = f < 240 ? "tadah" : f < 285 ? "sapuMuka" : "riba";
  const langit = "#1c2f73";
  return (
    <Kanvas>
      <defs>
        <linearGradient id="d2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7187c9" />
          <stop offset="1" stopColor="#4c5fa6" />
        </linearGradient>
        <linearGradient id="l2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1e57" />
          <stop offset="0.7" stopColor={langit} />
          <stop offset="1" stopColor="#4a6cc4" />
        </linearGradient>
      </defs>
      <Kamera s={s} fx={540} fy={1000} dx={julat(f, [0, 334], [10, -10])} dy={-170}>
        <rect width={W} height={1200} fill="url(#d2)" />
        {Array.from({ length: 30 }).map((_, i) => (
          <Bintang key={i} x={rawak(i) * W} y={rawak(i + 9) * 1150} r={7} warna="#c9d6ff" o={0.4} />
        ))}
        {/* pintu balkoni */}
        <rect x={90} y={130} width={560} height={1060} fill="#e8eefb" />
        <rect x={110} y={150} width={520} height={1040} fill="url(#l2)" />
        {Array.from({ length: 45 }).map((_, i) => (
          <circle
            key={i}
            cx={110 + rawak(i + 3) * 520}
            cy={150 + rawak(i + 77) * 700}
            r={2 + rawak(i) * 3}
            fill="#fff"
            opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.08 + i))}
          />
        ))}
        <Bulan x={300} y={340} r={70} latar={langit} />
        <Masjid x={440} y={1010} s={0.9} warna="#2c4590" lampu="#ffd77a" />
        <Masjid x={190} y={1020} s={0.5} warna="#344f9c" />
        {/* pagar balkoni */}
        <rect x={110} y={930} width={520} height={14} fill="#e9eefc" />
        {Array.from({ length: 13 }).map((_, i) => (
          <path key={i} d={`M ${130 + i * 40} 944 q 20 60 0 120 q -20 60 0 125`} stroke="#e9eefc" strokeWidth={6} fill="none" />
        ))}
        <rect x={360} y={150} width={14} height={1040} fill="#e8eefb" />
        {/* langsir nipis */}
        <path
          d={`M 60 120 Q ${170 + Math.sin(f * 0.05) * 40} 600 ${90 + Math.sin(f * 0.05) * 60} 1200 L 30 1200 L 30 120 Z`}
          fill="#ffffff"
          opacity={0.45}
        />
        {/* rak lampu bulan bintang */}
        <rect x={720} y={470} width={330} height={18} rx={6} fill="#e9eefc" />
        <circle cx={800} cy={430} r={60} fill="#ffe9a0" opacity={0.3 + 0.1 * Math.sin(f * 0.1)} />
        <Bintang x={800} y={430} r={40} />
        <Bulan x={940} y={410} r={52} latar="#6077bd" />
        <rect x={760} y={640} width={250} height={16} rx={6} fill="#e9eefc" />
        {["#f6b26b", "#93c47d", "#6fa8dc"].map((c, i) => (
          <rect key={c} x={790 + i * 30} y={570} width={24} height={70} rx={3} fill={c} />
        ))}
        {/* katil */}
        <rect x={660} y={820} width={440} height={130} rx={60} fill="#f4f6fb" />
        <rect x={660} y={900} width={440} height={260} rx={20} fill="#f4f6fb" />
        <rect x={680} y={950} width={420} height={170} rx={30} fill="#9db8ea" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Bintang key={i} x={720 + i * 65} y={1010 + (i % 2) * 50} r={14} warna="#ffffff" o={0.8} />
        ))}
        <rect x={700} y={890} width={150} height={80} rx={30} fill="#dbe5fb" />
        <Bintang x={920} y={900} r={55} warna="#ffd65e" />
        {/* lantai */}
        <rect y={1180} width={W} height={H} fill="#7d6a5b" />
        <ellipse cx={540} cy={1620} rx={640} ry={300} fill="#8fb2ef" />
        {Array.from({ length: 70 }).map((_, i) => {
          const a = (i / 70) * Math.PI * 2;
          return <circle key={i} cx={540 + Math.cos(a) * 630} cy={1620 + Math.sin(a) * 295} r={20} fill="#8fb2ef" />;
        })}
        {/* sejadah */}
        <polygon points="260,1380 820,1380 940,1820 140,1820" fill="#3b62b5" stroke="#d9b95e" strokeWidth={10} />
        <polygon points="300,1410 780,1410 880,1780 200,1780" fill="none" stroke="#d9b95e" strokeWidth={4} />
        <path d="M 440 1410 Q 440 1340 540 1330 Q 640 1340 640 1410" fill="#2f4f99" stroke="#d9b95e" strokeWidth={4} />
        {Array.from({ length: 24 }).map((_, i) => (
          <line key={i} x1={150 + i * 33} y1={1822} x2={150 + i * 33} y2={1860} stroke="#d9b95e" strokeWidth={5} />
        ))}
        <Letak x={540} y={1690} s={1.4}>
          <Budak
            pose={pose}
            baju="#bcd6f6"
            bajuGelap="#93b5e2"
            mataTutup={f < 60 || (f > 130 && f < 230) || kelip(f) || pose === "sapuMuka"}
            mulut={f < 240 ? nyanyi(f, 0.3) : 0}
            lihat={{ x: 0, y: -0.7 }}
            ayun={(f - 240) / 45}
            senget={Math.sin(f * 0.04) * 5}
          />
        </Letak>
      </Kamera>
    </Kanvas>
  );
};

// ---------- BABAK 3: Doa keluar rumah (berjalan ke masjid) ----------

export const Babak3: React.FC = () => {
  const f = useCurrentFrame();
  const maju = julat(f, [0, 334], [0, 1], (t) => t);
  const sBudak = 1.0 + maju * 0.42;
  const yBudak = 1360 + maju * 230;
  return (
    <Kanvas>
      <defs>
        <linearGradient id="l3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc6fb" />
          <stop offset="1" stopColor="#e3f4ff" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#l3)" />
      {[0, 1, 2].map((i) => (
        <Awan key={i} x={((i * 420 + f * 0.6) % 1400) - 200} y={180 + i * 110} s={1 + (i % 2) * 0.3} />
      ))}
      {/* rumah kiri & kanan */}
      {[
        { x: 0, y: 1050, w: 260, h: 330, c: "#f8c6d2" },
        { x: 230, y: 960, w: 150, h: 190, c: "#c9ead1" },
        { x: 360, y: 925, w: 90, h: 110, c: "#fbe3b0" },
        { x: 820, y: 1050, w: 260, h: 330, c: "#d4ddff" },
        { x: 700, y: 960, w: 150, h: 190, c: "#fff1b3" },
        { x: 630, y: 925, w: 90, h: 110, c: "#f8c6d2" },
      ].map((r, i) => (
        <g key={i}>
          <rect x={r.x} y={r.y - r.h} width={r.w} height={r.h} fill={r.c} />
          <polygon points={`${r.x - 15},${r.y - r.h} ${r.x + r.w / 2},${r.y - r.h * 1.45} ${r.x + r.w + 15},${r.y - r.h}`} fill="#8a6c8f" />
          <rect x={r.x + r.w * 0.2} y={r.y - r.h * 0.75} width={r.w * 0.22} height={r.h * 0.25} fill="#fff" stroke="#bba" />
          <rect x={r.x + r.w * 0.58} y={r.y - r.h * 0.75} width={r.w * 0.22} height={r.h * 0.25} fill="#fff" stroke="#bba" />
          <rect x={r.x + r.w * 0.4} y={r.y - r.h * 0.38} width={r.w * 0.2} height={r.h * 0.38} fill="#a7764f" />
        </g>
      ))}
      {/* jalan raya jauh */}
      <polygon points="470,900 610,900 1080,1250 0,1250" fill="#b9bec7" />
      {/* rumput */}
      <rect y={1050} width={W} height={H - 1050} fill="#7fcf6a" />
      {/* kaki lima */}
      <polygon points="470,1050 610,1050 1000,1920 80,1920" fill="#e5e1da" />
      {Array.from({ length: 8 }).map((_, i) => {
        const t = ((i / 8 + f * 0.004) % 1) ** 2;
        const y = 1050 + t * 870;
        const xl = 470 - t * 390;
        const xr = 610 + t * 390;
        return <line key={i} x1={xl} y1={y} x2={xr} y2={y} stroke="#cdc8bf" strokeWidth={2 + t * 6} />;
      })}
      <Pagar x1={0} x2={330} y={1120} h={90} />
      <Pagar x1={760} x2={1080} y={1120} h={90} />
      {/* semak bunga */}
      {[-1, 1].map((sisi) =>
        Array.from({ length: 6 }).map((_, i) => {
          const t = i / 5;
          const x = sisi < 0 ? 380 - t * 380 : 700 + t * 380;
          const y = 1110 + t * 520;
          const sc = 0.6 + t * 1.2;
          return (
            <g key={`${sisi}-${i}`} transform={`translate(${x} ${y}) scale(${sc})`}>
              <ellipse cx={0} cy={0} rx={90} ry={60} fill="#4da84a" />
              <ellipse cx={sisi * 40} cy={-30} rx={60} ry={45} fill="#5cb85a" />
              {Array.from({ length: 9 }).map((_, k) => (
                <Bunga
                  key={k}
                  x={(rawak(k + i * 9) - 0.5) * 150}
                  y={-50 + rawak(k + i * 3 + 40) * 60}
                  warna={k % 3 === 0 ? "#7fa8f2" : k % 3 === 1 ? "#ff8fae" : "#ffffff"}
                />
              ))}
            </g>
          );
        }),
      )}
      <Pokok x={110} y={1020} s={1.3} t={f} />
      <Pokok x={1000} y={980} s={0.9} t={f + 30} />
      {/* daun gugur */}
      {Array.from({ length: 12 }).map((_, i) => {
        const y = ((rawak(i) * H + f * (2 + rawak(i + 5) * 2)) % (H + 100)) - 50;
        const x = rawak(i + 20) * W + Math.sin(f * 0.05 + i) * 30;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={14}
            ry={7}
            fill={i % 3 === 0 ? "#f29e4c" : "#7cc35b"}
            transform={`rotate(${f * 3 + i * 40} ${x} ${y})`}
          />
        );
      })}
      <Letak x={540} y={yBudak} s={sBudak}>
        <ellipse cx={0} cy={-6} rx={150} ry={26} fill="#000" opacity={0.12} />
        <Budak
          pose="jalan"
          badan="berdiri"
          baju="#fbfbfb"
          bajuGelap="#d9dde3"
          langkah={f * 0.22}
          mataTutup={kelip(f) || (f > 120 && f < 150)}
          mulut={nyanyi(f, 0.3)}
          lihat={{ x: Math.sin(f * 0.02) * 0.6, y: -0.1 }}
          senget={Math.sin(f * 0.11) * 4}
        />
      </Letak>
    </Kanvas>
  );
};

// ---------- BABAK 4: Doa masuk masjid ----------

export const Babak4: React.FC = () => {
  const f = useCurrentFrame();
  const s = julat(f, [10, 280], [1, 1.85], Easing.inOut(Easing.cubic));
  const akhir = f > 290;
  return (
    <Kanvas>
      <defs>
        <linearGradient id="sinar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6cf" stopOpacity={0.55} />
          <stop offset="1" stopColor="#fff6cf" stopOpacity={0} />
        </linearGradient>
      </defs>
      <Kamera s={s} fx={540} fy={1130} dy={-130}>
        <rect width={W} height={1300} fill="#f6f3ea" />
        {/* jalur hiasan atas dengan kaligrafi */}
        <rect y={0} width={W} height={150} fill="#2f8f6b" />
        <text x={540} y={105} textAnchor="middle" fontFamily="Amiri" fontSize={80} fill="#f3e3a4" direction="rtl">
          سُبْحَانَ اللّٰهِ وَالْحَمْدُ لِلّٰهِ
        </text>
        <rect y={150} width={W} height={14} fill="#d6b75e" />
        {/* gerbang */}
        {[0, 1, 2].map((i) => {
          const x = 60 + i * 340;
          return (
            <g key={i}>
              <path d={`M ${x} 1250 V 560 Q ${x} 330 ${x + 160} 260 Q ${x + 320} 330 ${x + 320} 560 V 1250 Z`} fill="#ffffff" />
              <path d={`M ${x + 40} 1250 V 600 Q ${x + 40} 400 ${x + 160} 340 Q ${x + 280} 400 ${x + 280} 600 V 1250 Z`} fill="#e9f1ea" />
              {i !== 1 && (
                <g>
                  <path d={`M ${x + 90} 900 V 640 Q ${x + 90} 540 ${x + 160} 510 Q ${x + 230} 540 ${x + 230} 640 V 900 Z`} fill="#bfe3f2" />
                  <path d={`M ${x + 160} 510 V 900 M ${x + 90} 700 H ${x + 230}`} stroke="#fff" strokeWidth={6} />
                </g>
              )}
              {/* lampu gantung */}
              <line x1={x + 160} y1={170} x2={x + 160} y2={360} stroke="#b8963c" strokeWidth={3} />
              <g transform={`rotate(${Math.sin(f * 0.04 + i) * 3} ${x + 160} 170)`}>
                <circle cx={x + 160} cy={400} r={60} fill="#ffd77a" opacity={0.25 + 0.08 * Math.sin(f * 0.1 + i)} />
                <path d={`M ${x + 135} 370 L ${x + 185} 370 L ${x + 195} 420 L ${x + 160} 445 L ${x + 125} 420 Z`} fill="#ffcf5a" stroke="#b8963c" strokeWidth={4} />
              </g>
            </g>
          );
        })}
        {/* tiang berjubin */}
        {[40, 380, 720, 1060].map((x) => (
          <g key={x}>
            <rect x={x - 25} y={300} width={50} height={950} fill="#d9efe2" />
            {Array.from({ length: 16 }).map((_, k) => (
              <path key={k} d={`M ${x} ${320 + k * 58} l 20 22 l -20 22 l -20 -22 Z`} fill="#3f9b78" opacity={0.6} />
            ))}
          </g>
        ))}
        {/* sinar cahaya */}
        <polygon points="150,600 300,600 900,1700 400,1700" fill="url(#sinar)" />
        {/* karpet */}
        <rect y={1250} width={W} height={H} fill="#3f9b78" />
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={i} x1={0} y1={1300 + i * 110} x2={W} y2={1300 + i * 110} stroke="#d6c070" strokeWidth={5} />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <path key={i} d={`M ${60 + i * 240} 1410 v -60 q 60 -60 120 0 v 60`} fill="none" stroke="#d6c070" strokeWidth={4} />
        ))}
        <Letak x={540} y={1740} s={1.5}>
          <Budak
            pose={akhir ? "riba" : "tadah"}
            baju="#fbfbfb"
            bajuGelap="#d9dde3"
            mataTutup={akhir || kelip(f, 20)}
            mulut={akhir ? 0 : nyanyi(f, 0.28) * 0.9}
            lihat={{ x: 0.2, y: -0.8 }}
            airMata={julat(f, [110, 160], [0, 1])}
            senget={Math.sin(f * 0.035) * 3}
          />
        </Letak>
      </Kamera>
    </Kanvas>
  );
};

// ---------- BABAK 5: Doa bangun tidur ----------

export const Babak5: React.FC = () => {
  const f = useCurrentFrame();
  const bangun = julat(f, [100, 145], [0, 1], Easing.inOut(Easing.back(1.2)));
  const pose = f < 150 ? "riba" : f < 200 ? "gosokMata" : f < 250 ? "regang" : "tadah";
  const s = julat(f, [0, 334], [1.04, 1.16]);
  const matahari = julat(f, [0, 334], [880, 640]);
  return (
    <Kanvas>
      <defs>
        <linearGradient id="l5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={f < 120 ? "#7f8fd6" : "#9cc3f2"} />
          <stop offset="1" stopColor="#ffc995" />
        </linearGradient>
      </defs>
      <Kamera s={s} fx={540} fy={1100} dy={-170}>
        <rect width={W} height={1300} fill="#dde9f8" />
        {Array.from({ length: 14 }).map((_, i) => (
          <Bintang key={i} x={rawak(i + 2) * 600} y={rawak(i + 31) * 1100} r={14} warna="#f6d77c" o={0.8} />
        ))}
        <Awan x={170} y={300} s={0.8} muka />
        <Awan x={420} y={600} s={0.6} muka />
        <Awan x={200} y={850} s={0.7} muka />
        <Bulan x={330} y={440} r={90} latar="#dde9f8" warna="#f3e4b8" />
        <text x={150} y={945} fontFamily="Baloo" fontWeight={800} fontSize={54} fill="#6e86b8">
          Selamat Pagi!
        </text>
        {/* tingkap subuh */}
        <rect x={640} y={240} width={380} height={600} rx={14} fill="#ffffff" />
        <rect x={662} y={262} width={336} height={556} fill="url(#l5)" />
        <circle cx={860} cy={matahari} r={70} fill="#ffe08a" />
        <circle cx={860} cy={matahari} r={110} fill="#ffe08a" opacity={0.3} />
        <Masjid x={830} y={818} s={0.7} warna="#f4efe6" />
        <rect x={662} y={520} width={336} height={10} fill="#fff" />
        <rect x={826} y={262} width={10} height={556} fill="#fff" />
        {/* palang katil */}
        <rect x={0} y={980} width={W} height={24} rx={10} fill="#d7b48a" />
        {Array.from({ length: 13 }).map((_, i) => (
          <rect key={i} x={20 + i * 85} y={1000} width={26} height={330} rx={12} fill="#e3c299" />
        ))}
        <Awan x={820} y={1260} s={1.1} muka />
        {/* tilam */}
        <rect x={0} y={1290} width={W} height={160} fill="#f8f8fb" />
        <rect x={110} y={1190} width={320} height={140} rx={55} fill="#e8eef8" />
        <Letak x={590} y={1520} s={1.45} r={-80 * (1 - bangun)} px={0} py={-150}>
          <Budak
            pose={pose}
            baju="#f6f7fa"
            bajuGelap="#d6dbe5"
            mataTutup={f < 150 || (pose === "regang") || kelip(f)}
            mulut={f < 150 ? 0 : pose === "regang" ? 0.9 : pose === "tadah" ? nyanyi(f) : 0.1}
            ayun={(f - 150) / 50}
            lihat={{ x: 0.3, y: -0.2 }}
          />
        </Letak>
        {/* selimut */}
        <path
          d={`M -20 ${1360 - (1 - bangun) * 120} Q 300 ${1300 - (1 - bangun) * 120} 560 ${1370 - (1 - bangun) * 60} Q 820 ${1330} 1100 1380 L 1100 2400 L -20 2400 Z`}
          fill="#a9c7ee"
        />
        <path
          d={`M -20 ${1360 - (1 - bangun) * 120} Q 300 ${1300 - (1 - bangun) * 120} 560 ${1370 - (1 - bangun) * 60} Q 820 ${1330} 1100 1380`}
          stroke="#ffffff"
          strokeWidth={40}
          fill="none"
          strokeLinecap="round"
        />
        {Array.from({ length: 16 }).map((_, i) => (
          <Bintang key={i} x={60 + (i % 8) * 135} y={1500 + Math.floor(i / 8) * 200 + (i % 2) * 60} r={22} warna="#ffffff" o={0.85} />
        ))}
        {/* Zzz */}
        {f < 110 &&
          [0, 1, 2].map((i) => {
            const p = ((f + i * 30) % 90) / 90;
            return (
              <text
                key={i}
                x={300 + p * 120}
                y={1150 - p * 200}
                fontFamily="Baloo"
                fontWeight={800}
                fontSize={50 + p * 30}
                fill="#7d93c9"
                opacity={1 - p}
              >
                Z
              </text>
            );
          })}
      </Kamera>
    </Kanvas>
  );
};

// ---------- BABAK 6: Adab bersin ----------

const Belon: React.FC<{ x: number; y: number; teks: string; o: number; ekor: number }> = ({ x, y, teks, o, ekor }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * o})`}>
    <rect x={-250} y={-80} width={500} height={150} rx={60} fill="#ffffff" stroke="#e5d9c3" strokeWidth={5} />
    <path d={`M ${ekor - 25} 66 L ${ekor} 120 L ${ekor + 25} 66 Z`} fill="#ffffff" />
    <text x={0} y={22} textAnchor="middle" fontFamily="Amiri" fontWeight={700} fontSize={teks.length > 20 ? 40 : 64} fill="#2f6b52" direction="rtl">
      {teks}
    </text>
  </g>
);

export const Babak6: React.FC = () => {
  const f = useCurrentFrame();
  const s = julat(f, [0, 334], [1, 1.08]);
  const preBersin = f >= 40 && f < 70;
  const bersin = f >= 70 && f < 100;
  const cakapB = (f >= 100 && f < 170) || (f >= 250 && f < 320);
  const cakapA = f >= 170 && f < 250;
  const muncul = (a: number, b: number) => Math.min(julat(f, [a, a + 10], [0, 1]), julat(f, [b - 10, b], [1, 0]));
  return (
    <Kanvas>
      <Kamera s={s} fx={540} fy={1200} dy={-170}>
        <rect width={W} height={1300} fill="#efe4d0" />
        <rect y={1000} width={W} height={300} fill="#e6d7bd" />
        {/* panel bulan */}
        <path d="M 380 900 V 300 Q 380 200 540 170 Q 700 200 700 300 V 900 Z" fill="#9cc1b8" />
        <Bulan x={560} y={420} r={90} latar="#9cc1b8" warna="#f3d98a" />
        {/* rak relung */}
        {[120, 960].map((x) => (
          <g key={x}>
            <path d={`M ${x - 110} 950 V 420 Q ${x - 110} 330 ${x} 300 Q ${x + 110} 330 ${x + 110} 420 V 950 Z`} fill="#f7efe1" stroke="#dccdb2" strokeWidth={6} />
            {[560, 760].map((y) => (
              <rect key={y} x={x - 100} y={y} width={200} height={12} fill="#d9c6a3" />
            ))}
            <Teddy x={x} y={760} s={0.7} />
            <rect x={x - 60} y={500} width={30} height={60} fill="#8fc1e3" />
            <rect x={x - 25} y={510} width={30} height={50} fill="#f2a7a7" />
          </g>
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <Bintang key={i} x={rawak(i + 4) * W} y={200 + rawak(i + 60) * 700} r={16} warna="#e8c35a" o={0.8} />
        ))}
        {/* lantai & permaidani */}
        <rect y={1300} width={W} height={H} fill="#c99b6d" />
        <ellipse cx={540} cy={1640} rx={600} ry={230} fill="#f4ece0" />
        {/* blok mainan */}
        {[
          ["#f28b82", "A"],
          ["#81c995", "B"],
          ["#8ab4f8", "C"],
        ].map(([c, h], i) => (
          <g key={h}>
            <rect x={470 + i * 50} y={1300 - (i === 1 ? 50 : 0)} width={48} height={48} rx={6} fill={c} />
            <text x={494 + i * 50} y={1336 - (i === 1 ? 50 : 0)} textAnchor="middle" fontFamily="Baloo" fontWeight={800} fontSize={34} fill="#fff">
              {h}
            </text>
          </g>
        ))}
        <Teddy x={70} y={1500} s={1.1} warna="#d9a066" />
        {/* budak A (hijau) */}
        <Letak x={290} y={1720} s={1.12}>
          <Budak
            pose="riba"
            baju="#a9d8b8"
            bajuGelap="#7fb995"
            mataTutup={kelip(f, 30)}
            mulut={cakapA ? nyanyi(f, 0.4) : 0}
            lihat={{ x: 0.9, y: 0 }}
            senget={bersin ? -6 : 3}
          />
        </Letak>
        {/* budak B (biru) */}
        <Letak x={790} y={1720} s={1.12}>
          <Budak
            pose={bersin ? "tutupMulut" : "riba"}
            baju="#acc9f0"
            bajuGelap="#84a9da"
            rambut="#2a1a12"
            mataTutup={preBersin || bersin || kelip(f, 50)}
            mulut={preBersin ? julat(f, [40, 68], [0.2, 1]) : cakapB ? nyanyi(f, 0.4) : 0}
            lihat={{ x: -0.9, y: 0 }}
            senget={preBersin ? julat(f, [40, 68], [0, -12]) : bersin ? julat(f, [70, 78, 100], [12, 8, 0]) : -3}
          />
        </Letak>
        {/* HACHUM! */}
        {bersin && (
          <g opacity={julat(f, [70, 75, 92, 100], [0, 1, 1, 0])} transform={`translate(760 820) scale(${julat(f, [70, 80], [0.5, 1.1], Easing.out(Easing.back(2)))})`}>
            <polygon
              points={Array.from({ length: 24 })
                .map((_, i) => {
                  const a = (i / 24) * Math.PI * 2;
                  const r = i % 2 ? 150 : 210;
                  return `${Math.cos(a) * r * 1.3},${Math.sin(a) * r * 0.75}`;
                })
                .join(" ")}
              fill="#fff3a8"
              stroke="#f2b84b"
              strokeWidth={6}
            />
            <text x={0} y={25} textAnchor="middle" fontFamily="Baloo" fontWeight={800} fontSize={86} fill="#e0603a">
              Hachum!
            </text>
          </g>
        )}
        <Belon x={760} y={790} teks="اَلْحَمْدُ لِلّٰهِ" o={muncul(100, 170)} ekor={60} />
        <Belon x={330} y={790} teks="يَرْحَمُكَ اللّٰهُ" o={muncul(170, 250)} ekor={-40} />
        <Belon x={680} y={790} teks="يَهْدِيْكُمُ اللّٰهُ وَيُصْلِحُ بَالَكُمْ" o={muncul(250, 334)} ekor={100} />
      </Kamera>
    </Kanvas>
  );
};

