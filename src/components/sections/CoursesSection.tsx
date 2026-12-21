"use client";

import React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { COURSE_PROGRAMS } from "@/lib/constants/programs";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { DomainVisual } from "@/components/ui/DomainVisual";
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
              className="themed-card flex h-full flex-col overflow-hidden rounded-2xl hover:-translate-y-0.5"
            >
              <DomainVisual
                themeKey={course.themeKey}
                tag={course.tag}
                metaRight="Career Course"
                size="modal"
                className="h-32"
              />

              <div className="flex flex-1 flex-col p-7">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                  {course.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-secondary">
                  {course.shortDesc}
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] pt-5 text-sm text-ink-secondary sm:grid-cols-2">
                  {course.focusAreas.map((area) => (
                    <li key={area} className="flex items-center gap-2">
                      <Check
                        className="h-4 w-4 shrink-0 text-accent-cyan"
                        aria-hidden="true"
                      />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-center justify-between gap-3 pt-2">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-2xl font-semibold text-ink-primary">
                      {course.offerFee}
                    </span>
                    <span className="text-sm text-ink-muted line-through">
                      {course.originalFee}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEnrollModal(`${course.title} Course`)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-accent-blue px-5 text-sm font-medium text-white transition-colors hover:bg-accent-blue-hover"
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
