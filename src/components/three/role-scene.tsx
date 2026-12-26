"use client";

/**
 * One small 3D object per role in the Experience section. Procedural, no downloads.
 * - bookmyca:     a bundle cube that splits apart, leaving one small module (code splitting, -87%)
 * - bookmylawyer: scales of justice holding a statute book and an answer
 * - freelance:    paper forms flying through a scanner into a spreadsheet
 */

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { seeded } from "./rng";

export type Role = "bookmyca" | "bookmylawyer" | "freelance";

const ORANGE = new THREE.Color("#d9541e");
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ---------------- Code splitting cube ---------------- */

function CodeSplit({ dark }: { dark: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const base = useMemo(() => new THREE.Color(dark ? "#e8e1d3" : "#23211e"), [dark]);
  const cells = useMemo(() => {
    const rand = seeded(7919);
    const out: { home: THREE.Vector3; dir: THREE.Vector3 }[] = [];
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          const home = new THREE.Vector3(x, y, z).multiplyScalar(0.5);
          const dir = home.clone().add(new THREE.Vector3((rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4));
          if (dir.lengthSq() === 0) dir.set(0, 0.2, 0.4);
          dir.normalize().multiplyScalar(0.55 + rand() * 0.55);
          out.push({ home, dir });
        }
    return out;
  }, []);
  const survivor = 26; // front-top-right corner
  const o = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const t = (clock.elapsedTime % 8) / 8;
    const explode = smooth(0.22, 0.42, t) * (1 - smooth(0.86, 0.99, t));
    const keep = smooth(0.4, 0.6, t) * (1 - smooth(0.82, 0.95, t));
    cells.forEach((c, i) => {
      if (i === survivor) {
        target.copy(c.home).lerp(new THREE.Vector3(0, 0, 0), keep);
        o.position.copy(target);
        o.scale.setScalar(0.46 * (1 + keep * 1.3));
        col.copy(base).lerp(ORANGE, keep);
      } else {
        o.position.copy(c.home).addScaledVector(c.dir, explode);
        o.scale.setScalar(0.46 * (1 - keep));
        col.copy(base);
      }
      o.rotation.set(explode * c.dir.x, explode * c.dir.y, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.rotation.y = clock.elapsedTime * 0.25;
    m.rotation.x = 0.35;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 27]} scale={0.9}>
      <boxGeometry />
      <meshStandardMaterial roughness={0.35} metalness={0.15} />
    </instancedMesh>
  );
}

/* ---------------- Scales of justice ---------------- */

function Strings({ radius, drop }: { radius: number; drop: number }) {
  const parts = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return [0, 1, 2].map((k) => {
      const a = (k / 3) * Math.PI * 2;
      const end = new THREE.Vector3(Math.cos(a) * radius, -drop, Math.sin(a) * radius);
      const mid = end.clone().multiplyScalar(0.5);
      const q = new THREE.Quaternion().setFromUnitVectors(up, end.clone().normalize());
      return { mid, q, len: end.length() };
    });
  }, [radius, drop]);
  return (
    <>
      {parts.map((p, i) => (
        <mesh key={i} position={p.mid} quaternion={p.q}>
          <cylinderGeometry args={[0.008, 0.008, p.len, 6]} />
          <meshStandardMaterial color="#8d6a2f" />
        </mesh>
      ))}
    </>
  );
}

