import { describe, expect, it } from "vitest";
import { EMPTY_PROFILE, parseProfile, placeOf } from "./profile";

describe("parseProfile", () => {
  it("returns defaults for missing or broken data", () => {
    expect(parseProfile(null)).toEqual(EMPTY_PROFILE);
    expect(parseProfile("{not json")).toEqual(EMPTY_PROFILE);
  });

  it("keeps valid fields and drops unknown places", () => {
    const p = parseProfile(JSON.stringify({ name: "అనిరుద్ధ", gotra: "కౌశిక", placeId: "nowhere", lang: "te" }));
    expect(p).toEqual({ ...EMPTY_PROFILE, name: "అనిరుద్ధ", gotra: "కౌశిక", lang: "te" });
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

describe("first visit and time zone", () => {
  it("opens in English with India time until the user chooses", () => {
    expect(EMPTY_PROFILE.lang).toBe("en");
    expect(EMPTY_PROFILE.tz).toBe("Asia/Kolkata");
    expect(parseProfile(JSON.stringify({ lang: "te" })).lang).toBe("te");
  });

  it("keeps a real time zone and drops a made-up one", () => {
    expect(parseProfile(JSON.stringify({ tz: "America/Chicago" })).tz).toBe("America/Chicago");
    expect(parseProfile(JSON.stringify({ tz: "Nowhere/Here" })).tz).toBe("Asia/Kolkata");
  });
});

describe("my location", () => {
  it("keeps a saved location and uses it as the place", () => {
    const p = parseProfile(JSON.stringify({ placeId: "here", here: { lat: 32.8, lng: -96.8, tz: "America/Chicago" } }));
    expect(p.placeId).toBe("here");
    expect(placeOf(p)).toMatchObject({ city: "My location", lat: 32.8, tz: "America/Chicago" });
  });
  it("falls back when the saved location is broken", () => {
    const p = parseProfile(JSON.stringify({ placeId: "here", here: { lat: 300, lng: 0, tz: "Nowhere/X" } }));
    expect(p.placeId).toBe("hyderabad");
    expect(p.here).toBeUndefined();
  });
});
