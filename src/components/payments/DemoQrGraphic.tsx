"use client";

import React from "react";
import type { QrDisplayMode } from "@/lib/payments/demo-payment";
import { cn } from "@/lib/utils";

interface DemoQrGraphicProps {
  mode?: QrDisplayMode;
  officialQrImageSrc?: string;
  officialQrAlt?: string;
  className?: string;
}

/**
 * Decorative 21x21 QR-inspired matrix intentionally constructed as a NON-FUNCTIONAL
 * graphic:
 * - No format/version/timing bitstreams
 * - No UPI URI, URL, or payload encoding
 * - Central pixel rows spell "DEMO" (matching the visual layout of a stamped
 *   placeholder matrix so scanners reject it unambiguously)
 */
const PIXEL_ROWS: readonly string[] = [
  "1111111.10101.1111111",
  "1000001.01110.1000001",
  "1011101.11011.1011101",
  "1011101.00110.1011101",
  "1011101.10101.1011101",
  "1000001.01011.1000001",
  "1111111.00000.1111111",
  "0000000.11010.0000000",
  "1.110.1110.10.010.1.1",
  "0.101.1000.11.101.0.1",
  "1.101.1100.101010.1.0",
  "0.101.1000.100010.1.1",
  "1.110.1110.100010.0.1",
  "0000000.00000.0000000",
  "1111111.10110.1011011",
  "1000001.01001.1100100",
  "1011101.11010.0110110",
  "1011101.00111.1001011",
  "1011101.10010.0111001",
  "1000001.01100.1010100",
  "1111111.10011.0101011",
];

// Explicit pixel-art cutout for "DEMO" inside rows 8..12 so the stamp reads crisply.
const DEMO_LETTER_PIXELS: ReadonlySet<string> = new Set([
  // D (cols 3..5)
  "8,3", "8,4",
  "9,3", "9,5",
  "10,3", "10,5",
  "11,3", "11,5",
  "12,3", "12,4",
  // E (cols 7..9)
  "8,7", "8,8", "8,9",
  "9,7",
  "10,7", "10,8",
  "11,7",
  "12,7", "12,8", "12,9",
  // M (cols 11..14)
  "8,11", "8,14",
  "9,11", "9,12", "9,13", "9,14",
  "10,11", "10,14",
  "11,11", "11,14",
  "12,11", "12,14",
  // O (cols 16..18)
  "8,16", "8,17", "8,18",
  "9,16", "9,18",
  "10,16", "10,18",
  "11,16", "11,18",
  "12,16", "12,17", "12,18",
]);

function isCenterStampRow(r: number): boolean {
  return r >= 7 && r <= 13;
}

function isFinderModule(r: number, c: number): boolean {
  const topLeft = r < 7 && c < 7;
  const topRight = r < 7 && c >= 14;
  const bottomLeft = r >= 14 && c < 7;
  return topLeft || topRight || bottomLeft;
}

function isFinderCore(r: number, c: number): boolean {
  const tl = r >= 2 && r <= 4 && c >= 2 && c <= 4;
  const tr = r >= 2 && r <= 4 && c >= 16 && c <= 18;
  const bl = r >= 16 && r <= 18 && c >= 2 && c <= 4;
  return tl || tr || bl;
}

/**
 * Isolated QR presentation slot.
 * Kept strictly separate from ambient backdrop/scanner animations so an official
 * QR image asset can replace the demo SVG cleanly in a single prop change.
 */
export function DemoQrGraphic({
  mode = "demo",
  officialQrImageSrc,
  officialQrAlt = "GENXERAAI Official Payment QR",
  className,
}: DemoQrGraphicProps) {
  if (mode === "official" && officialQrImageSrc) {
    return (
      <div
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border border-[rgba(56,189,248,0.34)] bg-white p-3.5 shadow-[0_0_28px_rgba(37,99,235,0.22)]",
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={officialQrImageSrc}
          alt={officialQrAlt}
          width={192}
          height={192}
          className="h-36 w-36 rounded-md object-contain sm:h-44 sm:w-44 min-[1400px]:h-48 min-[1400px]:w-48"
        />
      </div>
    );
  }

  const cells: React.ReactNode[] = [];

  for (let r = 0; r < PIXEL_ROWS.length; r++) {
    const row = PIXEL_ROWS[r];
    for (let c = 0; c < row.length; c++) {
      const key = `${r},${c}`;
      const x = c * 10 + 15;
      const y = r * 10 + 15;

      if (isCenterStampRow(r)) {
        if (DEMO_LETTER_PIXELS.has(key)) {
          cells.push(
            <rect
              key={key}
              x={x}
              y={y}
              width={8.6}
              height={8.6}
              rx={1.4}
              fill="#67e8f9"
            />
          );
        } else if (
          (c === 0 || c === 20) &&
          r >= 8 &&
          r <= 12 &&
          r % 2 === 0
        ) {
          cells.push(
            <rect
              key={key}
              x={x}
              y={y}
              width={8.2}
              height={8.2}
              rx={1.2}
              fill="#22d3ee"
              fillOpacity={0.55}
            />
          );
        }
        continue;
      }

      if (row[c] !== "1") continue;

      let fill = "#22d3ee";
      let opacity = 0.92;

      if (isFinderCore(r, c)) {
        fill = "#67e8f9";
        opacity = 1;
      } else if (isFinderModule(r, c)) {
        fill = "#38bdf8";
        opacity = 0.96;
      } else if (r >= 14 && c >= 8) {
        // Subtle electric-blue-to-deep-cyan gradient shift in lower-right cluster
        fill = (r + c) % 3 === 0 ? "#3b82f6" : "#0891b2";
        opacity = 0.78;
      } else if ((r + c) % 4 === 0) {
        fill = "#3b82f6";
        opacity = 0.92;
      }

      cells.push(
        <rect
          key={key}
          x={x}
          y={y}
          width={8.4}
          height={8.4}
          rx={1.4}
          fill={fill}
          fillOpacity={opacity}
        />
      );
    }
  }

  return (
    <figure
      aria-label="Decorative non-scannable Demo QR graphic"
      className={cn("flex flex-col items-center", className)}
    >
      <div className="relative rounded-xl border border-[rgba(56,189,248,0.34)] bg-[#040d1d]/95 p-3 shadow-[0_0_28px_rgba(37,99,235,0.24)]">
        <svg
          viewBox="0 0 240 240"
          role="img"
          aria-label="GENXERAAI Demo QR Placeholder Graphic — Not Scannable"
          className="h-36 w-36 sm:h-44 sm:w-44 min-[1400px]:h-48 min-[1400px]:w-48"
        >
          <defs>
            <linearGradient id="demoQrGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#07172c" />
              <stop offset="100%" stopColor="#030a18" />
            </linearGradient>
          </defs>
          <rect
            x="2"
            y="2"
            width="236"
            height="236"
            rx="12"
            fill="url(#demoQrGlowGrad)"
            stroke="rgba(56,189,248,0.22)"
            strokeWidth="1"
          />
          {/* Subtle highlight band behind "DEMO" cutout */}
          <rect
            x="13"
            y="84"
            width="214"
            height="72"
            rx="6"
            fill="rgba(37,99,235,0.12)"
          />
          {cells}
        </svg>

        <span className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[rgba(34,211,238,0.55)] bg-[#051428] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#67e8f9] uppercase shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
          DEMO QR
        </span>
      </div>

      <figcaption className="mt-3 text-center font-mono text-[11px] font-semibold tracking-[0.22em] text-[#67e8f9] uppercase">
        DEMO QR · NON-SCANNABLE
      </figcaption>
    </figure>
  );
}
