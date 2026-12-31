import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bikroyhub";
const client = new MongoClient(mongoUri);
const db = client.db("bikroyhub");

// Google login is optional: it is only enabled when both credentials are set.
// Server-side only: never expose these via NEXT_PUBLIC_* variables.
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
export const isGoogleAuthConfigured = Boolean(googleClientId && googleClientSecret);

const PRIVILEGED_USER_FIELDS = ["role", "sellerStatus", "isBanned"];

function hasPrivilegedField(input: unknown) {
  if (!input || typeof input !== "object") return false;
  const record = input as Record<string, unknown>;
  return PRIVILEGED_USER_FIELDS.some((field) => field in record);
}

export const auth = betterAuth({
  baseURL,
  trustedOrigins: [baseURL],
  account: {
    accountLinking: {
      // Allow safe implicit linking only when both Google and the existing local
      // account have verified the exact same email address. Leaving "google" out
      // of trustedProviders keeps Better Auth checking Google's email_verified claim,
      // and requireLocalEmailVerified prevents pre-registration account takeover.
      enabled: true,
      disableImplicitLinking: false,
      allowDifferentEmails: false,
      requireLocalEmailVerified: true,
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "none",
        input: false,
      },
      profileImage: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      phone: { type: "string", required: false, defaultValue: "", input: false },
      address: { type: "string", required: false, defaultValue: "", input: false },
      businessName: { type: "string", required: false, defaultValue: "", input: false },
      businessDescription: { type: "string", required: false, defaultValue: "", input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Never allow a user to self-register as admin. "Sell" registration
        // creates a pending seller; all other sign-ups start as buyers.
        before: async (user) => {
          const record = user as Record<string, unknown>;
          const requestedRole = record.role === "seller" ? "seller" : "user";
          return {
            data: {
              ...user,
              role: requestedRole,
              sellerStatus: requestedRole === "seller" ? "pending" : "none",
              isBanned: false,
              profileImage: String(record.profileImage || record.image || ""),
            },
          };
        },
      },
      update: {
        // Privileged fields are changed only by admin/backend endpoints.
        before: async (user) => {
          if (hasPrivilegedField(user)) {
            throw new APIError("FORBIDDEN", {
              message: "Role, seller status and ban state cannot be changed here",
            });
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String((ctx.body as Record<string, unknown> | undefined)?.password || "");
        if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must be at least 6 characters and include uppercase and lowercase letters",
          });
        }
      }
      // Block privilege escalation through the profile update endpoint.
      if (ctx.path === "/update-user" && hasPrivilegedField(ctx.body)) {
        throw new APIError("FORBIDDEN", {
          message: "Role, seller status and ban state cannot be changed here",
        });
      }
    }),
  },
  ...(isGoogleAuthConfigured
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            prompt: "select_account",
            requireEmailVerification: true,
          },
        },
      }
    : {}),
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => {
          const record = user as unknown as Record<string, unknown>;
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: record.role || "user",
            sellerStatus: record.sellerStatus || "none",
          };
        },
      },
    }),
  ],
  database: mongodbAdapter(db, {
    client,
  }),
});
