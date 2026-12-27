"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  History,
  Loader2,
  RefreshCw,
  Search,
  Shield,
} from "lucide-react";
import type { CompanyAuditEntry } from "@/lib/registration/audit";

interface CompanyAuditPanelProps {
  role: "super_admin" | "admin";
  adminId: string;
  onUnauthorized: () => void;
}

const ACTION_OPTIONS = [
  "",
  "LOGIN_SUCCESS",
  "LOGIN_FAILED",
  "LOGOUT",
  "REG_APPROVED",
  "REG_REJECTED",
  "REG_REVOKED",
  "REG_RECONSIDERED",
  "REG_RESYNC",
  "PAYMENT_UPDATED",
  "EXPORT_CSV",
  "EXPORT_XLSX",
  "ADMIN_CREATED",
  "ADMIN_DEACTIVATED",
  "ADMIN_REACTIVATED",
  "ADMIN_REMOVED",
  "PASSWORD_RESET",
  "ROLE_CHANGED",
  "ADMIN_BOOTSTRAP",
];

function outcomeBadgeClass(outcome: string): string {
  switch (outcome) {
    case "SUCCESS":
      return "bg-[var(--status-success-bg)] text-[var(--status-success)]";
    case "DENIED":
      return "bg-[var(--status-warning-bg)] text-[var(--status-warning)]";
    case "FAILED":
      return "bg-[var(--status-error-bg)] text-[var(--status-error)]";
    default:
      return "bg-[var(--bg-elevated)] text-ink-secondary";
  }
}

export function CompanyAuditPanel({
  role,
  adminId,
  onUnauthorized,
}: CompanyAuditPanelProps) {
  const [entries, setEntries] = useState<CompanyAuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actionFilter, setActionFilter] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");

  const isSuper = role === "super_admin";

  const fetchAudit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (actionFilter) params.set("action", actionFilter);
      if (outcomeFilter) params.set("outcome", outcomeFilter);
      if (isSuper && emailFilter.trim()) {
        params.set("adminEmail", emailFilter.trim());
      }
      if (searchFilter.trim()) params.set("search", searchFilter.trim());
      params.set("limit", "200");

      const res = await fetch(`/api/admin/audit?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        entries?: CompanyAuditEntry[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to load activity history.");
        return;
      }
      setEntries(json.entries || []);
    } catch {
      setError("Network error while loading activity history.");
    } finally {
      setLoading(false);
    }
  }, [
    actionFilter,
    outcomeFilter,
    emailFilter,
    searchFilter,
    isSuper,
    onUnauthorized,
  ]);

  useEffect(() => {
    void fetchAudit();
  }, [fetchAudit]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-surface-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-primary">
            <History className="h-5 w-5 text-accent-blue" aria-hidden="true" />
            {isSuper ? "Company Activity Audit Log" : "My Activity History"}
          </h3>
          <p className="mt-1 text-xs text-ink-secondary">
            {isSuper
              ? "Immutable company-wide record of administrator logins, reviews, exports, and account changes."
              : `Showing your own administrator activity only (${adminId || "current session"}).`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchAudit()}
          disabled={loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border-default)] bg-surface-elevated px-3.5 text-sm font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-surface-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="audit-action-filter"
            className="mb-1 block text-xs font-medium text-ink-secondary"
          >
            Action
          </label>
          <select
            id="audit-action-filter"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-surface-elevated px-3 text-sm text-ink-primary focus:border-accent-blue focus:outline-none"
          >
            <option value="">All Actions</option>
            {ACTION_OPTIONS.filter(Boolean).map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="audit-outcome-filter"
            className="mb-1 block text-xs font-medium text-ink-secondary"
          >
            Outcome
          </label>
          <select
            id="audit-outcome-filter"
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-surface-elevated px-3 text-sm text-ink-primary focus:border-accent-blue focus:outline-none"
          >
            <option value="">All Outcomes</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="FAILED">FAILED</option>
            <option value="DENIED">DENIED</option>
          </select>
        </div>

        {isSuper && (
          <div>
            <label
              htmlFor="audit-email-filter"
              className="mb-1 block text-xs font-medium text-ink-secondary"
            >
              Admin Email
            </label>
            <input
              id="audit-email-filter"
              type="text"
              value={emailFilter}
              onChange={(e) => setEmailFilter(e.target.value)}
              placeholder="Filter by admin email..."
              className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-surface-elevated px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-blue focus:outline-none"
            />
          </div>
        )}

        <div className={isSuper ? "" : "sm:col-span-2"}>
          <label
            htmlFor="audit-search-filter"
            className="mb-1 block text-xs font-medium text-ink-secondary"
          >
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="audit-search-filter"
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Target ID, event ID, metadata..."
              className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-surface-elevated pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-blue focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--status-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-surface-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-surface-elevated text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Administrator</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-ink-secondary"
                  >
                    <Loader2
                      className="mx-auto mb-2 h-5 w-5 animate-spin text-accent-blue"
                      aria-hidden="true"
                    />
                    Loading activity history...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-ink-secondary"
                  >
                    <Shield
                      className="mx-auto mb-2 h-5 w-5 text-ink-muted"
                      aria-hidden="true"
                    />
                    No activity events match the current filters.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr
                    key={entry.eventId}
                    className="hover:bg-[var(--bg-elevated)]/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-ink-secondary">
                      {entry.timestamp
                        ? new Date(entry.timestamp).toLocaleString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink-primary">
                        {entry.adminEmail || "—"}
                      </div>
                      <div className="font-mono text-xs text-ink-muted">
                        {entry.adminId}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-ink-primary">
                      {entry.action}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-ink-secondary">
                        {entry.targetType}
                      </div>
                      <div className="font-mono text-xs text-ink-primary">
                        {entry.targetId || "—"}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${outcomeBadgeClass(
                          entry.outcome
                        )}`}
                      >
                        {entry.outcome}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 font-mono text-xs text-ink-secondary">
                      {entry.metadata || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
