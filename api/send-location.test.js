// @vitest-environment node
import { vi, test, expect, beforeEach, afterEach } from "vitest";
import handler, { buildEmail } from "./send-location.js";

const res = () => { const r = { code: 0, body: null }; r.status = (c) => { r.code = c; return r; }; r.json = (b) => { r.body = b; return r; }; r.end = () => r; return r; };
const body = { timestamp: "2026-11-26T00:00:00Z", device: { category: "desktop", os: "macOS", browser: "Chrome 131" }, model: null };

beforeEach(() => { process.env.RESEND_API_KEY = "test-key"; process.env.VISIT_EMAIL_TO = "owner@example.com"; });
afterEach(() => vi.unstubAllGlobals());

test("rejects non-POST and bad bodies", async () => {
  const r1 = res(); await handler({ method: "GET", headers: {} }, r1); expect(r1.code).toBe(405);
  const r2 = res(); await handler({ method: "POST", headers: {}, body: "x" }, r2); expect(r2.code).toBe(400);
});

test("sends an email with city from Vercel geo headers", async () => {
  const fetchMock = vi.fn(() => Promise.resolve({ ok: true }));
  vi.stubGlobal("fetch", fetchMock);
  const r = res();
  await handler({ method: "POST", headers: { "x-vercel-ip-city": "S%C3%A3o%20Paulo", "x-vercel-ip-country": "BR" }, body }, r);
  expect(r.code).toBe(200);
  const [url, opts] = fetchMock.mock.calls[0];
  expect(url).toBe("https://api.resend.com/emails");
  expect(opts.headers.Authorization).toBe("Bearer test-key");
  const sent = JSON.parse(opts.body);
  expect(sent.to).toBe("owner@example.com");
  expect(sent.html).toContain("São Paulo, BR");
});

test("fails closed when not configured or Resend errors", async () => {
  delete process.env.RESEND_API_KEY;
  const r1 = res(); await handler({ method: "POST", headers: {}, body }, r1); expect(r1.code).toBe(500);
  process.env.RESEND_API_KEY = "k";
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: false })));
  const r2 = res(); await handler({ method: "POST", headers: {}, body }, r2); expect(r2.code).toBe(502);
});

test("escapes visitor-supplied fields in the email", () => {
  const html = buildEmail({ device: { os: "<img src=x onerror=alert(1)>" } }, "Unknown");
  expect(html).not.toContain("<img");
  expect(html).toContain("&#60;img");
});
