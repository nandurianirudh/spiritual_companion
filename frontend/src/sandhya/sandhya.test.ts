import { describe, expect, it } from "vitest";
import type { SandhyaStep } from "../api/client";
import samples from "../api/sample-sandhya.json";
import { buildSlots, sections } from "../pooja/flow";
import { isLate, timeOf, visibleSteps } from "./sandhya";

const steps = (samples as unknown as Record<string, Record<string, { steps: SandhyaStep[] }>>).te!.pratah!.steps;
const H = 3_600_000;

describe("sandhya", () => {
  it("maps purposes to times", () => {
    expect(timeOf("sandhya_pratah")).toBe("pratah");
    expect(timeOf("sandhya_madhyahnika")).toBe("madhyahnika");
    expect(timeOf("sandhya_sayam")).toBe("sayam");
  });

  it("decides the chaturtha arghya from the clock (book Q40)", () => {
    const rise = 6 * H, set = 18 * H;
    expect(isLate("sunrise", 5 * H, rise, set)).toBe(false);
    expect(isLate("sunrise", 7 * H, rise, set)).toBe(true);
    // madhyahna ends at 3/5 of the day: 06:00 + 7.2h = 13:12
    expect(isLate("madhyahna_end", 13 * H, rise, set)).toBe(false);
    expect(isLate("madhyahna_end", 14 * H, rise, set)).toBe(true);
    expect(isLate("sunset", 19 * H, rise, set)).toBe(true);
  });

  it("hides the late-only steps unless late", () => {
    const on = visibleSteps(steps, true).map((s) => s.id);
    const off = visibleSteps(steps, false).map((s) => s.id);
    expect(on).toContain("chaturtha_arghya");
    expect(off).not.toContain("chaturtha_arghya");
    expect(off).not.toContain("pranayamam_late");
    expect(on.length - off.length).toBe(2);
  });

  it("expands the sandhya step after the Sankalpam; Gayatri and upasthanam are the main part", () => {
    const vis = visibleSteps(steps, false);
    const slots = buildSlots(["shuddhi", "achamanam", "pranayamam", "sankalpam", "sandhya"], 0, 1, vis);
    expect(slots).toHaveLength(4 + vis.length);
    const { prep, main } = sections(slots);
    expect(prep).toBe(4 + vis.filter((s) => s.segment === "preparation").length);
    expect(main).toBe(vis.filter((s) => s.segment !== "preparation").length);
  });
});
