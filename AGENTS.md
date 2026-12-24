<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:genxeraai-ui-components-rule -->

## GENXERAAI UI Components Master Reference Rule

The primary reference for all selected React Bits UI components in this project is:

- File: `docs/GENXERAAI_UI_Components_Master.txt` (786,077 bytes, 24,481 lines, 12 components, all `JavaScript + CSS` variant)
- Companion business rule skill: `.agents/skills/genxeraai-business-rules/SKILL.md`

### Mandatory Automatic Consultation

Whenever planning, reviewing, creating, editing, styling, auditing, or replacing ANY of the 12 components listed below (by display name, export name, React Bits slug, or intended UI slot), you MUST automatically read that component's **entire** section in `docs/GENXERAAI_UI_Components_Master.txt` (all subsections `### 1` through `### 6`, plus any trailing notes) BEFORE planning or modifying code.

- Do NOT silently replace the supplied code with a different implementation, custom rewrite, or third-party alternative.
- Do NOT silently switch variants (for example, from `JavaScript + CSS` to a different React Bits variant).
- Adaptations needed for Next.js App Router (`'use client'`), TypeScript (`strict: true`), Tailwind CSS v4 scoping, CSS isolation, accessibility, responsiveness, `prefers-reduced-motion`, or missing/blank fields in the reference are permitted ONLY after explaining every significant deviation and receiving explicit user approval.
- Never edit or delete `docs/GENXERAAI_UI_Components_Master.txt`.

### Component Index (`docs/GENXERAAI_UI_Components_Master.txt`)

| # | Component | Lines | Subsections (`JS` / `CSS` / `Use` / `Cfg` / `Src` / `Prompt`) | Variant | External Deps (outside `react`) | Notes / Known Reference Gaps |
| :- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | Flip Card (`FlipCard`) | L20–L1369 | L27 / L301 / L427 / L433 / L468 / L869 | JS + CSS | `motion` (not installed) | `### 3. USAGE` has `[PASTE CODE HERE]`; `### 6` has `undefined.css` & `<undefined />`; uses CSS `light-dark()`; no `Intended Website Usage` block |
| 02 | Jelly Radio (`JellyRadio`) | L1370–L2569 | L1377 / L1601 / L1724 / L1756 / L1788 / L2133 | JS + CSS | `motion` (not installed) | `### 3. USAGE` L1747–L1751 has malformed JSX (fixed in `### 4`); uses CSS `light-dark()`; no `Intended Website Usage` block |
| 03 | Call Chip (`CallChip`) | L2570–L3918 | L2577 / L2778 / L2983 / L3005 / L3028 / L3433 | JS + CSS | `@hugeicons/react`, `@hugeicons/core-free-icons` (not installed) | Uses Web Animations API shake + `light-dark()`; no `Intended Website Usage` block |
| 04 | SlideCommit (`SlideCommit`) | L3919–L5844 | L3926 / L4317 / L4523 / L4549 / L4572 / L5168 | JS + CSS | `motion`, `@hugeicons/react`, `@hugeicons/core-free-icons` (not installed) | Sample props say `"Slide to pay"` / `"Paid"` / `api.pay()` — NEVER wire to real payments or mark Paid without approval; `### 3. USAGE` cites nonexistent `outcome`/`latency` props; uses `light-dark()`; no `Intended Website Usage` block |
| 05 | Specular Button (`SpecularButton`) | L5845–L7611 | L5852 / L6310 / L6394 / L6418 / L6442 / L6984 | JS + CSS | None listed (uses WebGL2) | Canvas overflows `-24px` (`overflow: hidden` clips glow); global `pointermove` listener; `### 6` omits `### Dependencies:`; no `Intended Website Usage` block |
| 06 | Staggered Menu (`StaggeredMenu`) | L7612–L10215 | L7619 / L8070 / L8433 / L8467 / L8501 / L9315 | JS + CSS | `gsap` (already installed) | Missing `prefers-reduced-motion`, `Escape` close, and `inert` on closed panel; uses `<a>` not `<Link>`; default white panel, purple `#5227FF`/`#B497CF`, and nonexistent `/src/assets/logos/reactbits-gh-white.svg`; no `Intended Website Usage` block |
| 07 | Tilted Card (`TiltedCard`, `TiltedCardLayer`) | L10216–L12581 | L10223 / L10788 / L10961 / L10983 / L11005 / L11743 | JS + CSS | None listed | Intended: internship cards, career course cards, final-year project showcases; `backContent` lacks `inert`; global `pointermove` & `deviceorientation`; sample Unsplash URL |
| 08 | Chroma Grid (`ChromaGrid`) | L12582–L14222 | L12589 / L12874 / L13086 / L13124 / L13145 / L13642 | JS + CSS | None listed | Intended: tech showcases, internship domains, partner orgs (no fake partners), project categories; `### 3. USAGE` duplicates `columns`/`radius` props; links force `target="_blank"`; sample Unsplash URLs |
| 09 | Lanyard (`Lanyard`) | L14223–L18277 | L14230 / L15528 / L15543 / L15568 / L15575 / L16888 | JS + CSS | `three` (already installed; WebGL) | `Official Contact Information` fields at L18262–L18270 are blank — verify against `genxeraai-business-rules` before populating; canvas is `aria-hidden` with no keyboard fallback |
| 10 | Fold Send (`FoldSend`) | L18278–L19631 | L18285 / L18595 / L18687 / L18713 / L18739 / L19141 | JS + CSS | `motion` (not installed) | `### 6` has `undefined.css` & `<undefined />`; uses CSS `light-dark()`; intended: contact form submission, WhatsApp handoff, inquiry confirmation, message-sent feedback |
| 11 | Folder Float (`FolderFloat`) | L19632–L22089 | L19639 / L20083 / L20401 / L20432 / L20463 / L21225 | JS + CSS | `matter-js` (not installed) | `### 6` has `undefined.css` & `<undefined />`; uses CSS `light-dark()`; check `spread={180}` mobile overflow; intended: course resources, learning materials, project docs, downloadable resources |
| 12 | Liquid Drag (`LiquidDrag`) | L22090–L24450 | L22097 / L22720 / L22828 / L22860 / L22892 / L23623 | JS + CSS | None listed (uses WebGL2) | Intended: interactive domain explorer, visual showcase, drag-based interaction; uses `container-type: size; aspect-ratio: 1.9;`; sample Apple items & external `reactbits.dev` URLs |

