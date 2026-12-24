"use client";

import React from "react";
import { ArrowUpRight, Check, Layers, RotateCw, ShieldCheck } from "lucide-react";
import { COURSE_PROGRAMS } from "@/lib/constants/programs";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { DomainVisual } from "@/components/ui/DomainVisual";
import FlipCard from "@/components/ui/FlipCard";
import { useEnrollModal } from "@/components/modals/EnrollModalContext";

export function CoursesSection() {
  const { openEnrollModal } = useEnrollModal();

  return (
    <section
      id="courses"
      aria-labelledby="courses-heading"
      className="border-t border-[var(--border-subtle)] bg-canvas-deep py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          data-reveal
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <h2
              id="courses-heading"
              className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
            >
              Career-Focused Courses
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
              Domain-themed, mentor-supported tracks designed to build strong
              foundations and production-ready engineering skills.
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-[var(--border-default)] bg-surface-1 px-5 py-3.5 tabular-nums">
            <span className="text-sm text-ink-muted line-through">
              {APPROVED_PRICING.course.originalFormatted}
            </span>
            <span className="font-display text-2xl font-semibold text-ink-primary">
              {APPROVED_PRICING.course.offerFormatted}
            </span>
            <span className="rounded-full bg-[var(--accent-violet-bg)] px-2.5 py-0.5 text-xs font-medium text-accent-violet-soft">
              {APPROVED_PRICING.course.discountLabel}
            </span>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {COURSE_PROGRAMS.map((course) => (
            <article
              key={course.slug}
              data-reveal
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
                ariaLabel={`${course.title} Career Course. Activate to flip between overview and focus areas.`}
                front={
                  <div className="flex h-full flex-col bg-surface-1">
                    <DomainVisual
                      themeKey={course.themeKey}
                      tag={course.tag}
                      metaRight="Career Course"
                      size="modal"
                      className="h-32"
                    />

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                          {course.title}
                        </h3>
                        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                          {course.shortDesc}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 text-xs">
                        <span className="font-mono text-ink-muted">
                          Career Track
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-accent-cyan">
                          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Focus Areas</span>
                        </span>
                      </div>
                    </div>
                  </div>
                }
                back={
                  <div className="flex h-full flex-col justify-between bg-surface-2 p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-[11px] font-medium text-accent-cyan">
                          {course.tag} · Career Course
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-ink-muted">
                          <RotateCw className="h-3 w-3" aria-hidden="true" />
                          <span>Flip back</span>
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-semibold text-ink-primary">
                        {course.title} Focus Areas
                      </h3>

                      <ul className="mt-4 space-y-2.5">
                        {course.focusAreas.map((area) => (
                          <li
                            key={area}
                            className="flex items-center gap-2.5 text-sm text-ink-secondary"
                          >
                            <Check
                              className="h-4 w-4 shrink-0 text-accent-cyan"
                              aria-hidden="true"
                            />
                            <span>{area}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-ink-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers
                          className="h-3.5 w-3.5 shrink-0 text-accent-cyan"
                          aria-hidden="true"
                        />
                        Mentor-Supported
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck
                          className="h-3.5 w-3.5 shrink-0 text-accent-cyan"
                          aria-hidden="true"
                        />
                        Verified Credentials
                      </span>
                    </div>
                  </div>
                }
              />

              <div className="mt-auto border-t border-[var(--border-subtle)] bg-surface-1 px-6 pb-6 pt-4">
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="font-display text-2xl font-semibold text-ink-primary">
                    {course.offerFee}
                  </span>
                  <span className="text-sm text-ink-muted line-through">
                    {course.originalFee}
                  </span>
                  <span className="ml-auto rounded-full bg-[var(--accent-violet-bg)] px-2.5 py-0.5 text-[11px] font-medium text-accent-violet-soft">
                    {course.discountLabel}
                  </span>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => openEnrollModal(`${course.title} Course`)}
                    className="specular-btn inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-5 text-sm font-medium text-white hover:bg-accent-blue-hover"
                  >
                    Enroll Now
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
