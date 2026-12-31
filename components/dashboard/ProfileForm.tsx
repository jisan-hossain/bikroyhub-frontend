"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import SafeImage from "@/components/ui/SafeImage";
import { apiFetch } from "@/lib/api";
import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/ui";
import type { MarketUser } from "@/lib/types";

export default function ProfileForm({ seller = false }: { seller?: boolean }) {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    name: "",
    profileImage: "",
    phone: "",
    address: "",
    businessName: "",
    businessDescription: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ user: MarketUser }>("/api/users/me")
      .then((data) => {
        if (!active) return;
        const current = data.user;
        setForm({
          name: current.name || "",
          profileImage: current.profileImage || "",
          phone: current.phone || "",
          address: current.address || "",
          businessName: current.businessName || "",
          businessDescription: current.businessDescription || "",
        });
      })
      .catch((err) => active && setError(err instanceof Error ? err.message : "Could not load profile"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const body: Record<string, string> = {
        name: form.name,
        profileImage: form.profileImage,
        phone: form.phone,
        address: form.address,
      };
      if (seller) {
        body.businessName = form.businessName;
        body.businessDescription = form.businessDescription;
      }
      await apiFetch("/api/users/me", { method: "PATCH", body });
      setMessage("Profile updated successfully.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className={`${cardClass} text-sm text-muted-foreground`}>Loading profile...</div>;
  }

  return (
    <form onSubmit={onSubmit} className={`${cardClass} max-w-2xl`}>
      <div className="mb-4 flex items-center gap-3">
        {form.profileImage ? (
          <SafeImage
            src={form.profileImage}
            fallback="/images/avatar-placeholder.svg"
            alt={form.name}
            className="h-14 w-14 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-xl font-bold text-white">
            {(form.name || user?.name || "U").charAt(0).toUpperCase()}
          </span>
        )}
        <div>
          <p className="font-semibold">{user?.email}</p>
          <p className="text-xs text-muted-foreground">
            Role: {user?.role}
            {user?.role === "seller" ? ` · Seller status: ${user?.sellerStatus}` : ""}
          </p>
        </div>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {message && <div className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="profile-name">Full Name</label>
          <input id="profile-name" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="profile-phone">Phone</label>
          <input id="profile-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} placeholder="+8801XXXXXXXXX" />
        </div>
      </div>
      <div className="mt-4">
        <label className={labelClass} htmlFor="profile-image">Profile Image URL</label>
        <input id="profile-image" type="url" value={form.profileImage} onChange={(e) => setForm({ ...form, profileImage: e.target.value })} className={inputClass} placeholder="https://example.com/avatar.jpg" />
      </div>
      <div className="mt-4">
        <label className={labelClass} htmlFor="profile-address">Address</label>
        <textarea id="profile-address" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} placeholder="House, Road, City" />
      </div>

      {seller && (
        <>
          <div className="mt-4">
            <label className={labelClass} htmlFor="profile-business">Business Name</label>
            <input id="profile-business" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputClass} />
          </div>
          <div className="mt-4">
            <label className={labelClass} htmlFor="profile-business-desc">Business Description</label>
            <textarea id="profile-business-desc" rows={3} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} className={inputClass} />
          </div>
        </>
      )}

      <button type="submit" disabled={saving} className={`${primaryButtonClass} mt-5`}>
        <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
