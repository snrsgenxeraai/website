"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  History,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import { AdminAccountsPanel } from "@/components/admin/AdminAccountsPanel";
import { CompanyAuditPanel } from "@/components/admin/CompanyAuditPanel";
import {
  isAllowedStatusTransition,
  PAYMENT_STATUSES,
  REGISTRATION_STATUSES,
  type PaymentStatus,
  type RegistrationRecord,
  type RegistrationStatus,
} from "@/lib/registration/validation";

interface SummaryData {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  paid: number;
  byCollege: { collegeName: string; count: number }[];
  byDomain: { internshipDomain: string; count: number }[];
}

interface SyncInfo {
  flushedFromQueue: number;
  pendingQueueCount: number;
  fetchedAt: string;
}

export function AdminDashboard() {
  const [authLoading, setAuthLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>("");
  const [adminId, setAdminId] = useState<string>("");
  const [adminRole, setAdminRole] = useState<"super_admin" | "admin">("admin");
  const [activeTab, setActiveTab] = useState<
    "registrations" | "accounts" | "audit"
  >("registrations");

  // Login form state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard data state
  const [records, setRecords] = useState<RegistrationRecord[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [syncInfo, setSyncInfo] = useState<SyncInfo | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [collegeFilter, setCollegeFilter] = useState("all");
  const [domainFilter, setDomainFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Detail modal + update busy
  const [selected, setSelected] = useState<RegistrationRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (selected) {
      if (!d.open) d.showModal();
    } else if (d.open) {
      d.close();
    }
  }, [selected]);

  const loadRegistrations = useCallback(async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const res = await fetch("/api/admin/registrations", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        records?: RegistrationRecord[];
        summary?: SummaryData;
        syncInfo?: SyncInfo;
      };
      if (!res.ok || !json.ok) {
        setDataError(json.error || "Failed to load registrations.");
        return;
      }
      setRecords(json.records || []);
      setSummary(json.summary || null);
      setSyncInfo(json.syncInfo || null);
      if (json.syncInfo && json.syncInfo.flushedFromQueue > 0) {
        setNotice(
          `Synchronized ${json.syncInfo.flushedFromQueue} queued registration(s) to Google Sheets.`
        );
      }
    } catch {
      setDataError("Network error loading registrations.");
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const json = (await res.json()) as {
          configured?: boolean;
          authenticated?: boolean;
          adminId?: string;
          email?: string;
          role?: "super_admin" | "admin";
        };
        setConfigured(json.configured !== false);
        setAuthenticated(Boolean(json.authenticated));
        if (json.adminId) setAdminId(json.adminId);
        if (json.email) setAdminEmail(json.email);
        if (json.role) setAdminRole(json.role);
        if (json.authenticated) {
          await loadRegistrations();
        }
      } catch {
        setLoginError("Unable to verify administrator session.");
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [loadRegistrations]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        adminId?: string;
        email?: string;
        role?: "super_admin" | "admin";
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setLoginError(json.error || "Sign-in failed.");
        return;
      }
      setAuthenticated(true);
      if (json.adminId) setAdminId(json.adminId);
      setAdminEmail(json.email || emailInput);
      setAdminRole(json.role === "super_admin" ? "super_admin" : "admin");
      setActiveTab("registrations");
      setPasswordInput("");
      await loadRegistrations();
    } catch {
      setLoginError("Network error during sign-in.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setRecords([]);
    setSummary(null);
    setSelected(null);
  };

  const handleUpdate = async (
    registrationId: string,
    updates: {
      paymentStatus?: PaymentStatus;
      registrationStatus?: RegistrationStatus;
    }
  ) => {
    setUpdatingId(registrationId);
    setDataError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/registrations/${encodeURIComponent(registrationId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        }
      );
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        record?: RegistrationRecord;
        deduplicated?: boolean;
        syncWarning?: string;
        auditWarning?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.record) {
        setDataError(
          json.error ||
            json.auditWarning ||
            "Failed to update registration."
        );
        return;
      }
      if (json.syncWarning || json.auditWarning) {
        setDataError(
          [json.syncWarning, json.auditWarning].filter(Boolean).join(" ")
        );
      } else if (json.deduplicated) {
        setNotice(`No changes needed for ${registrationId} (already up to date).`);
      } else {
        setNotice(`Updated ${registrationId} and synchronized with Google Sheets.`);
      }
      if (selected?.registrationId === registrationId) {
        setSelected(json.record);
      }
      await loadRegistrations();
    } catch {
      setDataError("Network error updating registration.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleResync = async (registrationId: string) => {
    setUpdatingId(registrationId);
    setDataError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/registrations/${encodeURIComponent(registrationId)}/sync`,
        { method: "POST" }
      );
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        record?: RegistrationRecord;
        auditWarning?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.record) {
        setDataError(json.error || "Verification synchronization retry failed.");
        return;
      }
      if (json.auditWarning) {
        setDataError(json.auditWarning);
      } else {
        setNotice(`Verification sync completed for ${registrationId}.`);
      }
      if (selected?.registrationId === registrationId) {
        setSelected(json.record);
      }
      await loadRegistrations();
    } catch {
      setDataError("Network error retrying verification synchronization.");
    } finally {
      setUpdatingId(null);
    }
  };

  const collegeOptions = useMemo(() => {
    const s = new Set(records.map((r) => r.collegeName));
    return Array.from(s).sort();
  }, [records]);

  const domainOptions = useMemo(() => {
    const s = new Set(records.map((r) => r.internshipDomain));
    return Array.from(s).sort();
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (
        q &&
        !r.studentName.toLowerCase().includes(q) &&
        !r.rollNumber.toLowerCase().includes(q) &&
        !r.registrationId.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (collegeFilter !== "all" && r.collegeName !== collegeFilter) return false;
      if (domainFilter !== "all" && r.internshipDomain !== domainFilter) return false;
      if (paymentFilter !== "all" && r.paymentStatus !== paymentFilter) return false;
      if (statusFilter !== "all" && r.registrationStatus !== statusFilter) return false;
      return true;
    });
  }, [collegeFilter, domainFilter, paymentFilter, records, search, statusFilter]);

  if (authLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-surface-1">
        <Loader2 className="h-6 w-6 animate-spin text-accent-cyan" aria-hidden="true" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="themed-card mx-auto max-w-md rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-accent-cyan">
          <Lock className="h-5 w-5" aria-hidden="true" />
          <span className="font-mono text-xs font-medium uppercase tracking-[0.08em]">
            Restricted Access
          </span>
        </div>
        <h2 className="mt-3 font-display text-2xl font-semibold text-ink-primary">
          Company Admin Sign In
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Authorized S.N.R.S. GenXEraAI administrators only.
        </p>

        {!configured && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-[var(--status-warning-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--status-warning)]"
          >
            Admin authentication is not yet configured on the server. Set{" "}
            <code className="font-mono">ADMIN_EMAIL</code>,{" "}
            <code className="font-mono">ADMIN_PASSWORD_HASH</code> (or{" "}
            <code className="font-mono">ADMIN_PASSWORD</code>), and{" "}
            <code className="font-mono">ADMIN_SESSION_SECRET</code> in your
            server environment variables.
          </p>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
              className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary focus:border-accent-cyan focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
              className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary focus:border-accent-cyan focus:outline-none"
            />
          </div>

          {loginError && (
            <p
              role="alert"
              className="rounded-lg bg-[var(--status-error-bg)] px-3.5 py-2.5 text-sm text-[var(--status-error)]"
            >
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loginBusy}
            className="specular-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-blue px-5 text-base font-medium text-white hover:bg-accent-blue-hover disabled:opacity-60"
          >
            {loginBusy && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Admin Top Bar */}
      <div className="themed-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-ink-muted">Signed in as</p>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-sm font-medium text-ink-primary">
              {adminEmail}
            </p>
            <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-cyan-bg)] px-2 py-0.5 font-mono text-[11px] font-medium text-accent-cyan">
              <Shield className="h-3 w-3" aria-hidden="true" />
              {adminRole === "super_admin" ? "Super Admin" : "Standard Admin"}
            </span>
          </div>
          {syncInfo && (
            <p className="mt-1 text-xs text-ink-muted">
              Last synced: {new Date(syncInfo.fetchedAt).toLocaleString("en-IN")}
              {syncInfo.pendingQueueCount > 0
                ? ` · ${syncInfo.pendingQueueCount} queued for retry`
                : " · All records synced"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={loadRegistrations}
            disabled={dataLoading}
            className="specular-btn-ghost inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3.5 text-sm font-medium text-ink-primary disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${dataLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh &amp; Sync
          </button>
          <a
            href="/api/admin/export?format=csv"
            className="specular-btn-ghost inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3.5 text-sm font-medium text-ink-primary"
          >
            <Download className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
            Export CSV
          </a>
          <a
            href="/api/admin/export?format=xlsx"
            className="specular-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent-blue px-3.5 text-sm font-medium text-white hover:bg-accent-blue-hover"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Excel
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="specular-btn-ghost inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Administrator views"
        className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "registrations"}
          onClick={() => setActiveTab("registrations")}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors ${
            activeTab === "registrations"
              ? "bg-accent-blue text-white"
              : "border border-[var(--border-default)] text-ink-secondary hover:text-ink-primary"
          }`}
        >
          Registrations
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "audit"}
          onClick={() => setActiveTab("audit")}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors ${
            activeTab === "audit"
              ? "bg-accent-blue text-white"
              : "border border-[var(--border-default)] text-ink-secondary hover:text-ink-primary"
          }`}
        >
          <History className="h-4 w-4" aria-hidden="true" />
          Activity History
        </button>
        {adminRole === "super_admin" && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "accounts"}
            onClick={() => setActiveTab("accounts")}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors ${
              activeTab === "accounts"
                ? "bg-accent-blue text-white"
                : "border border-[var(--border-default)] text-ink-secondary hover:text-ink-primary"
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            Admin Accounts
          </button>
        )}
      </div>

      {activeTab === "accounts" && adminRole === "super_admin" ? (
        <AdminAccountsPanel
          currentAdminId={adminId}
          onUnauthorized={() => setAuthenticated(false)}
        />
      ) : activeTab === "audit" ? (
        <CompanyAuditPanel
          role={adminRole}
          adminId={adminId}
          onUnauthorized={() => setAuthenticated(false)}
        />
      ) : (
        <>

      {dataError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--status-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{dataError}</span>
        </div>
      )}

      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl bg-[var(--status-success-bg)] px-4 py-3 text-sm text-[var(--status-success)]"
        >
          {notice}
        </p>
      )}

      {/* KPI Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="themed-card rounded-xl p-5 tabular-nums">
            <p className="text-xs text-ink-muted">Total Registrations</p>
            <p className="mt-2 font-display text-3xl font-semibold text-ink-primary">
              {summary.total}
            </p>
          </div>
          <div className="themed-card rounded-xl p-5 tabular-nums">
            <p className="text-xs text-ink-muted">Pending Approval</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[var(--status-warning)]">
              {summary.pending}
            </p>
          </div>
          <div className="themed-card rounded-xl p-5 tabular-nums">
            <p className="text-xs text-ink-muted">Approved / Registered</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[var(--status-success)]">
              {summary.approved}
            </p>
          </div>
          <div className="themed-card rounded-xl p-5 tabular-nums">
            <p className="text-xs text-ink-muted">Paid</p>
            <p className="mt-2 font-display text-3xl font-semibold text-accent-cyan">
              {summary.paid}
            </p>
          </div>
        </div>
      )}

      {/* College-wise & Domain-wise Breakdowns */}
      {summary && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="themed-card rounded-xl p-5">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              College-Wise Student Counts
            </h3>
            {summary.byCollege.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">No registrations yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-sm">
                {summary.byCollege.map((row) => (
                  <li
                    key={row.collegeName}
                    className="flex items-center justify-between gap-4 py-2"
                  >
                    <span className="truncate text-ink-secondary">
                      {row.collegeName}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-ink-primary">
                      {row.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="themed-card rounded-xl p-5">
            <h3 className="font-display text-base font-semibold text-ink-primary">
              Domain-Wise Registration Counts
            </h3>
            {summary.byDomain.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">No registrations yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-sm">
                {summary.byDomain.map((row) => (
                  <li
                    key={row.internshipDomain}
                    className="flex items-center justify-between gap-4 py-2"
                  >
                    <span className="truncate text-ink-secondary">
                      {row.internshipDomain}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-ink-primary">
                      {row.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search by student name, roll number, or ID"
            placeholder="Name, roll no., or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-surface-1 pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by college"
          value={collegeFilter}
          onChange={(e) => setCollegeFilter(e.target.value)}
          className="h-11 rounded-lg border border-[var(--border-default)] bg-surface-1 px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
        >
          <option value="all">All Colleges</option>
          {collegeOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by internship domain"
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="h-11 rounded-lg border border-[var(--border-default)] bg-surface-1 px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
        >
          <option value="all">All Domains</option>
          {domainOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by payment status"
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="h-11 rounded-lg border border-[var(--border-default)] bg-surface-1 px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
        >
          <option value="all">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by registration status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-lg border border-[var(--border-default)] bg-surface-1 px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
        >
          <option value="all">All Registration Statuses</option>
          {REGISTRATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Registrations Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-surface-1">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-surface-2 text-xs font-medium text-ink-muted">
              <tr>
                <th className="px-4 py-3">Reg. ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">College</th>
                <th className="px-4 py-3">Domain</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-ink-muted"
                  >
                    {dataLoading
                      ? "Loading registrations from Google Sheets..."
                      : "No matching registration records found."}
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => {
                  const busy = updatingId === rec.registrationId;
                  return (
                    <tr
                      key={rec.registrationId}
                      className="transition-colors hover-tint"
                    >
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-accent-cyan">
                        {rec.registrationId}
                      </td>
                      <td className="px-4 py-3 font-medium text-ink-primary">
                        {rec.studentName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-ink-secondary">
                        {rec.rollNumber}
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-ink-secondary">
                        {rec.collegeName}
                      </td>
                      <td className="max-w-[180px] truncate px-4 py-3 text-ink-secondary">
                        {rec.internshipDomain}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Payment status for ${rec.studentName}`}
                          disabled={busy}
                          value={rec.paymentStatus}
                          onChange={(e) =>
                            handleUpdate(rec.registrationId, {
                              paymentStatus: e.target.value as PaymentStatus,
                            })
                          }
                          className="h-8 rounded-md border border-[var(--border-default)] bg-input-surface px-2 text-xs text-ink-primary focus:border-accent-cyan focus:outline-none disabled:opacity-50"
                        >
                          {PAYMENT_STATUSES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <select
                            aria-label={`Registration status for ${rec.studentName}`}
                            disabled={busy}
                            value={rec.registrationStatus}
                            onChange={(e) =>
                              handleUpdate(rec.registrationId, {
                                registrationStatus: e.target
                                  .value as RegistrationStatus,
                              })
                            }
                            className="h-8 rounded-md border border-[var(--border-default)] bg-input-surface px-2 text-xs text-ink-primary focus:border-accent-cyan focus:outline-none disabled:opacity-50"
                          >
                            {REGISTRATION_STATUSES.map((s) => (
                              <option
                                key={s}
                                value={s}
                                disabled={
                                  !isAllowedStatusTransition(
                                    rec.registrationStatus,
                                    s
                                  )
                                }
                              >
                                {s}
                              </option>
                            ))}
                          </select>
                          {rec.syncStatus && rec.syncStatus !== "N/A" && (
                            <div className="flex items-center gap-1.5">
                              <span
                                className={
                                  rec.syncStatus === "Synced"
                                    ? "text-[11px] font-medium text-[var(--status-success)]"
                                    : "text-[11px] font-medium text-[var(--status-warning)]"
                                }
                              >
                                {rec.syncStatus}
                              </span>
                              {rec.syncStatus.startsWith("Pending") && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleResync(rec.registrationId)}
                                  className="text-[11px] font-semibold text-accent-cyan underline hover:opacity-80 disabled:opacity-50"
                                >
                                  Retry
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(rec)}
                          className="specular-btn-ghost rounded-md border border-[var(--border-default)] px-2.5 py-1 text-xs font-medium text-ink-primary"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Registration Detail Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby="admin-detail-title"
        onCancel={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelected(null);
        }}
        className="m-auto max-h-[88vh] w-[min(92vw,38rem)] overflow-y-auto rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 text-ink-primary backdrop:bg-black/75 backdrop:backdrop-blur-sm sm:p-8"
      >
        {selected && (
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-accent-cyan">
                  {selected.registrationId}
                </p>
                <h3
                  id="admin-detail-title"
                  className="mt-1 font-display text-2xl font-semibold text-ink-primary"
                >
                  {selected.studentName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close registration details"
                className="specular-btn-ghost inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-default)] text-ink-secondary hover:text-ink-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-surface-2 p-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-muted">Roll Number</dt>
                <dd className="mt-0.5 font-mono">{selected.rollNumber}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Department</dt>
                <dd className="mt-0.5">{selected.department}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-ink-muted">College Name</dt>
                <dd className="mt-0.5">{selected.collegeName}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Academic Year</dt>
                <dd className="mt-0.5">{selected.academicYear}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Internship Domain</dt>
                <dd className="mt-0.5">{selected.internshipDomain}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Email Address</dt>
                <dd className="mt-0.5 break-all">{selected.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Mobile Number</dt>
                <dd className="mt-0.5 tabular-nums">{selected.mobile}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Registration Date</dt>
                <dd className="mt-0.5 tabular-nums">
                  {selected.registrationDate
                    ? new Date(selected.registrationDate).toLocaleString("en-IN")
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Verification Sync</dt>
                <dd className="mt-0.5 font-medium">
                  {selected.syncStatus || "N/A"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Reviewed By</dt>
                <dd className="mt-0.5 break-all">
                  {selected.reviewedBy || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Reviewed At</dt>
                <dd className="mt-0.5 tabular-nums">
                  {selected.reviewedAt
                    ? new Date(selected.reviewedAt).toLocaleString("en-IN")
                    : "—"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {(selected.registrationStatus === "Pending" ||
                selected.registrationStatus === "Registered") && (
                <>
                  <button
                    type="button"
                    disabled={updatingId === selected.registrationId}
                    onClick={() =>
                      handleUpdate(selected.registrationId, {
                        registrationStatus: "Approved",
                      })
                    }
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-[var(--status-success-bg)] px-4 text-sm font-medium text-[var(--status-success)] hover:opacity-90 disabled:opacity-50"
                  >
                    Approve Registration
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === selected.registrationId}
                    onClick={() =>
                      handleUpdate(selected.registrationId, {
                        registrationStatus: "Rejected",
                      })
                    }
                    className="inline-flex min-h-[40px] items-center rounded-lg bg-[var(--status-error-bg)] px-4 text-sm font-medium text-[var(--status-error)] hover:opacity-90 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </>
              )}
              {selected.registrationStatus === "Approved" && (
                <button
                  type="button"
                  disabled={updatingId === selected.registrationId}
                  onClick={() =>
                    handleUpdate(selected.registrationId, {
                      registrationStatus: "Rejected",
                    })
                  }
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[var(--status-error-bg)] px-4 text-sm font-medium text-[var(--status-error)] hover:opacity-90 disabled:opacity-50"
                >
                  Revoke Approval
                </button>
              )}
              {selected.registrationStatus === "Rejected" && (
                <button
                  type="button"
                  disabled={updatingId === selected.registrationId}
                  onClick={() =>
                    handleUpdate(selected.registrationId, {
                      registrationStatus: "Pending",
                    })
                  }
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[var(--status-warning-bg)] px-4 text-sm font-medium text-[var(--status-warning)] hover:opacity-90 disabled:opacity-50"
                >
                  Reconsider (Set Pending)
                </button>
              )}
              {selected.syncStatus &&
                selected.syncStatus.startsWith("Pending") && (
                  <button
                    type="button"
                    disabled={updatingId === selected.registrationId}
                    onClick={() => handleResync(selected.registrationId)}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-default)] bg-surface-2 px-4 text-sm font-medium text-accent-cyan hover:opacity-90 disabled:opacity-50"
                  >
                    Retry Sync
                  </button>
                )}
              <button
                type="button"
                disabled={updatingId === selected.registrationId}
                onClick={() =>
                  handleUpdate(selected.registrationId, { paymentStatus: "Paid" })
                }
                className="inline-flex min-h-[40px] items-center rounded-lg bg-[var(--accent-cyan-bg)] px-4 text-sm font-medium text-accent-cyan hover:opacity-90 disabled:opacity-50"
              >
                Mark Paid
              </button>
            </div>
          </div>
        )}
      </dialog>
        </>
      )}
    </div>
  );
}
