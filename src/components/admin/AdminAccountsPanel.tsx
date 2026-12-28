"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  KeyRound,
  Loader2,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
} from "lucide-react";

type AdminRole = "super_admin" | "admin";

interface AdminAccountRow {
  adminId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  status: "active" | "deactivated" | "removed";
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export function AdminAccountsPanel({
  currentAdminId,
  onUnauthorized,
}: {
  currentAdminId: string;
  onUnauthorized: () => void;
}) {
  const [accounts, setAccounts] = useState<AdminAccountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [auditWarning, setAuditWarning] = useState<string | null>(null);

  // Create form
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);

  // Inline password reset target
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordInput, setResetPasswordInput] = useState("");

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/accounts", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        accounts?: AdminAccountRow[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Failed to load administrator accounts.");
        return;
      }
      setAccounts(json.accounts || []);
    } catch {
      setError("Network error loading administrator accounts.");
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setError(null);
    setNotice(null);
    setAuditWarning(null);
    try {
      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, displayName, role, password }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        account?: AdminAccountRow;
        auditWarning?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.account) {
        setError(json.error || "Failed to create administrator account.");
        return;
      }
      setNotice(
        `Created ${json.account.role === "super_admin" ? "Super Admin" : "Standard Admin"} account for ${json.account.email}.`
      );
      if (json.auditWarning) setAuditWarning(json.auditWarning);
      setEmail("");
      setDisplayName("");
      setRole("admin");
      setPassword("");
      await loadAccounts();
    } catch {
      setError("Network error creating administrator account.");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateAccount = async (
    adminId: string,
    payload: {
      role?: AdminRole;
      status?: "active" | "deactivated";
      password?: string;
    },
    successLabel: string
  ) => {
    setBusyId(adminId);
    setError(null);
    setNotice(null);
    setAuditWarning(null);
    try {
      const res = await fetch(
        `/api/admin/accounts/${encodeURIComponent(adminId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        account?: AdminAccountRow;
        auditWarning?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Failed to update administrator account.");
        return;
      }
      setNotice(successLabel);
      if (json.auditWarning) setAuditWarning(json.auditWarning);
      setResetTargetId(null);
      setResetPasswordInput("");
      await loadAccounts();
    } catch {
      setError("Network error updating administrator account.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (acc: AdminAccountRow) => {
    if (
      !window.confirm(
        `Remove administrator account ${acc.email} (${acc.adminId})? Existing sessions will be invalidated immediately.`
      )
    ) {
      return;
    }
    setBusyId(acc.adminId);
    setError(null);
    setNotice(null);
    setAuditWarning(null);
    try {
      const res = await fetch(
        `/api/admin/accounts/${encodeURIComponent(acc.adminId)}`,
        { method: "DELETE" }
      );
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        auditWarning?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Failed to remove administrator account.");
        return;
      }
      setNotice(`Removed administrator account ${acc.email}.`);
      if (json.auditWarning) setAuditWarning(json.auditWarning);
      await loadAccounts();
    } catch {
      setError("Network error removing administrator account.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--status-error)]"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-xl bg-[var(--status-success-bg)] px-4 py-3 text-sm text-[var(--status-success)]"
        >
          {notice}
        </p>
      )}
      {auditWarning && (
        <p
          role="status"
          className="rounded-xl bg-[var(--status-warning-bg)] px-4 py-3 text-sm text-[var(--status-warning)]"
        >
          Audit warning: {auditWarning}
        </p>
      )}

      {/* Create Administrator Form */}
      <form
        onSubmit={handleCreate}
        className="themed-card rounded-2xl p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Add Administrator Account
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Each administrator receives an independent scrypt-hashed password.
            </p>
          </div>
          <UserPlus className="h-5 w-5 text-accent-cyan" aria-hidden="true" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="new-admin-email"
              className="mb-1 block text-xs font-medium text-ink-secondary"
            >
              Email Address
            </label>
            <input
              id="new-admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gmail.com"
              required
              className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="new-admin-name"
              className="mb-1 block text-xs font-medium text-ink-secondary"
            >
              Display Name
            </label>
            <input
              id="new-admin-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Administrator Name"
              required
              className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="new-admin-role"
              className="mb-1 block text-xs font-medium text-ink-secondary"
            >
              Role
            </label>
            <select
              id="new-admin-role"
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="admin">Standard Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="new-admin-password"
              className="mb-1 block text-xs font-medium text-ink-secondary"
            >
              Initial Password (min 10 chars)
            </label>
            <input
              id="new-admin-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={10}
              required
              className="h-10 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="specular-btn inline-flex h-10 items-center gap-2 rounded-lg bg-accent-blue px-4 text-sm font-medium text-white hover:bg-accent-blue-hover disabled:opacity-60"
          >
            {creating && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            Create Administrator
          </button>
        </div>
      </form>

      {/* Accounts Table */}
      <div className="themed-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <h2 className="font-display text-base font-semibold text-ink-primary">
            Administrator Accounts ({accounts.length})
          </h2>
          <button
            type="button"
            onClick={() => void loadAccounts()}
            disabled={loading}
            className="specular-btn-ghost inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3 text-xs font-medium text-ink-primary disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-surface-2 text-xs font-medium text-ink-muted">
              <tr>
                <th className="px-4 py-3">Admin ID</th>
                <th className="px-4 py-3">Name & Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {accounts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-ink-muted"
                  >
                    {loading
                      ? "Loading administrator accounts..."
                      : "No administrator accounts found."}
                  </td>
                </tr>
              ) : (
                accounts.map((acc) => {
                  const busy = busyId === acc.adminId;
                  const isSelf = acc.adminId === currentAdminId;
                  return (
                    <React.Fragment key={acc.adminId}>
                      <tr className="hover-tint transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-accent-cyan">
                          {acc.adminId}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-ink-primary">
                            {acc.displayName}
                            {isSelf && (
                              <span className="ml-2 rounded bg-[var(--accent-cyan-bg)] px-1.5 py-0.5 font-mono text-[10px] text-accent-cyan">
                                You
                              </span>
                            )}
                          </p>
                          <p className="font-mono text-xs text-ink-secondary">
                            {acc.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Role for ${acc.email}`}
                            disabled={busy || isSelf}
                            title={
                              isSelf
                                ? "You cannot demote your own Super Admin account."
                                : undefined
                            }
                            value={acc.role}
                            onChange={(e) =>
                              void handleUpdateAccount(
                                acc.adminId,
                                { role: e.target.value as AdminRole },
                                `Updated role for ${acc.email}.`
                              )
                            }
                            className="h-8 rounded-md border border-[var(--border-default)] bg-input-surface px-2 text-xs text-ink-primary focus:border-accent-cyan focus:outline-none disabled:opacity-50"
                          >
                            <option value="admin">Standard Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              acc.status === "active"
                                ? "inline-flex items-center gap-1 rounded-md bg-[var(--status-success-bg)] px-2 py-0.5 text-xs font-medium text-[var(--status-success)]"
                                : "inline-flex items-center gap-1 rounded-md bg-[var(--status-warning-bg)] px-2 py-0.5 text-xs font-medium text-[var(--status-warning)]"
                            }
                          >
                            <Shield className="h-3 w-3" aria-hidden="true" />
                            {acc.status === "active" ? "Active" : "Deactivated"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-muted">
                          {acc.updatedAt
                            ? new Date(acc.updatedAt).toLocaleString("en-IN")
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setResetTargetId(
                                  resetTargetId === acc.adminId
                                    ? null
                                    : acc.adminId
                                );
                                setResetPasswordInput("");
                              }}
                              className="specular-btn-ghost inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-default)] px-2.5 text-xs font-medium text-ink-primary disabled:opacity-50"
                            >
                              <KeyRound
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Reset Password
                            </button>
                            <button
                              type="button"
                              disabled={busy || (isSelf && acc.status === "active")}
                              title={
                                isSelf && acc.status === "active"
                                  ? "You cannot deactivate your own account."
                                  : undefined
                              }
                              onClick={() =>
                                void handleUpdateAccount(
                                  acc.adminId,
                                  {
                                    status:
                                      acc.status === "active"
                                        ? "deactivated"
                                        : "active",
                                  },
                                  `${acc.status === "active" ? "Deactivated" : "Reactivated"} ${acc.email}.`
                                )
                              }
                              className="specular-btn-ghost inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-default)] px-2.5 text-xs font-medium text-ink-primary disabled:opacity-50"
                            >
                              {acc.status === "active" ? (
                                <>
                                  <UserX
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <UserCheck
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Reactivate
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busy || isSelf}
                              title={
                                isSelf
                                  ? "You cannot remove your own account."
                                  : undefined
                              }
                              onClick={() => void handleRemove(acc)}
                              aria-label={`Remove ${acc.email}`}
                              className="inline-flex h-8 items-center gap-1 rounded-md bg-[var(--status-error-bg)] px-2.5 text-xs font-medium text-[var(--status-error)] hover:opacity-90 disabled:opacity-50"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                      {resetTargetId === acc.adminId && (
                        <tr className="bg-surface-2">
                          <td colSpan={6} className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <label
                                htmlFor={`reset-pw-${acc.adminId}`}
                                className="text-xs font-medium text-ink-secondary"
                              >
                                New password for {acc.email} (min 10 chars):
                              </label>
                              <input
                                id={`reset-pw-${acc.adminId}`}
                                type="password"
                                autoComplete="new-password"
                                value={resetPasswordInput}
                                onChange={(e) =>
                                  setResetPasswordInput(e.target.value)
                                }
                                minLength={10}
                                className="h-9 w-64 rounded-md border border-[var(--border-default)] bg-input-surface px-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
                              />
                              <button
                                type="button"
                                disabled={
                                  busy || resetPasswordInput.length < 10
                                }
                                onClick={() =>
                                  void handleUpdateAccount(
                                    acc.adminId,
                                    { password: resetPasswordInput },
                                    `Password reset for ${acc.email}; existing sessions invalidated.`
                                  )
                                }
                                className="specular-btn inline-flex h-9 items-center rounded-md bg-accent-blue px-3.5 text-xs font-medium text-white disabled:opacity-50"
                              >
                                Save New Password
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setResetTargetId(null);
                                  setResetPasswordInput("");
                                }}
                                className="text-xs text-ink-muted hover:text-ink-primary"
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
