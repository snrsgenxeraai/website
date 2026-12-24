import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VerifyStudentForm } from "@/components/forms/VerifyStudentForm";

export const metadata: Metadata = {
  title: "Verify Internship Registration",
  description:
    "Public GENXERAAI portal to verify a student's internship registration status and milestone timeline using college name and student roll number.",
};

export default function VerifyPage() {
  return (
    <div id="top" className="min-h-screen bg-canvas text-ink-primary">
      <Navbar />
      <main className="hero-mesh px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-ink-secondary transition-colors hover:text-accent-cyan"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>

          <div className="mt-6">
            <p className="font-mono text-xs font-medium tracking-[0.1em] text-accent-cyan uppercase">
              GENXERAAI · Public Verification
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl">
              Verify Student
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              Enter a student&apos;s college name and roll number to check
              GENXERAAI internship registration status and available milestone
              timeline. Payment details, phone numbers, and email addresses are
              never displayed publicly.
            </p>
          </div>

          <div className="mt-8">
            <VerifyStudentForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
