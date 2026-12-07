import { afterEach, expect, mock, test } from "bun:test";
import worker from "../src/worker";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const emailEnv = { RESEND_API_KEY: "unit-test-key", CONTACT_FROM_EMAIL: "sender@example.com", CONTACT_TO_EMAIL: "team@example.com, copy@example.com" };
const env = { ...emailEnv, ASSETS: { fetch: async () => new Response("SPA") } };
const input = { submissionId: "b3c452f9-3ae1-451a-8003-9cf30fad6795", name: "QA", email: "qa@example.com", message: "Test inquiry" };
const post = (json = input, headers = {}) => new Request("https://example.com/api/rpc/inquiries/create", {
  method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify({ json }),
});

function stubFetch(handler: (url: string, init?: RequestInit) => Promise<Response>) {
  const fetchMock = mock(handler);
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

test("sends to the configured inboxes and requires a provider acceptance ID", async () => {
  const provider = stubFetch(async (url, init) => {
    expect(url).toBe("https://api.resend.com/emails");
    expect(new Headers(init?.headers).get("Idempotency-Key")).toBe(`storage-depot-inquiry/${input.submissionId}`);
    expect(JSON.parse(String(init?.body))).toMatchObject({ from: "Storage Depot Website <sender@example.com>", to: ["team@example.com", "copy@example.com"], reply_to: "qa@example.com" });
    return Response.json({ id: "qa-receipt" });
  });
  const response = await worker.fetch(post(), env);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ json: { ok: true } });
  expect(provider).toHaveBeenCalledTimes(1);
});

test("missing configuration, provider rejection, and missing receipt never return success", async () => {
  const provider = stubFetch(async () => new Response(null, { status: 403 }));
  expect((await worker.fetch(post(), { ...env, CONTACT_TO_EMAIL: undefined })).status).toBe(503);
  expect(provider).not.toHaveBeenCalled();
  expect((await worker.fetch(post(), env)).status).toBe(503);
  stubFetch(async () => Response.json({}));
  expect((await worker.fetch(post(), env)).status).toBe(503);
  stubFetch(async () => { throw new Error("network failure"); });
  expect((await worker.fetch(post(), env)).status).toBe(503);
});

test("invalid submissions, GET and cross-site requests cannot send email", async () => {
  const provider = stubFetch(async () => Response.json({ id: "never" }));
  expect((await worker.fetch(post({ ...input, email: "invalid" }), env)).status).toBe(400);
  expect((await worker.fetch(post(input, { "sec-fetch-site": "cross-site" }), env)).status).toBe(403);
  expect((await worker.fetch(new Request(post().url), env)).status).toBe(405);
  expect(await (await worker.fetch(new Request("https://example.com/contact"), env)).text()).toBe("SPA");
  expect(provider).not.toHaveBeenCalled();
});
