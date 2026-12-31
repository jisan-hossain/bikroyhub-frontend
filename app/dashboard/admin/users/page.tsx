"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, ShieldCheck, UserX } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import { useAuth } from "@/components/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, secondaryButtonClass } from "@/lib/ui";
import { sellerStatusStyles, userRoleStyles } from "@/lib/badges";
import { formatDate, statusLabel } from "@/lib/utils";
import type { MarketUser, Pagination } from "@/lib/types";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<MarketUser[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (appliedSearch) params.set("search", appliedSearch);
      if (role) params.set("role", role);
      const data = await apiFetch<{ users: MarketUser[]; pagination: Pagination }>(`/api/users?${params.toString()}`);
      setUsers(data.users || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users");
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch, role]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(user: MarketUser, action: "ban" | "promote") {
    const label = action === "ban" ? `${user.isBanned ? "Unban" : "Ban"} ${user.name}?` : `Promote ${user.name} to an approved seller?`;
    if (!window.confirm(label)) return;
    setBusyId(user.id);
    setError("");
    setMessage("");
    try {
      if (action === "ban") {
        await apiFetch(`/api/users/${user.id}/ban`, { method: "PATCH", body: { isBanned: !user.isBanned } });
        setMessage(user.isBanned ? "User unbanned." : "User banned and sessions removed.");
      } else {
        await apiFetch(`/api/users/${user.id}/promote`, { method: "PATCH" });
        setMessage("User promoted to approved seller.");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Users" description="Search users, ban abusive accounts and promote sellers.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
        className={`${cardClass} mb-5 flex flex-col gap-3 sm:flex-row`}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className={`${inputClass} pl-9`} />
        </div>
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className={`${inputClass} sm:w-40`} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="user">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
        <button type="submit" className={secondaryButtonClass}>Search</button>
      </form>

      {message && <div className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</div>}
      {error && <div className="mb-4"><ErrorBlock message={error} onRetry={load} /></div>}

      {loading ? (
        <LoadingBlock />
      ) : (
        <>
          <div className={`${cardClass} overflow-x-auto p-0`}>
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Seller Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-border/60 last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`${badgeClass} ${userRoleStyles[user.role] || "bg-muted"}`}>{user.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`${badgeClass} ${sellerStatusStyles[user.sellerStatus || "none"] || "bg-muted"}`}>
                        {statusLabel(user.sellerStatus || "none")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      {user.isBanned ? <span className={`${badgeClass} bg-red-100 text-red-700`}>Banned</span> : <span className={`${badgeClass} bg-brand-100 text-brand-700`}>Active</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {user.role !== "admin" && user.id !== currentUser?.id && (
                          <button type="button" disabled={busyId === user.id} onClick={() => act(user, "ban")} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs ${user.isBanned ? "" : "text-red-600"}`}>
                            <UserX className="h-3.5 w-3.5" /> {user.isBanned ? "Unban" : "Ban"}
                          </button>
                        )}
                        {(user.role === "user" || (user.role === "seller" && user.sellerStatus !== "approved")) && (
                          <button type="button" disabled={busyId === user.id} onClick={() => act(user, "promote")} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs text-brand-700`}>
                            <ShieldCheck className="h-3.5 w-3.5" /> Make Seller
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No users found.</p>}
          </div>
          <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
        </>
      )}
    </DashboardShell>
  );
}
