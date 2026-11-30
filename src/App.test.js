import { render, screen } from "@testing-library/react";
import App from "./App";
import { splitName } from "./components/ProjectList";

import { fireEvent } from "@testing-library/react";
import { vi } from "vitest";

test("gate: Yes reveals the portfolio and logs one visit", async () => {
  const fetchMock = vi.fn(() => Promise.resolve({ ok: true }));
  vi.stubGlobal("fetch", fetchMock);
  render(<App />);
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /yes/i }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/gokul\s*priyan/i);
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  const [url, opts] = fetchMock.mock.calls[0];
  expect(url).toBe("/api/send-location");
  expect(JSON.parse(opts.body).device.category).toBeDefined();
  vi.unstubAllGlobals();
});

test("gate: No shows the exit message and logs nothing", () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /no/i }));
  expect(screen.getByText(/thanks for visiting/i)).toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

import { getDeviceInfo } from "./components/Gate";
test("device parsing names the right browser and OS", () => {
  const chromeMac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const edgeWin = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  expect(getDeviceInfo(chromeMac)).toMatchObject({ os: "macOS", browser: "Chrome 131.0.0.0", category: "desktop" });
  expect(getDeviceInfo(edgeWin)).toMatchObject({ os: "Windows", browser: "Edge 131.0.0.0" });
  expect(getDeviceInfo(iphone)).toMatchObject({ os: "iOS", browser: "Safari 18.0", category: "mobile" });
});

test("renders name heading", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /yes/i }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/gokul\s*priyan/i);
});

test("splits project tags out of names", () => {
  expect(splitName("FirM (Winner)")).toEqual({ title: "FirM", tag: "Winner" });
  expect(splitName("Hubive")).toEqual({ title: "Hubive", tag: null });
});

import { frameAt } from "./components/DevReel";
test("dev reel timeline types code before terminal and ends with a block", () => {
  expect(frameAt(5).code).toBe("// SP");
  expect(frameAt(5).term).toBe("");
  const end = frameAt(10000);
  expect(end.term).toMatch(/confirmed/);
  expect(end.block).toBe(true);
});

import { ringOffset } from "./components/ProjectList";
test("coverflow wraps to the shortest side", () => {
  expect(ringOffset(21, 0, 22)).toBe(-1);
  expect(ringOffset(1, 21, 22)).toBe(2);
});

