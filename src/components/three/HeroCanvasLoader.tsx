"use client";

import dynamic from "next/dynamic";

const NeuralHeroScene = dynamic(() => import("./NeuralHeroScene"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_50%_at_72%_46%,rgba(34,211,238,0.12),rgba(37,99,235,0.06)_45%,transparent_75%)]"
    />
  ),
});

export function HeroCanvasLoader() {
  return <NeuralHeroScene />;
}
