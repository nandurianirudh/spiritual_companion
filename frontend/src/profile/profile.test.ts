import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, parseProfile } from "./profile";

describe("parseProfile", () => {
  it("returns defaults for missing or broken data", () => {
    expect(parseProfile(null)).toEqual(EMPTY_PROFILE);
    expect(parseProfile("{not json")).toEqual(EMPTY_PROFILE);
  });

  it("keeps valid fields and drops unknown places", () => {
    const p = parseProfile(JSON.stringify({ name: "అనిరుద్ధ", gotra: "కౌశిక", placeId: "nowhere", lang: "en" }));
    expect(p).toEqual({ ...EMPTY_PROFILE, name: "అనిరుద్ధ", gotra: "కౌశిక", lang: "en" });
  });

  it("reads header choices and falls back to Short and system theme", () => {
    expect(parseProfile(JSON.stringify({ theme: "dark", length: "long", ashtottaram: "goda_ashtottaram" }))).toMatchObject({
      theme: "dark",
      length: "long",
      ashtottaram: "goda_ashtottaram",
    });
    expect(parseProfile(JSON.stringify({ theme: "blue", length: "x", ashtottaram: "<b>" }))).toMatchObject({
      theme: "system",
      length: "short",
      ashtottaram: "krishna_ashtottaram",
    });
  });
});
