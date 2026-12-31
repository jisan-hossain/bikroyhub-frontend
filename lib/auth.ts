import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bikroyhub";
const client = new MongoClient(mongoUri);
const db = client.db("bikroyhub");

// Google login is optional: it is only enabled when both credentials are set.
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  database: mongodbAdapter(db, {
    client,
  }),
});
