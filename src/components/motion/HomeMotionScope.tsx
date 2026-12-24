"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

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

        // Viewport-driven reveals for sections below the fold (immune to
        // anchor jumps and dynamic category-filter height changes)
        const revealBlocks = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        if (!revealBlocks.length) return undefined;

        if (typeof IntersectionObserver === "undefined") {
          gsap.from(revealBlocks, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
          return undefined;
        }

        let observer: IntersectionObserver | null = null;
        try {
          observer = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                observer?.unobserve(entry.target);
                gsap.to(entry.target, {
                  y: 0,
                  opacity: 1,
                  duration: 0.65,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                });
              });
            },
            { threshold: 0.01 }
          );

          gsap.set(revealBlocks, { y: 24, opacity: 0 });
          revealBlocks.forEach((el) => observer!.observe(el));
        } catch {
          observer?.disconnect();
          gsap.killTweensOf(revealBlocks);
          gsap.set(revealBlocks, { clearProps: "transform,opacity" });
          return undefined;
        }

        return () => {
          observer?.disconnect();
          gsap.killTweensOf(revealBlocks);
        };
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return <div ref={scopeRef}>{children}</div>;
}
