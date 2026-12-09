import { describe, expect, it } from "vitest";
import { failureText, t, type LabelKey } from "./i18n";

describe("failureText", () => {
  it("names the field at fault, in the user's script", () => {
    expect(failureText("en", { kind: "invalid", param: "date" })).toMatch(/date/i);
    expect(failureText("te", { kind: "invalid", param: "date" })).toContain("తేదీ");
  });
  it("falls back to a general input message for an unknown param", () => {
    expect(failureText("en", { kind: "invalid", param: "weird" })).toBe(t("en", "badInput"));
    expect(failureText("en", { kind: "invalid", param: null })).toBe(t("en", "badInput"));
  });
  it("says try again in a minute on 429, and never shows codes", () => {
    expect(failureText("en", { kind: "rate_limited" })).toMatch(/minute/);
    for (const lang of ["te", "en"] as const) expect(failureText(lang, { kind: "unavailable" })).not.toMatch(/\d{3}/);
  });
});

describe("labels", () => {
  it("every label has both scripts", async () => {
    const keys = ["rateLimited", "noPanchangam", "continueBlanks", "offline", "stepList", "close"] as LabelKey[];
    for (const k of keys) for (const lang of ["te", "en"] as const) expect(t(lang, k).length).toBeGreaterThan(0);
  });
});
