"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Procedural AI Neural Constellation Core for GENXERAAI.
 * Color harmony strictly follows DESIGN.md:
 * - Cyan (#22D3EE) & Electric Blue (#3B82F6) primary nodes
 * - Sparse Violet (#7C3AED, <15%) depth nodes
 * - Deep blue synaptic edges (#1E3A8A / #2563EB)
 */
function NeuralConstellation({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const pointerTarget = useRef(new THREE.Vector2(0, 0));
  const { size } = useThree();

  const nodeCount = isMobile ? 48 : 88;
  const maxDistance = isMobile ? 1.55 : 1.75;

  const {
    nodePositions,
    nodeColors,
    edgePositions,
    edgeColors,
    particlePositions,
  } = useMemo(() => {
    // Deterministic seeded PRNG so renders are stable and reproducible
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const positions = new Float32Array(nodeCount * 3);
    const colors = new Float32Array(nodeCount * 3);
    const pts: THREE.Vector3[] = [];

    const cCyan = new THREE.Color("#22d3ee");
    const cBlue = new THREE.Color("#3b82f6");
    const cViolet = new THREE.Color("#7c3aed");

    for (let i = 0; i < nodeCount; i++) {
      // Fibonacci-ish shell with subtle radial jitter for an organic neural core
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 1.65 + (rand() - 0.5) * 1.45;

      const x = radius * Math.sin(phi) * Math.cos(theta) * 1.15;
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.92;
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      pts.push(new THREE.Vector3(x, y, z));

      const r = rand();
      const col = r < 0.13 ? cViolet : r < 0.56 ? cCyan : cBlue;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const lineCoords: number[] = [];
    const lineCols: number[] = [];
    const edgeA = new THREE.Color("#1d4ed8");
    const edgeB = new THREE.Color("#0891b2");

    for (let i = 0; i < pts.length; i++) {
      let connections = 0;
      for (let j = i + 1; j < pts.length; j++) {
        if (connections >= 4) break;
        const d = pts[i].distanceTo(pts[j]);
        if (d < maxDistance) {
          lineCoords.push(pts[i].x, pts[i].y, pts[i].z);
          lineCoords.push(pts[j].x, pts[j].y, pts[j].z);
          const mix = edgeA.clone().lerp(edgeB, 1 - d / maxDistance);
          lineCols.push(mix.r, mix.g, mix.b, mix.r, mix.g, mix.b);
          connections++;
        }
      }
    }

    const starCount = isMobile ? 90 : 180;
    const stars = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      stars[i * 3] = (rand() - 0.5) * 14;
      stars[i * 3 + 1] = (rand() - 0.5) * 9;
      stars[i * 3 + 2] = (rand() - 0.5) * 8 - 1.5;
    }

    return {
      nodePositions: positions,
      nodeColors: colors,
      edgePositions: new Float32Array(lineCoords),
      edgeColors: new Float32Array(lineCols),
      particlePositions: stars,
    };
  }, [isMobile, maxDistance, nodeCount]);

  // Build geometries imperatively for deterministic cleanup
  const { nodeGeo, edgeGeo, particleGeo } = useMemo(() => {
    const nGeo = new THREE.BufferGeometry();
    nGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
    nGeo.setAttribute("color", new THREE.BufferAttribute(nodeColors, 3));

    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute("position", new THREE.BufferAttribute(edgePositions, 3));
    eGeo.setAttribute("color", new THREE.BufferAttribute(edgeColors, 3));

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));

    return { nodeGeo: nGeo, edgeGeo: eGeo, particleGeo: pGeo };
  }, [edgeColors, edgePositions, nodeColors, nodePositions, particlePositions]);

  useEffect(() => {
    return () => {
      nodeGeo.dispose();
      edgeGeo.dispose();
      particleGeo.dispose();
    };
  }, [nodeGeo, edgeGeo, particleGeo]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      // Gentle autonomous orbit + damped pointer parallax
      const targetRotY = t * 0.09 + pointerTarget.current.x * 0.22;
      const targetRotX = Math.sin(t * 0.18) * 0.08 + pointerTarget.current.y * 0.14;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        dt * 2.4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        dt * 2.4
      );
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.08;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * 0.055;
    }
  });

  // Shift constellation cleanly to the right on wide viewports so headline copy breathes
  const xOffset = size.width >= 1024 ? 1.85 : size.width >= 768 ? 1.1 : 0;
  const scale = size.width >= 1024 ? 1.0 : size.width >= 768 ? 0.88 : 0.72;

  return (
    <>
      <points geometry={particleGeo}>
        <pointsMaterial
          color="#67e8f9"
          size={0.028}
          transparent
          opacity={0.32}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <group ref={groupRef} position={[xOffset, 0.05, 0]} scale={scale}>
        {/* Synaptic edges */}
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial
            vertexColors
            transparent
            opacity={0.38}
            depthWrite={false}
          />
        </lineSegments>

        {/* Neural nodes */}
        <points geometry={nodeGeo}>
          <pointsMaterial
            vertexColors
            size={isMobile ? 0.095 : 0.105}
            transparent
            opacity={0.92}
            sizeAttenuation
            depthWrite={false}
          />
        </points>

        {/* Subtle geometric core */}
        <mesh>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshBasicMaterial
            color="#38bdf8"
            wireframe
            transparent
            opacity={0.14}
          />
        </mesh>

        {/* Orbiting lattice rings */}
        <mesh ref={ringARef} rotation={[Math.PI * 0.42, 0.25, 0]}>
          <torusGeometry args={[2.55, 0.009, 8, 96]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.28} />
        </mesh>
        <mesh ref={ringBRef} rotation={[Math.PI * 0.58, -0.35, 0.4]}>
          <torusGeometry args={[3.05, 0.007, 8, 96]} />
          <meshBasicMaterial color="#7c3aed" transparent opacity={0.22} />
        </mesh>
      </group>
    </>
  );
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function NeuralHeroScene() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(mq.matches);
      setIsMobile(window.innerWidth < 768);
    };
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const fallback = (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_72%_46%,rgba(34,211,238,0.14),rgba(37,99,235,0.08)_45%,transparent_75%)]"
    />
  );

  if (reducedMotion || contextLost) {
    return fallback;
  }

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-90"
      >
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 6.2], fov: 44 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            canvas.addEventListener("webglcontextlost", handleLost, false);
          }}
        >
          <NeuralConstellation isMobile={isMobile} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
