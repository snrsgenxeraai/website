import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VerificationPortal } from "@/components/forms/VerificationPortal";

export const metadata: Metadata = {
  title: "College Verification",
  description:
    "Official S.N.R.S. GenXEraAI portal for college TPOs and placement coordinators to verify student internship registrations using college name and roll number.",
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
              S.N.R.S. GenXEraAI
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl">
              College Registration Verification
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              For Training &amp; Placement Officers (TPOs) and placement
              coordinators to confirm a student&apos;s internship registration
              status directly against our company registry.
            </p>
          </div>

          <div className="mt-8">
            <VerificationPortal />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
