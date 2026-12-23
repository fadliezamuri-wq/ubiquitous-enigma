import React, {useMemo, useEffect, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import data from '../public/data.json';

const W = 1080, H = 1920;
const noise = (t: number, s: number) => Math.sin(t * 13.1 + s) * 0.5 + Math.sin(t * 7.3 + s * 2) * 0.3 + Math.sin(t * 29.7 + s * 3) * 0.2;

// capsule between two points
const Limb: React.FC<{a: number[]; b: number[]; r: number; color: string}> = ({a, b, r, color}) => {
  const {pos, quat, len} = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return {pos: A.add(B).multiplyScalar(0.5), quat: q, len: d.length()};
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat} castShadow receiveShadow>
      <capsuleGeometry args={[r, len, 8, 20]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
};

const matTexture = () => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 600; const g = c.getContext('2d')!;
  g.fillStyle = '#7a1424'; g.fillRect(0, 0, 1024, 600);
  g.strokeStyle = '#d8a94a'; g.lineWidth = 14; g.strokeRect(24, 24, 976, 552); g.lineWidth = 5; g.strokeRect(54, 54, 916, 492);
  // mihrab arch at the qibla end (left)
  g.lineWidth = 8; g.beginPath(); g.moveTo(330, 120); g.lineTo(330, 480); g.moveTo(330, 120);
  g.bezierCurveTo(260, 120, 110, 220, 100, 300); g.bezierCurveTo(110, 380, 260, 480, 330, 480); g.stroke();
  g.fillStyle = '#962036'; g.beginPath(); g.moveTo(320, 140); g.bezierCurveTo(260, 140, 130, 230, 120, 300); g.bezierCurveTo(130, 370, 260, 460, 320, 460); g.fill();
  g.fillStyle = '#d8a94a'; g.beginPath(); g.arc(230, 300, 26, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { g.strokeStyle = '#b88a3c'; g.lineWidth = 3; g.beginPath(); const x = 420 + i * 78, y = 150 + j * 100; g.moveTo(x, y - 26); g.lineTo(x + 26, y); g.lineTo(x, y + 26); g.lineTo(x - 26, y); g.closePath(); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = '#e8c070'; g.fillRect(990 + (i % 2) * 8, 40 + i * 13, 4, 8); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const Scene: React.FC<{t: number; dur: number}> = ({t, dur}) => {
  const tex = useMemo(matTexture, []);
  const glow = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }, []);
  const stars = useMemo(() => {
    const p: number[] = []; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 160; i++) p.push(-0.45 + rnd() * 0.9, -0.45 + rnd() * 0.9, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
  }, []);
  const dust = useMemo(() => {
    const p: number[] = []; let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) p.push(-1.6 + rnd() * 1.6, rnd() * 1.4, -0.6 + rnd() * 1.2);
    return p;
  }, []);
  const fl = 1 + 0.18 * noise(t, 1);
  const br = Math.sin((2 * Math.PI * t) / 4.2);                // slow breathing
  const sob = Math.pow(Math.max(0, Math.sin(t * 0.9)), 8) * Math.sin(t * 22) * 0.006;
  const k = t / dur;
  const robe = '#f4f1ea', robeSh = '#dcd8ce', skin = '#e2b48c';
  const camPos = new THREE.Vector3(0.35 - 0.25 * k, 1.25 - 0.15 * k, 3.5 - 0.6 * k);
  return (
    <>
      <perspectiveCamera />
      <CameraRig pos={camPos} look={[-0.3, 0.32, 0]} />
      <color attach="background" args={['#05060f']} />
      <fog attach="fog" args={['#07081a', 3, 7]} />
      <ambientLight intensity={0.12} color="#6070c0" />
      {/* moonlight through the window */}
      <directionalLight position={[1.2, 2.2, -1.5]} intensity={0.35} color="#8fa6ff" castShadow shadow-bias={-0.001} shadow-normalBias={0.02} />
      {/* candle light */}
      <pointLight position={[-1.05, 0.42, 0.25]} intensity={2.6 * fl} distance={4.5} decay={1.6} color="#ffa24a" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} shadow-normalBias={0.02} />
      {/* floor + walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#3a271d" roughness={0.9} /></mesh>
      {Array.from({length: 14}).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -3 + i * 0.32]}><planeGeometry args={[8, 0.008]} /><meshBasicMaterial color="#21150f" /></mesh>
      ))}
      <mesh position={[0, 2, -1.4]} receiveShadow><planeGeometry args={[8, 4]} /><meshStandardMaterial color="#2a2840" roughness={1} /></mesh>
      {/* window with night sky, moon and stars */}
      <group position={[0.2, 1.2, -1.39]}>
        <mesh><planeGeometry args={[1, 1]} /><meshBasicMaterial color="#14204e" /></mesh>
        <points geometry={stars} position={[0, 0, 0.002]}><pointsMaterial size={0.012} color="#fff6dc" /></points>
        <mesh position={[0.22, 0.24, 0.004]}><circleGeometry args={[0.085, 48]} /><meshBasicMaterial color="#fff3d2" /></mesh>
        <mesh position={[0.25, 0.26, 0.006]}><circleGeometry args={[0.08, 48]} /><meshBasicMaterial color="#14204e" /></mesh>
        {[[0, 0.5, 1.08, 0.06], [0, -0.5, 1.08, 0.06], [0.5, 0, 0.06, 1.06], [-0.5, 0, 0.06, 1.06], [0, 0, 0.035, 1], [0, 0, 1, 0.035]].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.02]} castShadow><boxGeometry args={[w, h, 0.05]} /><meshStandardMaterial color="#4a3426" /></mesh>
        ))}
      </group>
      {/* soft moonbeam */}
      <mesh position={[0.15, 0.75, -0.6]} rotation={[0.55, -0.1, 0]}><planeGeometry args={[0.9, 1.9]} /><meshBasicMaterial color="#8da0ff" transparent opacity={0.05} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      {/* sejadah */}
      <mesh position={[-0.15, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.7, 1.0]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
      {/* candle */}
      <group position={[-1.05, 0, 0.25]}>
        <mesh position={[0, 0.012, 0]} receiveShadow><cylinderGeometry args={[0.1, 0.11, 0.024, 32]} /><meshStandardMaterial color="#9c7a44" metalness={0.6} roughness={0.35} /></mesh>
        <mesh position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.045, 0.045, 0.27, 32]} /><meshStandardMaterial color="#f6ecd6" roughness={0.6} emissive="#ff9a40" emissiveIntensity={0.08 * fl} /></mesh>
        <mesh position={[0, 0.305, 0]}><cylinderGeometry args={[0.003, 0.003, 0.025, 6]} /><meshBasicMaterial color="#201410" /></mesh>
        <group position={[0.004 * noise(t, 4), 0.345, 0]} scale={[1, fl, 1]}>
          <mesh scale={[0.022, 0.05, 0.022]}><sphereGeometry args={[1, 20, 20]} /><meshBasicMaterial color="#ffb347" /></mesh>
          <mesh scale={[0.011, 0.028, 0.011]} position={[0, -0.01, 0]}><sphereGeometry args={[1, 16, 16]} /><meshBasicMaterial color="#fff4d0" /></mesh>
          <sprite scale={[0.5 * fl, 0.5 * fl, 1]}><spriteMaterial map={glow} color="#ffa040" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
          <sprite scale={[1.4, 1.4, 1]}><spriteMaterial map={glow} color="#ff7a20" transparent opacity={0.18 * fl} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        </group>
      </group>
      {/* floating dust in the candle light */}
      {dust.map((v, i) => i % 3 === 0 ? (
        <mesh key={i} position={[dust[i] + 0.05 * Math.sin(t * 0.3 + i), (dust[i + 1] + t * 0.02) % 1.4, dust[i + 2]]}>
          <sphereGeometry args={[0.004, 6, 6]} /><meshBasicMaterial color="#ffd9a0" transparent opacity={0.5} />
        </mesh>) : null)}
      {/* boy in sujud, facing the qibla (-x) */}
      <group position={[0, sob, 0]} scale={0.95}>
        {[-1, 1].map((sd) => (
          <group key={sd}>
            <Limb a={[0.27, 0.07, sd * 0.09]} b={[0.68, 0.055, sd * 0.09]} r={0.055} color={robeSh} />
            <Limb a={[0.27, 0.09, sd * 0.09]} b={[0.38, 0.46, sd * 0.09]} r={0.085} color={robe} />
            <mesh position={[0.74, 0.05, sd * 0.09]} scale={[0.05, 0.035, 0.04]} castShadow><sphereGeometry args={[1, 16, 16]} /><meshStandardMaterial color={skin} /></mesh>
            <Limb a={[-0.06, 0.27, sd * 0.15]} b={[-0.12, 0.06, sd * 0.19]} r={0.045} color={robe} />
            <Limb a={[-0.12, 0.06, sd * 0.19]} b={[-0.3, 0.035, sd * 0.17]} r={0.04} color={robe} />
            <mesh position={[-0.36, 0.02, sd * 0.16]} scale={[0.06, 0.015, 0.04]} castShadow><sphereGeometry args={[1, 16, 16]} /><meshStandardMaterial color={skin} /></mesh>
          </group>
        ))}
        {/* torso sloping down to the head, breathing */}
        <group position={[0.16, 0.38, 0]} rotation={[0, 0, 0.55]} scale={[1, 1 + 0.03 * br, 1 + 0.03 * br]}>
          <mesh castShadow receiveShadow scale={[0.3, 0.13, 0.19]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={robe} roughness={0.85} /></mesh>
        </group>
        <mesh position={[0.37, 0.46, 0]} scale={[0.15, 0.13, 0.17]} castShadow><sphereGeometry args={[1, 24, 20]} /><meshStandardMaterial color={robe} roughness={0.85} /></mesh>
        {/* head with kopiah, forehead on the mat */}
        <group position={[-0.2, 0.115, 0]} rotation={[0, 0, 0.9]}>
          <mesh castShadow scale={[0.1, 0.11, 0.095]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
          <mesh position={[0.012, 0.02, 0]} scale={[0.104, 0.1, 0.1]} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.1]} /><meshStandardMaterial color="#fbfaf6" roughness={0.9} /></mesh>
          <mesh position={[0.02, 0.0, 0.092]} scale={[0.018, 0.028, 0.012]}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color="#d09a72" /></mesh>
        </group>
      </group>
    </>
  );
};

