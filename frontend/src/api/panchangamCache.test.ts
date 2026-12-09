import { beforeEach, describe, expect, it } from "vitest";
import type { components } from "./schema";
import { clearPanchangamCache, getCached, putCached, validUntil } from "./panchangamCache";

type Panchangam = components["schemas"]["Panchangam"];

const store = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  },
});

// 2026-08-29 Hyderabad: sunrise 06:03, yoga ends 06:35, tithi/karana 09:57, nakshatra next day 03:42.
const p = {
  sunrise: "2026-08-29T06:03:05+05:30",
  sunset: "2026-08-29T18:34:12+05:30",
  transitions: {
    tithi: { name: "a", end_time: "2026-08-29T09:57:17+05:30", next_name: "b" },
    nakshatra: { name: "a", end_time: "2026-08-30T03:42:06+05:30", next_name: "b" },
    yoga: { name: "a", end_time: "2026-08-29T06:35:47+05:30", next_name: "b" },
    karana: { name: "a", end_time: "2026-08-29T09:57:17+05:30", next_name: "b" },
  },
} as unknown as Panchangam;

const q = { lang: "te", date: "2026-08-29", time: "06:10", lat: 17.385, lng: 78.486, tz: "Asia/Kolkata" };

beforeEach(() => clearPanchangamCache());

describe("panchangam cache", () => {
  it("is valid until 1 minute before the first anga ends", () => {
    const from = Date.parse("2026-08-29T06:10:00+05:30");
    expect(new Date(validUntil(p, from)).toISOString()).toBe(new Date(Date.parse("2026-08-29T06:34:47+05:30")).toISOString());
  });

  it("before sunrise, the vara change at sunrise ends it", () => {
    const from = Date.parse("2026-08-29T05:00:00+05:30");
    expect(validUntil(p, from)).toBe(Date.parse("2026-08-29T06:02:05+05:30"));
  });

  it("serves the stored answer inside the window and misses outside it", () => {
    putCached(q, p);
    expect(getCached({ ...q, time: "06:20" })).toEqual(p);
    expect(getCached({ ...q, time: "06:35" })).toBeNull(); // within the last minute
    expect(getCached({ ...q, time: "06:05" })).toBeNull(); // before the fetched time
    expect(getCached({ ...q, time: "07:00" })).toBeNull();
  });

  it("keys by date and rounded place, never by name", () => {
    putCached(q, p);
    expect(getCached({ ...q, lat: 17.3851, lng: 78.4859 })).toEqual(p);
    expect(getCached({ ...q, lat: 17.5 })).toBeNull();
    expect(getCached({ ...q, date: "2026-08-30" })).toBeNull();
    expect(getCached({ ...q, lang: "en" })).toBeNull();
    expect(Object.keys(JSON.parse(store.get("saarathi.panchangam.v1")!))).toEqual(["te|2026-08-29|17.39|78.49|Asia/Kolkata"]);
  });
});
