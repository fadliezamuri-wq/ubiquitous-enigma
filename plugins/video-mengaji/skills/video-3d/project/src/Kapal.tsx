import React, {useMemo, useEffect, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import data from '../public/data.json';
import {useThree} from '@react-three/fiber';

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


const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const BOLTS = [8.6, 15.8, 21.3, 27.4, 34.2];
export const flash = (t: number) => BOLTS.reduce((s, b) => s + Math.exp(-(((t - b) / 0.07) ** 2)) + 0.7 * Math.exp(-(((t - b - 0.2) / 0.05) ** 2)), 0);
const wave = (x: number, z: number, t: number) =>
  0.85 * Math.sin(0.11 * x + 0.85 * t) + 0.55 * Math.sin(0.16 * z - 1.05 * t + 1) + 0.35 * Math.sin(0.29 * (x + z) + 1.6 * t) + 0.18 * Math.sin(0.62 * x - 0.41 * z + 2.4 * t);
const PRAY = new THREE.Vector3(-2.0, 0, -0.85);
const shipMatrix = (t: number) => {
  const m = new THREE.Matrix4();
  m.compose(new THREE.Vector3(0, 0.35 * wave(0, 0, t) , 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.055 * Math.sin(0.7 * t), 0, 0.03 * Math.sin(0.5 * t + 1))), new THREE.Vector3(1, 1, 1));
  return m;
};
const rnd = (seed: number) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

const RainOverlay: React.FC<{frame: number}> = ({frame}) => {
  const r = rnd(3); const lines = [];
  for (let i = 0; i < 170; i++) {
    const x0 = r() * 1300 - 110, sp = 70 + r() * 60, len = 60 + r() * 90, y = ((r() * 2200 + frame * sp) % 2300) - 200;
    lines.push(<line key={i} x1={x0 - 0.22 * (y)} y1={y} x2={x0 - 0.22 * (y + len)} y2={y + len} stroke="rgba(210,220,240,0.33)" strokeWidth={1.2 + r() * 1.6} />);
  }
  return <svg width={1080} height={1920} style={{position: 'absolute'}}>{lines}</svg>;
};

const sailGeo = (w: number, h: number, b: number) => {
  const g = new THREE.PlaneGeometry(w, h, 10, 10); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getY(i) / h + 0.5; p.setZ(i, -b * Math.sin(Math.PI * u) * Math.sin(Math.PI * v * 0.9 + 0.1)); }
  g.computeVertexNormals(); return g;
};

