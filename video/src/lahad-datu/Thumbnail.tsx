import React from "react";
import { AbsoluteFill } from "remotion";
import { Boat, Box, Ground, House, makeIso, Palm, Person, rect, Tree } from "./iso";
import { Jet } from "./LahadDatu";

const NAVY = "#14213D";
const RED = "#E0483E";
const GOLD = "#F2B33D";
const POLICE = "#2F5DA8";
const ARMY = "#5E7A3A";

export const Thumbnail: React.FC = () => {
  const U = 52;
  const P = makeIso(U);
  const tiles = rect(0, 0, 9, 8, (x) => (x < 4 ? "land" : x === 4 ? "sand" : "sea"));
  const [ax, ay] = P(2.4, 3.2, 1.6);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 72% 50%, #2C4A7A 0%, ${NAVY} 62%)`,
        fontFamily: "Inter",
        overflow: "hidden",
      }}
    >
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(905 205)">
          <ellipse cx={P(4.5, 4)[0]} cy={P(4.5, 4)[1] + 40} rx={470} ry={200} fill="rgba(0,0,0,0.22)" />
          <Ground U={U} tiles={tiles} frame={0} />
          <House U={U} x={0.6} y={1.0} />
          <House U={U} x={1.8} y={2.3} roof="#E0A23D" />
          <House U={U} x={0.8} y={4.6} />
          <Palm U={U} x={3.3} y={0.6} />
          <Tree U={U} x={0.5} y={6.6} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Person key={i} U={U} x={4.1 + (i % 2) * 0.35} y={2.4 + Math.floor(i / 2) * 0.5} color="#3A3A3A" s={0.9} />
          ))}
          <Box U={U} x={2.6} y={5.6} z={0.3} w={0.7} d={0.42} h={0.3} color={POLICE} />
          <Box U={U} x={1.4} y={6.4} z={0.3} w={0.7} d={0.42} h={0.3} color={ARMY} />
          <Palm U={U} x={3.4} y={6.4} />
          <Boat U={U} x={5.4} y={1.3} color="#E9E4DA" cabin="#6B7380" />
          <Boat U={U} x={6.6} y={3.0} color="#E9E4DA" cabin="#6B7380" />
          <Boat U={U} x={5.6} y={4.8} color="#E9E4DA" cabin="#6B7380" />
          <Boat U={U} x={7.2} y={6.2} color="#9AA6B4" cabin={NAVY} />
          <Jet U={U} x={4.6} y={-1.6} z={4.3} shadow={false} />
          <Jet U={U} x={3.0} y={-0.4} z={3.7} shadow={false} />
          <g transform={`translate(${ax} ${ay - 70})`}>
            <path d="M0,-44 L40,26 L-40,26 Z" fill={RED} stroke="white" strokeWidth={6} strokeLinejoin="round" />
            <text x={0} y={18} fontSize={40} fontWeight={800} fill="white" textAnchor="middle">
              !
            </text>
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, top: 92, color: "white", width: 640 }}>
        <div
          style={{
            display: "inline-block",
            background: GOLD,
            color: NAVY,
            fontWeight: 800,
            fontSize: 38,
            padding: "6px 18px",
            borderRadius: 10,
            letterSpacing: 2,
          }}
        >
          SABAH · 2013
        </div>
        <div style={{ fontWeight: 800, fontSize: 64, marginTop: 26, color: GOLD, letterSpacing: 1 }}>
          PENCEROBOHAN
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 158,
            lineHeight: 0.9,
            textShadow: "0 8px 0 rgba(0,0,0,0.35)",
          }}
        >
          LAHAD
          <br />
          <span style={{ color: RED }}>DATU</span>
        </div>
        <div
          style={{
            display: "inline-block",
            marginTop: 30,
            background: "white",
            color: NAVY,
            fontWeight: 800,
            fontSize: 40,
            padding: "8px 20px",
            borderRadius: 10,
            boxShadow: `6px 6px 0 ${RED}`,
          }}
        >
          APA SEBENARNYA BERLAKU?
        </div>
      </div>
    </AbsoluteFill>
  );
};
