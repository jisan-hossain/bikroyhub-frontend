import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Auth routes live in this same Next.js app (/api/auth), so the client
// defaults to the current origin and needs no extra environment variable.
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
