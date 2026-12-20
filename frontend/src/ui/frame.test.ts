import { describe, expect, it } from "vitest";
import { pageRange } from "../library/TextView";
import { backLabel } from "./i18n";

describe("small UI fixes (2026-12-20 pass)", () => {
  it("writes a page range as pp. with a space", () => {
    expect(pageRange("Nityānuṣṭhānamu p.114-119")).toBe("Nityānuṣṭhānamu, pp. 114-119");
    expect(pageRange("Nityānuṣṭhānamu p.5")).toBe("Nityānuṣṭhānamu, p. 5");
    expect(pageRange("Book")).toBe("Book");
  });
  it("names every back button the same way", () => {
    expect(backLabel("en", "library")).toBe("Back to Library");
    expect(backLabel("en", "you")).toBe("Back to You");
    expect(backLabel("te", "library")).toBe("వెనుకకు: గ్రంథాలయం");
  });
});
