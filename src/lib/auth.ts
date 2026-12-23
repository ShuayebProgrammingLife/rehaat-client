import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { db, mongoClient } from "./mongodb";

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : [],
  database: mongodbAdapter(db, { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    modelName: "users",
    additionalFields: {
      // Never accepted from the browser (input: false). Set only by the server hook below.
      role: { type: "string", required: false, defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, input: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
      // The only value the browser may send at sign-up: "buy" or "sell".
      signupIntent: { type: "string", required: false, input: true },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String(ctx.body?.password ?? "");
        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must include at least one uppercase and one lowercase letter",
          });
        }
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const intent = (user as { signupIntent?: string }).signupIntent;

          if (adminEmail && user.email.toLowerCase() === adminEmail) {
            return { data: { ...user, role: "admin" } };
          }
          if (intent === "sell") {
            return { data: { ...user, role: "seller", sellerStatus: "pending" } };
          }
          return { data: { ...user, role: "user" } };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const userId = session.userId;
          const filter = ObjectId.isValid(userId)
            ? { $or: [{ _id: new ObjectId(userId) }, { id: userId }] }
            : { id: userId };
          const user = await db.collection("users").findOne(filter, { projection: { isBanned: 1 } });
          if (user?.isBanned) {
            throw new APIError("FORBIDDEN", {
              message: "This account has been banned. Please contact support.",
            });
          }
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          sellerStatus: user.sellerStatus,
        }),
      },
    }),
    nextCookies(), // keep this last
  ],
});