import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FONT = "Inter";
const GOLD = "#f5c542";
const POSTER = staticFile("poster-kempen.jpg");
const POSTER_W = 1080;
const POSTER_H = 720;
const CPS = 1; // aksara per frame semasa menaip

type Bubble = { at: number; text: string };
type Scene = {
  from: number;
  dur: number;
  bg: [string, string];
  bubbles: Bubble[];
  card: React.FC;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- Komponen kecil ---------- */

const Pop: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  delay,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 12, mass: 0.6 } });
  return (
    <div style={{ transform: `scale(${s})`, opacity: Math.min(1, s * 1.5), ...style }}>{children}</div>
  );
};

/** Potongan dari poster asal (koordinat dalam piksel poster). */
const Crop: React.FC<{ x: number; y: number; w: number; h: number; width: number; radius?: number }> = ({
  x,
  y,
  w,
  h,
  width,
  radius = 24,
}) => {
  const k = width / w;
  return (
    <div
      style={{
        width,
        height: h * k,
        overflow: "hidden",
        borderRadius: radius,
        position: "relative",
        boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
        border: `4px solid ${GOLD}`,
      }}
    >
      <Img
        src={POSTER}
        style={{
          position: "absolute",
          width: POSTER_W * k,
          height: POSTER_H * k,
          left: -x * k,
          top: -y * k,
          maxWidth: "none",
        }}
      />
    </div>
  );
};

const Badge: React.FC<{ n: string }> = ({ n }) => (
  <div
    style={{
      width: 120,
      height: 120,
      borderRadius: 60,
      background: `radial-gradient(circle at 35% 30%, #fff3b0, ${GOLD} 45%, #b07d10)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 78,
      fontWeight: 800,
      color: "#5a1010",
      boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
      flexShrink: 0,
    }}
  >
    {n}
  </div>
);

const Title: React.FC<{ n: string; title: string; date: string }> = ({ n, title, date }) => (
  <Pop delay={0} style={{ display: "flex", alignItems: "center", gap: 30 }}>
    <Badge n={n} />
    <div>
      <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 1.05, color: "white", textShadow: "0 4px 0 rgba(0,0,0,0.35)" }}>
        {title}
      </div>
      <div
        style={{
          marginTop: 14,
          display: "inline-block",
          background: "rgba(0,0,0,0.45)",
          color: GOLD,
          fontSize: 34,
          fontWeight: 800,
          padding: "8px 22px",
          borderRadius: 40,
          border: `2px solid ${GOLD}`,
        }}
      >
        {date}
      </div>
    </div>
  </Pop>
);

const Item: React.FC<{ delay: number; label: string; sub?: string; main?: boolean }> = ({ delay, label, sub, main }) => (
  <Pop
    delay={delay}
    style={{
      background: main ? `linear-gradient(180deg, #fff4c2, ${GOLD})` : "rgba(255,255,255,0.12)",
      color: main ? "#5a1010" : "white",
      border: main ? "none" : "2px solid rgba(255,255,255,0.35)",
      borderRadius: 22,
      padding: "14px 22px",
      fontSize: main ? 40 : 32,
      fontWeight: 800,
      lineHeight: 1.15,
    }}
  >
    {label}
    {sub ? <div style={{ fontSize: main ? 26 : 22, fontWeight: 400, opacity: 0.85 }}>{sub}</div> : null}
  </Pop>
);

/* ---------- Kad setiap babak ---------- */

const IntroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 5, fps, config: { damping: 9 } });
  const glow = 0.6 + 0.4 * Math.sin(frame / 6);
  return (
    <div style={{ textAlign: "center", marginTop: 120 }}>
      <Pop delay={0}>
        <div style={{ fontSize: 44, fontWeight: 800, color: GOLD, letterSpacing: 4 }}>AR-RAHNU YaPEIM</div>
      </Pop>
      <div
        style={{
          fontSize: 300,
          fontWeight: 800,
          lineHeight: 1,
          color: GOLD,
          transform: `scale(${s})`,
          textShadow: `0 0 ${60 * glow}px rgba(255,200,60,0.9), 0 10px 0 #7a4a00`,
        }}
      >
        3
      </div>
      <Pop delay={12}>
        <div style={{ fontSize: 120, fontWeight: 800, color: "white", lineHeight: 1, textShadow: "0 8px 0 #7a1020" }}>
          KEMPEN
        </div>
      </Pop>
      <Pop delay={22}>
        <div
          style={{
            display: "inline-block",
            marginTop: 26,
            background: `linear-gradient(180deg, #fff4c2, ${GOLD})`,
            color: "#5a1010",
            fontSize: 64,
            fontWeight: 800,
            padding: "14px 44px",
            borderRadius: 20,
          }}
        >
          MENANTI ANDA!
        </div>
      </Pop>
    </div>
  );
};

