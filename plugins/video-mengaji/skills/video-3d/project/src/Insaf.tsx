import React, {useMemo, useEffect, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import data from '../public/insaf.json';

/* Storyboard (synced to the nasyid):
   B1 0-11    lying awake, hand on forehead, storm and bending tree outside
   B2 11-26   camera closes in on the face, eyes shut
   B3 26-38   eyes open, head turns to the window, over-the-shoulder to the rain
   B4 38-53   tears; he slowly sits up on the edge of the bed
   B5 53-60   wudhu at the basin; 60-end standing in solat, seen from behind */

const W = 1080, H = 1920;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const BOLTS = [8.4, 29.6, 49.2, 66.6];
const flash = (t: number) => BOLTS.reduce((s, b) => s + Math.exp(-(((t - b) / 0.07) ** 2)) + 0.7 * Math.exp(-(((t - b - 0.22) / 0.05) ** 2)), 0);

type J = Record<string, THREE.Vector3>;
const P = (o: Record<string, number[]>): J => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, V(v[0], v[1], v[2])]));
const LIE = P({head: [-0.86, 0.74, 0], neck: [-0.72, 0.69, 0], chest: [-0.5, 0.69, 0], pelvis: [-0.08, 0.67, 0],
  shL: [-0.6, 0.69, -0.2], shR: [-0.6, 0.69, 0.2], elL: [-0.74, 0.92, -0.3], elR: [-0.38, 0.65, 0.27], haL: [-0.92, 0.86, -0.05], haR: [-0.16, 0.65, 0.25],
  hipL: [-0.08, 0.67, -0.1], hipR: [-0.08, 0.67, 0.1], knL: [0.38, 0.66, -0.1], knR: [0.36, 0.72, 0.12], anL: [0.82, 0.64, -0.1], anR: [0.8, 0.64, 0.13], ftL: [0.86, 0.77, -0.1], ftR: [0.84, 0.77, 0.13]});
const SIT = P({head: [-0.3, 1.33, 0.5], neck: [-0.3, 1.19, 0.43], chest: [-0.3, 1.04, 0.36], pelvis: [-0.3, 0.68, 0.28],
  shL: [-0.1, 1.11, 0.37], shR: [-0.5, 1.11, 0.37], elL: [-0.14, 0.76, 0.64], elR: [-0.46, 0.76, 0.64], haL: [-0.27, 0.88, 0.8], haR: [-0.33, 0.88, 0.8],
  hipL: [-0.2, 0.67, 0.3], hipR: [-0.4, 0.67, 0.3], knL: [-0.18, 0.63, 0.72], knR: [-0.42, 0.63, 0.72], anL: [-0.18, 0.12, 0.8], anR: [-0.42, 0.12, 0.8], ftL: [-0.18, 0.04, 0.95], ftR: [-0.42, 0.04, 0.95]});
// standing in solat at the sejadah, facing the window (-z)
const BASE = V(2.0, 0, -0.55);
const ST = (arms: 'down' | 'takbir' | 'qiyam'): J => {
  const o: Record<string, number[]> = {head: [0, 1.66, -0.02], neck: [0, 1.52, 0], chest: [0, 1.3, 0], pelvis: [0, 0.93, 0],
    shL: [-0.21, 1.44, 0], shR: [0.21, 1.44, 0], hipL: [-0.1, 0.93, 0], hipR: [0.1, 0.93, 0], knL: [-0.1, 0.5, 0], knR: [0.1, 0.5, 0], anL: [-0.11, 0.08, 0], anR: [0.11, 0.08, 0], ftL: [-0.12, 0.03, -0.14], ftR: [0.12, 0.03, -0.14]};
  if (arms === 'down') Object.assign(o, {elL: [-0.25, 1.17, 0.02], elR: [0.25, 1.17, 0.02], haL: [-0.25, 0.92, 0.0], haR: [0.25, 0.92, 0.0]});
  if (arms === 'takbir') Object.assign(o, {elL: [-0.3, 1.3, -0.08], elR: [0.3, 1.3, -0.08], haL: [-0.2, 1.6, -0.1], haR: [0.2, 1.6, -0.1]});
  if (arms === 'qiyam') Object.assign(o, {elL: [-0.24, 1.13, -0.1], elR: [0.24, 1.13, -0.1], haL: [-0.03, 1.17, -0.2], haR: [0.04, 1.2, -0.21]});
  const j = P(o); for (const k in j) j[k].add(BASE); return j;
};
const mix = (a: J, b: J, k: number, arc = 0): J => {
  const o: J = {}; for (const key in a) { const p = a[key].clone().lerp(b[key], k); p.y += arc * Math.sin(Math.PI * k); o[key] = p; } return o;
};
const basis = (face: THREE.Vector3, up: THREE.Vector3) => {
  const z = face.clone().normalize(), x = up.clone().cross(z).normalize(), y = z.clone().cross(x);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};

