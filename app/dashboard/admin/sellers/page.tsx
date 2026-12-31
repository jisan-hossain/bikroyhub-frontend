"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ExternalLink, X } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { formatDateTime, statusLabel } from "@/lib/utils";
import type { Pagination } from "@/lib/types";

interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: string;
  reviewNote?: string;
  createdAt?: string;
  reviewedAt?: string;
  user?: { id: string; name: string; email: string; role: string; sellerStatus: string; profileImage?: string } | null;
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};
const statuses = ["", "pending", "approved", "rejected"];

export default function AdminSellersPage() {
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) params.set("status", status);
      const data = await apiFetch<{ applications: SellerApplication[]; pagination: Pagination }>(
        `/api/seller-applications?${params.toString()}`,
      );
      setApplications(data.applications || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load applications");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  async function review(app: SellerApplication, decision: "approved" | "rejected") {
    if (!window.confirm(`${decision === "approved" ? "Approve" : "Reject"} ${app.businessName}?`)) return;
    setBusyId(app._id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/seller-applications/${app._id}/review`, {
        method: "PATCH",
        body: { status: decision, reviewNote: notes[app._id] || "" },
      });
      setMessage(`Application ${decision}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review failed");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Sellers" description="Review seller applications and approve new sellers.">
      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((item) => (
          <button
            key={item || "all"}
            type="button"
            onClick={() => { setStatus(item); setPage(1); }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${status === item ? "bg-emerald-600 text-white" : "border border-border bg-card hover:bg-muted"}`}
          >
            {item ? statusLabel(item) : "All"}
          </button>
        ))}
      </div>

      {message && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
      {error && <div className="mb-4"><ErrorBlock message={error} onRetry={load} /></div>}

      {loading ? (
        <LoadingBlock />
      ) : applications.length === 0 ? (
        <EmptyBlock title="No applications found" text={status === "pending" ? "There are no seller applications waiting for review." : "No applications match this filter."} />
      ) : (
        <>
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app._id} className={cardClass}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{app.businessName}</p>
                    <p className="text-xs text-muted-foreground">
                      {app.user ? `${app.user.name} · ${app.user.email}` : app.userId}
                    </p>
                  </div>
                  <span className={`${badgeClass} ${statusStyles[app.status] || "bg-muted"}`}>{statusLabel(app.status)}</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{app.businessDescription}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-muted-foreground">Document:</span>
                  {/^https?:\/\//i.test(app.nidOrDocument) ? (
                    <a href={app.nidOrDocument} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:underline">
                      Open document <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="font-medium">{app.nidOrDocument}</span>
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Submitted {formatDateTime(app.createdAt)}
                  {app.reviewedAt ? ` · Reviewed ${formatDateTime(app.reviewedAt)}` : ""}
                </p>
                {app.status === "pending" ? (
                  <div className="mt-4 space-y-3 border-t border-border pt-4">
                    <input
                      value={notes[app._id] || ""}
                      onChange={(e) => setNotes((current) => ({ ...current, [app._id]: e.target.value }))}
                      placeholder="Review note (optional, shown to applicant)"
                      className={inputClass}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busyId === app._id} onClick={() => review(app, "approved")} className={primaryButtonClass}>
                        <Check className="h-4 w-4" /> Approve Seller
                      </button>
                      <button type="button" disabled={busyId === app._id} onClick={() => review(app, "rejected")} className={`${secondaryButtonClass} text-red-600`}>
                        <X className="h-4 w-4" /> Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  app.reviewNote && <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">Review note: {app.reviewNote}</p>
                )}
              </div>
            ))}
          </div>
          <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
        </>
      )}
    </DashboardShell>
  );
}
