"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/constants/brand";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useEnrollModal } from "@/components/modals/EnrollModalContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#internships", label: "Internships" },
  { href: "/#courses", label: "Courses" },
  { href: "/#final-year-projects", label: "Final Year Projects" },
  { href: "/#platform", label: "Platform" },
  { href: "/verify", label: "College Verification" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { openEnrollModal } = useEnrollModal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || menuOpen
          ? "border-b border-[var(--border-subtle)] bg-[var(--bg-glass-strong)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-display text-lg font-bold tracking-[-0.03em] text-ink-primary transition-colors hover:text-accent-cyan sm:text-xl"
          aria-label={`${BRAND.name} Home`}
        >
          GENXERA<span className="text-accent-cyan">AI</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover-tint rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:text-ink-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => openEnrollModal()}
            className="hidden h-10 items-center gap-1.5 rounded-lg bg-accent-blue px-4 text-sm font-medium text-white transition-all hover:bg-accent-blue-hover hover:shadow-[0_0_24px_var(--accent-blue-glow)] md:inline-flex"
          >
            Enroll Now
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-default)] text-ink-primary transition-colors hover:border-[var(--border-strong)] lg:hidden"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-[var(--border-subtle)] bg-canvas-deep px-4 pb-6 pt-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-ink-secondary transition-colors hover:bg-surface-1 hover:text-ink-primary"
              >
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openEnrollModal();
              }}
              className="mt-3 inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-4 text-base font-medium text-white transition-colors hover:bg-accent-blue-hover"
            >
              Enroll Now
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
