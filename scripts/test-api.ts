// Runs api/contact.ts against a fake Resend. Usage: npm run test:api
import assert from "node:assert/strict";
import { GET, OPTIONS, POST } from "../api/contact.ts";

const ORIGIN = "https://site.example";
let calls: { url: string; init: RequestInit }[] = [];
globalThis.fetch = (async (url: string, init: RequestInit) => {
  calls.push({ url, init });
  return new Response("{}", { status: 200 });
}) as typeof fetch;

const req = (body: unknown, headers: Record<string, string> = {}, ip = "1.1.1.1") =>
  new Request("https://site.example/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, "x-forwarded-for": ip, host: "site.example", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const good = { name: "Ann", email: "ann@example.com", message: "Hello, I like your portfolio!", website: "" };
const json = async (r: Response) => (await r.json()) as Record<string, unknown>;

// 1. not configured
for (const k of ["RESEND_API_KEY", "CONTACT_TO", "CONTACT_FROM", "ALLOWED_ORIGIN"]) delete process.env[k];
let r = await POST(req(good));
assert.equal(r.status, 503); assert.equal((await json(r)).error, "not_configured");

process.env.RESEND_API_KEY = "re_test"; process.env.CONTACT_TO = "me@example.com"; process.env.CONTACT_FROM = "Site <site@example.com>";
// 2. same-host origin accepted without ALLOWED_ORIGIN, foreign rejected
r = await POST(req(good, { origin: "https://evil.example" }, "2.2.2.2"));
assert.equal(r.status, 403);
r = await POST(req(good, {}, "3.3.3.3"));
assert.equal(r.status, 200); assert.equal((await json(r)).ok, true);
assert.equal(calls.length, 1);
const sent = JSON.parse(String(calls[0]!.init.body));
assert.equal(sent.reply_to, "ann@example.com"); assert.deepEqual(sent.to, ["me@example.com"]);
assert.equal((calls[0]!.init.headers as Record<string, string>).Authorization, "Bearer re_test");
assert.equal(r.headers.get("access-control-allow-origin"), ORIGIN);

// 3. ALLOWED_ORIGIN list
process.env.ALLOWED_ORIGIN = "https://other.example, https://site.example/";
r = await POST(req(good, {}, "4.4.4.4")); assert.equal(r.status, 200);
process.env.ALLOWED_ORIGIN = "https://other.example";
r = await POST(req(good, {}, "5.5.5.5")); assert.equal(r.status, 403);
process.env.ALLOWED_ORIGIN = ORIGIN;

// 4. validation, header injection, honeypot, bad bodies
calls = [];
for (const [i, bad] of ["a@b.co,evil@x.io", "a@b.co\r\nBcc: x@y.z", "a b@c.de", "<a@b.co>"].entries()) {
  r = await POST(req({ ...good, email: bad }, {}, `7.7.7.${i}`));
  assert.equal(r.status, 422, `e-mail ${JSON.stringify(bad)} must be rejected, so it never reaches reply_to`);
}
assert.equal(calls.length, 0, "nothing is sent for invalid e-mails");
r = await POST(req({ ...good, name: "", email: "nope", message: "short" }, {}, "6.6.6.6"));
assert.equal(r.status, 422); assert.deepEqual((await json(r)).fields, ["name", "email", "message"]);
r = await POST(req({ ...good, message: "x".repeat(2001) }, {}, "6.6.6.7")); assert.equal(r.status, 422);
r = await POST(req({ ...good, name: "A\r\nBcc: x@y.z" }, {}, "6.6.6.8")); assert.equal(r.status, 200);
assert.ok(!/[\r\n]/.test(JSON.parse(String(calls[0]!.init.body)).subject), "subject must be one line");
calls = [];
r = await POST(req({ ...good, website: "http://spam" }, {}, "7.7.7.7"));
assert.equal(r.status, 200); assert.equal(calls.length, 0, "honeypot must not send");
r = await POST(req("{not json", {}, "8.8.8.8")); assert.equal(r.status, 400);
r = await POST(req("[]", {}, "8.8.8.9")); assert.equal(r.status, 400);

// 5. rate limit: 3 per window per IP
calls = [];
const codes: number[] = [];
for (let i = 0; i < 4; i++) codes.push((await POST(req(good, {}, "9.9.9.9"))).status);
assert.deepEqual(codes, [200, 200, 200, 429]);

// 6. Resend failures and preflight
globalThis.fetch = (async () => new Response("{}", { status: 500 })) as typeof fetch;
r = await POST(req(good, {}, "10.0.0.1")); assert.equal(r.status, 502); assert.equal((await json(r)).error, "send_failed");
globalThis.fetch = (async () => new Response(JSON.stringify({ name: "validation_error", message: "domain is not verified" }), { status: 403 })) as typeof fetch;
r = await POST(req(good, {}, "10.0.0.2")); assert.equal(r.status, 502); assert.equal((await json(r)).error, "provider_rejected");
r = GET(); const h = await json(r); assert.equal(h.configured, true); assert.deepEqual(h.missing, []);
delete process.env.CONTACT_FROM; assert.deepEqual((await json(GET())).missing, ["CONTACT_FROM"]); process.env.CONTACT_FROM = "Site <site@example.com>";
const pre = OPTIONS(new Request("https://site.example/api/contact", { method: "OPTIONS", headers: { origin: ORIGIN, host: "site.example" } }));
assert.equal(pre.status, 204); assert.equal(pre.headers.get("access-control-allow-origin"), ORIGIN);
assert.equal(OPTIONS(new Request("https://site.example/api/contact", { method: "OPTIONS", headers: { origin: "https://evil.example" } })).status, 403);

console.log("api/contact tests passed");
