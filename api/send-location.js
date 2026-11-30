// Emails the site owner one line per portfolio visit: city (from Vercel's geo headers) + device info.
const esc = (v) => String(v ?? "").slice(0, 200).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const cityFrom = (h) => {
  const part = (k) => { try { return decodeURIComponent(h[k] || ""); } catch { return ""; } };
  return [part("x-vercel-ip-city"), part("x-vercel-ip-country-region"), part("x-vercel-ip-country")].filter(Boolean).join(", ") || "Unknown";
};

export function buildEmail(d, city) {
  const dev = d.device || {};
  return `
    <h2>New portfolio visit</h2>
    <p><b>Time:</b> ${esc(d.timestamp)}</p>
    <p><b>City:</b> ${esc(city)}</p>
    <p><b>Device:</b> ${esc(dev.category)} · ${esc(dev.os)} · ${esc(dev.browser)}</p>
    <p><b>Model:</b> ${esc(d.model || "Not exposed by browser")}</p>
    <p>Screen: ${esc(dev.screen)} · Language: ${esc(dev.language)} · Timezone: ${esc(dev.timeZone)}</p>
  `;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const d = req.body;
  if (!d || typeof d !== "object" || typeof d.device !== "object") return res.status(400).json({ ok: false });
  const { RESEND_API_KEY, VISIT_EMAIL_TO, VISIT_EMAIL_FROM = "Portfolio <onboarding@resend.dev>" } = process.env;
  if (!RESEND_API_KEY || !VISIT_EMAIL_TO) return res.status(500).json({ ok: false, error: "not configured" });

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: VISIT_EMAIL_FROM, to: VISIT_EMAIL_TO, subject: "New portfolio visit", html: buildEmail(d, cityFrom(req.headers)) }),
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch {
    res.status(500).json({ ok: false });
  }
}
