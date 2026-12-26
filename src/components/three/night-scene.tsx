"use client";

/**
 * The hero scene: a laptop working through the night in front of a sleeping city.
 * Scroll drives it from night to dawn (the `progress` motion value, 0 → 1).
 * Everything is procedural, so there are no model or texture downloads.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { seeded } from "./rng";
import type { MotionValue } from "motion/react";

type P = { progress: MotionValue<number> };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 0 at night, 1 at full dawn. */
const dawnOf = (p: number) => smooth(0.5, 0.95, p);

const C = {
  nightTop: new THREE.Color("#07071a"),
  nightBottom: new THREE.Color("#262049"),
  dawnTop: new THREE.Color("#3a3466"),
  dawnBottom: new THREE.Color("#f08848"),
  cityNight: new THREE.Color("#0f0e22"),
  cityDawn: new THREE.Color("#3b2a44"),
};

/* ---------------- Sky ---------------- */

function Sky({ progress }: P) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ top: { value: C.nightTop.clone() }, bottom: { value: C.nightBottom.clone() } }),
    [],
  );
  useFrame(() => {
    const d = dawnOf(progress.get());
    uniforms.top.value.lerpColors(C.nightTop, C.dawnTop, d);
    uniforms.bottom.value.lerpColors(C.nightBottom, C.dawnBottom, d);
  });
  return (
    <mesh scale={90}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        ref={mat}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 top; uniform vec3 bottom; varying vec3 vP;
          void main(){ float h = normalize(vP).y; float t = smoothstep(-0.05, 0.55, h);
          gl_FragColor = vec4(mix(bottom, top, t), 1.0); }`}
      />
    </mesh>
  );
}

/* ---------------- Stars ---------------- */

function Stars({ progress, count }: P & { count: number }) {
  const mat = useRef<THREE.PointsMaterial>(null);
  const geo = useMemo(() => {
    const rand = seeded(7919);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = rand() * Math.PI * 2;
      const v = 0.04 + rand() * 0.96; // upper hemisphere only
      const r = 70 + rand() * 10;
      const y = v * r;
      const xz = Math.sqrt(r * r - y * y);
      pos.set([Math.cos(u) * xz, y, Math.sin(u) * xz], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  useFrame(({ clock }) => {
    if (!mat.current) return;
    const d = dawnOf(progress.get());
    mat.current.opacity = (1 - d) * (0.85 + Math.sin(clock.elapsedTime * 1.3) * 0.08);
  });
  return (
    <points geometry={geo}>
      <pointsMaterial ref={mat} size={0.32} sizeAttenuation color="#fff6e6" transparent depthWrite={false} />
    </points>
  );
}

/* ---------------- City ---------------- */

function City({ progress, count }: P & { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const winMat = useRef<THREE.PointsMaterial>(null);

  const { matrices, windows } = useMemo(() => {
    const rand = seeded(15838);
    const m: THREE.Matrix4[] = [];
    const w: number[] = [];
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const row = i % 3;
      const x = -46 + (i / count) * 92 + (rand() - 0.5) * 2;
      const z = -18 - row * 7 - rand() * 3;
      const wdt = 1 + rand() * 2.4;
      const tall = rand() < 0.12;
      const h = tall ? 7 + rand() * 6 : 1.5 + rand() * 4.5;
      o.position.set(x, -2.6 + h / 2, z);
      o.scale.set(wdt, h, 1.6 + rand());
      o.updateMatrix();
      m.push(o.matrix.clone());
      // lit windows on the front face
      const n = Math.floor(h * wdt * 0.9);
      for (let k = 0; k < n; k++) {
        if (rand() < 0.45) continue;
        w.push(x + (rand() - 0.5) * wdt * 0.8, -2.4 + rand() * (h - 0.4), z + 0.86);
      }
    }
    return { matrices: m, windows: new Float32Array(w) };
  }, [count]);

  useEffect(() => {
    if (!mesh.current) return;
    matrices.forEach((m, i) => mesh.current!.setMatrixAt(i, m));
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  const winGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(windows, 3));
    return g;
  }, [windows]);

  useFrame(() => {
    const d = dawnOf(progress.get());
    mat.current?.color.lerpColors(C.cityNight, C.cityDawn, d);
    if (winMat.current) winMat.current.opacity = 1 - smooth(0.55, 0.85, progress.get());
  });

  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
        <boxGeometry />
        <meshStandardMaterial ref={mat} roughness={0.9} />
      </instancedMesh>
      <points geometry={winGeo}>
        <pointsMaterial ref={winMat} size={0.16} sizeAttenuation color="#ffc977" transparent depthWrite={false} />
      </points>
      <mesh rotation-x={-Math.PI / 2} position={[0, -2.6, -10]}>
        <planeGeometry args={[200, 60]} />
        <meshStandardMaterial color="#0c0b1c" roughness={1} />
      </mesh>
    </group>
  );
}

/* ---------------- Moon and sun ---------------- */

function Lights({ progress }: P) {
  const sun = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const moon = useRef<THREE.MeshBasicMaterial>(null);
  const dir = useRef<THREE.DirectionalLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  useFrame(() => {
    const d = dawnOf(progress.get());
    const y = THREE.MathUtils.lerp(-9, 3.5, d);
    sun.current?.position.setY(y);
    glow.current?.position.setY(y);
    if (moon.current) moon.current.opacity = 1 - d;
    if (dir.current) {
      dir.current.intensity = 0.15 + d * 1.6;
      dir.current.position.set(10, y + 2, -20);
    }
    if (amb.current) amb.current.intensity = 0.25 + d * 0.5;
  });
  return (
    <>
      <mesh position={[-14, 13, -60]}>
        <sphereGeometry args={[1.6, 32, 16]} />
        <meshBasicMaterial ref={moon} color="#f3eee3" transparent />
      </mesh>
      <mesh ref={sun} position={[12, -9, -62]}>
        <sphereGeometry args={[3.2, 32, 16]} />
        <meshBasicMaterial color="#ffc27a" toneMapped={false} />
      </mesh>
      <mesh ref={glow} position={[12, -9, -63]}>
        <sphereGeometry args={[7, 32, 16]} />
        <meshBasicMaterial color="#ff9a52" transparent opacity={0.22} depthWrite={false} toneMapped={false} />
      </mesh>
      <ambientLight ref={amb} intensity={0.25} color="#b9b2ff" />
      <directionalLight ref={dir} color="#ffb47a" intensity={0.15} />
    </>
  );
}

/* ---------------- Laptop with a live terminal ---------------- */

const LINES = [
  "$ git push origin main",
  "  split bundle   3,636 kB -> 459 kB",
  "  gstr-1 export  ok",
  "  vidhi: cite the statute page",
  "  ocr lot 26     1,513 forms -> excel",
  "  kya-pehno: dress-code planner",
  "$ deploy --prod",
  "  live. good morning.",
];

function useTerminalTexture() {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 640;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { canvas: c, tex: t };
  }, []);
  const state = useRef({ chars: 0, last: 0 });
  const mono = useMemo(() => {
    const v = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains-mono").trim();
    return v || "monospace";
  }, []);

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    if (now - state.current.last < 0.045) return;
    state.current.last = now;
    const total = LINES.reduce((n, l) => n + l.length + 1, 0);
    state.current.chars = (state.current.chars + 1) % (total + 60); // pause at the end, then loop
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#121120";
    ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = "#1d1b31";
    ctx.fillRect(0, 0, 1024, 52);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(32 + i * 30, 26, 9, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#8f89b8";
    ctx.font = `26px ${mono}`;
    ctx.fillText("manash@night ~ ship", 140, 35);
    ctx.font = `34px ${mono}`;
    let left = state.current.chars;
    let y = 112;
    for (const line of LINES) {
      if (left <= 0) break;
      const shown = line.slice(0, left);
      ctx.fillStyle = line.startsWith("$") ? "#f3eee3" : line.includes("good morning") ? "#ff9a52" : "#a9e3b4";
      ctx.fillText(shown, 40, y);
      left -= line.length + 1;
      if (left <= 0 && Math.floor(now * 2) % 2 === 0) {
        const w = ctx.measureText(shown).width;
        ctx.fillStyle = "#d9541e";
        ctx.fillRect(44 + w, y - 28, 18, 34);
      }
      y += 62;
    }
    tex.needsUpdate = true;
  });
  return tex;
}

function Laptop({ progress }: P) {
  const group = useRef<THREE.Group>(null);
  const tex = useTerminalTexture();
  useFrame(({ clock, pointer }) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime;
    const p = progress.get();
    g.position.y = -0.35 + Math.sin(t * 0.9) * 0.08;
    const targetY = -0.35 + pointer.x * 0.25 + p * 0.9;
    g.rotation.y += (targetY - g.rotation.y) * 0.05;
    g.rotation.x += (0.12 - pointer.y * 0.06 - g.rotation.x) * 0.05;
  });
  return (
    <group ref={group}>
      <RoundedBox args={[3.2, 0.12, 2.1]} radius={0.05} smoothness={3}>
        <meshStandardMaterial color="#2a2833" metalness={0.55} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 0.062, 0.12]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[2.7, 1.2]} />
        <meshStandardMaterial color="#17161f" roughness={0.8} />
      </mesh>
      <group position={[0, 0.06, -1.03]} rotation-x={-0.22}>
        <RoundedBox args={[3.2, 2.05, 0.07]} radius={0.04} smoothness={3} position={[0, 1.02, 0]}>
          <meshStandardMaterial color="#2a2833" metalness={0.55} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 1.04, 0.038]}>
          <planeGeometry args={[2.96, 1.85]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 1, 1.2]} intensity={5} distance={7} color="#ffd9bd" />
      </group>
      <Parcels />
    </group>
  );
}

/* Little parcels float up from the screen: work being shipped overnight. */
function Parcels({ count = 18 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => {
    const rand = seeded(23757);
    return Array.from({ length: count }, (_, i) => ({ phase: i / count, dx: (rand() - 0.5) * 3, spin: rand() * 2 }));
  }, [count]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const t = clock.elapsedTime;
    seeds.forEach((s, i) => {
      const u = (t * 0.12 + s.phase) % 1;
      o.position.set(s.dx * u, 2.1 + u * 5.5, -1.1 - u * 3);
      o.rotation.set(t * s.spin, t * s.spin * 0.7, 0);
      o.scale.setScalar(Math.sin(Math.PI * u) * 0.16);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <boxGeometry />
      <meshStandardMaterial color="#d9541e" emissive="#d9541e" emissiveIntensity={1.4} toneMapped={false} />
    </instancedMesh>
  );
}

/* ---------------- Camera and fog ---------------- */

function Rig({ progress, small }: P & { small: boolean }) {
  const { camera, scene } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const fogColor = useMemo(() => new THREE.Color(), []);
  useEffect(() => {
    scene.fog = new THREE.Fog(C.nightBottom.getHex(), 18, 75);
  }, [scene]);
  useFrame(({ pointer }) => {
    const p = progress.get();
    const d = dawnOf(p);
    // Start looking up, so the laptop and the lit city sit low in the frame, behind the letters of the name.
    const intro = smooth(0, 0.3, p);
    const z = THREE.MathUtils.lerp(THREE.MathUtils.lerp(9.5, 6.6, smooth(0, 0.5, p)), 8.6, d) * (small ? 1.45 : 1);
    camera.position.x += (pointer.x * 0.5 - camera.position.x) * 0.04;
    camera.position.y += (THREE.MathUtils.lerp(0.9, 1.5, d) - camera.position.y) * 0.08;
    camera.position.z += (z - camera.position.z) * 0.08;
    look.set(0, THREE.MathUtils.lerp(3.1, 0.5, intro) + d * 1.1, 0);
    camera.lookAt(look);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(fogColor.lerpColors(C.nightBottom, C.dawnBottom, d));
  });
  return null;
}

export default function NightScene({ progress, small, active }: P & { small: boolean; active: boolean }) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={small ? [1, 1.5] : [1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.9, 13], fov: small ? 50 : 40, near: 0.1, far: 200 }}
      gl={{ antialias: !small, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Sky progress={progress} />
      <Stars progress={progress} count={small ? 900 : 2200} />
      <City progress={progress} count={small ? 60 : 120} />
      <Lights progress={progress} />
      <Laptop progress={progress} />
      <Rig progress={progress} small={small} />
    </Canvas>
  );
}