const Ship: React.FC<{t: number}> = ({t}) => {
  const {hull, rail, deck, band} = useMemo(() => {
    const outline = (k: number) => { const s = new THREE.Shape(); s.moveTo(7.2 * k, -2.1 * k); s.lineTo(1.5, -2.3 * k); s.quadraticCurveTo(-5, -2.2 * k, -9 * k, 0); s.quadraticCurveTo(-5, 2.2 * k, 1.5, 2.3 * k); s.lineTo(7.2 * k, 2.1 * k); s.closePath(); return s; };
    const hull = new THREE.ExtrudeGeometry(outline(1), {depth: 3.4, bevelEnabled: false, curveSegments: 24});
    const band = new THREE.ExtrudeGeometry(outline(1.012), {depth: 0.22, bevelEnabled: false, curveSegments: 24});
    const rs = outline(1.0); rs.holes.push(outline(0.95) as unknown as THREE.Path);
    const rail = new THREE.ExtrudeGeometry(rs, {depth: 0.8, bevelEnabled: false, curveSegments: 24});
    const deck = new THREE.ShapeGeometry(outline(0.99), 24);
    return {hull, rail, deck, band};
  }, []);
  const plank = useMemo(() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d')!;
    g.fillStyle = '#5a3e2a'; g.fillRect(0, 0, 1024, 256); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#523726' : '#604330'; g.fillRect(0, i * 16, 1024, 15); g.fillStyle = '#2c1d13'; g.fillRect(0, i * 16 + 15, 1024, 1); }
    const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2, 2); tx.colorSpace = THREE.SRGBColorSpace; return tx; }, []);
  const sails = useMemo(() => [[-5.6, 13, [6.4, 5.0, 3.6]], [1.6, 15, [7.4, 5.8, 4.2]], [5.2, 11, [5.6, 4.2, 3.0]]] as [number, number, number[]][], []);
  const rig = useMemo(() => { const p: number[] = [];
    for (const [x, h] of sails) for (const sd of [-1, 1]) for (const dx of [-1.2, 0, 1.2]) p.push(x, h, 0, x + dx, 0.8, sd * 2.1);
    p.push(-5.6, 13, 0, -11.5, 2.6, 0, 1.6, 15, 0, -5.6, 13, 0, 5.2, 11, 0, 1.6, 15, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; }, [sails]);
  const wood = '#3a2618', dark = '#22160e', sail = '#cfc8b6';
  const fl = 1 + 0.15 * noise(t, 9);
  return (
    <group>
      <mesh geometry={hull} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.4, 0]}><meshStandardMaterial color={wood} roughness={0.75} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={band} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]}><meshStandardMaterial color="#8a6a3a" metalness={0.3} roughness={0.5} /></mesh>
      <mesh geometry={rail} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} castShadow><meshStandardMaterial color={dark} roughness={0.8} /></mesh>
      <mesh geometry={deck} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow><meshStandardMaterial map={plank} roughness={0.55} metalness={0.05} color="#9a8a80" /></mesh>
      {/* stern castle with lit windows */}
      <mesh position={[6.1, 1.1, 0]} castShadow receiveShadow><boxGeometry args={[2.3, 2.2, 4.1]} /><meshStandardMaterial color={wood} roughness={0.8} /></mesh>
      <mesh position={[6.1, 2.25, 0]}><boxGeometry args={[2.4, 0.1, 4.2]} /><meshStandardMaterial color={dark} /></mesh>
      {[-1.3, -0.45, 0.45, 1.3].map((z) => <mesh key={z} position={[7.26, 1.1, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.45, 0.6]} /><meshBasicMaterial color="#ffb860" /></mesh>)}
      {[-1.3, 0, 1.3].map((x) => <mesh key={x} position={[6.1 + x * 0.5, 1.1, 2.06]}><planeGeometry args={[0.4, 0.55]} /><meshBasicMaterial color="#ffb860" /></mesh>)}
      {[-1.9, 1.9].map((z) => (
        <group key={z} position={[7.2, 2.9, z]}>
          <mesh><sphereGeometry args={[0.16, 16, 16]} /><meshBasicMaterial color="#ffd08a" /></mesh>
          <pointLight intensity={6 * fl} distance={14} decay={1.5} color="#ffa040" />
        </group>))}
      {/* bowsprit */}
      <mesh position={[-10, 1.6, 0]} rotation={[0, 0, -1.2]}><cylinderGeometry args={[0.1, 0.16, 4, 10]} /><meshStandardMaterial color={dark} /></mesh>
      {/* masts, yards, sails, flags */}
      {sails.map(([x, h, ws], mi) => (
        <group key={mi}>
          <mesh position={[x, h / 2, 0]} castShadow><cylinderGeometry args={[0.12, 0.2, h, 12]} /><meshStandardMaterial color={dark} /></mesh>
          {ws.map((w, k) => { const y = 2.6 + k * (h - 3) / ws.length + (h - 3) / ws.length / 2, sh = (h - 3) / ws.length * 0.92;
            return (<group key={k}>
              <mesh position={[x, y + sh / 2, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, w + 0.6, 8]} /><meshStandardMaterial color={dark} /></mesh>
              <mesh geometry={sailGeo(w, sh, 0.9 + 0.08 * Math.sin(t * 2.1 + mi + k))} position={[x - 0.15, y, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
                <meshStandardMaterial color={sail} roughness={0.95} side={THREE.DoubleSide} /></mesh>
            </group>); })}
          <mesh position={[x + 0.6, h + 0.3, 0]} rotation={[0, 0, 0.08 * Math.sin(t * 6 + mi)]}><planeGeometry args={[1.2, 0.6]} /><meshStandardMaterial color="#2a2a30" side={THREE.DoubleSide} /></mesh>
        </group>))}
      <lineSegments geometry={rig}><lineBasicMaterial color="#120c08" /></lineSegments>
    </group>
  );
};

const Sea: React.FC<{t: number}> = ({t}) => {
  const N = 150, SZ = 260;
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(SZ, SZ, N, N); g.rotateX(-Math.PI / 2); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * (N + 1) * 3), 3)); return g; }, []);
  const p = geo.attributes.position as THREE.BufferAttribute, c = geo.attributes.color as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = wave(x, z, t) + 0.25 * Math.sin(1.3 * x + 0.9 * z + 3.1 * t);
    p.setY(i, h); const f = Math.max(0, (h - 1.2) / 0.8);
    c.setXYZ(i, 0.09 + 0.6 * f, 0.12 + 0.6 * f, 0.16 + 0.6 * f);
  }
  p.needsUpdate = true; c.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} position={[0, -2.9, 0]}><meshStandardMaterial vertexColors roughness={0.28} metalness={0.35} flatShading /></mesh>;
};

const Rain: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const n = 2600;
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 6), 3)); return g; }, []);
  const r = rnd(21), p = geo.attributes.position as THREE.BufferAttribute, R = 26, Hh = 30;
  for (let i = 0; i < n; i++) {
    const x = cam.x + (r() * 2 - 1) * R, z = cam.z + (r() * 2 - 1) * R, sp = 14 + r() * 6;
    const y = cam.y + Hh / 2 - (((r() * Hh) + t * sp) % Hh), l = 0.9;
    p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.25 * l, y - l, z - 0.08 * l);
  }
  p.needsUpdate = true;
  return <lineSegments geometry={geo}><lineBasicMaterial color="#aab4cc" transparent opacity={0.38} /></lineSegments>;
};

