"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Clock, Layers, ShieldCheck, X } from "lucide-react";
import {
  INTERNSHIP_TRACKS,
  type InternshipTrack,
} from "@/lib/constants/programs";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { DomainVisual } from "@/components/ui/DomainVisual";
import { useEnrollModal } from "@/components/modals/EnrollModalContext";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "all", label: "All 12 Tracks" },
  { id: "ai-data", label: "AI & Data" },
  { id: "cloud-security", label: "Cloud, DevOps & Security" },
  { id: "fullstack", label: "Full Stack" },
  { id: "hardware", label: "Embedded, VLSI & IoT" },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

export function InternshipsExplorer() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [selectedTrack, setSelectedTrack] = useState<InternshipTrack | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { openEnrollModal } = useEnrollModal();

  const visibleTracks =
    activeCategory === "all"
      ? INTERNSHIP_TRACKS
      : INTERNSHIP_TRACKS.filter((t) => t.category === activeCategory);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedTrack) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedTrack]);

  return (
    <section
      id="internships"
      aria-labelledby="internships-heading"
      className="border-t border-[var(--border-subtle)] bg-canvas py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-reveal
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <h2
              id="internships-heading"
              className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
            >
              Domain-Themed Internship Tracks
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
              Each program features hands-on labs, real engineering projects,
              mentor checkpoints, and verifiable completion credentials.
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-[var(--border-default)] bg-surface-1 px-5 py-3.5 tabular-nums">
            <span className="text-sm text-ink-muted line-through">
              {APPROVED_PRICING.internship.originalFormatted}
            </span>
            <span className="font-display text-2xl font-semibold text-ink-primary">
              {APPROVED_PRICING.internship.offerFormatted}
            </span>
            <span className="rounded-full bg-[var(--accent-cyan-bg)] px-2.5 py-0.5 text-xs font-medium text-accent-cyan">
              {APPROVED_PRICING.internship.discountLabel}
            </span>
          </div>
        </div>

        <div
          data-reveal
          role="tablist"
          aria-label="Filter internship tracks by domain"
          className="mt-10 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors",
                  active
                    ? "border-[var(--border-strong)] bg-[var(--accent-cyan-bg)] text-accent-cyan"
                    : "border-[var(--border-subtle)] bg-surface-1 text-ink-secondary hover:border-[var(--border-default)] hover:text-ink-primary"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTracks.map((track) => (
            <article
              key={track.slug}
              className="themed-card group flex h-full flex-col overflow-hidden rounded-2xl hover:-translate-y-0.5"
            >
              <DomainVisual
                themeKey={track.themeKey}
                tag={track.tag}
                metaRight={track.duration}
              />

              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-xl font-semibold tracking-[-0.015em] text-ink-primary">
                  {track.title.replace(" Internship", "")}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-secondary">
                  {track.shortDesc}
                </p>

                <div className="mt-5 flex items-baseline gap-2 tabular-nums">
                  <span className="font-display text-xl font-semibold text-ink-primary">
                    {track.offerFee}
                  </span>
                  <span className="text-xs text-ink-muted line-through">
                    {track.originalFee}
                  </span>
                  <span className="ml-auto rounded-full bg-[var(--accent-cyan-bg)] px-2 py-0.5 text-[11px] font-medium text-accent-cyan">
                    {track.discountLabel}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
                  <button
                    type="button"
                    onClick={() => openEnrollModal(track.title)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-blue-hover"
                  >
                    Enroll Now
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTrack(track)}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-default)] px-3.5 text-sm font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] hover:bg-surface-2"
                  >
                    Syllabus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 text-xs leading-relaxed text-ink-muted">
          Technology logos are trademarks of their respective owners and are
          displayed solely to identify educational topics. GENXERAAI is not
          affiliated with, sponsored by, or officially endorsed by these
          organizations.
        </p>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="track-modal-title"
        onCancel={() => setSelectedTrack(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelectedTrack(null);
        }}
        className="m-auto max-h-[88vh] w-[min(92vw,46rem)] overflow-y-auto rounded-2xl border border-[var(--border-default)] bg-surface-1 p-0 text-ink-primary backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        {selectedTrack && (
          <div>
            <DomainVisual
              themeKey={selectedTrack.themeKey}
              tag={selectedTrack.domain}
              metaRight={selectedTrack.duration}
              size="modal"
            />
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <h3
                  id="track-modal-title"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary sm:text-3xl"
                >
                  {selectedTrack.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedTrack(null)}
                  aria-label="Close curriculum details"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                {selectedTrack.summary}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[var(--border-subtle)] py-4 text-sm sm:grid-cols-4">
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-ink-muted">Duration</p>
                    <p className="font-medium text-ink-primary">{selectedTrack.duration}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-ink-muted">Mode</p>
                    <p className="font-medium text-ink-primary">{selectedTrack.mode}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-ink-muted">Credential</p>
                    <p className="font-medium text-ink-primary">{selectedTrack.certificate}</p>
                  </div>
                </div>
                <div className="tabular-nums">
                  <p className="text-xs text-ink-muted">Approved Fee</p>
                  <p className="font-semibold text-ink-primary">
                    {selectedTrack.offerFee}{" "}
                    <span className="text-xs font-normal text-ink-muted line-through">
                      {selectedTrack.originalFee}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-display text-base font-semibold text-ink-primary">
                  Core Curriculum Modules
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {selectedTrack.learningPoints.map((item) => (
                    <li key={item.topic} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-medium text-ink-primary">
                          {item.topic}:
                        </strong>{" "}
                        <span className="text-ink-secondary">{item.desc}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <h4 className="font-display text-base font-semibold text-ink-primary">
                  Hands-On Projects
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {selectedTrack.projects.map((proj) => (
                    <div
                      key={proj.title}
                      className="rounded-xl bg-surface-2 p-4 text-sm"
                    >
                      <p className="font-mono text-[11px] font-medium text-accent-cyan">
                        {proj.badge}
                      </p>
                      <p className="mt-1 font-medium text-ink-primary">
                        {proj.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        {proj.desc}
                      </p>
                      <p className="mt-2.5 text-[11px] text-ink-muted">
                        {proj.stack.join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedTrack.title;
                    setSelectedTrack(null);
                    openEnrollModal(title);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-5 text-sm font-medium text-white transition-colors hover:bg-accent-blue-hover"
                >
                  Enroll Now
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTrack(null)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--border-default)] px-5 text-sm font-medium text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
