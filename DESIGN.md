---
name: GENXERAAI Design System
version: 1.0.0
status: Proposed (awaiting approval before implementation)
mode: Dark-First Futuristic AI & Technology Education
reference-sources:
  - VoltAgent/awesome-design-md (linear.app, vercel, stripe, raycast, x.ai, resend)
---

# GENXERAAI — Design System (`DESIGN.md`)

> **Original Identity Notice:** This document defines one original, cohesive design system built specifically for **GENXERAAI**. External `DESIGN.md` references from `VoltAgent/awesome-design-md` were studied strictly for structural, typographic, contrast, and craft principles — no external brand's layout, copy, or visual identity is copied.

---

## 1. Brand Identity & Visual Atmosphere

**GENXERAAI** is a futuristic, high-trust AI and technology education platform delivering hands-on internships and professional courses.

- **Visual Mood:** *Precision AI Research Lab meets Modern Engineering Academy* — deep obsidian-navy space, razor-sharp typography, luminous electric blue and cyan energy lines, controlled violet depth accents, frosted glass panels, and interactive 3D geometry powered by Three.js.
- **Core Personality:**
  - **Credible & Technical** — clean grids, tabular figures, clear syllabi, honest outcomes (no gimmicks or fabricated hype).
  - **Futuristic & Tactile** — subtle atmospheric depth, neural-network 3D hero focal point, fluid GSAP scroll choreography.
  - **Student-Focused & Actionable** — obvious navigation between Internships, Courses, Registration, Student Portal, and Certificate Verification.
- **Design Modes by Surface:**
  - *Persuade / Experience* (Homepage, Courses, Internships): Full dark canvas, interactive 3D hero, dramatic display hierarchy, controlled ambient glow.
  - *Operate* (Registration, Payment, Student Dashboard, Admin Console, Verify Certificate): Restrained chrome, crisp contrast, zero distracting 3D behind forms/tables, dense scannability.

---

## 2. Reference Synthesis (from `VoltAgent/awesome-design-md`)

| Reference | Principles Adopted | Intentionally Not Adopted |
|---|---|---|
| **Linear** | Stepped near-black surface ladder, 1px hairline borders over muddy shadows, disciplined single-surface clarity | Pure monochrome charcoal base; single lavender accent |
| **Vercel** | Crisp geometric layout precision, monospace technical metadata labels, cyan-to-blue energy restraint | White marketing canvas; stark black-and-white minimalism |
| **Stripe** | Tabular numerals (`tnum`) for pricing/dates/IDs, clear card hierarchy, high-trust registration & checkout forms | Light editorial canvas; warm cream/orange mesh tones |
| **Raycast** | Frosted dark glass chrome, tight technical radii (`8–16px`), micro-accents reserved for track/category icons | Launch-banner red stripes; macOS-only command palette copy |
| **xAI** | Uppercase tracked monospace eyebrows paired with tight-tracked display headlines for frontier-AI authority | Ultra-sparse unmarketed layout lacking educational guidance |
| **Resend** | Low-opacity radial glow layers (`6–14%`) and translucent white hairline borders for depth | Pure `#000000` flat void; editorial serif display headlines |

---

## 3. Color Palette & Semantic Color Tokens

### 3.1 Core Surfaces (Dark Obsidian-Navy Ladder)

