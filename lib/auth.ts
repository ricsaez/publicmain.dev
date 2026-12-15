import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { pool } from "./db";

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.BETTER_AUTH_URL,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
  session: { cookieCache: { enabled: true, maxAge: 5 * 60 } },
  // Deleting the user cascades to their main.md versions, messages and settings.
  user: { deleteUser: { enabled: true } },
  plugins: [nextCookies()],
});
