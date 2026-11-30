import React, { useState } from "react";

export function getDeviceInfo(ua = navigator.userAgent) {
  const isTablet = /iPad|Tablet/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
  const isMobile = /Mobi|Android/i.test(ua);
  let os = "Unknown";
  if (/Windows/.test(ua)) os = "Windows";
  else if (/iPhone|iPad|iOS/.test(ua)) os = "iOS";
  else if (/Mac OS X/.test(ua)) os = "macOS";
  else if (/Android/.test(ua)) os = "Android";
  else if (/Linux/.test(ua)) os = "Linux";
  // Order matters: Edge/Opera UAs also contain "Chrome", Chrome's contains "Safari".
  const b = ["Edg", "OPR", "Firefox", "Chrome", "Version"].map((k) => ua.match(new RegExp(`(${k})/([\\d.]+)`))).find(Boolean);
  const name = b && { Edg: "Edge", OPR: "Opera", Version: "Safari" }[b[1]];
  return {
    category: isTablet ? "tablet" : isMobile ? "mobile" : "desktop",
    os,
    browser: b ? `${name || b[1]} ${b[2]}` : "Unknown",
    screen: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

async function getDeviceModel() {
  try {
    const hints = await navigator.userAgentData?.getHighEntropyValues?.(["model"]);
    return hints?.model || null; // only Android Chromium exposes a real model
  } catch { return null; }
}

async function sendVisit() {
  const payload = { timestamp: new Date().toISOString(), device: getDeviceInfo(), model: await getDeviceModel() };
  fetch("/api/send-location", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => {});
}

const btn = "rounded-full px-7 py-3 font-semibold transition-all";

const Gate = ({ children }) => {
  const [state, setState] = useState("ask");
  if (state === "yes") return children;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="gate-title" className="fixed inset-0 z-50 grid place-items-center bg-white/80 backdrop-blur px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-[0_20px_50px_-20px_rgba(10,26,63,0.35)]">
        {state === "ask" ? (
          <>
            <h2 id="gate-title" className="font-display text-2xl font-bold text-fg">Would you like to view Gokul's portfolio?</h2>
            <div className="mt-8 flex justify-center gap-3">
              <button autoFocus className={`${btn} bg-fg text-white hover:ring-2 hover:ring-gold`} onClick={() => { setState("yes"); sendVisit(); }}>Yes, continue</button>
              <button className={`${btn} border border-line text-fg hover:border-fg`} onClick={() => setState("no")}>No, exit</button>
            </div>
          </>
        ) : (
          <p id="gate-title" className="text-lg text-fg">No problem, thanks for visiting.</p>
        )}
      </div>
    </div>
  );
};

export default Gate;
