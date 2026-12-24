"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Clock,
  Layers,
  RotateCw,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  INTERNSHIP_TRACKS,
  type InternshipTrack,
} from "@/lib/constants/programs";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { DomainVisual } from "@/components/ui/DomainVisual";
import FlipCard from "@/components/ui/FlipCard";
import JellyRadio from "@/components/ui/JellyRadio";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "all", label: "All 12 Tracks" },
  { id: "ai-data", label: "AI & Data" },
  { id: "cloud-security", label: "Cloud, DevOps & Security" },
  { id: "fullstack", label: "Full Stack" },
  { id: "hardware", label: "Embedded, VLSI & IoT" },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

const CATEGORY_ITEMS = CATEGORIES.map((cat) => ({
  value: cat.id,
  label: cat.label,
}));

export function InternshipsExplorer() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [selectedTrack, setSelectedTrack] = useState<InternshipTrack | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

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

        <div data-reveal className="mt-10">
          <JellyRadio
            items={CATEGORY_ITEMS}
            value={activeCategory}
            onChange={(val) => setActiveCategory(val as CategoryId)}
            layout="wrap"
            ariaLabel="Filter internship tracks by domain"
            chipColor="var(--bg-surface-1)"
            activeColor="var(--accent-blue)"
            textColor="var(--text-secondary)"
            activeTextColor="#ffffff"
            size="md"
            gap={8}
            radius={20}
            swell={0.05}
            barge={0}
            shrink={0.015}
            jelly={0.75}
            bounce={0.22}
            stagger={18}
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTracks.map((track) => {
            const shortTitle = track.title.replace(" Internship", "");
            return (
              <article
                key={track.slug}
                className="themed-card flex h-full flex-col overflow-hidden rounded-2xl"
              >
                <FlipCard
                  width="100%"
                  height={336}
                  radius={0}
                  background="var(--bg-surface-1)"
                  color="var(--text-primary)"
                  shadow={false}
                  tiltMax={5}
                  hoverScale={1.01}
                  glareOpacity={0.08}
                  ariaLabel={`${track.title}. Activate to flip between overview and highlights.`}
                  front={
                    <div className="flex h-full flex-col bg-surface-1">
                      <DomainVisual
                        themeKey={track.themeKey}
                        tag={track.tag}
                        metaRight={track.duration}
                      />

                      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <h3 className="font-display text-xl font-semibold tracking-[-0.015em] text-ink-primary">
                            {shortTitle}
                          </h3>
                          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                            {track.shortDesc}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 text-xs">
                          <span className="font-mono tabular-nums text-ink-muted">
                            Track {track.number}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-medium text-accent-cyan">
                            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Highlights &amp; Projects</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                  back={
                    <div className="flex h-full flex-col justify-between bg-surface-2 p-5 sm:p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-[11px] font-medium text-accent-cyan">
                            {track.number} · {track.tag}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-ink-muted">
                            <RotateCw className="h-3 w-3" aria-hidden="true" />
                            <span>Flip back</span>
                          </span>
                        </div>

                        <h3 className="mt-1 font-display text-base font-semibold text-ink-primary">
                          {shortTitle} Highlights
                        </h3>

                        <ul className="mt-2.5 space-y-1.5">
                          {track.highlights.slice(0, 3).map((item) => (
                            <li
                              key={item.title}
                              className="flex items-start gap-2 text-xs leading-snug"
                            >
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-cyan"
                                aria-hidden="true"
                              />
                              <span className="min-w-0">
                                <span className="font-medium text-ink-primary">
                                  {item.title}:{" "}
                                </span>
                                <span className="text-ink-secondary">
                                  {item.desc}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                        <div className="text-[11px] leading-snug">
                          <span className="font-medium text-ink-muted">
                            Projects:{" "}
                          </span>
                          <span className="text-ink-primary">
                            {track.projects.map((p) => p.title).join(" · ")}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-secondary">
                          <span className="inline-flex items-center gap-1">
                            <Layers
                              className="h-3 w-3 shrink-0 text-accent-cyan"
                              aria-hidden="true"
                            />
                            {track.mode}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck
                              className="h-3 w-3 shrink-0 text-accent-cyan"
                              aria-hidden="true"
                            />
                            {track.certificate}
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                />

                <div className="mt-auto border-t border-[var(--border-subtle)] bg-surface-1 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                  <div className="flex items-baseline gap-2 tabular-nums">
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

                  <div className="mt-4 flex items-center gap-2.5">
                    <Link
                      href={`/register?domain=${encodeURIComponent(track.title)}`}
                      className="specular-btn inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-3.5 text-sm font-medium text-white hover:bg-accent-blue-hover"
                    >
                      Enroll Now
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSelectedTrack(track)}
                      className="specular-btn-ghost inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-default)] px-3.5 text-sm font-medium text-ink-primary"
                    >
                      Syllabus
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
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
                  className="specular-btn-ghost inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] text-ink-secondary hover:text-ink-primary"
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
                <Link
                  href={`/register?domain=${encodeURIComponent(selectedTrack.title)}`}
                  onClick={() => setSelectedTrack(null)}
                  className="specular-btn inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-5 text-sm font-medium text-white hover:bg-accent-blue-hover"
                >
                  Enroll Now
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedTrack(null)}
                  className="specular-btn-ghost inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--border-default)] px-5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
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
