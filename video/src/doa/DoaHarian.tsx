import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Babak1, Babak2, Babak3, Babak4, Babak5, Babak6 } from "./Babak";
import { BABAK, HANDLE, JUMLAH, NAMA_SALURAN, OUTRO, julat } from "./util";

loadFont({ family: "Amiri", url: staticFile("fonts/Amiri-Bold.woff2"), weight: "700" });
loadFont({ family: "Baloo", url: staticFile("fonts/Baloo2-Bold.woff2"), weight: "700" });
loadFont({ family: "Baloo", url: staticFile("fonts/Baloo2-ExtraBold.woff2"), weight: "800" });

type Baris = { mula: number; arab: string; maksud: string };
type DataBabak = { tajuk: string; warna: string; komponen: React.FC; baris: Baris[] };

const SENARAI: DataBabak[] = [
  {
    tajuk: "Doa Sebelum Makan",
    warna: "#ff7aa2",
    komponen: Babak1,
    baris: [
      {
        mula: 20,
        arab: "اَللّٰهُمَّ بَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ",
        maksud: "Ya Allah, berkatilah rezeki yang Engkau kurniakan kepada kami dan peliharalah kami daripada azab neraka.",
      },
    ],
  },
  {
    tajuk: "Doa Sebelum Tidur",
    warna: "#5b7be0",
    komponen: Babak2,
    baris: [
      {
        mula: 20,
        arab: "بِاسْمِكَ اللّٰهُمَّ أَحْيَا وَبِاسْمِكَ أَمُوْتُ",
        maksud: "Dengan nama-Mu ya Allah, aku hidup dan dengan nama-Mu aku mati.",
      },
    ],
  },
  {
    tajuk: "Doa Keluar Rumah",
    warna: "#3fae6a",
    komponen: Babak3,
    baris: [
      {
        mula: 20,
        arab: "بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ",
        maksud: "Dengan nama Allah, aku bertawakal kepada Allah. Tiada daya dan kekuatan melainkan dengan Allah.",
      },
    ],
  },
  {
    tajuk: "Doa Masuk Masjid",
    warna: "#2f8f6b",
    komponen: Babak4,
    baris: [
      {
        mula: 20,
        arab: "اَللّٰهُمَّ افْتَحْ لِيْ أَبْوَابَ رَحْمَتِكَ",
        maksud: "Ya Allah, bukakanlah untukku pintu-pintu rahmat-Mu.",
      },
    ],
  },
  {
    tajuk: "Doa Bangun Tidur",
    warna: "#f0a03c",
    komponen: Babak5,
    baris: [
      {
        mula: 150,
        arab: "اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُوْرُ",
        maksud: "Segala puji bagi Allah yang menghidupkan kami selepas mematikan kami, dan kepada-Nya kami kembali.",
      },
    ],
  },
  {
    tajuk: "Adab Bersin",
    warna: "#e0603a",
    komponen: Babak6,
    baris: [
      { mula: 100, arab: "اَلْحَمْدُ لِلّٰهِ", maksud: "Orang yang bersin: “Segala puji bagi Allah.”" },
      { mula: 170, arab: "يَرْحَمُكَ اللّٰهُ", maksud: "Orang yang mendengar: “Semoga Allah merahmatimu.”" },
      {
        mula: 250,
        arab: "يَهْدِيْكُمُ اللّٰهُ وَيُصْلِحُ بَالَكُمْ",
        maksud: "Orang yang bersin membalas: “Semoga Allah memberimu petunjuk dan memperbaiki keadaanmu.”",
      },
    ],
  },
];

const Logo: React.FC<{ saiz?: number }> = ({ saiz = 150 }) => (
  <svg width={saiz} height={saiz} viewBox="0 0 200 200">
    <defs>
      <linearGradient id="logoBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#24356f" />
        <stop offset="1" stopColor="#3f62b8" />
      </linearGradient>
    </defs>
    <circle cx={100} cy={100} r={94} fill="url(#logoBg)" stroke="#ffd65e" strokeWidth={8} />
    <circle cx={78} cy={70} r={34} fill="#ffe48a" />
    <circle cx={92} cy={62} r={30} fill="#2a3d7c" />
    {[
      [130, 50, 9],
      [150, 82, 6],
      [118, 88, 5],
    ].map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill="#ffe48a" />
    ))}
    <text x={100} y={138} textAnchor="middle" fontFamily="Baloo" fontWeight={800} fontSize={40} fill="#ffffff">
      Anak
    </text>
    <text x={100} y={174} textAnchor="middle" fontFamily="Baloo" fontWeight={800} fontSize={40} fill="#ffd65e">
      Soleh
    </text>
  </svg>
);