const Limb: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; color: string}> = ({a, b, r, color}) => {
  const d = b.clone().sub(a), len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  return (<mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} castShadow receiveShadow>
    <capsuleGeometry args={[r, len, 6, 16]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>);
};

const Head: React.FC<{pos: THREE.Vector3; q: THREE.Quaternion; eyes: number; tears: number; t: number; sit: number; kopiah?: boolean}> = ({pos, q, eyes, tears, t, sit, kopiah}) => {
  const skin = '#c99a74', hair = '#1c1612';
  return (
    <group position={pos} quaternion={q}>
      <mesh castShadow scale={[0.105, 0.125, 0.11]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
      {/* hair: back and top */}
      <mesh position={[0, 0.03, -0.012]} scale={[0.11, 0.12, 0.11]}><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.3]} /><meshStandardMaterial color={kopiah ? '#f4f2ec' : hair} roughness={0.9} /></mesh>
      {kopiah && <mesh position={[0, -0.02, -0.03]} scale={[0.1, 0.1, 0.09]}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color={hair} roughness={1} /></mesh>}
      {/* short beard */}
      <mesh position={[0, -0.098, 0.05]} scale={[0.05, 0.022, 0.04]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#4a3428" roughness={1} /></mesh>
      <mesh position={[0, -0.035, 0.103]} rotation={[0, 0, 0]}><boxGeometry args={[0.05, 0.006, 0.006]} /><meshBasicMaterial color="#5a3022" /></mesh>
      <mesh position={[0, -0.005, 0.11]} scale={[0.017, 0.024, 0.02]}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color="#b88664" /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.04, 0.03, 0.098]}>
          <mesh position={[0, 0.03, 0.002]} rotation={[0, 0, s * -0.12]}><boxGeometry args={[0.035, 0.007, 0.006]} /><meshBasicMaterial color={hair} /></mesh>
          {eyes > 0.15 ? (<>
            <mesh scale={[0.017, 0.012 * eyes, 0.006]}><sphereGeometry args={[1, 12, 12]} /><meshBasicMaterial color="#f2eee6" /></mesh>
            <mesh position={[0, 0, 0.004]} scale={[0.008, 0.008 * eyes, 0.004]}><sphereGeometry args={[1, 10, 10]} /><meshBasicMaterial color="#1a120c" /></mesh>
          </>) : <mesh><boxGeometry args={[0.03, 0.004, 0.004]} /><meshBasicMaterial color="#2a1a12" /></mesh>}
          {/* tears: a drop forms, rolls down the cheek (to the temple while lying), repeats */}
          {tears > 0 && [0, 0.5].map((ph) => { const u = ((t * 0.45 + ph + (s > 0 ? 0.23 : 0)) % 1);
            const dir = V(s * (1 - sit) * 0.9, -0.25 - 0.75 * sit, -0.35 * (1 - sit)).normalize();
            return (<mesh key={ph} position={dir.multiplyScalar(0.11 * u).add(V(0, -0.012, 0.004)).toArray()} scale={[0.006, 0.009, 0.006]}>
              <sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial color="#cfe6ff" emissive="#9cc8ff" emissiveIntensity={0.9} transparent opacity={tears * Math.sin(Math.PI * u)} roughness={0.1} /></mesh>); })}
        </group>))}
    </group>
  );
};

