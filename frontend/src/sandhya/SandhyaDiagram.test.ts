import { describe, expect, it } from "vitest";
import { diagramMarkup, isDiagram } from "./SandhyaDiagram";

describe("sandhya diagrams", () => {
  it("knows the backend's diagram ids", () => {
    for (const id of ["sprinkle", "palm", "arghya", "compass", "sun_mudra", "avahana"]) expect(isDiagram(id)).toBe(true);
    expect(isDiagram("other")).toBe(false);
    expect(isDiagram(null)).toBe(false);
  });
  it("draws the app's Thenkalai namam on front figures", () => {
    for (const id of ["sprinkle", "palm", "sun_mudra", "avahana"] as const)
      expect(diagramMarkup(id, "en")).toContain("M89 32 H95 V56 H105 V32 H111 V61 H102 V67 H98 V61 H89 Z");
  });
  it("labels in the chosen script", () => {
    expect(diagramMarkup("sprinkle", "te")).toContain("తల");
    expect(diagramMarkup("sprinkle", "en")).toContain(">head<");
  });
  it("starts the compass at the first direction", () => {
    expect(diagramMarkup("compass", "en", "east")).toContain(">1 E<");
    expect(diagramMarkup("compass", "en", "west")).toContain(">1 W<");
    expect(diagramMarkup("compass", "en", "west")).toContain(">2 N<");
  });
});