Also note: all 12 sections have blank `**GitHub URL (if available):**` fields and `[WRITE HERE]` placeholders under `**Additional Notes / Customisation Ideas:**`. Do NOT install missing packages (`motion`, `@hugeicons/react`, `@hugeicons/core-free-icons`, `matter-js`) without user approval during Step 4/5.

### Strict One-At-A-Time Implementation Workflow

Implement **ONLY ONE** component at a time. Never batch multiple components together or automatically start the next component. For every component:

1. Read its complete section in `docs/GENXERAAI_UI_Components_Master.txt`.
2. Inspect the existing website and identify the most appropriate location for that component.
3. Explain how it will fit into the existing design, typography, colors, spacing, and functionality.
4. Identify required dependencies, affected files, potential CSS/JS/WebGL/a11y conflicts, and any planned adaptations from the reference source.
5. **STOP and wait for explicit user approval before implementing.**
6. Implement only that single approved component.
7. Run appropriate verification checks (`npx tsc --noEmit`, `npm run build`, and lint/tests where available).
8. Inspect the result and verify functionality, responsiveness (desktop/tablet/mobile), keyboard accessibility, and `prefers-reduced-motion`. Be honest if live browser verification is unavailable.
9. Report all changed/created files, implementation details, deviations from reference, verification results, and any remaining issues (including feature-branch / preview verification status when requested).
10. **STOP and wait for explicit user approval before moving to the next component.**

### Project Safeguards

- Stay within the existing GENXERAAI Next.js App Router + React + TypeScript + Tailwind CSS v4 architecture.
- Preserve established GENXERAAI brand identity, approved contacts, address, and pricing per `.agents/skills/genxeraai-business-rules/SKILL.md`.
- Preserve existing registration (`/register`, `/api/register`), Google Sheets integration, admin dashboard (`/admin`), student verification (`/api/verify-student`, `/api/verify`), and demo QR payment isolation.
- Never initiate real payment processing, expose credentials/secrets, or mark a payment `Paid` from a client-side interaction.
- Keep the demo QR explicitly non-scannable and non-payment.
- Respect `prefers-reduced-motion`, keyboard navigation, focus states, and responsive layouts; avoid unnecessary dependencies and unrelated refactoring.
- Do not modify production deployment settings or the trainer's original repository.

<!-- END:genxeraai-ui-components-rule -->
