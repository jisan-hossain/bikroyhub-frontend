"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShoppingBag, Store, UserPlus } from "lucide-react";
import GoogleAuthButton, { getOAuthErrorMessage } from "@/components/auth/GoogleAuthButton";
import { useAuth } from "@/components/providers/auth-provider";
import { signUp } from "@/lib/auth-client";
import { inputClass, labelClass, cardClass, primaryButtonClass, pageContainerClass } from "@/lib/ui";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [role, setRole] = useState<"user" | "seller">("user");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const oauthError = new URLSearchParams(window.location.search).get("error");
    if (oauthError) {
      setError(getOAuthErrorMessage(oauthError));
    }
  }, []);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Password must be at least 6 characters and include uppercase and lowercase letters.");
      return;
    }
    if (profileImage.trim() && !/^https?:\/\//i.test(profileImage.trim())) {
      setError("Profile image must be a valid http(s) URL.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        profileImage: profileImage.trim(),
        role,
      } as unknown as Parameters<typeof signUp.email>[0];
      const result = await signUp.email(payload);
      if (result.error) {
        setError(result.error.message || "Registration failed");
        return;
      }
      await refresh();
      router.push(role === "seller" ? "/become-seller" : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`${pageContainerClass} py-14`}>
      <div className={`${cardClass} mx-auto max-w-lg`}>
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <UserPlus className="h-5 w-5" />
          </span>
          <h1 className="mt-3 text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Join Bechedaw.com to buy or sell locally</p>
        </div>
        {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className={labelClass} htmlFor="name">Full Name</label>
            <input id="name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Your full name" />
          </div>
          <div>
            <label className={labelClass} htmlFor="email">Email</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="you@example.com" />
          </div>
          <div>
            <label className={labelClass} htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} placeholder="Min 6 chars, uppercase & lowercase" />
            <p className="mt-1 text-xs text-muted-foreground">At least 6 characters with one uppercase and one lowercase letter.</p>
          </div>
          <div>
            <label className={labelClass} htmlFor="profileImage">Profile Image URL (optional)</label>
            <input id="profileImage" type="url" value={profileImage} onChange={(e) => setProfileImage(e.target.value)} className={inputClass} placeholder="https://example.com/avatar.jpg" />
          </div>
          <div>
            <span className={labelClass}>I want to</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`rounded-xl border p-3 text-left transition ${role === "user" ? "border-brand-600 bg-brand-50" : "border-border hover:bg-muted"}`}
              >
                <ShoppingBag className="h-5 w-5 text-brand-600" />
                <p className="mt-1 text-sm font-semibold">Buy</p>
                <p className="text-xs text-muted-foreground">Create a buyer account</p>
              </button>
              <button
                type="button"
                onClick={() => setRole("seller")}
                className={`rounded-xl border p-3 text-left transition ${role === "seller" ? "border-brand-600 bg-brand-50" : "border-border hover:bg-muted"}`}
              >
                <Store className="h-5 w-5 text-brand-600" />
                <p className="mt-1 text-sm font-semibold">Sell</p>
                <p className="text-xs text-muted-foreground">Requires admin approval</p>
              </button>
            </div>
            {role === "seller" && (
              <p className="mt-2 text-xs text-gold-700">Seller accounts stay pending until an admin approves your seller application.</p>
            )}
          </div>
          <button type="submit" disabled={submitting} className={`${primaryButtonClass} w-full`}>
            {submitting ? "Creating account..." : role === "seller" ? "Register as Seller" : "Register as Buyer"}
          </button>
        </form>
        <GoogleAuthButton
          label="Sign up with Google"
          callbackURL="/dashboard"
          errorCallbackURL="/register"
          onError={setError}
          disabled={submitting}
          note="Google sign-up creates a buyer account. You can apply to become a seller afterwards."
        />
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
