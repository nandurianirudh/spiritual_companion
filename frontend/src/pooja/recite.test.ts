import { describe, expect, it } from "vitest";
import type { SandhyaLine } from "../api/client";
import samples from "../api/sample-sandhya.json";
import { firstVisible, fromHymn, fromTextResponse, startPlace, stripSvara } from "./recite";

const line = (kind: SandhyaLine["kind"], text: string, extra: Partial<SandhyaLine> = {}): SandhyaLine => ({
  kind,
  text,
  body_part: null,
  direction: null,
  direction_label: null,
  diagram: null,
  review: false,
  ...extra,
});

describe("recitation texts", () => {
  it("turns hymn instructions into notes on the verse they lead into", () => {
    const t = fromHymn("H", [
      [line("mantra", "viniyoga", { review: true })],
      [line("instruction", "look at the sun", { diagram: "sun_mudra" }), line("mantra", "a"), line("mantra", "b")],
    ]);
    expect(t.verses[0]).toEqual({ lines: ["viniyoga"], review: true });
    expect(t.verses[1]).toEqual({ lines: ["a", "b"], notes: [{ text: "look at the sun", diagram: "sun_mudra" }] });
  });

  it("keeps the noon sun mudra with the last rik of the real upasthanam", () => {
    const all = samples as unknown as Record<string, Record<string, { steps: { id: string; hymn: SandhyaLine[][] }[] }>>;
    const noon = all.te!.madhyahnika!.steps.find((s) => s.id === "upasthanam")!;
    const t = fromHymn("H", noon.hymn);
    expect(t.verses).toHaveLength(7);
    expect(t.verses.at(-1)!.notes?.[0]?.diagram).toBe("sun_mudra");
    expect(t.verses.at(-1)!.lines[0]).toContain("య ఉదగా");
  });

  it("wraps API texts verse by verse", () => {
    const t = fromTextResponse({ id: "x", number: 1, title: "X", kind: "stotra", source: "p.1", has_short: false, has_svara: false, length: "long", verses: [["a"], ["b", "c"]], notes: [[], []], repeats: [1, 1] });
    expect(t.verses).toEqual([{ lines: ["a"] }, { lines: ["b", "c"] }]);
    expect(t.hasSvara).toBe(false);
  });

  it("marks a sankirtana's pallavi and drops the cue to return to it, in both scripts", () => {
    const sk = (verses: string[][], kind: "sankirtana" | "song" = "sankirtana") =>
      fromTextResponse({ id: "k", number: 1, title: "K", kind, source: "p.1", has_short: false, has_svara: false, length: "long", verses, notes: verses.map(() => []), repeats: verses.map(() => 1) });
    const te = sk([["పల్లవి", "॥నారాయణ॥"], ["చరణం ॥", "॥నారాయణ॥"]]);
    expect(te.pallavi).toBe(true);
    expect(te.verses).toEqual([{ lines: ["పల్లవి"] }, { lines: ["చరణం ॥"] }]);
    expect(sk([["a", "||nārāyaṇa||"]]).verses).toEqual([{ lines: ["a"] }]);
    const song = sk([["a", "॥రామ॥"]], "song");
    expect(song.pallavi).toBeUndefined();
    expect(song.verses[0]!.lines).toHaveLength(2);
  });

  it("carries the book's cues and repeat counts", () => {
    const t = fromTextResponse({
      id: "s", number: 1, title: "S", kind: "stotra", source: "p.40", has_short: false, has_svara: false, length: "long",
      verses: [["a"], ["b"]],
      notes: [[{ text: "Fan the chamaram", diagram: "chamaram" }], []],
      repeats: [2, 1],
    });
    expect(t.verses[0]).toEqual({ lines: ["a"], notes: [{ text: "Fan the chamaram", diagram: "chamaram" }], repeat: 2 });
    expect(t.verses[1]).toEqual({ lines: ["b"] });
  });

  it("strips Vedic svara marks only", () => {
    expect(stripSvara("స॒హస్ర॑శీర్షా᳚ పురుషః")).toBe("సహస్రశీర్షా పురుషః");
    expect(stripSvara("sa\u0331hasra\u030Dśīrṣā\u030E")).toBe("sahasraśīrṣā");
    expect(stripSvara("vr̥tvā")).toBe("vr̥tvā");
  });

  it("opens the reader at the verse showing at the top of the box", () => {
    const bottoms = [100, 220, 340, 460];
    expect(firstVisible(bottoms, 0)).toBe(0);
    expect(firstVisible(bottoms, 150)).toBe(1);
    expect(firstVisible(bottoms, 335)).toBe(3);
    expect(firstVisible(bottoms, 9999)).toBe(3);
    expect(startPlace(2)).toEqual({ text: 0, verse: 0, status: ["todo", "todo"] });
  });
});
