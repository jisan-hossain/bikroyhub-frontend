"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Clock, Store, XCircle } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, labelClass, pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { formatDateTime, statusLabel } from "@/lib/utils";

interface Application {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: string;
  reviewNote?: string;
  createdAt?: string;
  reviewedAt?: string;
}

const statusStyles: Record<string, string> = {
  pending: "bg-gold-100 text-gold-800",
  approved: "bg-brand-100 text-brand-700",
  rejected: "bg-red-100 text-red-700",
};

export default function BecomeSellerPage() {
  const { user, loading, refresh } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadApplications = useCallback(async () => {
    if (!user) return;
    setLoadingApps(true);
    try {
      const data = await apiFetch<{ applications: Application[] }>("/api/seller-applications/me");
      setApplications(data.applications || []);
    } catch {
      // ignore initial loading error
    } finally {
      setLoadingApps(false);
    }
  }, [user]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await apiFetch("/api/seller-applications", { method: "POST", body: form });
      setSuccess("Application submitted. An admin will review it soon.");
      setForm({ businessName: "", businessDescription: "", nidOrDocument: "" });
      await Promise.all([loadApplications(), refresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit application");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className={`${pageContainerClass} py-16 text-center text-muted-foreground`}>Loading...</div>;
  }

  if (!user) {
    return (
      <div className={`${pageContainerClass} py-14`}>
        <div className={`${cardClass} mx-auto max-w-xl text-center`}>
          <Store className="mx-auto h-10 w-10 text-brand-600" />
          <h1 className="mt-3 text-2xl font-bold">Become a Seller on Bechedaw.com</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Login or create an account to apply. Approved sellers can list products, manage sales and receive secure Stripe payments.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/login?next=/become-seller" className={primaryButtonClass}>Login</Link>
            <Link href="/register" className={secondaryButtonClass}>Register</Link>
          </div>
        </div>
      </div>
    );
  }

  const approved = user.role === "seller" && user.sellerStatus === "approved";
  const hasPending = applications.some((app) => app.status === "pending");

  return (
    <div className={`${pageContainerClass} py-12`}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Sell with confidence</p>
          <h1 className="mt-1 text-3xl font-bold">Become a Seller</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Submit your business details for admin review. Once approved, your account becomes an approved seller account.
          </p>
        </div>

        {approved ? (
          <div className={`${cardClass} text-center`}>
            <BadgeCheck className="mx-auto h-12 w-12 text-brand-600" />
            <h2 className="mt-3 text-xl font-bold">You are an approved seller</h2>
            <p className="mt-1 text-sm text-muted-foreground">Create listings and manage sales from your seller dashboard.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/seller" className={primaryButtonClass}>Go to Seller Dashboard</Link>
              <Link href="/dashboard/seller/listings/create" className={secondaryButtonClass}>Create Listing</Link>
            </div>
          </div>
        ) : user.role === "admin" ? (
          <div className={`${cardClass} text-center`}>
            <h2 className="text-xl font-bold">Admin accounts manage sellers from the admin dashboard.</h2>
            <Link href="/dashboard/admin/sellers" className={`${primaryButtonClass} mt-4`}>Manage Sellers</Link>
          </div>
        ) : (
          <>
            {applications.length > 0 && (
              <div className={`${cardClass} mb-6`}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-semibold">Your Applications</h2>
                  <button type="button" onClick={loadApplications} disabled={loadingApps} className="text-sm font-medium text-brand-600 hover:underline">
                    {loadingApps ? "Refreshing..." : "Refresh"}
                  </button>
                </div>
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div key={app._id} className="rounded-lg border border-border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold">{app.businessName}</p>
                        <span className={`${badgeClass} ${statusStyles[app.status] || "bg-muted"}`}>{statusLabel(app.status)}</span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{app.businessDescription}</p>
                      {app.reviewNote && <p className="mt-2 text-sm text-red-600">Admin note: {app.reviewNote}</p>}
                      <p className="mt-2 text-xs text-muted-foreground">
                        Submitted {formatDateTime(app.createdAt)}
                        {app.reviewedAt ? ` · Reviewed ${formatDateTime(app.reviewedAt)}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={async () => { await refresh(); await loadApplications(); }}
                  className={`${secondaryButtonClass} mt-4`}
                >
                  Refresh approval status
                </button>
              </div>
            )}

            {hasPending ? (
              <div className={`${cardClass} text-center`}>
                <Clock className="mx-auto h-10 w-10 text-gold-700" />
                <h2 className="mt-3 text-xl font-bold">Application under review</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  An admin will review your seller application soon. You will be notified once a decision is made.
                </p>
              </div>
            ) : (
              <div className={`${cardClass} mb-6`}>
                {user.sellerStatus === "pending" && (
                  <div className="mb-4 rounded-lg bg-gold-50 px-3 py-2 text-sm text-gold-800">
                    Your seller account is pending approval. Submit your business details below to complete your application.
                  </div>
                )}
                {user.sellerStatus === "rejected" && (
                  <div className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    Your previous application was rejected. You can update your details and apply again.
                  </div>
                )}
                {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
                {success && <div className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{success}</div>}
                <h2 className="text-lg font-semibold">Seller Application</h2>
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className={labelClass} htmlFor="businessName">Business Name</label>
                    <input id="businessName" required minLength={2} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputClass} placeholder="e.g. Rahim Electronics" />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="businessDescription">Business Description</label>
                    <textarea id="businessDescription" required minLength={10} rows={4} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} className={inputClass} placeholder="Tell us what you sell and where you operate." />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="nidOrDocument">NID / Document Link</label>
                    <input id="nidOrDocument" required minLength={3} value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} className={inputClass} placeholder="https://drive.google.com/... or document reference" />
                  </div>
                  <button type="submit" disabled={submitting} className={primaryButtonClass}>
                    {submitting ? "Submitting..." : "Submit Application"}
                  </button>
                </form>
              </div>
            )}

            {!hasPending && user.sellerStatus !== "pending" && user.sellerStatus !== "rejected" && (
              <p className="mt-4 text-center text-sm text-muted-foreground">
                You can continue using your buyer account while your application is reviewed. <Link href="/dashboard/user" className="font-semibold text-brand-600 hover:underline">Buyer Dashboard</Link>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
