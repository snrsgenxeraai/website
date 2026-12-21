"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND } from "@/lib/constants/brand";
import {
  COURSE_PROGRAMS,
  INTERNSHIP_TRACKS,
  WORKSHOP_PROGRAMS,
} from "@/lib/constants/programs";

export function ContactSection() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [program, setProgram] = useState("");
  const [recipientIdx, setRecipientIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatus(null);

    const trimmedName = fullName.trim();
    const cleanedPhone = phone.replace(/[\s-]/g, "");

    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^(?:\+?91)?[6-9]\d{9}$/.test(cleanedPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!program) {
      setError("Please select the program you are interested in.");
      return;
    }

    const contact = BRAND.contacts[recipientIdx] ?? BRAND.contacts[0];
    const message = [
      `Hi ${contact.name} (GENXERAAI),`,
      `I would like to enquire about: ${program}.`,
      `Name: ${trimmedName}`,
      `Phone: ${cleanedPhone}`,
    ].join("\n");

    const url = `https://wa.me/91${contact.phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus(
      `Opening WhatsApp message to ${contact.name} (${contact.phone}) for ${program}.`
    );
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[var(--border-subtle)] bg-canvas py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Direct Official Contact Details */}
          <div data-reveal className="space-y-8 lg:col-span-5">
            <div>
              <h2
                id="contact-heading"
                className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl"
              >
                Speak with Admissions
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                Reach out directly to confirm batch dates, syllabus questions,
                or offline capstone guidance at our Hyderabad location.
              </p>
            </div>

            <div className="space-y-4">
              {BRAND.contacts.map((contact) => (
                <div
                  key={contact.phone}
                  className="rounded-xl border border-[var(--border-subtle)] bg-surface-1 p-5"
                >
                  <p className="font-display text-lg font-medium text-ink-primary">
                    {contact.name}
                  </p>
                  <p className="mt-1 tabular-nums text-sm text-ink-secondary">
                    {contact.display}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <a
                      href={contact.href}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3.5 text-sm font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] hover:bg-surface-2"
                    >
                      <Phone className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                      Call
                    </a>
                    <a
                      href={contact.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent-cyan-bg)] px-3.5 text-sm font-medium text-accent-cyan transition-colors hover:text-accent-cyan-soft"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 text-sm text-ink-secondary">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-accent-cyan"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-ink-primary">Office Address</p>
                <address className="mt-1 not-italic leading-relaxed text-ink-secondary">
                  {BRAND.address.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
            </div>
          </div>

          {/* Right Column: High-contrast Operate-mode WhatsApp Inquiry Composer */}
          <div
            data-reveal
            className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 sm:p-8 lg:col-span-7"
          >
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
              Start an Enrollment Enquiry
            </h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Submit below to open a pre-filled WhatsApp enquiry, or use the{" "}
              <Link
                href="/register"
                className="font-medium text-accent-cyan underline-offset-4 hover:underline"
              >
                Official Internship Registration Form
              </Link>{" "}
              to receive a Registration ID synchronized with our database.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="mb-1.5 block text-sm font-medium text-ink-primary"
                  >
                    Full Name
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-[#070C17] px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="enquiry-phone"
                    className="mb-1.5 block text-sm font-medium text-ink-primary"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-[#070C17] px-3.5 text-base tabular-nums text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="enquiry-program"
                  className="mb-1.5 block text-sm font-medium text-ink-primary"
                >
                  Select Program
                </label>
                <select
                  id="enquiry-program"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-[#070C17] px-3.5 text-base text-ink-primary focus:border-accent-cyan focus:outline-none"
                  required
                >
                  <option value="">Choose an internship, course, or workshop</option>
                  <optgroup label="Career Courses (₹9,999 Offer · ₹15,000 Original)">
                    {COURSE_PROGRAMS.map((c) => (
                      <option key={c.slug} value={`${c.title} Course (${c.offerFee})`}>
                        {c.title} — {c.offerFee}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="12 Internship Tracks (₹2,000 Offer · ₹4,000 Original)">
                    {INTERNSHIP_TRACKS.map((t) => (
                      <option key={t.slug} value={`${t.title} (${t.offerFee})`}>
                        {t.title} — {t.offerFee}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Community Workshops (Free / ₹0)">
                    {WORKSHOP_PROGRAMS.map((w) => (
                      <option key={w.slug} value={`Workshop: ${w.title} (Free)`}>
                        {w.title} — Free
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-medium text-ink-primary">
                  Message Contact
                </legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {BRAND.contacts.map((contact, idx) => (
                    <label
                      key={contact.phone}
                      className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 text-sm transition-colors ${
                        recipientIdx === idx
                          ? "border-[var(--border-strong)] bg-[var(--accent-cyan-bg)] text-ink-primary"
                          : "border-[var(--border-subtle)] bg-[#070C17] text-ink-secondary hover:border-[var(--border-default)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="recipient"
                        checked={recipientIdx === idx}
                        onChange={() => setRecipientIdx(idx)}
                        className="accent-cyan-400"
                      />
                      <span>
                        <span className="font-medium">{contact.name}</span>{" "}
                        <span className="tabular-nums text-xs text-ink-muted">
                          ({contact.phone})
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-[var(--status-error-bg)] px-3.5 py-2.5 text-sm text-[var(--status-error)]"
                >
                  {error}
                </p>
              )}

              {status && (
                <p
                  role="status"
                  aria-live="polite"
                  className="rounded-lg bg-[var(--status-success-bg)] px-3.5 py-2.5 text-sm text-[var(--status-success)]"
                >
                  {status}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white transition-all hover:bg-accent-blue-hover hover:shadow-[0_0_24px_var(--accent-blue-glow)] sm:w-auto"
              >
                Continue to WhatsApp
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
