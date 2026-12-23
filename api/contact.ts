// Vercel serverless function: POST /api/contact -> e-mail through Resend (REST API, no SDK).
//
// Environment variables (set them in Vercel, never in the repo):
//   RESEND_API_KEY  Resend API key
//   CONTACT_TO      where messages are delivered
//   CONTACT_FROM    verified sender, e.g. "Portfolio <contact@your-domain.com>"
//   ALLOWED_ORIGIN  site origin(s), comma separated, e.g. https://portfolio-sigma-liart-35.vercel.app
//                   (if empty, only same-host requests are accepted)
//
// Keep the limits below in sync with src/config.ts.
const LIMITS = { nameMax: 80, emailMax: 120, messageMin: 10, messageMax: 2000 } as const;
const RATE = { windowMs: 10 * 60 * 1000, max: 3 } as const; // per IP, per instance
const MAX_BODY = 10_000; // bytes

// not_configured: env vars are missing. provider_rejected: Resend refused (unverified sender domain,
// recipient not allowed in test mode, bad key). send_failed: network error or Resend outage.
type ErrorCode = "bad_request" | "invalid" | "forbidden" | "rate_limited" | "not_configured" | "provider_rejected" | "send_failed";

// Best-effort rate limit: memory lives as long as a warm function instance, so it slows
// bursts but is not a hard guarantee. Use Vercel Firewall rate limiting for a strict one.
const hits = new Map<string, number[]>();

function limited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE.windowMs);
  if (recent.length >= RATE.max) { hits.set(ip, recent); return true; }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < RATE.windowMs)) hits.delete(k);
  return false;
}

const allowedOrigins = (): string[] =>
  (process.env.ALLOWED_ORIGIN ?? "").split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);

/** The request's Origin if it is allowed (or absent), otherwise null. */
function checkOrigin(request: Request): { ok: boolean; origin: string | null } {
  const origin = request.headers.get("origin");
  const list = allowedOrigins();
  if (!origin) return { ok: true, origin: null }; // non-browser clients carry no Origin
  if (list.length) return { ok: list.includes(origin), origin: list.includes(origin) ? origin : null };
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  try { return { ok: new URL(origin).host === host, origin }; } catch { return { ok: false, origin: null }; }
}

function reply(status: number, body: Record<string, unknown>, origin: string | null): Response {
  const headers = new Headers({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  if (origin) { headers.set("Access-Control-Allow-Origin", origin); headers.set("Vary", "Origin"); }
  return new Response(JSON.stringify(body), { status, headers });
}
const fail = (status: number, error: ErrorCode, origin: string | null, extra: Record<string, unknown> = {}) =>
  reply(status, { ok: false, error, ...extra }, origin);

const clean = (v: unknown, max: number): string => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max + 1) : "");
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ");
const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;

export function OPTIONS(request: Request): Response {
  const { ok, origin } = checkOrigin(request);
  if (!ok || !origin) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  });
}

const REQUIRED_ENV = ["RESEND_API_KEY", "CONTACT_TO", "CONTACT_FROM"] as const;

/** GET /api/contact: a safe health check. Shows which variable NAMES are missing, never any value. */
export function GET(): Response {
  const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
  return reply(200, { ok: missing.length === 0, configured: missing.length === 0, missing, allowedOrigin: allowedOrigins().length > 0 }, null);
}

export async function POST(request: Request): Promise<Response> {
  const { ok, origin } = checkOrigin(request);
  if (!ok) return fail(403, "forbidden", null);

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) return fail(503, "not_configured", origin);

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (limited(ip)) return fail(429, "rate_limited", origin);

  let data: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return fail(413, "bad_request", origin);
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("not an object");
    data = parsed as Record<string, unknown>;
  } catch {
    return fail(400, "bad_request", origin);
  }

  // Honeypot: real visitors never see this field. Pretend success so bots learn nothing.
  if (typeof data.website === "string" && data.website.trim() !== "") return reply(200, { ok: true }, origin);

  const name = clean(data.name, LIMITS.nameMax);
  const email = clean(data.email, LIMITS.emailMax);
  const message = clean(data.message, LIMITS.messageMax);
  const fields: string[] = [];
  if (!name || name.length > LIMITS.nameMax) fields.push("name");
  if (!EMAIL_RE.test(email) || email.length > LIMITS.emailMax) fields.push("email");
  if (message.length < LIMITS.messageMin || message.length > LIMITS.messageMax) fields.push("message");
  if (fields.length) return fail(422, "invalid", origin, { fields });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: CONTACT_TO.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: email,
        subject: `Portfolio message from ${oneLine(name)}`.slice(0, 150),
        text: `Name: ${oneLine(name)}\nE-mail: ${email}\n\n${message}\n`, // plain text only: nothing to inject
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      // Log what Resend says (error name + its message, e.g. "domain is not verified"), never keys or the visitor's text
      const info = (await res.json().catch(() => ({}))) as { name?: string; message?: string };
      console.error("Resend rejected the message", res.status, info.name ?? "", String(info.message ?? "").slice(0, 200));
      return fail(502, res.status < 500 && res.status !== 429 ? "provider_rejected" : "send_failed", origin);
    }
    return reply(200, { ok: true }, origin);
  } catch {
    console.error("Resend request failed (network or timeout)");
    return fail(502, "send_failed", origin);
  }
}
