"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface DemoPaymentBackdropProps {
  children: React.ReactNode;
  className?: string;
}

const NEURAL_NODES = [
  { cx: 42, cy: 48, r: 2.2 },
  { cx: 108, cy: 28, r: 1.8 },
  { cx: 294, cy: 34, r: 2.1 },
  { cx: 356, cy: 64, r: 2.4 },
  { cx: 34, cy: 170, r: 1.8 },
  { cx: 364, cy: 184, r: 2.1 },
  { cx: 54, cy: 284, r: 2.3 },
  { cx: 122, cy: 312, r: 1.8 },
  { cx: 278, cy: 308, r: 2.0 },
  { cx: 348, cy: 274, r: 2.2 },
] as const;

const NEURAL_EDGES = [
  [0, 1],
  [2, 3],
  [0, 4],
  [3, 5],
  [4, 6],
  [6, 7],
  [5, 9],
  [8, 9],
  [1, 2],
  [7, 8],
] as const;

const MATRIX_DOTS = [
  { x: 24, y: 84, o: 0.25 },
  { x: 24, y: 104, o: 0.45 },
  { x: 24, y: 124, o: 0.3 },
  { x: 38, y: 114, o: 0.35 },
  { x: 38, y: 214, o: 0.28 },
  { x: 38, y: 234, o: 0.4 },
  { x: 362, y: 102, o: 0.35 },
  { x: 362, y: 122, o: 0.22 },
  { x: 376, y: 132, o: 0.45 },
  { x: 376, y: 152, o: 0.3 },
  { x: 362, y: 224, o: 0.38 },
  { x: 376, y: 244, o: 0.25 },
] as const;

/**
 * Futuristic deep-navy ambient showcase frame around the QR slot:
 * - Subtle neural-network vertex links & vertical dot-matrix columns
 * - Restrained electric-blue floor glow beneath the QR card
 * - Corner scanner reticle + thin animated scan beam (respects prefers-reduced-motion)
 */
export function DemoPaymentBackdrop({
  children,
  className,
}: DemoPaymentBackdropProps) {
  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[rgba(56,189,248,0.22)] bg-[#030917] px-3 py-6 text-[#f2f6fc] shadow-[inset_0_1px_0_rgba(148,179,255,0.12)] sm:px-5 sm:py-8 min-[1400px]:px-8 min-[1400px]:py-10",
        className
      )}
      style={{
        backgroundImage:
          "radial-gradient(65% 58% at 50% 45%, rgba(37, 99, 235, 0.22) 0%, rgba(14, 116, 144, 0.10) 44%, rgba(2, 6, 18, 0.96) 100%)",
      }}
    >
      {/* Decorative neural mesh & matrix particle layer */}
      <svg
        viewBox="0 0 400 340"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
      >
        <g stroke="#38bdf8" strokeOpacity="0.16" strokeWidth="1">
          {NEURAL_EDGES.map(([a, b]) => {
            const p1 = NEURAL_NODES[a];
            const p2 = NEURAL_NODES[b];
            return (
              <line
                key={`${a}-${b}`}
                x1={p1.cx}
                y1={p1.cy}
                x2={p2.cx}
                y2={p2.cy}
              />
            );
          })}
        </g>

        <g className="qr-particle-drift">
          {NEURAL_NODES.map((n, idx) => (
            <circle
              key={idx}
              cx={n.cx}
              cy={n.cy}
              r={n.r}
              fill={idx % 2 === 0 ? "#67e8f9" : "#60a5fa"}
              fillOpacity="0.65"
            />
          ))}
          {MATRIX_DOTS.map((d, idx) => (
            <rect
              key={`dot-${idx}`}
              x={d.x}
              y={d.y}
              width="3"
              height="3"
              rx="0.6"
              fill="#22d3ee"
              fillOpacity={d.o}
            />
          ))}
        </g>
      </svg>

      {/* Scanner corner reticle & restrained scan beam */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative p-3">
          {/* Corner reticle brackets (crisp geometric SVG) */}
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-5 w-5 text-[#22d3ee]/85"
          >
            <path
              d="M2 15 V6 A4 4 0 0 1 6 2 H15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-5 w-5 text-[#22d3ee]/85"
          >
            <path
              d="M5 2 H14 A4 4 0 0 1 18 6 V15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 text-[#3b82f6]/85"
          >
            <path
              d="M2 5 V14 A4 4 0 0 0 6 18 H15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 text-[#3b82f6]/85"
          >
            <path
              d="M5 18 H14 A4 4 0 0 0 18 14 V5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* Thin scanning beam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 inset-y-4 z-20 overflow-hidden"
          >
            <div className="qr-scan-beam relative h-full w-full">
              <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#22d3ee] to-transparent opacity-85 shadow-[0_0_12px_rgba(34,211,238,0.85)]" />
              <div className="h-5 w-full bg-gradient-to-b from-[#22d3ee]/18 to-transparent" />
            </div>
          </div>

          {children}
        </div>

        {/* Soft electric-blue surface reflection beneath QR card */}
        <div
          aria-hidden="true"
          className="mt-1 h-2 w-44 rounded-full bg-gradient-to-r from-transparent via-[#2563eb]/70 to-transparent blur-[6px]"
        />
      </div>
    </div>
  );
}
