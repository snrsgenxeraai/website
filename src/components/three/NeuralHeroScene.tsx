"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Procedural AI Neural Constellation Core for GENXERAAI.
 * Adapts node/edge colors and opacity cleanly for both Dark (Black)
 * and Light (White) themes.
 */
function NeuralConstellation({
  isMobile,
  isLight,
}: {
  isMobile: boolean;
  isLight: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const pointerTarget = useRef(new THREE.Vector2(0, 0));
  const { size } = useThree();

  const nodeCount = isMobile ? 44 : 84;
  const maxDistance = isMobile ? 1.55 : 1.75;

  const {
    nodePositions,
    nodeColors,
    edgePositions,
    edgeColors,
    particlePositions,
  } = useMemo(() => {
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const positions = new Float32Array(nodeCount * 3);
    const colors = new Float32Array(nodeCount * 3);
    const pts: THREE.Vector3[] = [];

    const cCyan = new THREE.Color(isLight ? "#0284c7" : "#22d3ee");
    const cBlue = new THREE.Color(isLight ? "#1d4ed8" : "#3b82f6");
    const cViolet = new THREE.Color(isLight ? "#6d28d9" : "#7c3aed");

    for (let i = 0; i < nodeCount; i++) {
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
      const col = r < 0.14 ? cViolet : r < 0.56 ? cCyan : cBlue;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const lineCoords: number[] = [];
    const lineCols: number[] = [];
    const edgeA = new THREE.Color(isLight ? "#2563eb" : "#1d4ed8");
    const edgeB = new THREE.Color(isLight ? "#0284c7" : "#0891b2");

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

    const starCount = isMobile ? 80 : 160;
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
  }, [isLight, isMobile, maxDistance, nodeCount]);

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
    if (ringARef.current) ringARef.current.rotation.z += dt * 0.08;
    if (ringBRef.current) ringBRef.current.rotation.z -= dt * 0.055;
  });

  const xOffset = size.width >= 1024 ? 1.85 : size.width >= 768 ? 1.1 : 0;
  const scale = size.width >= 1024 ? 1.0 : size.width >= 768 ? 0.88 : 0.72;

  return (
    <>
      <points geometry={particleGeo}>
        <pointsMaterial
          color={isLight ? "#0284c7" : "#67e8f9"}
          size={0.028}
          transparent
          opacity={isLight ? 0.28 : 0.32}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <group ref={groupRef} position={[xOffset, 0.05, 0]} scale={scale}>
        <lineSegments geometry={edgeGeo}>
          <lineBasicMaterial
            vertexColors
            transparent
            opacity={isLight ? 0.32 : 0.4}
            depthWrite={false}
          />
        </lineSegments>

        <points geometry={nodeGeo}>
          <pointsMaterial
            vertexColors
            size={isMobile ? 0.095 : 0.105}
            transparent
            opacity={isLight ? 0.85 : 0.92}
            sizeAttenuation
            depthWrite={false}
          />
        </points>

        <mesh>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshBasicMaterial
            color={isLight ? "#0284c7" : "#38bdf8"}
            wireframe
            transparent
            opacity={isLight ? 0.2 : 0.14}
          />
        </mesh>

        <mesh ref={ringARef} rotation={[Math.PI * 0.42, 0.25, 0]}>
          <torusGeometry args={[2.55, 0.009, 8, 96]} />
          <meshBasicMaterial
            color={isLight ? "#0369a1" : "#22d3ee"}
            transparent
            opacity={isLight ? 0.26 : 0.28}
          />
        </mesh>
        <mesh ref={ringBRef} rotation={[Math.PI * 0.58, -0.35, 0.4]}>
          <torusGeometry args={[3.05, 0.007, 8, 96]} />
          <meshBasicMaterial
            color={isLight ? "#6d28d9" : "#7c3aed"}
            transparent
            opacity={isLight ? 0.2 : 0.22}
          />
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
  const [isLight, setIsLight] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(mq.matches);
      setIsMobile(window.innerWidth < 768);
      setIsLight(document.documentElement.dataset.theme === "light");
    };
    update();

    const observer = new MutationObserver(() => {
      setIsLight(document.documentElement.dataset.theme === "light");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    mq.addEventListener("change", update);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      observer.disconnect();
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

  if (reducedMotion || contextLost) return fallback;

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
            canvas.addEventListener(
              "webglcontextlost",
              (e) => {
                e.preventDefault();
                setContextLost(true);
              },
              false
            );
          }}
        >
          <NeuralConstellation isMobile={isMobile} isLight={isLight} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