const Lapisan: React.FC<{ data: DataBabak }> = ({ data }) => {
  const f = useCurrentFrame();
  const masukTajuk = julat(f, [0, 14], [0, 1], Easing.out(Easing.back(1.6)));
  const aktif = [...data.baris].reverse().find((b) => f >= b.mula) ?? null;
  const masukKad = aktif ? julat(f, [aktif.mula, aktif.mula + 14], [0, 1], Easing.out(Easing.cubic)) : 0;
  const keluar = julat(f, [BABAK - 10, BABAK], [1, 0]);
  return (
    <AbsoluteFill style={{ fontFamily: "Baloo" }}>
      {/* pudar masuk */}
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: julat(f, [0, 8], [0.85, 0]) }} />
      <div style={{ position: "absolute", left: 36, top: 50 }}>
        <Logo />
      </div>
      <div
        style={{
          position: "absolute",
          top: 78,
          left: 210,
          right: 40,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${masukTajuk})`,
          opacity: keluar,
        }}
      >
        <div
          style={{
            background: data.warna,
            color: "#fff",
            fontWeight: 800,
            fontSize: 54,
            padding: "8px 40px 2px",
            borderRadius: 60,
            border: "6px solid #fff",
            boxShadow: "0 10px 24px rgba(0,0,0,0.18)",
            whiteSpace: "nowrap",
          }}
        >
          {data.tajuk}
        </div>
      </div>
      {aktif && (
        <div
          key={aktif.mula}
          style={{
            position: "absolute",
            left: 50,
            right: 50,
            bottom: 130,
            background: "rgba(255,255,255,0.92)",
            borderRadius: 44,
            padding: "18px 36px 22px",
            textAlign: "center",
            boxShadow: "0 14px 40px rgba(0,0,0,0.22)",
            borderTop: `12px solid ${data.warna}`,
            opacity: masukKad * keluar,
            transform: `translateY(${(1 - masukKad) * 80}px)`,
          }}
        >
          <div
            dir="rtl"
            style={{
              fontFamily: "Amiri",
              fontWeight: 700,
              fontSize: aktif.arab.length > 50 ? 50 : 62,
              lineHeight: 1.6,
              color: "#21324f",
            }}
          >
            {aktif.arab}
          </div>
          <div style={{ fontWeight: 700, fontSize: 33, lineHeight: 1.2, color: "#4a5875", marginTop: 8 }}>
            {aktif.maksud}
          </div>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 0,
          right: 0,
          textAlign: "center",
          color: "#fff",
          fontWeight: 800,
          fontSize: 42,
          textShadow: "0 0 10px rgba(0,0,0,0.55), 0 3px 0 rgba(0,0,0,0.35)",
        }}
      >
        {NAMA_SALURAN}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const taip = Math.floor(julat(f, [20, 60], [0, HANDLE.length], (t) => t));
  const kursor = Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 40%, #2a3f86 0%, #101734 75%)",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Baloo",
        color: "#fff",
        gap: 40,
      }}
    >
      <div style={{ transform: `scale(${julat(f, [0, 18], [0.3, 1], Easing.out(Easing.back(1.8)))})` }}>
        <Logo saiz={340} />
      </div>
      <div style={{ fontSize: 64, fontWeight: 800, opacity: julat(f, [10, 25], [0, 1]) }}>Jom amalkan setiap hari!</div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          width: 720,
          height: 110,
          background: "#fff",
          borderRadius: 60,
          padding: "0 40px",
          color: "#1b2340",
          fontSize: 50,
          fontWeight: 700,
          boxShadow: "-8px 0 0 #3ee0e8, 8px 0 0 #ff4f7a",
          opacity: julat(f, [15, 25], [0, 1]),
        }}
      >
        <svg width={50} height={50} viewBox="0 0 24 24">
          <circle cx={10} cy={10} r={7} stroke="#1b2340" strokeWidth={3} fill="none" />
          <path d="M 15 15 L 21 21" stroke="#1b2340" strokeWidth={3} strokeLinecap="round" />
        </svg>
        <span>
          {HANDLE.slice(0, taip)}
          <span style={{ opacity: kursor ? 1 : 0 }}>|</span>
        </span>
      </div>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: julat(f, [OUTRO - 15, OUTRO], [0, 1]) }} />
    </AbsoluteFill>
  );
};

export const DoaHarian: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio
        src={staticFile("langkah-pulang.mp3")}
        volume={(f) => julat(f, [0, 15, JUMLAH - 60, JUMLAH], [0, 0.9, 0.9, 0])}
      />
      {SENARAI.map((d, i) => {
        const K = d.komponen;
        return (
          <Sequence key={d.tajuk} from={i * BABAK} durationInFrames={BABAK} name={d.tajuk}>
            <K />
            <Lapisan data={d} />
          </Sequence>
        );
      })}
      <Sequence from={SENARAI.length * BABAK} durationInFrames={OUTRO} name="Outro">
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
