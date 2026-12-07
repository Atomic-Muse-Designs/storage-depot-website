# Cloudflare contact form setup

The currently deployed `storage-depot` Worker serves static assets only, so the dashboard cannot add secret bindings to it. This change adds a Worker entry point that runs the Hono API for `/api/*` and keeps the existing static site and SPA fallback for other paths. New inquiries go through Resend; historical database data is untouched.

## Runtime settings

| Binding | Value |
| --- | --- |
| `CONTACT_FROM_EMAIL` | `notifications@send.storagedepot3h.com` |
| `CONTACT_TO_EMAIL` | `Lisa@3hmgt.com,atomicmusedesigns@gmail.com` |
| `RESEND_API_KEY` | Cloudflare Worker secret: the restricted Resend sending key for `send.storagedepot3h.com` |

The first two values are set in `wrangler.jsonc`. Enter the key only as a Worker runtime secret. Never put it in Wrangler `vars`, GitHub, Workers Builds variables, frontend code, or a `VITE_` variable.

## Stage without changing live traffic

From the reviewed branch, run `bun install --frozen-lockfile` and `bun run build:web`. Authenticate with `bunx wrangler login`, then verify that `bunx wrangler whoami` shows the account that owns `storage-depot`. Use the following in **Bash** to enter the key without echoing it or putting it in command history or a process argument:

```bash
(
  set +x
  umask 077
  secret_file=$(mktemp /tmp/storage-depot-secret.XXXXXX) || exit 1
  trap 'rm -f -- "$secret_file"' EXIT
  read -r -s -p 'Resend sending key: ' resend_key || exit 1
  printf '\n'
  [ -n "$resend_key" ] || exit 1
  printf 'RESEND_API_KEY=%s\n' "$resend_key" > "$secret_file" || exit 1
  unset resend_key
  bunx wrangler@4.171.1 versions upload --secrets-file "$secret_file"
)
```

[`versions upload`](https://developers.cloudflare.com/workers/configuration/secrets/) stages the code, assets, and secret together on the existing Worker without shifting production traffic. Record the returned version ID. Do not use `wrangler deploy`, `wrangler secret put`, or the dashboard's **Deploy** button before approval. After approval, deploy that exact version from the Worker’s **Deployments** tab. Coordinate the GitHub merge with Workers Builds so an automatic deploy does not replace the staged version unexpectedly.

## Verify before release

- Run `bun test packages/web/tests/contact.test.ts` to check success, validation, provider failures, and asset routing without sending email.
- Use the uploaded version URL if available, or test locally with `bunx wrangler@4.171.1 dev` after building. For local testing only, enter `RESEND_API_KEY` in an ignored `.dev.vars` file using a private editor and remove it when done.
- Block GTM, Google Analytics, and Google Ads network requests during browser QA. Submit one clearly labeled test through the actual form. Verify the form confirms success and queues one contact conversion. Match the `contact_inquiry_accepted` message ID in the Worker logs to the Resend sending record and confirm arrival in **both** inboxes. A Resend message ID means accepted for sending, not received.
- Verify a rejected submission shows no success or conversion. Simulate provider failure only off production, such as via the automated tests. The Worker logs `contact_inquiry_failed` without recording the key or inquiry fields.
