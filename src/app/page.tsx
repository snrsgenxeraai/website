import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  Code2,
  Cpu,
  Layers,
  Terminal,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroCanvasLoader } from "@/components/three/HeroCanvasLoader";
import { HomeMotionScope } from "@/components/motion/HomeMotionScope";
import { InternshipsExplorer } from "@/components/sections/InternshipsExplorer";
import { ContactSection } from "@/components/sections/ContactSection";
import { APPROVED_PRICING, BRAND } from "@/lib/constants/brand";
import {
  COURSE_PROGRAMS,
  PLATFORM_PILLARS,
  WORKSHOP_PROGRAMS,
} from "@/lib/constants/programs";

export default function HomePage() {
  return (
    <div id="top" className="min-h-screen bg-canvas text-ink-primary">
      {/* Skip link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent-cyan focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-inverse"
      >
        Skip to main content
      </a>

      <Navbar />

      <HomeMotionScope>
        <main id="main-content">
          {/* 1. HERO SECTION (Procedural 3D AI Neural Constellation) */}
          <section className="hero-mesh relative flex min-h-[92vh] items-center overflow-hidden bg-canvas-deep pb-16 pt-28 sm:pt-32">
            <HeroCanvasLoader />

            {/* Readability vignette behind left-aligned hero typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(3,5,11,0.92)_0%,rgba(3,5,11,0.72)_45%,rgba(3,5,11,0.18)_100%)]"
            />

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <h1
                  data-hero-animate
                  className="font-display text-[clamp(2.75rem,5.8vw,4.75rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-ink-primary"
                >
                  Where Curiosity Meets Clarity.
                </h1>

                <p
                  data-hero-animate
                  className="mt-6 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg"
                >
                  Hands-on AI, software engineering, cloud, and hardware
                  education built around structured labs, real projects, and
                  verifiable completion credentials.
                </p>

                <div
                  data-hero-animate
                  className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                >
                  <a
                    href="#internships"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white transition-all hover:bg-accent-blue-hover hover:shadow-[0_0_28px_var(--accent-blue-glow)]"
                  >
                    Explore Internships
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#courses"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[var(--border-default)] bg-white/[0.03] px-6 text-base font-medium text-ink-primary backdrop-blur-sm transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--accent-cyan-bg)]"
                  >
                    View Career Courses
                  </a>
                </div>

                {/* Transparent approved pricing strip — no fabricated stats */}
                <dl
                  data-hero-animate
                  className="mt-12 grid max-w-xl grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3"
                >
                  <div className="tabular-nums">
                    <dt className="text-xs text-ink-muted">12 Internship Tracks</dt>
                    <dd className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-xl font-semibold text-ink-primary">
                        {APPROVED_PRICING.internship.offerFormatted}
                      </span>
                      <span className="text-xs text-ink-muted line-through">
                        {APPROVED_PRICING.internship.originalFormatted}
                      </span>
                    </dd>
                  </div>
                  <div className="tabular-nums">
                    <dt className="text-xs text-ink-muted">Career Courses</dt>
                    <dd className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-xl font-semibold text-ink-primary">
                        {APPROVED_PRICING.course.offerFormatted}
                      </span>
                      <span className="text-xs text-ink-muted line-through">
                        {APPROVED_PRICING.course.originalFormatted}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Base Location</dt>
                    <dd className="mt-1 font-display text-base font-medium text-ink-primary">
                      Hyderabad &amp; Online
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>

          {/* 2. LEARNING PATHWAYS OVERVIEW */}
          <section
            id="pathways"
            aria-labelledby="pathways-heading"
            className="border-t border-[var(--border-subtle)] bg-canvas py-20 sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div data-reveal className="max-w-2xl">
                <h2
                  id="pathways-heading"
                  className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
                >
                  Choose Your Learning Pathway
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
                  Structured options built for students, freshers, beginners,
                  and engineers looking for practical project depth.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Internships */}
                <article
                  data-reveal
                  className="flex h-full flex-col rounded-2xl border border-[var(--border-strong)] bg-surface-1 p-7"
                >
                  <div className="flex items-center justify-between">
                    <Cpu className="h-5 w-5 text-accent-cyan" aria-hidden="true" />
                    <span className="rounded-full bg-[var(--accent-cyan-bg)] px-2.5 py-0.5 text-xs font-medium text-accent-cyan">
                      {APPROVED_PRICING.internship.discountLabel}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                    Internships
                  </h3>
                  <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-display text-3xl font-semibold text-ink-primary">
                      {APPROVED_PRICING.internship.offerFormatted}
                    </span>
                    <span className="text-sm text-ink-muted line-through">
                      {APPROVED_PRICING.internship.originalFormatted}
                    </span>
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-secondary">
                    12 hands-on tracks across AI/ML, Data Science, Cloud,
                    DevOps, Salesforce, Full Stack, IoT, Embedded Systems, VLSI,
                    and our Hyderabad offline capstone.
                  </p>
                  <a
                    href="#internships"
                    className="mt-7 inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-4 text-sm font-medium text-white transition-colors hover:bg-accent-blue-hover"
                  >
                    Explore 12 Tracks
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>

                {/* Courses */}
                <article
                  data-reveal
                  className="flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-surface-1 p-7 transition-colors hover:border-[var(--border-default)]"
                >
                  <div className="flex items-center justify-between">
                    <Code2 className="h-5 w-5 text-accent-cyan" aria-hidden="true" />
                    <span className="rounded-full bg-[var(--accent-violet-bg)] px-2.5 py-0.5 text-xs font-medium text-accent-violet-soft">
                      {APPROVED_PRICING.course.discountLabel}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                    Career Courses
                  </h3>
                  <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-display text-3xl font-semibold text-ink-primary">
                      {APPROVED_PRICING.course.offerFormatted}
                    </span>
                    <span className="text-sm text-ink-muted line-through">
                      {APPROVED_PRICING.course.originalFormatted}
                    </span>
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-secondary">
                    Deep-dive structured programs in C Programming, Python Full
                    Stack Development, and Java Full Stack Development focused
                    on strong fundamentals.
                  </p>
                  <a
                    href="#courses"
                    className="mt-7 inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] hover:bg-surface-2"
                  >
                    Explore Courses
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>

                {/* Workshops */}
                <article
                  data-reveal
                  className="flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-surface-1 p-7 transition-colors hover:border-[var(--border-default)]"
                >
                  <div className="flex items-center justify-between">
                    <Terminal className="h-5 w-5 text-accent-cyan" aria-hidden="true" />
                    <span className="rounded-full bg-[var(--status-success-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-success)]">
                      Free
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                    Workshops
                  </h3>
                  <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-display text-3xl font-semibold text-ink-primary">
                      ₹0
                    </span>
                    <span className="text-sm text-ink-muted">Community Sessions</span>
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-secondary">
                    Introductory workshop categories in Programming, Modern Web
                    Development, and AI/ML concepts. Register interest to be
                    notified when dates open.
                  </p>
                  <a
                    href="#workshops"
                    className="mt-7 inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] hover:bg-surface-2"
                  >
                    View Workshop Topics
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>
              </div>
            </div>
          </section>

          {/* 3. INTERACTIVE 12 INTERNSHIP TRACKS EXPLORER */}
          <InternshipsExplorer />

          {/* 4. CAREER-FOCUSED COURSES */}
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
                    Mentor-supported tracks designed to build disciplined coding
                    fundamentals and production-ready full-stack skills.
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

              <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
                {COURSE_PROGRAMS.map((course) => (
                  <article
                    key={course.slug}
                    data-reveal
                    className="flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-surface-1 p-7 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <span className="font-mono text-xs font-medium text-accent-cyan">
                      {course.tag}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                      {course.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-secondary">
                      {course.shortDesc}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-5 text-sm text-ink-secondary">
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
                        <span className="font-display text-xl font-semibold text-ink-primary">
                          {course.offerFee}
                        </span>
                        <span className="text-xs text-ink-muted line-through">
                          {course.originalFee}
                        </span>
                      </div>
                      <a
                        href={`https://wa.me/91${BRAND.contacts[0].phone}?text=${encodeURIComponent(
                          `Hi GENXERAAI, I am interested in the ${course.title} course (${course.offerFee}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-accent-blue px-4 text-sm font-medium text-white transition-colors hover:bg-accent-blue-hover"
                      >
                        Enquire
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 5. PLATFORM CAPABILITIES */}
          <section
            id="platform"
            aria-labelledby="platform-heading"
            className="border-t border-[var(--border-subtle)] bg-canvas py-20 sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div data-reveal className="max-w-2xl">
                <h2
                  id="platform-heading"
                  className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
                >
                  Built Around Practical Execution
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
                  Six structured pillars take you from learning core concepts to
                  evaluated project work and verifiable certificates.
                </p>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 border-t border-[var(--border-subtle)] pt-10 md:grid-cols-2 lg:grid-cols-3">
                {PLATFORM_PILLARS.map((pillar) => (
                  <div key={pillar.number} data-reveal className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-medium tabular-nums text-accent-cyan">
                        {pillar.number}
                      </span>
                      <span className="h-px flex-1 bg-[var(--border-subtle)]" aria-hidden="true" />
                      <span className="text-xs text-ink-muted">{pillar.badge}</span>
                    </div>
                    <h3 className="font-display text-xl font-medium tracking-[-0.015em] text-ink-primary">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                      {pillar.desc}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {pillar.tags.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. FREE COMMUNITY WORKSHOPS */}
          <section
            id="workshops"
            aria-labelledby="workshops-heading"
            className="border-t border-[var(--border-subtle)] bg-canvas-deep py-20 sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div data-reveal className="max-w-2xl">
                <h2
                  id="workshops-heading"
                  className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl"
                >
                  Free Community Workshops
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                  Introductory sessions to help beginners explore programming,
                  web development, and AI concepts before committing to a full
                  track.
                </p>
              </div>

              <div className="mt-10 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {WORKSHOP_PROGRAMS.map((ws) => (
                  <div
                    key={ws.slug}
                    data-reveal
                    className="flex flex-col justify-between gap-4 py-7 sm:flex-row sm:items-center"
                  >
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-xs font-medium text-accent-cyan">
                          {ws.tag}
                        </span>
                        <span className="rounded-full bg-[var(--status-success-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-success)]">
                          {ws.feeLabel}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-medium text-ink-primary">
                        {ws.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        {ws.shortDesc}
                      </p>
                    </div>
                    <a
                      href={`https://wa.me/91${BRAND.contacts[1].phone}?text=${encodeURIComponent(
                        `Hi GENXERAAI, I would like to register interest for the free workshop: ${ws.title}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] hover:bg-surface-1"
                    >
                      Register Interest
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>

              {/* Compact honesty strip for learners */}
              <div
                data-reveal
                className="mt-10 grid grid-cols-1 gap-6 text-sm text-ink-secondary sm:grid-cols-3"
              >
                <div className="flex items-start gap-3">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
                  <span>Structured syllabi aligned with practical lab work.</span>
                </div>
                <div className="flex items-start gap-3">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
                  <span>Online, hybrid, and Hyderabad offline capstone options.</span>
                </div>
                <div className="flex items-start gap-3">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
                  <span>Verifiable credentials issued upon evaluated completion.</span>
                </div>
              </div>
            </div>
          </section>

          {/* 7. ADMISSIONS & CONTACT */}
          <ContactSection />
        </main>
      </HomeMotionScope>

      <Footer />
    </div>
  );
}
