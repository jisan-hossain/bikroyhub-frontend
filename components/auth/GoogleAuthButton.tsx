"use client";

import { useEffect, useState } from "react";
import { signIn } from "@/lib/auth-client";
import { secondaryButtonClass } from "@/lib/ui";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  account_not_linked:
    "An account with this email already exists and isn't verified yet. Please sign in with your email and password.",
  account_already_linked_to_different_user:
    "This Google account is already linked to a different Bechedaw.com account.",
  email_not_verified:
    "Your Google email address must be verified before you can sign in.",
  email_does_not_match:
    "Your Google email address does not match the linked account email.",
  email_not_found:
    "Google did not return an email address for this account.",
  access_denied:
    "Google sign-in was cancelled. Please try again if you'd like to continue.",
  oauth_provider_not_found:
    "Google sign-in is not currently available.",
  invalid_code:
    "Google sign-in could not be completed. Please try again.",
  no_code:
    "Google sign-in was interrupted before completion. Please try again.",
  unable_to_get_user_info:
    "We couldn't retrieve your Google profile. Please try again.",
  unable_to_link_account:
    "We couldn't link your Google account. Please sign in with email and password or try again.",
  unable_to_create_user:
    "We couldn't create your account with Google. Please try again.",
  state_mismatch:
    "Your sign-in session expired. Please try continuing with Google again.",
};

export function getOAuthErrorMessage(errorCode: string) {
  const normalized = errorCode.trim().toLowerCase().replace(/\s+/g, "_");
  return (
    OAUTH_ERROR_MESSAGES[normalized] ||
    "Google sign-in failed. Please try again or use email and password."
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

interface GoogleAuthButtonProps {
  label: string;
  callbackURL: string;
  errorCallbackURL: string;
  onError: (message: string) => void;
  disabled?: boolean;
  note?: string;
}

export default function GoogleAuthButton({
  label,
  callbackURL,
  errorCallbackURL,
  onError,
  disabled = false,
  note,
}: GoogleAuthButtonProps) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/providers", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { google: false }))
      .then((data: { google?: boolean }) => {
        if (active) setConfigured(Boolean(data.google));
      })
      .catch(() => {
        if (active) setConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!configured) return null;

  async function handleGoogleAuth() {
    onError("");
    setLoading(true);
    try {
      const result = await signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL,
      });
      if (result?.error) {
        onError(
          result.error.code
            ? getOAuthErrorMessage(result.error.code)
            : result.error.message || "Google sign-in failed. Please try again.",
        );
        setLoading(false);
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "Google sign-in failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <div className="relative my-4 flex items-center">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-xs uppercase tracking-wide text-muted-foreground">or</span>
        <div className="flex-1 border-t border-border" />
      </div>
      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={disabled || loading}
        className={`${secondaryButtonClass} w-full`}
      >
        {loading ? (
          <>
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
              aria-hidden="true"
            />
            Redirecting to Google...
          </>
        ) : (
          <>
            <GoogleIcon />
            {label}
          </>
        )}
      </button>
      {note && <p className="mt-2 text-center text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}
