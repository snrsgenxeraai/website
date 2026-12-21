import Link from "next/link";
import { MapPin, Phone, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/constants/brand";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-canvas-deep">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-5">
            <Link
              href="/"
              className="inline-block font-display text-xl font-bold tracking-[-0.03em] text-ink-primary"
            >
              GENXERA<span className="text-accent-cyan">AI</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
              {BRAND.tagline} Practical AI, software engineering, cloud, and
              hardware programs designed for real project execution.
            </p>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
            >
              Instagram
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-ink-primary">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link href="/#pathways" className="transition-colors hover:text-accent-cyan">
                  Learning Pathways
                </Link>
              </li>
              <li>
                <Link href="/#internships" className="transition-colors hover:text-accent-cyan">
                  12 Internship Tracks
                </Link>
              </li>
              <li>
                <Link href="/#courses" className="transition-colors hover:text-accent-cyan">
                  Career Courses
                </Link>
              </li>
              <li>
                <Link href="/#workshops" className="transition-colors hover:text-accent-cyan">
                  Free Workshops
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition-colors hover:text-accent-cyan">
                  Internship Registration
                </Link>
              </li>
              <li>
                <Link href="/verify" className="transition-colors hover:text-accent-cyan">
                  College Verification
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-accent-cyan">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Contacts & Address */}
          <div className="space-y-4 md:col-span-4">
            <h3 className="text-sm font-semibold text-ink-primary">
              Official Contact Details
            </h3>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              {BRAND.contacts.map((contact) => (
                <li key={contact.phone} className="flex items-start gap-2.5">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-ink-primary">{contact.name}</p>
                    <a
                      href={contact.href}
                      className="tabular-nums text-ink-secondary transition-colors hover:text-accent-cyan"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex items-start gap-2.5 pt-1 text-sm text-ink-secondary">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                aria-hidden="true"
              />
              <address className="not-italic leading-relaxed">
                {BRAND.address.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-8 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>© {year} {BRAND.name}. All rights reserved.</p>
          <p>Sharan Residency, Kistareddypet, Beeramguda, Hyderabad - 502319</p>
        </div>
      </div>
    </footer>
  );
}
