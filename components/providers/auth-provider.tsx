"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/api";
import type { MarketUser } from "@/lib/types";

interface AuthContextValue {
  user: MarketUser | null;
  loading: boolean;
  refresh: () => Promise<unknown>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data, isPending, refetch } = authClient.useSession();
  const user = (data?.user as MarketUser | undefined) ?? null;

  const refresh = useCallback(async () => {
    try {
      await refetch();
    } catch {
      // Temporary network errors must not destroy the session.
    }
  }, [refetch]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Ignore network errors and still clear local cached JWT.
    }
    clearApiToken();
    await refresh();
    router.push("/");
    router.refresh();
  }, [refresh, router]);

  const value = useMemo(
    () => ({ user, loading: isPending, refresh, signOut }),
    [user, isPending, refresh, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
