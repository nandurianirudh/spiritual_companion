import { describe, expect, it } from "vitest";
import { href, parseRoute } from "./route";

describe("parseRoute", () => {
  it.each([
    ["", { tab: "today" }],
    ["#/today", { tab: "today" }],
    ["#/home", { tab: "today" }],
    ["#/practice/pooja", { tab: "today", practice: "pooja" }],
    ["#/library", { tab: "library" }],
    ["#/library/achamanam", { tab: "library", step: "achamanam" }],
    ["#/library/text/mangalam", { tab: "library", text: "mangalam" }],
    ["#/library/text/mangalam/12", { tab: "library", text: "mangalam", verse: 12 }],
    ["#/library/text/mangalam/0", { tab: "library", text: "mangalam" }],
    ["#/profile", { tab: "profile" }],
    ["#/profile/about", { tab: "profile", page: "about" }],
    ["#/profile/faq", { tab: "profile", page: "faq" }],
    ["#/terms", { tab: "profile", page: "terms" }],
    ["#/junk", { tab: "today" }],
    ["#/practice/%E0%A4", { tab: "today" }],
  ])("%s", (hash, route) => expect(parseRoute(hash)).toEqual(route));

  it("round-trips hrefs", () => {
    expect(parseRoute(href.practice("sandhyavandanam"))).toEqual({ tab: "today", practice: "sandhyavandanam" });
    expect(parseRoute(href.library("pravara"))).toEqual({ tab: "library", step: "pravara" });
  });
});
