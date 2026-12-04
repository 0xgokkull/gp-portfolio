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
