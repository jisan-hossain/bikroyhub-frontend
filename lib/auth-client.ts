import { createAuthClient } from "better-auth/react";

// Auth routes live in this same Next.js app (/api/auth), so the client
// defaults to the current origin and needs no extra environment variable.
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
