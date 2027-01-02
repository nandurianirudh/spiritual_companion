import { describe, expect, it } from "vitest";
import type { Practice, TextInfo, UpacharasResponse } from "../api/client";
import pooja from "../api/sample-pooja.json";
import practicesSample from "../api/sample-practices.json";
import { BLOCKS, libraryGroups, practicesUsing, recitedAt, type Block } from "./groups";

const practices = (practicesSample as unknown as Record<"en", { practices: Practice[] }>).en.practices;
const ups = (pooja as unknown as Record<"en", { upacharas: UpacharasResponse }>).en.upacharas;
const titles = Object.fromEntries(BLOCKS.map((b) => [b, b])) as Record<Block, string>;
const text = (id: string, kind: TextInfo["kind"]): TextInfo => ({ id, number: 1, title: id, kind, source: "", has_short: false, has_svara: false });

describe("library groups", () => {
  it("tags building blocks with the practices that use them, including expanded steps", () => {
    expect(practicesUsing("achamanam", practices, "en")).toEqual(["Sandhya", "Yajnopavita", "Pooja"]);
    expect(practicesUsing("pravara", practices, "en")).toEqual(["Sandhya"]);
    expect(practicesUsing("patra", practices, "en")).toEqual(["Pooja"]);
  });

  it("says where each pooja recitation is recited, marking Long-only ones", () => {
    const at = recitedAt(ups, "en");
    expect(at.get("purusha_suktam")).toMatch(/^Sn/);
    expect(at.get("lali")).toMatch(/· Long$/);
    expect(at.get("rama_ashtottaram")).toMatch(/· Long$/);
  });

  it("orders groups and sorts texts by kind, ashtottarams apart from other stotras", () => {
    const texts = [text("purusha_suktam", "vedic"), text("rama_ashtottaram", "stotra"), text("mangalam", "stotra"), text("lali", "song"), text("sk_ramanuja", "sankirtana"), text("samashti_prarthana_pratah", "prayer"), text("dhyana_srisailesa", "dhyana")];
    const groups = libraryGroups("en", titles, practices, texts, ups);
    expect(groups.map((g) => g.id)).toEqual(["blocks", "vedic", "ashtottaram", "shloka", "dhyana", "prayer", "sankirtana"]);
    expect(groups[0]!.rows.map((r) => r.id)).toEqual([...BLOCKS]);
    expect(groups.find((g) => g.id === "shloka")!.rows.map((r) => r.id)).toEqual(["mangalam"]);
    // Songs and sankirtanas are one group (user decision 2027-01-02).
    expect(groups.find((g) => g.id === "sankirtana")!.rows.map((r) => r.id)).toEqual(["lali", "sk_ramanuja"]);
    expect(groups.find((g) => g.id === "sankirtana")!.rows[0]!.tags).toEqual(["Pooja"]);
  });

  it("shows only the building blocks while texts are missing", () => {
    expect(libraryGroups("te", titles, practices, null, null).map((g) => g.id)).toEqual(["blocks"]);
  });
});
