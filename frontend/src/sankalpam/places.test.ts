import { describe, expect, it } from "vitest";
import { nowIn } from "./places";

describe("nowIn", () => {
  it("formats date and time in the place's timezone", () => {
    const instant = new Date("2026-08-29T00:30:00Z");
    expect(nowIn("Asia/Kolkata", instant)).toEqual({ date: "2026-08-29", time: "06:00" });
    expect(nowIn("America/Chicago", instant)).toEqual({ date: "2026-08-28", time: "19:30" });
  });
});