const ShipScene: React.FC<{t: number; dur: number}> = ({t, dur}) => {
  const tex = useMemo(matTexture, []);
  const glow = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }, []);
  const sky = useMemo(() => { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d')!;
    const r = g.createLinearGradient(0, 0, 0, 512); r.addColorStop(0, '#05070d'); r.addColorStop(0.45, '#1a2232'); r.addColorStop(0.55, '#2a3346'); r.addColorStop(1, '#0c1018');
    g.fillStyle = r; g.fillRect(0, 0, 4, 512); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; }, []);
  const fl = 1 + 0.18 * noise(t, 1);
  const br = Math.sin((2 * Math.PI * t) / 4.2);
  const sob = Math.pow(Math.max(0, Math.sin(t * 0.9)), 8) * Math.sin(t * 22) * 0.006;
  const robe = '#f4f1ea', robeSh = '#dcd8ce', skin = '#e2b48c';
  const T = (t * 38) / dur;   // camera + lightning timeline is authored for 38 s and stretched to the clip
  const F = flash(T);
  // camera: close on the boy (ship-local, rocks with the ship) <-> wide orbit of the whole ship (world)
  const m = shipMatrix(t);
  const k = t / dur;
  const cClose = PRAY.clone().add(new THREE.Vector3(0.05 - 0.1 * k, 1.7, 2.6)).applyMatrix4(m);
  const lClose = PRAY.clone().add(new THREE.Vector3(-0.5, 0.2, 0)).applyMatrix4(m);
  const a = -0.55 + 0.9 * ss(8, 30, T);
  const cWide = new THREE.Vector3(36 * Math.sin(a), 10 + 2 * Math.sin(t * 0.2), 36 * Math.cos(a));
  const lWide = new THREE.Vector3(0, 4, 0);
  const s = ss(3.5, 11.5, T) * (1 - ss(21, 28.5, T)) + 0.75 * ss(32.5, 38, T);
  const e = s * s;     // slow start when leaving the boy, like a crane pull-back
  const cam = cClose.clone().lerp(cWide, e), look = lClose.clone().lerp(lWide, s);
  cam.z += 14 * Math.sin(Math.PI * Math.min(1, e * 1.6)) * (1 - e) ; cam.y += 3 * Math.sin(Math.PI * e);   // swing out sideways first, clear of the sails
  const ql = new THREE.Quaternion(); m.decompose(new THREE.Vector3(), ql, new THREE.Vector3());
  return (
    <>
      <CameraRig2 pos={cam} look={look} fov={52 - 10 * s} />
      <color attach="background" args={['#0b0f18']} />
      <fog attach="fog" args={[F > 0.3 ? '#3a4458' : '#141a26', 8, 120]} />
      <mesh scale={300}><sphereGeometry args={[1, 32, 16]} /><meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} /></mesh>
      <hemisphereLight args={['#7080a0', '#101418', 0.35 + 2.2 * F]} />
      <directionalLight position={[-30, 40, -20]} intensity={0.25 + 2.5 * F} color="#c8d4ff" />
      <Sea t={t} />
      <group matrixAutoUpdate={false} matrix={m}>
        <Ship t={t} />
        <group position={PRAY.toArray()}>
          {/* canopy so the candle stays lit in the rain */}
          {[[-1.7, -0.95], [-1.7, 0.95], [1.05, -0.95], [1.05, 0.95]].map(([x, z], i) => (
            <mesh key={i} position={[x, 1.05, z]} castShadow><cylinderGeometry args={[0.035, 0.035, 2.1, 8]} /><meshStandardMaterial color="#2a1c12" /></mesh>))}
          <mesh position={[-0.33, 2.12, 0]} rotation={[-Math.PI / 2 + 0.06, 0, 0]} castShadow><planeGeometry args={[3.0, 2.2, 8, 8]} /><meshStandardMaterial color="#4a4030" roughness={1} side={THREE.DoubleSide} /></mesh>
          <pointLight position={[-1.05, 0.42, 0.25]} intensity={2.6 * fl} distance={5} decay={1.6} color="#ffa24a" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} shadow-normalBias={0.02} />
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

        </group>
      </group>
      <Rain t={t} cam={cam} />
    </>
  );
};

const CameraRig2: React.FC<{pos: THREE.Vector3; look: THREE.Vector3; fov: number}> = ({pos, look, fov}) => {
  const cam = useThree((s: any) => s.camera);
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.fov = fov; cam.near = 0.05; cam.far = 800; cam.updateProjectionMatrix();
  return null;
};

export const Kapal: React.FC = () => {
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
          <ShipScene t={t} dur={durationInFrames / fps} />
        </ThreeCanvas>
      </AbsoluteFill>
      <RainOverlay frame={frame} />
      <AbsoluteFill style={{background: '#dfe6ff', opacity: 0.2 * flash((t * 38) / (durationInFrames / fps))}} />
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
