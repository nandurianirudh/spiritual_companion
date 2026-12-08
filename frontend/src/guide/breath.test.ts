import { expect, it } from "vitest";
import { phaseSeconds, ringTarget } from "./breath";

it("uses a 1:4:2 ratio", () => {
  expect([phaseSeconds("puraka", 3), phaseSeconds("kumbhaka", 3), phaseSeconds("rechaka", 3)]).toEqual([3, 12, 6]);
});

it("fills on the in-breath, stays full on hold, empties on the out-breath", () => {
  expect([ringTarget(null), ringTarget("puraka"), ringTarget("kumbhaka"), ringTarget("rechaka")]).toEqual([0, 1, 1, 0]);
});
