"use client";

import React, { useState } from "react";
import { ArrowUpRight, Check, GraduationCap } from "lucide-react";
import {
  BRAND,
  FINAL_YEAR_PROJECT_WHATSAPP_MESSAGE,
} from "@/lib/constants/brand";
import { FINAL_YEAR_PROJECTS } from "@/lib/constants/programs";
import { cn } from "@/lib/utils";

/**
 * Dedicated Final Year Projects section.
 * Strictly NO price, NO range, NO starting price, NO discount badge.
 */
export function FinalYearProjectsSection() {
  const [contactIdx, setContactIdx] = useState(0);
  const contact = BRAND.contacts[contactIdx] ?? BRAND.contacts[0];
  const whatsappUrl = `${contact.waBase}?text=${encodeURIComponent(
    FINAL_YEAR_PROJECT_WHATSAPP_MESSAGE
  )}`;

  return (
    <section
      id="final-year-projects"
      aria-labelledby="fyp-heading"
      className="border-t border-[var(--border-subtle)] bg-canvas py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-reveal
          className="themed-card overflow-hidden rounded-3xl p-8 sm:p-12"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(37,99,235,0.08) 0%, rgba(34,211,238,0.06) 55%, rgba(124,58,237,0.06) 100%)",
          }}
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-cyan-bg)] text-accent-cyan">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>

              <h2
                id="fyp-heading"
                className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl"
              >
                {FINAL_YEAR_PROJECTS.heading}
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                {FINAL_YEAR_PROJECTS.description}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-ink-secondary">
                {FINAL_YEAR_PROJECTS.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 lg:col-span-5">
              <p className="text-sm font-medium text-ink-primary">
                Choose whom to message on WhatsApp
              </p>

              <div
                role="group"
                aria-label="Choose team contact for final year project enquiry"
                className="mt-3 grid grid-cols-1 gap-2.5"
              >
                {BRAND.contacts.map((c, idx) => (
                  <button
                    key={c.phone}
                    type="button"
                    aria-pressed={contactIdx === idx}
                    onClick={() => setContactIdx(idx)}
                    className={cn(
                      "flex min-h-[48px] items-center justify-between rounded-lg border px-4 text-left text-sm transition-colors",
                      contactIdx === idx
                        ? "border-[var(--border-strong)] bg-[var(--accent-cyan-bg)] text-ink-primary"
                        : "border-[var(--border-subtle)] bg-input-surface text-ink-secondary hover:border-[var(--border-default)]"
                    )}
                  >
                    <span className="font-medium text-ink-primary">{c.name}</span>
                    <span className="tabular-nums text-xs text-ink-muted">
                      {c.display}
                    </span>
                  </button>
                ))}
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white transition-all hover:bg-accent-blue-hover hover:shadow-[0_0_24px_var(--accent-blue-glow)]"
              >
                {FINAL_YEAR_PROJECTS.ctaLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <p className="mt-3 text-center text-xs text-ink-muted">
                Opens WhatsApp with a pre-filled message for {contact.name}.
                Press Send in WhatsApp to start the discussion.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
