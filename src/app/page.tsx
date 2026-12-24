import {
  ArrowRight,
  Award,
  BookOpen,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroCanvasLoader } from "@/components/three/HeroCanvasLoader";
import { HomeMotionScope } from "@/components/motion/HomeMotionScope";
import { InternshipsExplorer } from "@/components/sections/InternshipsExplorer";
import { CoursesSection } from "@/components/sections/CoursesSection";
import { FinalYearProjectsSection } from "@/components/sections/FinalYearProjectsSection";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { PLATFORM_PILLARS } from "@/lib/constants/programs";
import SpecularButton from "@/components/ui/SpecularButton";

export default function HomePage() {
  return (
    <div id="top" className="min-h-screen bg-canvas text-ink-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-accent-blue focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar />

      <HomeMotionScope>
        <main id="main-content">
          {/* 1. HERO SECTION */}
          <section className="hero-mesh relative flex min-h-[92vh] items-center overflow-hidden bg-canvas-deep pb-16 pt-28 sm:pt-32">
            <HeroCanvasLoader />

            <div
              aria-hidden="true"
              className="hero-vignette pointer-events-none absolute inset-0 z-[1]"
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
                  Hands-on AI, software engineering, cloud, cybersecurity, and
                  semiconductor education built around structured labs, real
                  projects, and verifiable completion credentials.
                </p>

                <div
                  data-hero-animate
                  className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                >
                  <SpecularButton
                    href="#internships"
                    size="md"
                    radius={10}
                    tint="var(--accent-blue)"
                    tintOpacity={0.94}
                    textColor="#ffffff"
                    lineColor="var(--accent-cyan)"
                    baseColor="var(--accent-blue-hover)"
                    intensity={1}
                    idleIntensity={0.45}
                    shineSize={12}
                    shineFade={36}
                    thickness={1.4}
                    glow={0.9}
                    followMouse
                    proximity={220}
                    className="h-12 px-6 text-base font-medium hover:bg-[var(--accent-blue-hover)]"
                  >
                    Explore Internships
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </SpecularButton>
                  <a
                    href="#courses"
                    className="specular-btn-ghost inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-[var(--border-default)] px-6 text-base font-medium text-ink-primary backdrop-blur-sm"
                  >
                    View Career Courses
                  </a>
                </div>

                {/* Transparent approved pricing strip */}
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
                    <dt className="text-xs text-ink-muted">Final Year Projects</dt>
                    <dd className="mt-1 font-display text-base font-medium text-ink-primary">
                      Custom Guidance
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
                  className="themed-card flex h-full flex-col rounded-2xl p-7"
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
                    12 domain-themed tracks covering Generative AI, DevOps, Java
                    Full Stack, Python Full Stack, Embedded Systems, VLSI, Cloud
                    Azure, Cybersecurity, Data Science, Salesforce, Full Stack
                    Web, and IoT.
                  </p>
                  <a
                    href="#internships"
                    className="specular-btn mt-7 inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-accent-blue px-4 text-sm font-medium text-white hover:bg-accent-blue-hover"
                  >
                    Explore 12 Tracks
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>

                {/* Courses */}
                <article
                  data-reveal
                  className="themed-card flex h-full flex-col rounded-2xl p-7"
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
                    Deep-dive structured programs in Generative AI, Java, Python
                    Full Stack, and C Programming focused on strong fundamentals
                    and real engineering execution.
                  </p>
                  <a
                    href="#courses"
                    className="specular-btn-ghost mt-7 inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-primary"
                  >
                    Explore Courses
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>

                {/* Final Year Projects — NO price displayed */}
                <article
                  data-reveal
                  className="themed-card flex h-full flex-col rounded-2xl p-7"
                >
                  <div className="flex items-center justify-between">
                    <GraduationCap
                      className="h-5 w-5 text-accent-cyan"
                      aria-hidden="true"
                    />
                    <span className="rounded-full bg-[var(--status-info-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-info)]">
                      Tailored Scope
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                    Final Year Projects
                  </h3>
                  <p className="mt-3 font-display text-lg font-medium text-ink-primary">
                    Discuss Your Project
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-secondary">
                    Have a project idea? Connect with our team to discuss your
                    requirements, technical guidance and project development
                    options.
                  </p>
                  <a
                    href="#final-year-projects"
                    className="specular-btn-ghost mt-7 inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-primary"
                  >
                    Contact Our Team
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </article>
              </div>
            </div>
          </section>

          {/* 3. DOMAIN-THEMED INTERNSHIPS EXPLORER */}
          <InternshipsExplorer />

          {/* 4. DOMAIN-THEMED CAREER COURSES */}
          <CoursesSection />

          {/* 5. PLATFORM CAPABILITIES */}
          <section
            id="platform"
            aria-labelledby="platform-heading"
            className="border-t border-[var(--border-subtle)] bg-canvas-deep py-20 sm:py-28"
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
                      <span
                        className="h-px flex-1 bg-[var(--border-subtle)]"
                        aria-hidden="true"
                      />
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

              <div
                data-reveal
                className="mt-12 grid grid-cols-1 gap-6 border-t border-[var(--border-subtle)] pt-10 text-sm text-ink-secondary sm:grid-cols-3"
              >
                <div className="flex items-start gap-3">
                  <BookOpen
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                    aria-hidden="true"
                  />
                  <span>Structured syllabi aligned with practical lab work.</span>
                </div>
                <div className="flex items-start gap-3">
                  <Layers
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                    aria-hidden="true"
                  />
                  <span>Online, hybrid, and Hyderabad project guidance options.</span>
                </div>
                <div className="flex items-start gap-3">
                  <Award
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                    aria-hidden="true"
                  />
                  <span>Verifiable credentials issued upon evaluated completion.</span>
                </div>
              </div>
            </div>
          </section>

          {/* 6. FINAL YEAR PROJECTS / CONTACT OUR TEAM (NO PRICE) */}
          <FinalYearProjectsSection />
        </main>
      </HomeMotionScope>

      <Footer />
    </div>
  );
}
