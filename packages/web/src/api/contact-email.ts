import { z } from "zod";

export interface ContactEmailEnv {
  RESEND_API_KEY?: string;
  CONTACT_FROM_EMAIL?: string;
  CONTACT_TO_EMAIL?: string;
}

type Inquiry = {
  submissionId: string;
  name: string;
  email: string;
  phone?: string;
  size?: string;
  timing?: string;
  message?: string;
};

const email = z.email();
const receipt = z.object({ id: z.string().min(1) });

export async function sendInquiry(env: ContactEmailEnv, inquiry: Inquiry) {
  const key = env.RESEND_API_KEY?.trim();
  const from = env.CONTACT_FROM_EMAIL?.trim();
  const to = [...new Set((env.CONTACT_TO_EMAIL ?? "").split(",").map(address => address.trim()).filter(Boolean))];
  if (!key || !email.safeParse(from).success || !to.length || !to.every(address => email.safeParse(address).success)) {
    throw new Error("email_not_configured");
  }

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `storage-depot-inquiry/${inquiry.submissionId}`,
      },
      body: JSON.stringify({
        from: `Storage Depot Website <${from}>`,
        to,
        reply_to: inquiry.email,
        subject: "New Storage Depot website inquiry",
        text: [
          `Name: ${inquiry.name}`,
          `Email: ${inquiry.email}`,
          `Phone: ${inquiry.phone || "Not provided"}`,
          `Unit size: ${inquiry.size || "Not provided"}`,
          `Timing: ${inquiry.timing || "Not provided"}`,
          "",
          inquiry.message || "No additional message.",
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new Error("email_provider_unreachable");
  }
  if (!response.ok) throw new Error(`email_provider_http_${response.status}`);
  const result = receipt.safeParse(await response.json().catch(() => null));
  if (!result.success) throw new Error("email_provider_missing_receipt");
  return result.data.id;
}
