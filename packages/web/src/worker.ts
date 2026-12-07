import { createApi } from "./api";
import type { ContactEmailEnv } from "./api/contact-email";

interface Env extends ContactEmailEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/rpc/inquiries/create" && request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }
    if (pathname.startsWith("/api/")) return createApi(env).fetch(request);
    return env.ASSETS.fetch(request);
  },
};
