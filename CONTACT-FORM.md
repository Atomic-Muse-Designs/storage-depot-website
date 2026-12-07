# Cloudflare contact form setup

The Worker routes `/api/*` to the Hono API and serves the existing site assets for other paths. The old database-only handler did not send email. Existing database data is untouched; new inquiries are submitted to Resend.

Configure `RESEND_API_KEY` as a **Worker secret** scoped to the verified sending domain, `CONTACT_FROM_EMAIL` as a bare address on that verified domain, and `CONTACT_TO_EMAIL` as the two intended inboxes, comma-separated, with no display names. These are runtime settings, not Vite or build variables. For a local test, set the same names in the ignored root `.env` for `bun run dev`. Do not commit keys.

Before approving a release, submit a clearly marked test using the actual form with Google telemetry blocked. Match the server's `contact_inquiry_accepted` message ID to the provider's Delivered event and confirm both inboxes received it. The browser confirmation is for provider acceptance; mailbox delivery is asynchronous. Invalid submissions, provider errors, and missing receipts do not emit an Ads conversion. Check Worker Logs for `contact_inquiry_failed` or `contact_inquiry_accepted`; the app does not log inquiry fields or credentials. Consider a rate-limiting rule for the public POST endpoint.
