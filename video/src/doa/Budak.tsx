import React from "react";

// Watak budak kartun. Titik asal (0,0) = bawah tengah watak.
// Kepala berpusat di (0,-400), jejari 115.

export type Pose =
  | "tadah" // tadah tangan berdoa
  | "riba" // tangan atas riba
  | "tutupMata" // tutup mata dengan dua tangan
  | "sapuMuka" // sapu muka selepas doa (amin)
  | "tutupMulut" // tangan kanan tutup mulut (bersin)
  | "suap" // suap makanan dengan sudu
  | "jalan" // tangan berayun, pegang tasbih + sejadah
  | "regang" // regang badan selepas bangun tidur
  | "gosokMata"; // gosok mata baru bangun

export type BudakProps = {
  pose: Pose;
  badan?: "berdiri" | "duduk";
  baju?: string;
  bajuGelap?: string;
  mataTutup?: boolean;
  mulut?: number; // 0 = senyum tutup, 1 = ternganga
  lihat?: { x: number; y: number }; // arah anak mata (-1..1)
  senget?: number; // darjah kepala senget
  airMata?: number; // 0..1 kelegapan air mata
  langkah?: number; // fasa jalan (radian)
  ayun?: number; // 0..1 untuk animasi tangan (sapu muka / suap)
  rambut?: string;
};

const KULIT = "#f7cfae";
const KULIT_GELAP = "#e9a988";
const MERAH_PIPI = "#ff8f8f";

type Pt = [number, number];