function Scales() {
  const beam = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const r = Math.sin(clock.elapsedTime * 0.9) * 0.16;
    if (beam.current) beam.current.rotation.z = r;
    if (left.current) left.current.rotation.z = -r;
    if (right.current) right.current.rotation.z = -r;
  });
  const brass = <meshStandardMaterial color="#c08f3e" metalness={0.75} roughness={0.28} />;
  return (
    <group position={[0, -0.2, 0]} scale={0.95}>
      <mesh position={[0, -1.25, 0]}>
        <cylinderGeometry args={[0.75, 0.9, 0.16, 48]} />
        {brass}
      </mesh>
      <mesh position={[0, -1.1, 0]}>
        <cylinderGeometry args={[0.4, 0.55, 0.14, 48]} />
        {brass}
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.055, 0.075, 2.3, 24]} />
        {brass}
      </mesh>
      <mesh position={[0, 1.32, 0]}>
        <sphereGeometry args={[0.12, 24, 16]} />
        {brass}
      </mesh>
      <group ref={beam} position={[0, 1.12, 0]}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.04, 0.04, 2.9, 16]} />
          {brass}
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} ref={side < 0 ? left : right} position={[side * 1.42, 0, 0]}>
            <Strings radius={0.42} drop={1.05} />
            <mesh position={[0, -1.08, 0]}>
              <cylinderGeometry args={[0.5, 0.36, 0.08, 40]} />
              {brass}
            </mesh>
            {side < 0 ? (
              <group position={[0, -0.92, 0]} rotation-y={0.4}>
                <RoundedBox args={[0.55, 0.14, 0.4]} radius={0.02}>
                  <meshStandardMaterial color="#efe7d8" roughness={0.7} />
                </RoundedBox>
                <RoundedBox args={[0.5, 0.12, 0.36]} radius={0.02} position={[0.02, 0.13, 0]} rotation-y={-0.2}>
                  <meshStandardMaterial color="#d9541e" roughness={0.6} />
                </RoundedBox>
              </group>
            ) : (
              <mesh position={[0, -0.82, 0]}>
                <sphereGeometry args={[0.2, 32, 16]} />
                <meshStandardMaterial color="#d9541e" emissive="#d9541e" emissiveIntensity={0.35} roughness={0.4} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------------- Forms into a spreadsheet ---------------- */

function useFormTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 330;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fbf8f1";
    ctx.fillRect(0, 0, 256, 330);
    ctx.fillStyle = "#d9541e";
    ctx.fillRect(0, 0, 256, 34);
    ctx.strokeStyle = "#9a948a";
    ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      const y = 62 + r * 42;
      ctx.fillStyle = "#b8b2a7";
      ctx.fillRect(18, y, 50, 6);
      for (let b = 0; b < 8; b++) ctx.strokeRect(78 + b * 20, y - 10, 18, 24);
      ctx.strokeStyle = "#2d3e8c";
      ctx.beginPath();
      for (let b = 0; b < 6; b++) {
        const x = 82 + b * 20;
        ctx.moveTo(x, y + 8);
        ctx.quadraticCurveTo(x + 6, y - 6, x + 11, y + 6);
      }
      ctx.stroke();
      ctx.strokeStyle = "#9a948a";
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

const COLS = 4;
const ROWS = 5;
const CELLS = COLS * ROWS;
const STEP = 1.1; // seconds per form

function Forms({ dark }: { dark: boolean }) {
  const tex = useFormTexture();
  const flyer = useRef<THREE.Mesh>(null);
  const tiles = useRef<THREE.InstancedMesh>(null);
  const beam = useRef<THREE.MeshStandardMaterial>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  const cellPos = (i: number) =>
    new THREE.Vector3(0.75 + (i % COLS) * 0.36, 0.72 - Math.floor(i / COLS) * 0.36, 0);
  const stack = useMemo(() => new THREE.Vector3(-1.55, 0, 0), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime / STEP;
    const cycle = Math.floor(t) % (CELLS + 3);
    const u = t % 1;
    const filled = Math.min(cycle, CELLS);
    // flying form
    const f = flyer.current;
    if (f) {
      const active = cycle < CELLS;
      f.visible = active;
      if (active) {
        const dest = cellPos(cycle);
        const e = smooth(0, 1, u);
        f.position.lerpVectors(stack, dest, e);
        f.position.y += Math.sin(Math.PI * e) * 0.7;
        f.position.z = Math.sin(Math.PI * e) * 0.6;
        const s = THREE.MathUtils.lerp(1, 0.38, smooth(0.45, 1, u));
        f.scale.set(s, s, 1);
        f.rotation.set(0, (1 - e) * 0.5, (1 - e) * 0.15);
      }
    }
    if (beam.current) beam.current.emissiveIntensity = 1.2 + Math.sin(clock.elapsedTime * 6) * 0.4;
    const m = tiles.current;
    if (m) {
      for (let i = 0; i < CELLS; i++) {
        o.position.copy(cellPos(i));
        o.scale.setScalar(i < filled ? 1 : 0.0001);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
  });

  const paper = dark ? "#e9e2d4" : "#fbf8f1";
  return (
    <group position={[-0.42, -0.05, 0]} rotation-y={-0.12} scale={0.82}>
      {/* the stack of forms waiting */}
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[stack.x - i * 0.012, stack.y - i * 0.01, -i * 0.03]} rotation-z={(i % 2 ? 1 : -1) * 0.03}>
          <boxGeometry args={[0.8, 1.03, 0.012]} />
          <meshStandardMaterial map={i === 0 ? tex : undefined} color={i === 0 ? "#ffffff" : paper} roughness={0.85} />
        </mesh>
      ))}
      <mesh ref={flyer}>
        <boxGeometry args={[0.8, 1.03, 0.012]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      {/* scanner beam */}
      <mesh position={[-0.25, 0.1, 0.2]}>
        <boxGeometry args={[0.035, 1.6, 0.035]} />
        <meshStandardMaterial ref={beam} color="#d9541e" emissive="#d9541e" emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
      {/* spreadsheet */}
      <mesh position={[0.75 + 0.54, 0.72 - 0.72, -0.03]}>
        <boxGeometry args={[1.5, 1.86, 0.03]} />
        <meshStandardMaterial color={dark ? "#24231f" : "#ffffff"} roughness={0.9} />
      </mesh>
      <instancedMesh ref={tiles} args={[undefined, undefined, CELLS]}>
        <boxGeometry args={[0.31, 0.3, 0.04]} />
        <meshStandardMaterial color="#5f9a6b" roughness={0.6} />
      </instancedMesh>
    </group>
  );
}

/* ---------------- Scene ---------------- */

function Swap({ role, dark }: { role: Role; dark: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    const s = g.current;
    if (s) s.scale.setScalar(s.scale.x + (1 - s.scale.x) * 0.12);
  });
  return (
    <group ref={g} key={role} scale={0.001}>
      {role === "bookmyca" && <CodeSplit dark={dark} />}
      {role === "bookmylawyer" && <Scales />}
      {role === "freelance" && <Forms dark={dark} />}
    </group>
  );
}

export default function RoleScene({ role, dark, active }: { role: Role; dark: boolean; active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.6, 6.2], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden
    >
      <ambientLight intensity={dark ? 0.5 : 0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.7} />
      <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#ffb48a" />
      <Environment resolution={128}>
        <Lightformer intensity={2.2} position={[0, 5, -3]} scale={[10, 4, 1]} />
        <Lightformer intensity={1.2} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#ffd8b8" />
        <Lightformer intensity={0.8} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      </Environment>
      <Float speed={1.3} rotationIntensity={0.25} floatIntensity={0.5}>
        <Swap key={role} role={role} dark={dark} />
      </Float>
      <ContactShadows position={[0, -1.55, 0]} opacity={dark ? 0.6 : 0.3} blur={2.6} scale={9} far={3} />
    </Canvas>
  );
}
