"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Client-only GSAP motion scope with automatic cleanup and
 * `prefers-reduced-motion` gating per official `gsap-react` guidelines.
 */
export function HomeMotionScope({ children }: { children: React.ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Subtle hero arrival — keeps LCP headline readable immediately
        gsap.from("[data-hero-animate]", {
          y: 22,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        // Scroll-triggered reveals for sections below the fold
        const revealBlocks = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        revealBlocks.forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 96%",
              once: true,
              fastScrollEnd: true,
            },
          });
        });

        const scopeEl = scopeRef.current;
        let lastHeight = scopeEl ? scopeEl.getBoundingClientRect().height : 0;
        let rafId = 0;
        const observer =
          scopeEl && typeof ResizeObserver !== "undefined"
            ? new ResizeObserver((entries) => {
                const entry = entries[entries.length - 1];
                const nextHeight = entry
                  ? entry.contentRect.height
                  : scopeEl.getBoundingClientRect().height;
                if (Math.abs(nextHeight - lastHeight) <= 2) return;
                lastHeight = nextHeight;
                if (rafId) cancelAnimationFrame(rafId);
                rafId = requestAnimationFrame(() => {
                  rafId = 0;
                  ScrollTrigger.refresh();
                });
              })
            : null;
        if (scopeEl && observer) observer.observe(scopeEl);

        return () => {
          if (rafId) cancelAnimationFrame(rafId);
          observer?.disconnect();
        };
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return <div ref={scopeRef}>{children}</div>;
}
