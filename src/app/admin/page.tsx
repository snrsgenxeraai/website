import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Authorized S.N.R.S. GenXEraAI registration management console.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div id="top" className="min-h-screen bg-canvas text-ink-primary">
      <Navbar />
      <main className="px-4 pb-28 pt-24 sm:px-6 sm:pb-24 sm:pt-32 lg:px-8">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-8">
            <p className="font-mono text-xs font-medium tracking-[0.1em] text-accent-cyan uppercase">
              S.N.R.S. GenXEraAI · Internal Operations
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink-primary sm:text-4xl">
              Internship Registration Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Review submissions, synchronize approvals and payments with Google
              Sheets, and export authorized CSV / Excel reports.
            </p>
          </div>
          <AdminDashboard />
        </div>
      </main>
      <Footer />
    </div>
  );
}