```css
:root {
  /* Surfaces */
  --bg-canvas:        #050810;   /* Primary page background */
  --bg-canvas-deep:   #03050B;   /* Hero 3D backdrop / footer base */
  --bg-surface-1:     #0A101D;   /* Standard cards, panels, form containers */
  --bg-surface-2:     #10192B;   /* Elevated cards, active tabs, table headers */
  --bg-surface-3:     #162238;   /* Hover states, modal surfaces, dropdowns */
  --bg-glass:         rgba(10, 16, 29, 0.62);  /* Frosted glass panels */
  --bg-glass-strong:  rgba(10, 16, 29, 0.82);  /* Sticky navbar & modals */

  /* Borders / Hairlines */
  --border-subtle:    rgba(148, 179, 255, 0.10); /* Default card & divider hairline */
  --border-default:   rgba(148, 179, 255, 0.18); /* Interactive controls & inputs */
  --border-strong:    rgba(56, 189, 248, 0.38);  /* Active/hover highlight border */
  --border-focus:     #22D3EE;                   /* Keyboard focus ring */

  /* Typography Ink (WCAG 2.2 AA+ Verified on #050810) */
  --text-primary:     #F2F6FC;   /* ~18:1 on canvas — headings, primary UI */
  --text-secondary:   #B8C5D9;   /* ~11:1 on canvas — body copy, descriptions */
  --text-muted:       #8B9BB5;   /* ~6.8:1 on canvas — captions, metadata */
  --text-inverse:     #040A12;   /* Dark ink used on bright cyan fills */

  /* Brand Accent Triad (Controlled Hierarchy) */
  --accent-blue:      #2563EB;   /* Primary CTA fill (~5.2:1 w/ #FFFFFF) */
  --accent-blue-hover:#1D4ED8;   /* Hover/active deep blue */
  --accent-blue-glow: rgba(37, 99, 235, 0.32);

  --accent-cyan:      #22D3EE;   /* High-tech highlights, icons, links (~11.5:1 on canvas) */
  --accent-cyan-soft: #67E8F9;   /* Subtle accents & active text */
  --accent-cyan-bg:   rgba(34, 211, 238, 0.12);

  --accent-violet:    #7C3AED;   /* Controlled secondary depth (sparingly <= 10%) */
  --accent-violet-soft:#A78BFA;  /* Rare badge/chart/3D node accent */
  --accent-violet-bg: rgba(124, 58, 237, 0.14);

  /* Semantic Status Colors */
  --status-success:     #34D399;
  --status-success-bg:  rgba(52, 211, 153, 0.12);
  --status-warning:     #FBBF24;
  --status-warning-bg:  rgba(251, 191, 36, 0.12);
  --status-error:       #FB7185;
  --status-error-bg:    rgba(251, 113, 133, 0.12);
  --status-info:        #38BDF8;
  --status-info-bg:     rgba(56, 189, 248, 0.12);
}
```

### 3.2 Color Usage Discipline (70 / 22 / 6 / 2 Rule)

- **70% Dark Obsidian Canvas & Surfaces** (`--bg-canvas`, `--bg-surface-1/2`)
- **22% Crisp Neutral Ink & Hairlines** (`--text-primary/secondary/muted`, `--border-subtle`)
- **6% Electric Blue & Cyan** (primary CTAs, active nav states, key links, 3D focal energy)
- **≤ 2% Controlled Violet** (reserved for 3D depth gradients, secondary highlight edges, or a single AI-track accent badge — **never** full-bleed purple-slop backgrounds)

---

## 4. Typography & Font Hierarchy

Load via `next/font/google` (zero CLS, `display: "swap"`, self-hosted subsets).

| Role | Font Family | Fallback | Usage |
|---|---|---|---|
| **Display / Headings** | `Space Grotesk` | `system-ui, sans-serif` | Hero title, section headings, card titles |
| **Body / UI** | `Plus Jakarta Sans` | `system-ui, sans-serif` | Paragraphs, navigation, forms, buttons, dashboards |
| **Technical / Mono** | `JetBrains Mono` | `ui-monospace, monospace` | Eyebrow labels, course codes, certificate IDs, durations, API/data readouts |

### Scale & Tracking

| Token | Font | Size (Desktop → Mobile) | Weight | Line Height | Tracking | Notes |
|---|---|---|---|---|---|---|
| `display-hero` | Space Grotesk | `clamp(2.75rem, 5.5vw, 4.75rem)` | 600 | `1.02` | `-0.035em` | Hero headline only |
| `display-xl` | Space Grotesk | `clamp(2rem, 3.8vw, 3.25rem)` | 600 | `1.08` | `-0.03em` | Major section headers |
| `heading-lg` | Space Grotesk | `clamp(1.5rem, 2.4vw, 2rem)` | 600 | `1.18` | `-0.02em` | Subsection / feature titles |
| `heading-md` | Space Grotesk | `1.25rem` (20px) | 500 | `1.30` | `-0.015em` | Card titles |
| `body-lg` | Plus Jakarta Sans | `1.125rem` (18px) | 400 | `1.60` | `-0.005em` | Hero subtitle, lead paragraphs |
| `body-md` | Plus Jakarta Sans | `1rem` (16px) | 400 | `1.60` | `0` | Standard body copy (min 16px on forms!) |
| `body-sm` | Plus Jakarta Sans | `0.875rem` (14px) | 400–500 | `1.50` | `0` | Secondary cards, nav links, table cells |
| `eyebrow` | JetBrains Mono | `0.75rem` (12px) | 500 | `1.20` | `+0.12em` | Uppercase section kicker labels |
| `caption` | Plus Jakarta Sans | `0.75rem` (12px) | 400–500 | `1.40` | `+0.01em` | Footnotes, timestamps, badges |
| `numeric` | Plus Jakarta Sans / Mono | inherits | 500–600 | inherits | `0` | **Mandatory `font-variant-numeric: tabular-nums`** for fees, phone numbers, dates, and certificate IDs |

