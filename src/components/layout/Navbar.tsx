"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Shield } from "lucide-react";
import { BRAND } from "@/lib/constants/brand";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { StaggeredMenu } from "@/components/ui/StaggeredMenu";
import { useEnrollModal } from "@/components/modals/EnrollModalContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#internships", label: "Internships" },
  { href: "/#courses", label: "Courses" },
  { href: "/#final-year-projects", label: "Final Year Projects" },
  { href: "/#platform", label: "Platform" },
  { href: "/verify", label: "Verify Student" },
] as const;

const STAGGERED_ITEMS = NAV_LINKS.map((link) => ({
  label: link.label,
  link: link.href,
  ariaLabel: `Navigate to ${link.label}`,
}));

const STAGGERED_SOCIALS = [
  { label: "Instagram", link: BRAND.instagramUrl },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const { openEnrollModal } = useEnrollModal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok?: boolean; authenticated?: boolean } | null) => {
        if (active && json) {
          setAdminAuthenticated(Boolean(json.ok && json.authenticated));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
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
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <StaggeredMenu
            className="-ml-2 shrink-0"
            position="left"
            items={STAGGERED_ITEMS}
            socialItems={STAGGERED_SOCIALS}
            displaySocials
            displayItemNumbering
            colors={["var(--bg-surface-3)", "var(--accent-blue)"]}
            accentColor="var(--accent-cyan)"
            onMenuOpen={() => setMenuOpen(true)}
            onMenuClose={() => setMenuOpen(false)}
            panelFooter={(close) => (
              <div className="space-y-2.5">
                <div className="md:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      openEnrollModal();
                    }}
                    className="specular-btn inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-4 text-base font-medium text-white hover:bg-accent-blue-hover"
                  >
                    Enroll Now
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <Link
                  href="/admin"
                  onClick={() => close()}
                  className="inline-flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg border border-[var(--border-default)] bg-surface-1 px-3.5 text-sm font-medium text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
                >
                  <span className="inline-flex items-center gap-2">
                    <Shield className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                    {adminAuthenticated ? "Admin Dashboard" : "Admin Login"}
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          />

          <Link
            href="/"
            className="group inline-flex shrink-0 items-center gap-2 font-display text-lg font-bold tracking-[-0.03em] text-ink-primary transition-colors hover:text-accent-cyan sm:text-xl"
            aria-label={`${BRAND.name} Home`}
          >
            <Image
              src="/logos/genxeraai-logo.png"
              alt=""
              width={32}
              height={32}
              priority
              className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
            />
            <span>
              GENXERA<span className="text-accent-cyan">AI</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => openEnrollModal()}
            className="specular-btn hidden h-10 items-center gap-1.5 rounded-lg bg-accent-blue px-4 text-sm font-medium text-white hover:bg-accent-blue-hover md:inline-flex"
          >
            Enroll Now
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
