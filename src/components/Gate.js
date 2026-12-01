import { useEffect, useRef } from "react";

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

// Logs the visit (city via IP geo on the server) as soon as the site opens; no prompt.
const Gate = ({ children }) => {
  const sent = useRef(false); // StrictMode runs effects twice in dev
  useEffect(() => {
    if (!sent.current) { sent.current = true; sendVisit(); }
  }, []);
  return children;
};

export default Gate;