const Body: React.FC<{j: J; shirt: string; pants: string; robe?: boolean}> = ({j, shirt, pants, robe}) => {
  const skin = '#c99a74';
  return (
    <group>
      <Limb a={j.chest} b={j.pelvis} r={0.14} color={shirt} />
      <Limb a={j.shL} b={j.shR} r={0.075} color={shirt} />
      <Limb a={j.neck} b={j.chest} r={0.055} color={skin} />
      {(['L', 'R'] as const).map((s) => (
        <group key={s}>
          <Limb a={j['sh' + s]} b={j['el' + s]} r={0.052} color={shirt} />
          <Limb a={j['el' + s]} b={j['ha' + s]} r={0.042} color={robe ? shirt : skin} />
          <mesh position={j['ha' + s]} scale={[0.045, 0.03, 0.055]} castShadow><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color={skin} /></mesh>
          <Limb a={j['hip' + s]} b={j['kn' + s]} r={0.07} color={pants} />
          <Limb a={j['kn' + s]} b={j['an' + s]} r={0.055} color={pants} />
          <Limb a={j['an' + s]} b={j['ft' + s]} r={0.035} color={skin} />
        </group>))}
      {robe && (<mesh position={j.pelvis.clone().add(V(0, -0.38, 0))} castShadow><cylinderGeometry args={[0.2, 0.27, 1.0, 24, 1, true]} /><meshStandardMaterial color={shirt} roughness={0.9} side={THREE.DoubleSide} /></mesh>)}
    </group>
  );
};

const Tree: React.FC<{pos: number[]; t: number; seed: number}> = ({pos, t, seed}) => {
  const gust = 0.5 + 0.5 * Math.sin(t * 0.6 + seed);
  const bend = 0.16 + 0.12 * gust + 0.05 * Math.sin(t * 3.1 + seed);
  return (
    <group position={pos as any} rotation={[0, 0, -bend * 0.6]}>
      <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.09, 0.16, 2.4, 8]} /><meshStandardMaterial color="#1c1410" /></mesh>
      <group position={[0, 2.3, 0]} rotation={[0, 0, -bend]}>
        {[[0, 0.5, 0, 0.75], [-0.5, 0.2, 0.1, 0.55], [0.45, 0.35, -0.1, 0.6], [0.1, 1.0, 0, 0.55], [-0.3, 0.8, 0.2, 0.45]].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x - bend * y, y, z]} scale={[r * (1 + 0.04 * Math.sin(t * 5 + i)), r * 0.85, r]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#14241a" roughness={1} flatShading /></mesh>))}
      </group>
    </group>
  );
};

const Windowed: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => {
  const fr = '#2b2019';
  const streaks = useMemo(() => { const r = rnd(Math.round(x * 100) + 7); return Array.from({length: 14}, () => [r() - 0.5, r(), 0.08 + r() * 0.15, 0.2 + r() * 0.4]); }, [x]);
  return (
    <group position={[x, y, -1.6]}>
      <mesh position={[0, 0, 0.01]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#9fb4d8" transparent opacity={0.08} roughness={0.05} metalness={0.6} /></mesh>
      {streaks.map(([sx, sy, len, sp], i) => { const yy = h / 2 - ((sy * h + t * sp) % h);
        return <mesh key={i} position={[sx * w, yy, 0.015]}><planeGeometry args={[0.006, len]} /><meshBasicMaterial color="#c8d6f0" transparent opacity={0.35} /></mesh>; })}
      {[[0, h / 2, w + 0.1, 0.06], [0, -h / 2, w + 0.16, 0.08], [w / 2, 0, 0.06, h], [-w / 2, 0, 0.06, h], [0, 0, 0.035, h], [0, 0.08, w, 0.035]].map(([px, py, bw, bh], i) => (
        <mesh key={i} position={[px, py, 0.03]} castShadow><boxGeometry args={[bw, bh, 0.08]} /><meshStandardMaterial color={fr} /></mesh>))}
      {/* curtains */}
      {[-1, 1].map((s) => (<mesh key={s} position={[s * (w / 2 + 0.12), -0.05, 0.08]} rotation={[0, s * 0.1 * Math.sin(t * 0.8 + s), 0]}>
        <planeGeometry args={[0.28, h + 0.35, 6, 1]} /><meshStandardMaterial color="#4a3a55" roughness={1} side={THREE.DoubleSide} /></mesh>))}
    </group>
  );
};

const BackWall: React.FC = () => {
  // wall at z=-1.6 from x -2.2..3.4, y 0..2.8 with two openings
  const holes = [[-0.3, 1.6, 1.0, 1.1], [2.0, 1.5, 0.9, 1.1]];
  const sh = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-2.2, 0); s.lineTo(3.4, 0); s.lineTo(3.4, 2.8); s.lineTo(-2.2, 2.8); s.closePath();
    for (const [x, y, w, h] of holes) { const p = new THREE.Path(); p.moveTo(x - w / 2, y - h / 2); p.lineTo(x + w / 2, y - h / 2); p.lineTo(x + w / 2, y + h / 2); p.lineTo(x - w / 2, y + h / 2); p.closePath(); s.holes.push(p); }
    return new THREE.ShapeGeometry(s); }, []);
  return <mesh geometry={sh} position={[0, 0, -1.6]} receiveShadow><meshStandardMaterial color="#4a4a62" roughness={1} side={THREE.DoubleSide} /></mesh>;
};

