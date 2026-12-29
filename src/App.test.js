import { render, screen } from "@testing-library/react";
import App from "./App";
import { splitName } from "./components/ProjectList";

test("renders name heading", () => {
  render(<App />);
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


import { spherePoints } from "./components/StackGlobe";
test("stack globe spreads chips on the sphere surface", () => {
  const pts = spherePoints(16, 2);
  expect(pts).toHaveLength(16);
  pts.forEach((p) => expect(Math.hypot(...p)).toBeCloseTo(2));
});

import { pickNew, parseMeta } from "../api/projects";
test("api picks only new, ready projects with a clean alias", () => {
  const prod = (alias, readyState = "READY") => ({ targets: { production: { readyState, alias } } });
  const list = [
    { name: "old", createdAt: 1, ...prod(["old.vercel.app"]) },
    { name: "new", createdAt: 10, ...prod(["new-x-gokkull04s-projects.vercel.app", "new-git-main-a.vercel.app", "new.dev"]) },
    { name: "broken", createdAt: 10, ...prod(["broken.vercel.app"], "ERROR") },
    { name: "auto", createdAt: 10, ...prod(["auto-gokkull04s-projects.vercel.app"]) },
  ];
  expect(pickNew(list, 5)).toEqual([{ name: "new", createdAt: 10, host: "new.dev" }]);
});

test("api reads title, description and image from a page", () => {
  const html = `<title>Nila | home</title><meta content="It&#x27;s &amp; calm" name="description"><meta property='og:image' content='/og.png'>`;
  expect(parseMeta(html)).toEqual({ title: "Nila", description: "It's & calm", image: "/og.png" });
});