const CameraRig: React.FC<{pos: THREE.Vector3; look: number[]}> = ({pos, look}) => {
  // @ts-ignore
  const {useThree} = require('@react-three/fiber');
  const cam = useThree((s: any) => s.camera);
  cam.position.copy(pos); cam.lookAt(...look); cam.fov = 52; cam.near = 0.05; cam.updateProjectionMatrix();
  return null;
};

export const Sujud: React.FC = () => {
  const frame = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig(); const t = frame / fps;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([...document.fonts].map((f) => f.load())).then(() => document.fonts.ready).then(() => continueRender(handle)); }, [handle]);
  const segs = data.segs as {w: string[]; st: number[]; end: number; tr: string}[];
  const si = segs.findIndex((s, i) => t >= s.st[0] - 0.25 && (i === segs.length - 1 || t < segs[i + 1].st[0] - 0.25));
  const seg = si >= 0 ? segs[si] : null;
  const a = seg ? Math.min(interpolate(t, [seg.st[0] - 0.25, seg.st[0] + 0.15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(t, [seg.end - 0.1, seg.end + 0.4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) : 0;
  const wi = seg ? seg.st.filter((x) => x <= t).length - 1 : -1;
  const intro = interpolate(t, [0, 1.2], [0, 1], {extrapolateRight: 'clamp'});
  const outro = interpolate(t, [durationInFrames / fps - 1.5, durationInFrames / fps], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#05060f'}}>
      <style>{`@font-face{font-family:AmiriQ;src:url(${staticFile('amiri.woff2')})}@font-face{font-family:InterB;src:url(${staticFile('Inter-Bold.otf')})}@font-face{font-family:InterBI;src:url(${staticFile('Inter-BoldItalic.otf')})}`}</style>
      <Audio src={staticFile('voice.wav')} />
      <AbsoluteFill style={{opacity: intro * outro}}>
        <ThreeCanvas width={W} height={H} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.25}}>
          <Scene t={t} dur={durationInFrames / fps} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(5,6,15,0.75) 0%, rgba(5,6,15,0) 22%, rgba(5,6,15,0) 60%, rgba(5,6,15,0.85) 82%)'}} />
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,.7)'}}>
        <div style={{fontFamily: 'InterBI', fontSize: 62}}>{data.title[0]}</div>
        <div style={{fontFamily: 'InterBI', fontSize: 36, color: '#f0dcaa', marginTop: 14}}>{data.title[1]}</div>
        <div style={{display: 'inline-block', marginTop: 18, padding: '6px 26px', borderRadius: 30, background: 'rgba(255,255,255,.14)', fontFamily: 'InterBI', fontSize: 36}}>{data.qari}</div>
      </div>
      {seg && (
        <div style={{position: 'absolute', top: 1390, width: '100%', opacity: a, transform: `translateY(${(1 - a) * 14}px)`, textAlign: 'center'}}>
          <div style={{direction: 'rtl', fontFamily: 'AmiriQ', fontSize: 78, lineHeight: 1.9, padding: '0 90px', textShadow: '0 4px 16px rgba(0,0,0,.8)'}}>
            {seg.w.map((w, i) => (
              <span key={i} style={{color: i === wi ? '#fac43c' : '#fff', textShadow: i === wi ? '0 0 22px rgba(250,180,60,.7), 0 4px 16px rgba(0,0,0,.8)' : undefined}}>{w}{' '}</span>
            ))}
          </div>
          <div style={{fontFamily: 'InterB', fontSize: 40, color: '#fff', padding: '0 100px', marginTop: 8, textShadow: '0 3px 12px rgba(0,0,0,.85)'}}>{seg.tr}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
