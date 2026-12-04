"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { C, U, getGlowTexture, type SceneProps } from "./shared";
import { holoFrag, holoVert } from "./shaders";

/** Shield outline (heater shield) as an extruded, bevelled shape. */
function useShieldGeometry() {
  return useMemo(() => {
    const w = 1, h = 1.25;
    const s = new THREE.Shape();
    s.moveTo(0, h);
    s.bezierCurveTo(0.34, h * 0.93, 0.7, h * 0.96, w, h * 0.86);
    s.lineTo(w, 0.2);
    s.bezierCurveTo(w, -0.55, 0.46, -h * 0.78, 0, -h);
    s.bezierCurveTo(-0.46, -h * 0.78, -w, -0.55, -w, 0.2);
    s.lineTo(-w, h * 0.86);
    s.bezierCurveTo(-0.7, h * 0.96, -0.34, h * 0.93, 0, h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 28 });
    g.center();
    // inner "plate" outline, slightly smaller, for a layered look
    return g;
  }, []);
}

function HoloMaterial({ a, b, grid, base, fres, scale }: { a: THREE.Color; b: THREE.Color; grid: number; base: number; fres: number; scale: number }) {
  return (
    <shaderMaterial
      vertexShader={holoVert}
      fragmentShader={holoFrag}
      transparent
      depthWrite={false}
      side={THREE.DoubleSide}
      blending={THREE.AdditiveBlending}
      uniforms={{
        uTime: U.time, uPulse: U.pulse, uBoost: U.boost,
        uA: { value: a }, uB: { value: b },
        uScale: { value: scale }, uGrid: { value: grid }, uBase: { value: base }, uFres: { value: fres },
      }}
    />
  );
}

export function Shield({ animate }: SceneProps) {
  const geo = useShieldGeometry();
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 28), [geo]);
  const group = useRef<THREE.Group>(null);

  const theta = useRef(0);
  useFrame((s, dt) => {
    const g = group.current;
    if (!g || !animate) return;
    // Continuous rotation whose speed drops when the shield faces the viewer (θ≈0,π)
    // and rushes through the edge-on pose, so it always reads as a shield.
    const w = 0.28 + 1.15 * Math.abs(Math.sin(theta.current));
    theta.current += w * dt * (1 + U.boost.value * 0.8);
    g.rotation.y = theta.current;
    g.rotation.x = Math.sin(s.clock.elapsedTime * 0.5) * 0.06;
    g.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.06;
  });

  return (
    <group ref={group} scale={1.32}>
      <mesh geometry={geo}>
        <HoloMaterial a={C.green} b={C.cyan} grid={0.4} base={0.05} fres={2.0} scale={0.8} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#39ff88" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      {/* inner plate */}
      <mesh geometry={geo} scale={0.84} position={[0, 0, 0]}>
        <HoloMaterial a={C.cyan} b={C.violet} grid={0.0} base={0.03} fres={3.0} scale={0.8} />
      </mesh>
    </group>
  );
}

export function Core({ animate, mobile }: SceneProps) {
  const core = useRef<THREE.Group>(null);
  const lattice = useRef<THREE.Group>(null);
  const halo = getGlowTexture();
  const ico = useMemo(() => new THREE.IcosahedronGeometry(0.98, 1), []);
  const latticeEdges = useMemo(() => new THREE.EdgesGeometry(ico), [ico]);
  const latticePts = useMemo(() => {
    const p = ico.getAttribute("position");
    const seen = new Map<string, number>();
    const out: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      if (!seen.has(k)) { seen.set(k, 1); out.push(p.getX(i), p.getY(i), p.getZ(i)); }
    }
    return new Float32Array(out);
  }, [ico]);

  useFrame((s, dt) => {
    if (!animate) return;
    const t = s.clock.elapsedTime;
    if (core.current) {
      const k = 1 + Math.sin(t * 2.2) * 0.035 + U.pulse.value * 0.12 + U.boost.value * 0.06;
      core.current.scale.setScalar(k);
      core.current.rotation.y += dt * 0.55;
      core.current.rotation.x += dt * 0.2;
    }
    if (lattice.current) {
      lattice.current.rotation.y -= dt * 0.3;
      lattice.current.rotation.z += dt * 0.12;
    }
  });

  return (
    <group>
      {/* inner core */}
      <group ref={core}>
        <mesh>
          <icosahedronGeometry args={[0.52, mobile ? 2 : 3]} />
          <HoloMaterial a={C.cyan} b={C.green} grid={0} base={0.12} fres={1.8} scale={1.8} />
        </mesh>
        <mesh scale={0.42}>
          <icosahedronGeometry args={[0.52, 1]} />
          <meshBasicMaterial color="#7fffe0" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
      {/* data lattice orbiting the core */}
      <group ref={lattice}>
        <lineSegments geometry={latticeEdges}>
          <lineBasicMaterial color="#00d9ff" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
        </lineSegments>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[latticePts, 3]} />
          </bufferGeometry>
          <pointsMaterial map={halo} size={0.26} color="#b58cff" transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
        </points>
      </group>
      {/* soft halo (always faces camera) */}
      <Billboard>
        <mesh scale={mobile ? 5 : 6.4}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={halo} color="#00d9ff" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh scale={mobile ? 2.4 : 3.1} position={[0, 0, 0.05]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={halo} color="#39ff88" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </Billboard>
    </group>
  );
}
