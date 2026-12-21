---
name: genxeraai-business-rules
description: >
  Permanent project instructions, official contact details, company address, and
  mandatory business, branding, compliance, and security rules for GENXERAAI.
  Activate this skill whenever creating, editing, reviewing, or auditing any
  GENXERAAI website page, copy, pricing, course/internship listing, registration
  flow, payment flow, certificate record, admin dashboard, or backend code.
---

# GENXERAAI – Permanent Business & Project Rules

Follow these permanent instructions across every page, component, API route,
database schema, email template, and generated document in the GENXERAAI project.

## Company Identity

**COMPANY NAME:**
GENXERAAI

## Official Contact Details

- **Ravi Mahesh Babu** – `9392352608`
- **S. Prasanna Rahul** – `9392643272`

## Official Address

```text
Sharan Residency,
Praneeth Colony,
Kistareddypet,
Beeramguda,
Hyderabad - 502319
```

## Mandatory Business Rules

1. **Never change approved company pricing.** Only use pricing explicitly approved by GENXERAAI leadership:
   - **Internships:** `₹4,000` original → `₹1,999` offer (`50% OFF`)
   - **Courses:** `₹15,000` original → `₹9,999` offer (`33% OFF`)
   - **Final Year Projects:** No displayed price (use "Contact Our Team" WhatsApp CTA).
   Never invent discounts, offers, or modified fees.
2. **Never change contact numbers.** Always display `9392352608` (Ravi Mahesh Babu) and `9392643272` (S. Prasanna Rahul) accurately.
3. **Never change the company address.** Always preserve the exact address above.
4. **Never invent AICTE approvals or affiliations.** Do not claim government, university, AICTE, ISO, or corporate partnerships/approvals unless explicitly verified and provided by the user.
5. **Never create fake student testimonials.** Do not generate placeholder quotes, fabricated reviewer names, or fictional ratings presented as real students.
6. **Never fabricate student statistics.** Do not invent enrollment counts, placement percentages, alumni totals, or partner counts.
7. **Protect student registration information.** Enforce strict authentication, Row Level Security (RLS), server-side validation, least-privilege admin access, and safe CSV/Excel export handling so student PII is never exposed publicly.
8. **Follow the approved GENXERAAI branding.** Use consistent naming (`GENXERAAI`), approved palette, typography, and tone across the site.
9. **Maintain consistency across all website pages.** Shared header, footer, contact details, address, navigation, metadata, and visual tokens must remain consistent across every route.
10. **Never expose private database or payment credentials.** Never commit or expose service-role keys, payment secret keys, webhook secrets, or database passwords in client-side code, logs, or version control. Always use server-only environment variables (never `NEXT_PUBLIC_` for secrets).

## Verification Checklist Before Shipping Any Change

- [ ] Contact numbers match `9392352608` and `9392643272` verbatim.
- [ ] Address matches `Sharan Residency, Praneeth Colony, Kistareddypet, Beeramguda, Hyderabad - 502319` verbatim.
- [ ] Zero unapproved pricing edits, fabricated stats, fake testimonials, or unverified affiliations/approvals.
- [ ] Zero private credentials or student PII exposed in client bundles or public endpoints.
- [ ] Consistent GENXERAAI branding and layout across all affected pages.
