"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle, X } from "lucide-react";
import { BRAND } from "@/lib/constants/brand";
import { cn } from "@/lib/utils";

const QUICK_OPTIONS = [
  {
    label: "Internship Information",
    message:
      "Hello GENXERAAI Team, I would like more information about your internship tracks, syllabus, and upcoming batches.",
  },
  {
    label: "Course Information",
    message:
      "Hello GENXERAAI Team, I would like more information about your courses (Generative AI, Java, Python Full Stack, and C Programming).",
  },
  {
    label: "Internship Registration",
    message:
      "Hello GENXERAAI Team, I would like to register for an internship program. Please share the registration steps.",
  },
  {
    label: "Course Registration",
    message:
      "Hello GENXERAAI Team, I would like to register for a course. Please share the registration steps.",
  },
  {
    label: "Final Year Projects",
    message:
      "Hello GENXERAAI Team, I am interested in discussing a final year project. Please contact me to discuss the requirements and available options.",
  },
  {
    label: "Talk to Our Team",
    message:
      "Hello GENXERAAI Team, I would like to speak with your team regarding programs and guidance.",
  },
] as const;

export function WhatsAppAssistant() {
  const [open, setOpen] = useState(false);
  const [contactIdx, setContactIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const activeContact = BRAND.contacts[contactIdx] ?? BRAND.contacts[0];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp contact assistant"
          className="w-[min(90vw,21rem)] overflow-hidden rounded-2xl border border-[var(--border-default)] bg-surface-1 text-ink-primary shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3 bg-[#15803d] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold leading-tight">
                  GENXERAAI WhatsApp
                </p>
                <p className="text-[11px] text-white/85">
                  Official redirect assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp assistant"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/15"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-4">
            <div className="rounded-xl bg-surface-2 px-3.5 py-3 text-sm leading-relaxed text-ink-primary">
              Hello! Welcome to GENXERAAI. How can we help you today?
            </div>

            {/* Contact Selector */}
            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Choose WhatsApp contact">
              {BRAND.contacts.map((c, idx) => (
                <button
                  key={c.phone}
                  type="button"
                  onClick={() => setContactIdx(idx)}
                  aria-pressed={contactIdx === idx}
                  className={cn(
                    "rounded-lg border px-2.5 py-2 text-left text-[11px] transition-colors",
                    contactIdx === idx
                      ? "border-[var(--border-strong)] bg-[var(--accent-cyan-bg)] text-ink-primary"
                      : "border-[var(--border-subtle)] bg-input-surface text-ink-secondary hover:border-[var(--border-default)]"
                  )}
                >
                  <span className="block truncate font-semibold">
                    {c.name.split(" ")[0] === "S." ? "S. Prasanna" : "Ravi Mahesh"}
                  </span>
                  <span className="block tabular-nums text-ink-muted">
                    {c.phone}
                  </span>
                </button>
              ))}
            </div>

            {/* 6 Quick Options */}
            <div className="flex flex-col gap-1.5">
              {QUICK_OPTIONS.map((opt) => {
                const href = `${activeContact.waBase}?text=${encodeURIComponent(
                  opt.message
                )}`;
                return (
                  <a
                    key={opt.label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[38px] items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-input-surface px-3 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--accent-cyan-bg)]"
                  >
                    <span>{opt.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-accent-cyan"
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>

            <p className="text-[11px] leading-snug text-ink-muted">
              This is a WhatsApp redirect assistant (not a live AI chatbot).
              Selecting an option opens WhatsApp with a pre-filled message for{" "}
              {activeContact.name}; press Send to message our team.
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          open
            ? "Close WhatsApp redirect assistant"
            : "Open WhatsApp redirect assistant"
        }
        className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#16a34a] text-white shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7 fill-current"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm0 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.188 8.188 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24zm-3.21 3.68c-.18 0-.42.07-.6.27-.18.2-.76.74-.76 1.81s.78 2.1 1.01 2.25c.11.15 1.48 2.44 3.75 3.37 1.89.77 2.28.62 2.69.58.41-.04 1.34-.55 1.53-1.08.19-.53.19-.98.13-1.08-.06-.09-.22-.15-.49-.29-.27-.14-1.55-.77-1.79-.86-.24-.09-.41-.14-.59.13-.17.27-.68.86-.83 1.03-.15.18-.3.2-.57.06-.27-.14-1.13-.42-2.16-1.33-.8-.71-1.34-1.59-1.5-1.86-.15-.27-.02-.41.12-.55.12-.12.27-.31.41-.47.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.47-.07-.14-.59-1.43-.82-1.97-.21-.53-.43-.45-.6-.46h-.45z" />
          </svg>
        )}
      </button>
    </div>
  );
}
