import { ORPCError } from "@orpc/server";
import { z } from "zod";
import { base } from "../__core/app";
import { sendInquiry, type ContactEmailEnv } from "../contact-email";

export function createInquiries(env: ContactEmailEnv) {
  return {
    create: base
      .input(
        z.object({
          submissionId: z.uuid(),
          name: z.string().trim().min(1).max(120),
          email: z.string().trim().email().max(200),
          phone: z.string().trim().max(40).optional(),
          size: z.string().trim().max(60).optional(),
          timing: z.string().trim().max(200).optional(),
          message: z.string().trim().max(4000).optional(),
        }),
      )
      .handler(async ({ input, context }) => {
        // The oRPC endpoint is public, but browser requests must come from this site.
        const origin = context.headers.get("origin");
        const fetchSite = context.headers.get("sec-fetch-site");
        if (origin === "null" || (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none")) {
          throw new ORPCError("FORBIDDEN");
        }
        try {
          const id = await sendInquiry(env, input);
          console.info("contact_inquiry_accepted", { id });
          return { ok: true as const };
        } catch (error) {
          // The visitor and logs never receive inquiry content or provider response bodies.
          console.error("contact_inquiry_failed", error instanceof Error ? error.message : "unknown_error");
          throw new ORPCError("SERVICE_UNAVAILABLE", { message: "Unable to send inquiry" });
        }
      }),
  };
}
