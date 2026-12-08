import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, parseProfile } from "./profile";

describe("parseProfile", () => {
  it("returns defaults for missing or broken data", () => {
    expect(parseProfile(null)).toEqual(EMPTY_PROFILE);
    expect(parseProfile("{not json")).toEqual(EMPTY_PROFILE);
  });

  it("keeps valid fields and drops unknown places", () => {
    const p = parseProfile(JSON.stringify({ name: "అనిరుద్ధ", gotra: "కౌశిక", placeId: "nowhere", lang: "en" }));
    expect(p).toEqual({ name: "అనిరుద్ధ", gotra: "కౌశిక", placeId: EMPTY_PROFILE.placeId, lang: "en" });
  });
});