---

## 5. Spacing, Grid & Layout System

- **Base Unit:** `4px` (`0.25rem`); layout rhythm built on multiples of `8px`.
- **Container Max Width:** `1280px` (`max-w-7xl`) for marketing sections; `1440px` for admin tables; `760px` (`max-w-3xl`) for prose, FAQs, and single-column forms.
- **Horizontal Gutters:** `16px` (mobile `<640px`), `24px` (tablet `640–1023px`), `32px` (desktop `≥1024px`).
- **Vertical Section Padding:** `64px` (mobile), `96px` (tablet), `112px–128px` (desktop).
- **Grid Systems:**
  - 12-column responsive CSS grid with `24px` (`gap-6`) default gutter.
  - Program/Course cards: `1 col` (mobile) → `2 cols` (tablet) → `3 cols` (desktop).
  - Never nest bordered cards inside bordered cards inside bordered cards (max 1 card enclosure level per group).
- **Corner Radius Tokens:**
  - `--radius-xs: 6px` (micro badges, code tags)
  - `--radius-sm: 8px` (buttons, text inputs, selects)
  - `--radius-md: 12px` (standard cards, feature tiles, dropdowns)
  - `--radius-lg: 16px` (featured cards, dashboard panels, modals)
  - `--radius-xl: 20px` (hero glass callout / showcase frames)
  - `--radius-pill: 9999px` (eyebrow chips, status pills, filter tabs)

---

## 6. Component Specifications

### 6.1 Navigation Bar
- **Height:** `72px` desktop, `64px` mobile; sticky `top-0 z-50`.
- **Surface:** Transparent over top of hero; transitions on scroll (`scrollY > 24px`) to `--bg-glass-strong` + `backdrop-filter: blur(16px)` + bottom `1px solid var(--border-subtle)`.
- **Structure:** Left: `GENXERAAI` wordmark/logo · Center: max 5 concise links (`Courses`, `Internships`, `Verify Certificate`, `About`, `Contact`) · Right: secondary text link (`Student Login`) + primary compact CTA (`Register Now`).
- **Mobile:** Accessible hamburger drawer (`aria-expanded`, focus trap, `Escape` closes, 44×44px min tap targets).

### 6.2 Buttons
- **Primary Button:** Background `--accent-blue` (`#2563EB`), text `#FFFFFF` (`font-weight: 500`), radius `--radius-sm` (`8px`), height `44px` (`md`) / `48px` (`lg`), subtle top inner highlight `inset 0 1px 0 rgba(255,255,255,0.18)`. Hover: `#1D4ED8` + soft halo `0 0 24px var(--accent-blue-glow)`.
- **Secondary / Glass Button:** Background `rgba(255,255,255,0.04)`, border `1px solid var(--border-default)`, text `--text-primary`, `backdrop-filter: blur(8px)`. Hover: border `--border-strong`, background `rgba(56,189,248,0.08)`.
- **Ghost / Link Button:** Transparent background, text `--accent-cyan` (or `--text-secondary` → `--text-primary` on hover), arrow icon translates `+3px` on hover.
- **Disabled State:** `opacity: 0.45`, `cursor: not-allowed`, no glow.
- **Focus Visible:** `outline: 2px solid var(--border-focus); outline-offset: 2px;` on every interactive control.

