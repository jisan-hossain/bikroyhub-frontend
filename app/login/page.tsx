"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogIn } from "lucide-react";
import GoogleAuthButton, { getOAuthErrorMessage } from "@/components/auth/GoogleAuthButton";
import { useAuth } from "@/components/providers/auth-provider";
import { signIn } from "@/lib/auth-client";
import { inputClass, labelClass, cardClass, primaryButtonClass, pageContainerClass } from "@/lib/ui";
import { safeNextPath } from "@/lib/utils";
import type { MarketUser } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [next, setNext] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNext(params.get("next") || "");
    const oauthError = params.get("error");
    if (oauthError) {
      setError(getOAuthErrorMessage(oauthError));
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      router.replace(safeNextPath(next) || "/dashboard");
    }
  }, [loading, user, next, router]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || "Invalid email or password");
        return;
      }
      await refresh();
      const role = (result.data?.user as unknown as MarketUser | undefined)?.role;
      const fallback = role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/user";
      router.push(safeNextPath(next) || fallback || "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const safeNext = safeNextPath(next);
  const googleCallbackURL = safeNext || "/dashboard";
  const googleErrorCallbackURL = safeNext
    ? `/login?next=${encodeURIComponent(safeNext)}`
    : "/login";

  return (
    <div className={`${pageContainerClass} py-14`}>
      <div className={`${cardClass} mx-auto max-w-md`}>
        <div className="mb-6 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-brand-700">
            <LogIn className="h-5 w-5" />
          </span>
          <h1 className="mt-3 text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Log in to your Bechedaw.com account</p>
        </div>
        {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className={labelClass} htmlFor="email">Email</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="you@example.com" />
          </div>
          <div>
            <label className={labelClass} htmlFor="password">Password</label>
            <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} placeholder="Your password" />
          </div>
          <button type="submit" disabled={submitting} className={`${primaryButtonClass} w-full`}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>
        <GoogleAuthButton
          label="Continue with Google"
          callbackURL={googleCallbackURL}
          errorCallbackURL={googleErrorCallbackURL}
          onError={setError}
          disabled={submitting}
        />
        <p className="mt-5 text-center text-sm text-muted-foreground">
          New to Bechedaw?{" "}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