const Card1: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
    <Title n="1" title={"Emas Di Tangan,\nGanjaran Di Hadapan"} date="1 Ogos – 31 Dis 2026" />
    <Pop delay={20} style={{ alignSelf: "center" }}>
      <Crop x={100} y={268} w={180} h={160} width={520} />
    </Pop>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Item delay={40} main label="Cincin Emas 12g" sub="Hadiah Utama" />
        <Item delay={110} label="Bar Emas 1g" sub="Tempat Kedua" />
        <Item delay={125} label="Syiling Emas 0.25g" sub="Tempat Ketiga · 5 pemenang" />
        <Item delay={140} label="Barangan Elektrik" sub="Saguhati · 25 pemenang" />
    </div>
  </div>
);

const Card2: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
    <Title n="2" title={"Jual Emas,\nGanjaran Menanti"} date="1 Jan – 31 Dis 2026" />
    <Pop delay={15}>
      <div
        style={{
          background: "rgba(0,0,0,0.4)",
          border: `3px dashed ${GOLD}`,
          borderRadius: 20,
          padding: "14px 24px",
          fontSize: 36,
          fontWeight: 800,
          color: "white",
          textAlign: "center",
        }}
      >
        Syarat: jual emas <span style={{ color: GOLD }}>min. 10 gram</span> & ke atas
      </div>
    </Pop>
    <Pop delay={110} style={{ alignSelf: "center" }}>
      <Crop x={365} y={285} w={270} h={190} width={820} />
    </Pop>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Item delay={120} main label="Modenas Z15 GT" sub="Hadiah Utama" />
        <Item delay={145} label="+ Pelbagai Hadiah Lain" sub="TV, tablet, ketuhar, vakum" />
    </div>
  </div>
);

const Card3: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
    <Title n="3" title={"Bayar Tanpa Tunai\n2026"} date="1 Jan – 31 Dis 2026" />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <Item delay={20} label="Min. RM150" sub="setiap transaksi" />
      <Item delay={32} label="Ansuran & Tebus" sub="DuitNow QR / kad" />
    </div>
    <Pop delay={130} style={{ alignSelf: "center" }}>
      <Crop x={700} y={560} w={230} h={160} width={640} />
    </Pop>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Item delay={140} main label="Yamaha Y15ZR" sub="Hadiah Utama" />
        <Item delay={230} label="Komputer Riba" sub="2 pemenang" />
        <Item delay={245} label='TV 55"' sub="11 pemenang" />
        <Item delay={260} label="Syiling Emas" sub="100 pemenang" />
    </div>
  </div>
);

const OutroCard: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <Pop delay={0}>
        <div style={{ transform: `rotate(${Math.sin(frame / 15) * 1.2}deg)` }}>
          <Crop x={0} y={0} w={1080} h={720} width={900} radius={20} />
        </div>
      </Pop>
      <Pop delay={20}>
        <div style={{ fontSize: 56, fontWeight: 800, color: "white", textAlign: "center", lineHeight: 1.15 }}>
          Lebih banyak urusan,
          <br />
          <span style={{ color: GOLD }}>lebih banyak peluang menang!</span>
        </div>
      </Pop>
    </div>
  );
};

/* ---------- Watak kartun ---------- */