const Lengan: React.FC<{
  bahu: Pt;
  siku: Pt;
  tangan: Pt;
  warna: string;
  gelap: string;
  bentukTangan?: "bulat" | "tadah";
  sisi: 1 | -1;
}> = ({ bahu, siku, tangan, warna, gelap, bentukTangan = "bulat", sisi }) => {
  const d = `M ${bahu[0]} ${bahu[1]} Q ${siku[0]} ${siku[1]} ${tangan[0]} ${tangan[1]}`;
  return (
    <g>
      <path d={d} stroke={gelap} strokeWidth={58} fill="none" strokeLinecap="round" />
      <path d={d} stroke={warna} strokeWidth={50} fill="none" strokeLinecap="round" />
      {bentukTangan === "tadah" ? (
        <g transform={`translate(${tangan[0]} ${tangan[1]}) rotate(${sisi * -20})`}>
          <ellipse cx={0} cy={0} rx={34} ry={24} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
          <path d="M -24 -6 Q 0 10 24 -6" stroke={KULIT_GELAP} strokeWidth={3} fill="none" />
          {[-18, -6, 6, 18].map((x) => (
            <ellipse key={x} cx={x} cy={-20} rx={7} ry={10} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={2} />
          ))}
        </g>
      ) : (
        <g>
          <circle cx={tangan[0]} cy={tangan[1]} r={28} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
          <circle cx={tangan[0] - sisi * 18} cy={tangan[1] - 12} r={11} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={2} />
        </g>
      )}
    </g>
  );
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export const Kopiah: React.FC = () => (
  <g>
    <path
      d="M -118 -418 Q -120 -530 0 -540 Q 120 -530 118 -418 Q 0 -440 -118 -418 Z"
      fill="#fbfbf7"
      stroke="#d9d6cc"
      strokeWidth={4}
    />
    <path d="M -118 -418 Q 0 -440 118 -418 L 116 -440 Q 0 -462 -116 -440 Z" fill="#efece2" />
    {/* corak sulaman */}
    {[-80, -40, 0, 40, 80].map((x) => (
      <path
        key={x}
        d={`M ${x} -470 l 12 -14 l 12 14 l -12 14 Z`}
        transform="translate(-12 0)"
        fill="none"
        stroke="#cfcabb"
        strokeWidth={3}
      />
    ))}
    {[-60, -20, 20, 60].map((x) => (
      <circle key={x} cx={x} cy={-505} r={4} fill="#d6d1c3" />
    ))}
  </g>
);

export const Budak: React.FC<BudakProps> = ({
  pose,
  badan = "duduk",
  baju = "#a9cdf2",
  bajuGelap = "#86b2e0",
  mataTutup = false,
  mulut = 0,
  lihat = { x: 0, y: 0 },
  senget = 0,
  airMata = 0,
  langkah = 0,
  ayun = 0,
  rambut = "#3b2418",
}) => {
  const bob = badan === "berdiri" && pose === "jalan" ? Math.abs(Math.sin(langkah)) * -10 : 0;

  // kedudukan tangan untuk setiap pose: [siku, tangan] kiri & kanan (sisi kiri = negatif x)
  let L: [Pt, Pt];
  let R: [Pt, Pt];
  let bentuk: "bulat" | "tadah" = "bulat";
  let tanganDepan = false; // lukis tangan selepas kepala
  switch (pose) {
    case "tadah":
      L = [[-110, -175], [-48, -222]];
      R = [[110, -175], [48, -222]];
      bentuk = "tadah";
      break;
    case "riba":
      L = [[-110, -175], [-60, -135]];
      R = [[110, -175], [60, -135]];
      break;
    case "tutupMata":
      L = [[-150, -260], [-50, -392]];
      R = [[150, -260], [50, -392]];
      tanganDepan = true;
      break;
    case "sapuMuka": {
      const y = lerp(-400, -260, ayun);
      L = [[-150, -250], [-50, y]];
      R = [[150, -250], [50, y]];
      tanganDepan = true;
      break;
    }
    case "tutupMulut":
      L = [[-110, -175], [-60, -135]];
      R = [[140, -230], [12, -330]];
      tanganDepan = true;
      break;
    case "suap": {
      const t = 0.5 - 0.5 * Math.cos(ayun * Math.PI * 2);
      L = [[-120, -190], [-80, -160]];
      R = [[120, -190], lerpPt([70, -170], [22, -318], t)];
      tanganDepan = true;
      break;
    }
    case "jalan": {
      const s = Math.sin(langkah) * 28;
      L = [[-115, -200], [-100 + s, -130]];
      R = [[115, -200], [100 - s, -130]];
      break;
    }
    case "regang":
      L = [[-150, -420], [-120, -560]];
      R = [[150, -420], [120, -560]];
      break;
    case "gosokMata": {
      const g = Math.sin(ayun * Math.PI * 6) * 10;
      L = [[-110, -175], [-60, -135]];
      R = [[140, -250], [45 + g, -385]];
      tanganDepan = true;
      break;
    }
  }

  const bahuL: Pt = [-72, -270];
  const bahuR: Pt = [72, -270];

  const lengan = (
    <>
      <Lengan bahu={bahuL} siku={L[0]} tangan={L[1]} warna={baju} gelap={bajuGelap} bentukTangan={bentuk} sisi={-1} />
      <Lengan bahu={bahuR} siku={R[0]} tangan={R[1]} warna={baju} gelap={bajuGelap} bentukTangan={bentuk} sisi={1} />
      {pose === "suap" && (
        <g transform={`translate(${R[1][0]} ${R[1][1]}) rotate(-35)`}>
          <rect x={-5} y={-10} width={10} height={70} rx={5} fill="#c9ced6" />
          <ellipse cx={0} cy={-22} rx={16} ry={20} fill="#dfe3ea" stroke="#b5bcc7" strokeWidth={3} />
          <circle cx={-3} cy={-28} r={7} fill="#fff7e8" />
          <circle cx={5} cy={-20} r={6} fill="#fff7e8" />
        </g>
      )}
      {pose === "jalan" && (
        <>
          {/* tasbih di tangan kanan */}
          <g transform={`translate(${R[1][0]} ${R[1][1] + 20})`}>
            {Array.from({ length: 9 }).map((_, i) => (
              <circle key={i} cx={Math.sin(i * 0.5 + langkah) * 4} cy={i * 13} r={6} fill="#e98fa8" stroke="#c4677f" strokeWidth={1.5} />
            ))}
            <path d="M 0 115 l -8 25 l 16 0 Z" fill="#e98fa8" />
          </g>
          {/* sejadah bergulung di tangan kiri */}
          <g transform={`translate(${L[1][0] - 10} ${L[1][1] - 20}) rotate(-12)`}>
            <rect x={-38} y={-20} width={76} height={110} rx={10} fill="#efe6d6" stroke="#b9a98d" strokeWidth={3} />
            <path d="M -30 0 h 60 M -30 30 h 60 M -30 60 h 60" stroke="#c77b6a" strokeWidth={5} />
            <ellipse cx={0} cy={-20} rx={38} ry={14} fill="#e3d6be" stroke="#b9a98d" strokeWidth={3} />
            <ellipse cx={0} cy={-20} rx={14} ry={5} fill="#b9a98d" />
          </g>
        </>
      )}
    </>
  );

  // badan
  const badanEl =
    badan === "berdiri" ? (
      <g>
        {/* kaki & selipar */}
        {[-1, 1].map((s) => {
          const off = pose === "jalan" ? Math.sin(langkah) * 22 * s : 0;
          return (
            <g key={s} transform={`translate(${s * 42} ${-30 + Math.min(0, off)})`}>
              <ellipse cx={0} cy={18} rx={34} ry={14} fill="#8a5a3c" />
              <ellipse cx={0} cy={6} rx={26} ry={16} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
            </g>
          );
        })}
        <path
          d="M -78 -292 Q -110 -290 -122 -190 L -140 -40 Q 0 -20 140 -40 L 122 -190 Q 110 -290 78 -292 Z"
          fill={baju}
          stroke={bajuGelap}
          strokeWidth={5}
        />
        <path d="M -138 -50 Q 0 -30 138 -50" stroke={bajuGelap} strokeWidth={6} fill="none" opacity={0.6} />
      </g>
    ) : (
      <g>
        {/* kaki bersila */}
        <ellipse cx={0} cy={-80} rx={175} ry={62} fill={baju} stroke={bajuGelap} strokeWidth={5} />
        <path d="M -150 -90 Q 0 -40 150 -90" stroke={bajuGelap} strokeWidth={5} fill="none" opacity={0.7} />
        <ellipse cx={-70} cy={-50} rx={34} ry={20} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
        <ellipse cx={70} cy={-50} rx={34} ry={20} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
        <path
          d="M -78 -292 Q -112 -290 -122 -200 L -132 -100 Q 0 -80 132 -100 L 122 -200 Q 112 -290 78 -292 Z"
          fill={baju}
          stroke={bajuGelap}
          strokeWidth={5}
        />
      </g>
    );

  const kepala = (
    <g transform={`rotate(${senget} 0 -300)`}>
      {/* leher & kolar */}
      <rect x={-30} y={-305} width={60} height={30} fill={KULIT_GELAP} />
      <path d="M -42 -288 Q 0 -268 42 -288 L 40 -276 Q 0 -256 -40 -276 Z" fill={bajuGelap} />
      {/* telinga */}
      <circle cx={-114} cy={-392} r={24} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
      <circle cx={114} cy={-392} r={24} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
      {/* muka */}
      <ellipse cx={0} cy={-395} rx={116} ry={112} fill={KULIT} stroke={KULIT_GELAP} strokeWidth={3} />
      {/* rambut */}
      <path
        d="M -116 -400 Q -120 -470 -60 -490 Q 0 -505 60 -490 Q 120 -470 116 -400 Q 100 -430 70 -440 Q 40 -420 10 -445 Q -20 -420 -50 -440 Q -90 -430 -116 -400 Z"
        fill={rambut}
      />
      <Kopiah />
      {/* kening */}
      <path d="M -70 -438 Q -45 -450 -22 -440" stroke={rambut} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M 22 -440 Q 45 -450 70 -438" stroke={rambut} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* mata */}
      {[-46, 46].map((x) =>
        mataTutup ? (
          <path
            key={x}
            d={`M ${x - 22} -392 Q ${x} -374 ${x + 22} -392`}
            stroke="#3a2418"
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
          />
        ) : (
          <g key={x}>
            <ellipse cx={x} cy={-392} rx={24} ry={29} fill="#fff" />
            <ellipse cx={x + lihat.x * 7} cy={-390 + lihat.y * 8} rx={18} ry={22} fill="#5a3420" />
            <ellipse cx={x + lihat.x * 7} cy={-388 + lihat.y * 8} rx={10} ry={13} fill="#1d100a" />
            <circle cx={x + lihat.x * 7 - 7} cy={-400 + lihat.y * 8} r={7} fill="#fff" />
            <circle cx={x + lihat.x * 7 + 7} cy={-382 + lihat.y * 8} r={3} fill="#fff" />
          </g>
        ),
      )}
      {/* pipi */}
      <circle cx={-74} cy={-345} r={22} fill={MERAH_PIPI} opacity={0.45} />
      <circle cx={74} cy={-345} r={22} fill={MERAH_PIPI} opacity={0.45} />
      {/* hidung */}
      <path d="M -8 -358 Q 0 -350 8 -358" stroke={KULIT_GELAP} strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* mulut */}
      {mulut > 0.06 ? (
        <g>
          <ellipse cx={0} cy={-322} rx={18 + mulut * 4} ry={4 + mulut * 18} fill="#8c2f2f" />
          <ellipse cx={0} cy={-322 + mulut * 10} rx={11} ry={3 + mulut * 6} fill="#ff8a8a" />
        </g>
      ) : (
        <path d="M -20 -328 Q 0 -310 20 -328" stroke="#8c2f2f" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
      {/* air mata */}
      {airMata > 0 && (
        <g opacity={airMata}>
          <path d="M 70 -362 q -9 16 0 22 q 9 -6 0 -22 Z" fill="#9fd6ff" stroke="#6fb7ea" strokeWidth={2} />
          <path d="M -70 -366 q -7 12 0 17 q 7 -5 0 -17 Z" fill="#9fd6ff" stroke="#6fb7ea" strokeWidth={2} />
        </g>
      )}
    </g>
  );

  return (
    <g transform={`translate(0 ${bob})`}>
      {badanEl}
      {/* butang baju */}
      <path d="M 0 -280 V -160" stroke={bajuGelap} strokeWidth={4} />
      {[-255, -220, -185].map((y) => (
        <circle key={y} cx={0} cy={y} r={6} fill="#fff" stroke={bajuGelap} strokeWidth={2} />
      ))}
      {!tanganDepan && lengan}
      {kepala}
      {tanganDepan && lengan}
    </g>
  );
};