const OutsideRain: React.FC<{t: number}> = ({t}) => {
  const n = 1400;
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 6), 3)); return g; }, []);
  const r = rnd(5), p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) { const x = -2.5 + r() * 6.5, z = -1.75 - r() * 3.5, sp = 7 + r() * 3, y = 4.2 - ((r() * 5 + t * sp) % 5);
    p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.06, y - 0.32, z); }
  p.needsUpdate = true;
  return <lineSegments geometry={geo}><lineBasicMaterial color="#9fb0d0" transparent opacity={0.45} /></lineSegments>;
};

const camKeys: [number, number[], number[]][] = [
  [0, [1.7, 1.85, 2.7], [-0.4, 0.8, -0.4]],
  [10.5, [1.25, 1.72, 2.35], [-0.45, 0.78, -0.3]],
  [25.5, [-0.5, 1.48, 0.28], [-0.86, 0.76, 0]],
  [28.5, [-0.42, 1.36, 0.95], [-0.55, 1.0, -0.6]],
  [37.0, [-0.15, 1.42, 1.05], [-0.3, 1.55, -1.6]],
  [40.0, [0.6, 1.35, 2.5], [-0.35, 0.85, 0.1]],
  [52.6, [-0.3, 1.3, 2.45], [-0.3, 1.12, 0.4]],
  [53.1, [-0.3, 1.3, 2.42], [-0.3, 1.12, 0.4]],
  [53.1, [20.22, 1.32, 0.52], [20, 0.95, -0.1]],
  [59.9, [20.12, 1.28, 0.42], [20, 1.0, -0.1]],
  [59.9, [2.0, 1.45, 1.95], [2.0, 1.2, -1.5]],
  [77, [2.0, 1.4, 1.05], [2.0, 1.25, -1.5]],
];
const camAt = (t: number) => {
  let i = 0; while (i < camKeys.length - 2 && t >= camKeys[i + 1][0]) i++;
  const [t0, p0, l0] = camKeys[i], [t1, p1, l1] = camKeys[i + 1];
  const k = t1 - t0 < 0.01 ? 1 : ss(t0, t1, t);
  return {pos: V(p0[0], p0[1], p0[2]).lerp(V(p1[0], p1[1], p1[2]), k), look: V(l0[0], l0[1], l0[2]).lerp(V(l1[0], l1[1], l1[2]), k)};
};
const CameraRig: React.FC<{pos: THREE.Vector3; look: THREE.Vector3}> = ({pos, look}) => {
  const cam = useThree((s: any) => s.camera);
  cam.position.copy(pos); cam.lookAt(look); cam.fov = 50; cam.near = 0.03; cam.far = 60; cam.updateProjectionMatrix();
  return null;
};