const Character: React.FC<{ talking: boolean; wave: boolean }> = ({ talking, wave }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 9) * 6;
  const blink = frame % 96 < 5 ? 0.1 : 1;
  const mouth = talking ? 6 + Math.abs(Math.sin(frame * 0.9)) * 16 : 0;
  const arm = wave ? -20 + Math.sin(frame / 4) * 18 : -8 + Math.sin(frame / 14) * 6;
  return (
    <svg width={520} height={680} viewBox="0 0 400 520" style={{ transform: `translateY(${bob}px)` }}>
      {/* badan: baju kurung */}
      <path d="M70 520 Q80 330 200 300 Q320 330 330 520 Z" fill="#e0a526" />
      <path d="M200 300 L200 520" stroke="#b07d10" strokeWidth={4} />
      {/* tangan kiri */}
      <path d="M95 400 Q70 460 100 500" stroke="#e0a526" strokeWidth={46} fill="none" strokeLinecap="round" />
      <circle cx={102} cy={500} r={20} fill="#f6c9a0" />
      {/* tudung belakang & labuh */}
      <path d="M95 190 Q90 70 200 60 Q310 70 305 190 L330 380 Q200 420 70 380 Z" fill="#8e1530" />
      {/* muka */}
      <ellipse cx={200} cy={190} rx={78} ry={88} fill="#f6c9a0" />
      {/* bingkai tudung depan */}
      <path
        d="M112 170 Q115 92 200 88 Q285 92 288 170 Q300 90 200 70 Q100 90 112 170 Z"
        fill="#a91d3a"
      />
      <path d="M150 280 Q200 300 250 280 L260 330 Q200 350 140 330 Z" fill="#a91d3a" />
      <circle cx={268} cy={290} r={9} fill={GOLD} />
      {/* kening */}
      <path d="M150 150 Q165 140 180 148" stroke="#5a3a20" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M220 148 Q235 140 250 150" stroke="#5a3a20" strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* mata */}
      <g transform={`translate(0 175) scale(1 ${blink}) translate(0 -175)`}>
        <ellipse cx={165} cy={175} rx={11} ry={15} fill="#2b1a10" />
        <ellipse cx={235} cy={175} rx={11} ry={15} fill="#2b1a10" />
        <circle cx={169} cy={170} r={4} fill="white" />
        <circle cx={239} cy={170} r={4} fill="white" />
      </g>
      {/* pipi */}
      <ellipse cx={140} cy={215} rx={16} ry={10} fill="#f29b9b" opacity={0.7} />
      <ellipse cx={260} cy={215} rx={16} ry={10} fill="#f29b9b" opacity={0.7} />
      {/* mulut */}
      {talking ? (
        <ellipse cx={200} cy={238} rx={22} ry={mouth / 2 + 3} fill="#7a1c1c" />
      ) : (
        <path d="M175 232 Q200 255 225 232" stroke="#7a1c1c" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
      {/* tangan kanan melambai / menunjuk */}
      <g transform={`rotate(${arm} 300 380)`}>
        <path d="M300 380 Q350 330 360 260" stroke="#e0a526" strokeWidth={46} fill="none" strokeLinecap="round" />
        <circle cx={360} cy={250} r={22} fill="#f6c9a0" />
      </g>
    </svg>
  );
};

const SpeechBubble: React.FC<{ text: string; localFrame: number }> = ({ text, localFrame }) => {
  const { fps } = useVideoConfig();
  const shown = text.slice(0, Math.max(0, Math.floor(localFrame * CPS)));
  const s = spring({ frame: localFrame, fps, config: { damping: 14, mass: 0.5 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: 1150,
        minHeight: 230,
        background: "white",
        borderRadius: 40,
        padding: "30px 40px",
        fontSize: 46,
        fontWeight: 800,
        lineHeight: 1.25,
        color: "#3b0a14",
        boxShadow: "0 14px 0 rgba(0,0,0,0.25)",
        transform: `scale(${0.85 + 0.15 * s})`,
        transformOrigin: "20% 100%",
        opacity: s,
      }}
    >
      {shown}
      <span style={{ opacity: 0 }}>{text.slice(shown.length)}</span>
      <svg width={90} height={70} style={{ position: "absolute", left: 230, bottom: -60 }}>
        <path d="M0 0 L90 0 L20 70 Z" fill="white" />
      </svg>
    </div>
  );
};

/* ---------- Skrip ---------- */

const SCENES: Scene[] = [
  {
    from: 0,
    dur: 150,
    bg: ["#5a0b1a", "#1f0208"],
    bubbles: [{ at: 15, text: "Assalamualaikum! Ar-Rahnu YaPEIM ada 3 kempen hebat untuk anda!" }],
    card: IntroCard,
  },
  {
    from: 150,
    dur: 330,
    bg: ["#8a5a00", "#2b1700"],
    bubbles: [
      { at: 5, text: "Kempen 1: Emas Di Tangan, Ganjaran Di Hadapan!" },
      { at: 95, text: "Hadiah utama, cincin emas 12 gram! Ada juga bar emas, syiling emas & barangan elektrik." },
    ],
    card: Card1,
  },
  {
    from: 480,
    dur: 330,
    bg: ["#a3101c", "#2e0206"],
    bubbles: [
      { at: 5, text: "Kempen 2: Jual Emas, Ganjaran Menanti! Jual emas 10 gram ke atas..." },
      { at: 115, text: "...dan anda berpeluang bawa pulang motosikal Modenas Z15 GT!" },
    ],
    card: Card2,
  },
  {
    from: 810,
    dur: 360,
    bg: ["#c2410c", "#3a0d02"],
    bubbles: [
      { at: 5, text: "Kempen 3: Bayar ansuran atau tebus secara tanpa tunai, minimum RM150 setiap transaksi." },
      { at: 130, text: "Boleh menang Yamaha Y15ZR, komputer riba, TV 55 inci & 100 syiling emas!" },
    ],
    card: Card3,
  },
  {
    from: 1170,
    dur: 270,
    bg: ["#5a0b1a", "#1f0208"],
    bubbles: [{ at: 15, text: "Kempen sampai 31 Disember 2026. Jom ke cawangan Ar-Rahnu YaPEIM berhampiran anda!" }],
    card: OutroCard,
  },
];

export const KEMPEN_DURATION = SCENES[SCENES.length - 1].from + SCENES[SCENES.length - 1].dur;

const SceneView: React.FC<{ scene: Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const Card = scene.card;

  const current = [...scene.bubbles].reverse().find((b) => frame >= b.at);
  const local = current ? frame - current.at : 0;
  const talking = !!current && local * CPS < current.text.length + 4;

  const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
  const slide = spring({ frame, fps, config: { damping: 16 } });
  const rays = frame * 0.4;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 30%, ${scene.bg[0]}, ${scene.bg[1]} 75%)`,
        fontFamily: FONT,
        opacity: fadeIn,
      }}
    >
      {/* sinaran latar */}
      <AbsoluteFill style={{ opacity: 0.12 }}>
        <div
          style={{
            position: "absolute",
            left: -460,
            top: -500,
            width: 2000,
            height: 2000,
            background: `repeating-conic-gradient(from ${rays}deg at 50% 50%, ${GOLD} 0deg 8deg, transparent 8deg 24deg)`,
          }}
        />
      </AbsoluteFill>

      {/* kad maklumat */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 90,
          height: 1000,
          transform: `translateY(${(1 - slide) * -80}px)`,
          whiteSpace: "pre-line",
        }}
      >
        <Card />
      </div>

      {/* watak */}
      <div style={{ position: "absolute", left: 20, bottom: -10 }}>
        <Character talking={talking} wave={index === 0 || index === SCENES.length - 1} />
      </div>
      <div
        style={{
          position: "absolute",
          right: 60,
          bottom: 120,
          width: 420,
          textAlign: "right",
          color: "white",
          opacity: 0.9,
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 800, color: GOLD }}>Kak Ema</div>
        <div style={{ fontSize: 26 }}>Duta Ar-Rahnu YaPEIM</div>
        {index === SCENES.length - 1 ? (
          <div style={{ fontSize: 22, marginTop: 30, opacity: 0.75 }}>*Tertakluk pada terma dan syarat</div>
        ) : null}
      </div>

      {current ? <SpeechBubble key={current.at} text={current.text} localFrame={local} /> : null}
    </AbsoluteFill>
  );
};

export const Kempen: React.FC = () => {
  const frame = useCurrentFrame();
  const vol = interpolate(frame, [0, 20, KEMPEN_DURATION - 45, KEMPEN_DURATION], [0, 0.55, 0.55, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#1f0208" }}>
      <Audio src={staticFile("muzik.mp3")} volume={vol} />
      {SCENES.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur} premountFor={30}>
          <SceneView scene={s} index={i} />
        </Sequence>
      ))}
      <AbsoluteFill
        style={{
          background: "#1f0208",
          opacity: interpolate(frame, [KEMPEN_DURATION - 15, KEMPEN_DURATION], [0, 1], clamp),
        }}
      />
    </AbsoluteFill>
  );
};
