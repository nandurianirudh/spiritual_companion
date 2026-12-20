import { describe, expect, it } from "vitest";
import { nowIn } from "./places";

describe("nowIn", () => {
  it("formats date and time in the place's timezone", () => {
    const instant = new Date("2026-08-29T00:30:00Z");
    expect(nowIn("Asia/Kolkata", instant)).toEqual({ date: "2026-08-29", time: "06:00" });
    expect(nowIn("America/Chicago", instant)).toEqual({ date: "2026-08-28", time: "19:30" });
  });
});

describe("time zones", () => {
  it("labels India as IST", async () => {
    const { zoneLabel } = await import("./places");
    expect(zoneLabel("Asia/Kolkata")).toBe("IST");
  });

  it("converts a clock between zones, both ways", async () => {
    const { convertClock, instantIn } = await import("./places");
    expect(convertClock("2026-12-19", "22:25", "Asia/Kolkata", "America/Chicago")).toEqual({ date: "2026-12-19", time: "10:55" });
    expect(convertClock("2026-12-19", "10:55", "America/Chicago", "Asia/Kolkata")).toEqual({ date: "2026-12-19", time: "22:25" });
    expect(instantIn("2026-08-29", "06:00", "Asia/Kolkata")).toBe(Date.parse("2026-08-29T00:30:00Z"));
  });

  it("knows a real zone from a made-up one", async () => {
    const { validTz } = await import("./places");
    expect(validTz("Europe/London")).toBe(true);
    expect(validTz("Mars/Olympus")).toBe(false);
  });
});