const Scene: React.FC<{t: number; T: number}> = ({t, T}) => {
  const F = flash(T);
  const {pos, look} = camAt(T);
  const sejadah = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d')!;
    g.fillStyle = '#1f4a3a'; g.fillRect(0, 0, 512, 1024); g.strokeStyle = '#d6b060'; g.lineWidth = 12; g.strokeRect(18, 18, 476, 988); g.lineWidth = 5; g.strokeRect(46, 46, 420, 932);
    g.beginPath(); g.moveTo(120, 380); g.lineTo(120, 170); g.quadraticCurveTo(256, 40, 392, 170); g.lineTo(392, 380); g.stroke();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; }, []);
  // ----- the man on the bed: pose, head direction, eyes, tears
  const sit = ss(44, 47.8, T);
  const j = mix(LIE, SIT, sit, 0.12);
  const face = sit > 0 ? V(0, 1, -0.15).lerp(V(0, -0.5, 1), sit)
    : T < 27.3 ? V(0, 1, 0) : T < 38 ? V(0, 1, 0).lerp(V(0, 0.55, -1), ss(27.3, 29.6, T)) : V(0, 0.55, -1).lerp(V(0, 1, -0.15), ss(38, 41, T));
  const up = V(-1, 0, 0).lerp(V(0, 1, 0.45), sit);
  const blink = (tt: number) => 1 - Math.exp(-((((tt % 4.7) - 2.2) / 0.06) ** 2));
  const eyes = T < 13 ? blink(t) : T < 26.5 ? Math.max(0, 1 - ss(13, 13.6, T)) : blink(t);
  const tears = ss(39, 40.5, T) * (1 - ss(52, 53, T));
  const br = 1 + 0.012 * Math.sin(t * 1.4);
  // ----- solat: arms down -> takbir -> qiyam
  const sj = T < 61.6 ? ST('down') : T < 62.6 ? mix(ST('down'), ST('takbir'), ss(61.6, 62.4, T)) : T < 64.2 ? ST('takbir') : mix(ST('takbir'), ST('qiyam'), ss(64.2, 65.2, T));
  // ----- wudhu hands
  const rub = T < 56.5 ? Math.sin(t * 9) * 0.04 : 0, lift = ss(58, 59.6, T);
  const wh = (s: number) => V(20 + s * (0.06 + rub * s), 0.92 + 0.35 * lift - (T > 56.5 && T < 58 ? 0.03 : 0), -0.05 + 0.06 * lift);
  return (
    <>
      <CameraRig pos={pos} look={look} />
      <color attach="background" args={['#07090f']} />
      <ambientLight intensity={0.32 + 0.5 * F} color="#6a7ab0" />
      <pointLight position={[-0.4, 2.1, 0.9]} intensity={1.3} distance={4} decay={1.4} color="#9fb2ff" />
      <hemisphereLight args={['#4a5a88', '#120e0c', 0.25]} />
      {/* storm light through the windows */}
      <directionalLight position={[0.5, 3.6, -5]} intensity={0.5 + 7 * F} color="#a8b8ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.001} shadow-normalBias={0.03} />
      {/* dim warm bedside lamp */}
      <pointLight position={[-1.3, 0.95, -0.55]} intensity={2.6} distance={5} decay={1.4} color="#ffb070" />
      <pointLight position={[2.4, 2.2, 0.6]} intensity={0.35 + 0.5 * ss(58, 61, T)} distance={5} decay={1.5} color="#ffd8a0" />
      {/* room */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#3b2a20" roughness={0.9} /></mesh>
      <BackWall />
      <mesh position={[-2.2, 1.4, 0.8]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[5, 2.8]} /><meshStandardMaterial color="#34344a" roughness={1} /></mesh>
      <mesh position={[3.4, 1.4, 0.8]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[5, 2.8]} /><meshStandardMaterial color="#34344a" roughness={1} /></mesh>
      <mesh position={[0.6, 2.8, 0.8]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#2a2a38" /></mesh>
      <Windowed x={-0.3} y={1.6} w={1.0} h={1.1} t={t} />
      <Windowed x={2.0} y={1.5} w={0.9} h={1.1} t={t} />
      {/* outside: sky, swaying trees, rain */}
      <mesh position={[0.6, 2, -7]}><planeGeometry args={[30, 14]} /><meshBasicMaterial color={new THREE.Color('#1e2a4a').lerp(new THREE.Color('#c8d2ff'), Math.min(1, 0.7 * F))} /></mesh>
      <Tree pos={[-0.9, -0.3, -3.6]} t={t} seed={0} />
      <Tree pos={[1.6, -0.3, -4.2]} t={t} seed={2} />
      <Tree pos={[3.0, -0.3, -3.4]} t={t} seed={4} />
      <OutsideRain t={t} />
      {/* bed, pillow, blanket, nightstand, lamp */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow><boxGeometry args={[2.2, 0.3, 1.1]} /><meshStandardMaterial color="#4a3426" /></mesh>
      <mesh position={[0, 0.48, 0]} receiveShadow><boxGeometry args={[2.1, 0.16, 1.02]} /><meshStandardMaterial color="#c8c4d4" roughness={1} /></mesh>
      <mesh position={[-1.12, 0.72, 0]} castShadow><boxGeometry args={[0.08, 0.8, 1.12]} /><meshStandardMaterial color="#3d2a1e" /></mesh>
      <mesh position={[-0.88, 0.6, 0]} scale={[0.17, 0.07, 0.34]} receiveShadow><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#e8e6f0" roughness={1} /></mesh>
      <mesh position={[0.55, 0.585, 0]} receiveShadow castShadow><boxGeometry args={[1.0, 0.05, 1.04]} /><meshStandardMaterial color="#5a6a8a" roughness={1} /></mesh>
      <mesh position={[-1.35, 0.3, -0.55]} castShadow receiveShadow><boxGeometry args={[0.4, 0.6, 0.4]} /><meshStandardMaterial color="#3d2a1e" /></mesh>
      <mesh position={[-1.35, 0.72, -0.55]}><cylinderGeometry args={[0.03, 0.05, 0.24, 12]} /><meshStandardMaterial color="#3a3030" /></mesh>
      <mesh position={[-1.35, 0.9, -0.55]}><cylinderGeometry args={[0.08, 0.12, 0.14, 16, 1, true]} /><meshStandardMaterial color="#f0d8a8" emissive="#ffb060" emissiveIntensity={0.5} side={THREE.DoubleSide} /></mesh>
      {/* the man on the bed (until the cut to wudhu) */}
      {T < 53.1 && (<group scale={[1, br, 1]}>
        <Body j={j} shirt="#9aa2b4" pants="#2c3040" />
        <Head pos={j.head} q={basis(face, up)} eyes={eyes} tears={tears} t={t} sit={sit} />
      </group>)}
      {/* wudhu corner (separate set) */}
      <group>
        <mesh position={[20, 1.2, -0.45]}><planeGeometry args={[2, 2]} /><meshStandardMaterial color="#8a9aa8" roughness={0.4} /></mesh>
        <mesh position={[20, 0.82, -0.1]}><cylinderGeometry args={[0.32, 0.22, 0.16, 32, 1, true]} /><meshStandardMaterial color="#eef2f4" roughness={0.2} side={THREE.DoubleSide} /></mesh>
        <mesh position={[20, 0.75, -0.1]}><cylinderGeometry args={[0.22, 0.22, 0.02, 32]} /><meshStandardMaterial color="#dfe6ea" /></mesh>
        <mesh position={[20, 1.18, -0.36]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.24, 12]} /><meshStandardMaterial color="#c8ccd0" metalness={0.9} roughness={0.2} /></mesh>
        <mesh position={[20, 1.13, -0.24]}><cylinderGeometry args={[0.022, 0.022, 0.1, 12]} /><meshStandardMaterial color="#c8ccd0" metalness={0.9} roughness={0.2} /></mesh>
        <mesh position={[20, 0.95, -0.24]}><cylinderGeometry args={[0.012, 0.016, 0.32, 10]} /><meshStandardMaterial color="#d8ecff" transparent opacity={0.55} emissive="#7aa8d8" emissiveIntensity={0.3} roughness={0.05} /></mesh>
        {Array.from({length: 10}).map((_, i) => { const u = (t * 2.2 + i * 0.1) % 1;
          return <mesh key={i} position={[20 + 0.12 * Math.sin(i * 2.3) * u, 0.8 + 0.06 * Math.sin(Math.PI * u), -0.24 + 0.1 * Math.cos(i * 1.7) * u]} scale={0.008}><sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial color="#dff0ff" transparent opacity={0.7} /></mesh>; })}
        <pointLight position={[20.3, 1.7, 0.5]} intensity={2} distance={4} color="#fff0dc" />
        {[-1, 1].map((s) => (<group key={s}>
          <Limb a={V(20 + s * 0.22, 0.9 + 0.2 * lift, 0.5)} b={wh(s)} r={0.04} color="#c99a74" />
          <mesh position={wh(s)} scale={[0.05, 0.025, 0.065]}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color="#c99a74" /></mesh>
        </group>))}
      </group>
      {/* solat */}
      <mesh position={[BASE.x, 0.004, BASE.z - 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.7, 1.3]} /><meshStandardMaterial map={sejadah} roughness={1} /></mesh>
      {T >= 59.9 && (<group>
        <Body j={sj} shirt="#f2f0ea" pants="#f2f0ea" robe />
        <Head pos={sj.head} q={basis(V(0, -0.05, -1), V(0, 1, 0))} eyes={1} tears={0} t={t} sit={1} kopiah />
      </group>)}
    </>
  );
};

const MAP: number[][] = (data as any).map ?? [[0, 0], [1e4, 1e4]];
const toT = (t: number) => { for (let i = 0; i < MAP.length - 1; i++) { const [a0, b0] = MAP[i], [a1, b1] = MAP[i + 1]; if (t <= a1) return b0 + (b1 - b0) * Math.max(0, (t - a0) / (a1 - a0)); } return MAP[MAP.length - 1][1]; };
export const Insaf: React.FC = () => {
  const frame = useCurrentFrame(); const {fps, durationInFrames} = useVideoConfig(); const t = frame / fps, D = durationInFrames / fps;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all([...document.fonts].map((f) => f.load())).then(() => document.fonts.ready).then(() => continueRender(handle)); }, [handle]);
  const segs = data.segs as {w: string[]; st: number[]; end: number; tr: string}[];
  const si = segs.findIndex((s, i) => t >= s.st[0] - 0.25 && t < s.end + 0.4 && (i === segs.length - 1 || t < segs[i + 1].st[0] - 0.25));
  const seg = si >= 0 ? segs[si] : null;
  const a = seg ? Math.min(interpolate(t, [seg.st[0] - 0.25, seg.st[0] + 0.15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(t, [seg.end - 0.1, seg.end + 0.4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) : 0;
  const wi = seg ? seg.st.filter((x) => x <= t).length - 1 : -1;
  const TT = toT(t), black = Math.max(0, 1 - Math.abs(TT - 53.1) / 0.5, 1 - Math.abs(TT - 59.9) / 0.5);
  const fade = interpolate(t, [0, 0.8], [0, 1], {extrapolateRight: 'clamp'}) * interpolate(t, [D - 2, D], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{`@font-face{font-family:AmiriQ;src:url(${staticFile('amiri.woff2')})}@font-face{font-family:InterB;src:url(${staticFile('Inter-Bold.otf')})}@font-face{font-family:InterBI;src:url(${staticFile('Inter-BoldItalic.otf')})}`}</style>
      <Audio src={staticFile('insaf.wav')} />
      <AbsoluteFill style={{opacity: fade * (1 - black)}}>
        <ThreeCanvas width={W} height={H} shadows gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.75}}>
          <Scene t={t} T={toT(t)} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#dfe6ff', opacity: 0.12 * flash(toT(t))}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(4,5,10,0.75) 0%, rgba(4,5,10,0) 22%, rgba(4,5,10,0) 60%, rgba(4,5,10,0.85) 82%)'}} />
      <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,.7)'}}>
        <div style={{fontFamily: 'InterBI', fontSize: 62}}>{data.title[0]}</div>
        <div style={{fontFamily: 'InterBI', fontSize: 36, color: '#f0dcaa', marginTop: 14}}>{data.title[1]}</div>
        <div style={{display: 'inline-block', marginTop: 18, padding: '6px 26px', borderRadius: 30, background: 'rgba(255,255,255,.14)', fontFamily: 'InterBI', fontSize: 34}}>{data.qari}</div>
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
