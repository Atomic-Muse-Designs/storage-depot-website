import type { RouterClient } from "@orpc/server";
import { createApp } from "./__core/app";
import { ping } from "./routes/ping";
import { createInquiries } from "./routes/inquiries";
import type { ContactEmailEnv } from "./contact-email";

// API features are oRPC procedures, one file per feature in ./routes/,
// composed into this router — typed end-to-end via the clients
// (web: src/web/lib/api.ts, mobile: lib/api.ts).
// Keep each routes/ file under 500 lines (`bun run lint` enforces this);
// split into more feature files as they grow.
// Patterns and examples: skills/app/references/api.md
function createRouter(env: ContactEmailEnv) {
  return { ping, inquiries: createInquiries(env) };
}

export type AppRouter = ReturnType<typeof createRouter>;
/** Typed client for the router — used by the web and mobile api clients. */
export type AppRouterClient = RouterClient<AppRouter>;

export function createApi(env: ContactEmailEnv) {
  return createApp(createRouter(env));
}

export default createApi(typeof process === "undefined" ? {} : process.env as ContactEmailEnv);
