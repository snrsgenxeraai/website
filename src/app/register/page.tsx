import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RegistrationForm } from "@/components/forms/RegistrationForm";
import { APPROVED_PRICING } from "@/lib/constants/brand";

export const metadata: Metadata = {
  title: "Internship Registration",
  description:
    "Register for S.N.R.S. GenXEraAI internship programs with automated Registration ID generation and college verification sync.",
};

export default function RegisterPage() {
  return (
    <div id="top" className="min-h-screen bg-canvas text-ink-primary">
      <Navbar />
      <main className="hero-mesh px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mx-auto w-full max-w-3xl">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-ink-secondary transition-colors hover:text-accent-cyan"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>

            <div className="mt-6">
              <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl">
                Official Internship Registration
              </h1>
              <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                Complete your details below to receive a unique Registration ID
                linked to the S.N.R.S. GenXEraAI internship registry. Approved
                internship fee:{" "}
                <span className="font-semibold tabular-nums text-ink-primary">
                  {APPROVED_PRICING.internship.offerFormatted}
                </span>{" "}
                <span className="tabular-nums text-ink-muted line-through">
                  {APPROVED_PRICING.internship.originalFormatted}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="mt-8">
            <Suspense
              fallback={
                <div className="themed-card mx-auto w-full max-w-3xl rounded-2xl p-6 text-sm text-ink-secondary sm:p-8">
                  Loading registration form...
                </div>
              }
            >
              <RegistrationForm />
            </Suspense>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