### 6.3 Cards (Courses, Internships, Features)
- **Surface:** `--bg-surface-1` (or `--bg-glass` over subtle radial backdrops).
- **Border:** `1px solid var(--border-subtle)`; shifts to `--border-strong` on hover with `transform: translateY(-2px)` (`200ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Padding:** `24px` standard, `32px` featured.
- **Content Anatomy (Clean Scanning):**
  1. Monospace category eyebrow + duration badge
  2. Concise title (`Space Grotesk`, `heading-md`)
  3. 2-line outcome summary (`--text-secondary`)
  4. Key metadata row (mode, level, approved fee in `tabular-nums`)
  5. Single bottom-aligned action (`View Track →` or `Apply Now`)

### 6.4 Forms & Inputs (Registration, Login, Contact, Verify)
- **Mode:** *Operate* — solid high-contrast `--bg-surface-1` container (no heavy glass blur behind input fields).
- **Input Spec:** Height `44px–48px`, padding `12px 14px`, font-size `16px` (prevents iOS auto-zoom!), background `#070C17`, border `1px solid var(--border-default)`, radius `--radius-sm` (`8px`).
- **States:** Focus → border `--accent-cyan` + `0 0 0 3px rgba(34,211,238,0.18)`. Error → border `--status-error` + clear inline message directly underneath (`aria-describedby`).
- **Labels:** Always visible above the input (`14px`, `font-weight: 500`, `--text-primary`) — never placeholder-only!
- **Required/Helper Text:** Show exact format expectations (e.g., 10-digit mobile, certificate ID pattern). Protect student PII with explicit privacy note.

### 6.5 Badges, Tables & Admin Dashboard
- **Status Pills:** Soft tinted background + matching semantic ink (`--status-success-bg` + `--status-success` for Verified/Paid, `--status-warning-bg` + `--status-warning` for Pending, `--status-error-bg` + `--status-error` for Failed).
- **Tables:** Sticky header on `--bg-surface-2`, hairline row dividers, `tabular-nums` for amounts/dates/IDs, horizontal scroll wrapper on mobile, server-side paginated + authorized CSV/XLSX export button (admin-only).

### 6.6 Footer
- Consistent across **all** routes on `--bg-canvas-deep` with top `1px solid var(--border-subtle)`.
- Includes: `GENXERAAI` identity, quick links, **exact official contact details**, **exact Hyderabad address**, privacy/terms links, and clean copyright.

---

## 7. Glassmorphism & Gradient Rules

### Glassmorphism (Restrained & Purposeful)
- **Allowed on:** Sticky navbar (scrolled), floating hero metadata cards, modals/drawers, secondary overlay controls over 3D scenes.
- **Disallowed on:** Dense data tables, long-form reading sections, registration/payment form inputs, nested glass-inside-glass layers.
- **Recipe:**
  ```css
  background: rgba(10, 16, 29, 0.62);
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  border: 1px solid rgba(148, 179, 255, 0.14);
  ```
- Always provide an opaque fallback (`--bg-surface-1`) under `@supports not (backdrop-filter: blur(1px))`.

### Gradients (Atmospheric, Never Loud)
- **Hero Ambient Radial Mesh (background only, `pointer-events: none`):**
  ```css
  radial-gradient(60% 50% at 50% 0%, rgba(37, 99, 235, 0.16) 0%, transparent 70%),
  radial-gradient(40% 40% at 80% 25%, rgba(34, 211, 238, 0.10) 0%, transparent 65%),
  radial-gradient(35% 35% at 15% 40%, rgba(124, 58, 237, 0.08) 0%, transparent 65%);
  ```
- **Headline Accent Text (max 2–4 highlight words, never full paragraphs):**
  `linear-gradient(110deg, #F2F6FC 0%, #67E8F9 55%, #60A5FA 100%)`
- **Card Top Edge Sheen (featured cards only):**
  `linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.45), rgba(124, 58, 237, 0.3), transparent)` (`1px` height).
- **Avoid:** Harsh neon rainbows, full-card saturated purple gradients, animated blinking borders.

---

## 8. 3D Visual Design Principles (Three.js / React Three Fiber)

- **Hero Focal Subject:** An original, procedural **AI Neural Constellation / Geometric Core** — interconnected luminous nodes, subtle synaptic pulse lines, and orbiting low-poly lattice/data rings floating in deep space (`#03050B`).
- **Color Harmony:** Core nodes `#22D3EE` (cyan) & `#3B82F6` (electric blue), subtle deep edge connections `#1E3A8A`, sparse depth highlights `#7C3AED` (violet, `<15%` of nodes).
- **Lighting:** Soft cool key light + subtle cyan rim light + gentle ambient fill — never blown-out bloom washing out foreground headlines.
- **Interaction:** Smooth damped pointer parallax (`lerp`), subtle scroll-linked rotation/depth shift via GSAP, `pointer-events: none` on background canvases so text/buttons remain effortlessly clickable.
- **Engineering Rules:**
  - Always load Three.js `<Canvas>` via **client-only dynamic import (`ssr: false`)** wrapped in an **Error Boundary + CSS gradient fallback**.
  - Cap DPR at `dpr={[1, 1.75]}` and pause/dispose GPU geometries, materials, and listeners cleanly on unmount.
  - Scale particle/node counts down on mobile (`<768px`) and disable heavy 3D shaders when `prefers-reduced-motion: reduce` or WebGL is unavailable.
  - Keep **one** flagship 3D canvas visible at a time (never stack multiple competing WebGL contexts on a single page).

---

## 9. GSAP Animation & Transition Guidelines

- **Primary Setup:** Use `@gsap/react` (`useGSAP`) with scoped container refs so React 19 Strict Mode double-mounts and Next.js route changes clean up cleanly without leaks.
- **Easing Language:** Custom smooth deceleration — `power3.out` (`0.6s–0.85s`) for entrances, `power2.inOut` (`0.35s`) for state transitions, `scrub: 0.8` for subtle ScrollTrigger parallax.
- **Compositor-Only Properties:** Animate **`transform`**, **`opacity`**, and **`clip-path`** only — never `width`, `height`, `top`, `left`, or `filter: blur()` on scroll.
- **Choreography Budget:**
  - *Hero Arrival:* Immediate readable `opacity: 1` fallback/fast stagger (`≤ 0.8s` total) — never hide LCP headline indefinitely behind a preloader!
  - *Section Reveals:* Subtle `y: 20 → 0` + `opacity: 0 → 1` (`stagger: 0.06s`), `once: true`, triggered around `start: "top 85%"`.
  - *Micro-interactions:* Crisp `150ms–220ms` button hover glow, card border brightening, chevron nudge.
- **Accessibility Mandatory Gate:** Wrap motion inside `gsap.matchMedia()` respecting `(prefers-reduced-motion: reduce)` so reduced-motion users receive instant crisp states with zero disorienting parallax.

---

## 10. Responsive Design Rules

| Breakpoint | Range | Layout Behavior |
|---|---|---|
| **Mobile** | `360px – 639px` | Single column, `16px` gutters, compact hamburger drawer, `min 44px` tap targets, simplified 3D background (or static CSS glow on low-power devices), horizontal scroll wrapper on data tables |
| **Tablet** | `640px – 1023px` | 2-column grids, `24px` gutters, balanced hero copy + scaled 3D canvas |
| **Desktop** | `1024px – 1439px` | Full 12-column grid, sticky glass navbar, interactive split/layered 3D hero, 3-column program grids |
| **Wide** | `≥ 1440px` | Content remains capped (`1280px` marketing, `1440px` admin) while ambient canvas & 3D backdrop extend seamlessly full-bleed |

- Zero horizontal overflow at `360px`, `390px`, `768px`, `1024px`, `1280px`, and `1440px`.

---

## 11. Accessibility & Performance Requirements

### Accessibility (WCAG 2.2 AA)
- **Contrast:** ≥ `4.5:1` for normal body/button text, ≥ `3:1` for large text and essential UI borders/icons.
- **Semantics:** Single `<h1>` per page, logical heading order, landmark elements (`<header>`, `<nav>`, `<main>`, `<footer>`), skip-to-content link.
- **Keyboard & Focus:** Every action reachable via keyboard with crisp cyan `:focus-visible` rings; modals trap focus and close on `Escape`.
- **Forms & Screen Readers:** Visible `<label>` bindings, `aria-invalid`, `aria-describedby` error messages, live region announcements for form/verification feedback.
- **Motion:** Full `prefers-reduced-motion: reduce` support across both GSAP and Three.js.

### Performance Budgets
- **Core Web Vitals Targets:** LCP `< 2.5s` · INP `< 200ms` · CLS `< 0.1`.
- **3D Budget:** Lazy-load Three.js/R3F chunk after hero text paints; target smooth 60fps desktop / ≥ 30fps mobile; fallback cleanly if WebGL context is lost.
- **Assets & Fonts:** `next/image` (WebP/AVIF + explicit width/height), `next/font` self-hosted fonts (`display: swap`), Server Components by default (`"use client"` only for interactive/3D/GSAP leaves).

---

## 12. Permanent GENXERAAI Business & Content Rules

All designs, layouts, copy, databases, and integrations must strictly preserve the rules in [.agents/skills/genxeraai-business-rules/SKILL.md](file:///c:/Users/mahes/OneDrive/Desktop/Website/.agents/skills/genxeraai-business-rules/SKILL.md):

- **Company Name:** `GENXERAAI`
- **Official Contact Details (never alter):**
  - **Ravi Mahesh Babu** – `9392352608`
  - **S. Prasanna Rahul** – `9392643272`
- **Official Address (never alter):**
  ```text
  Sharan Residency,
  Praneeth Colony,
  Kistareddypet,
  Beeramguda,
  Hyderabad - 502319
  ```
- **Non-Negotiable Constraints:**
  1. Never alter approved company pricing or invent unapproved discounts/offers.
  2. Never change official contact numbers or the official address.
  3. Never invent AICTE approvals, government recognitions, ISO certifications, or partner logos.
  4. Never create fake student testimonials, placeholder quotes, or fictional reviews.
  5. Never fabricate enrollment numbers, placement percentages, or alumni statistics.
  6. Protect all student registration data via Supabase Auth, Row Level Security (RLS), server-side validation, and authorized admin-only exports.
  7. Never expose private database or payment gateway credentials in client-side code or Git.
  8. Keep branding, header, footer, contact details, and visual tokens identical across every route.
