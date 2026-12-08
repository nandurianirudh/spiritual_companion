import { describe, expect, it } from "vitest";
import { buildSankalpamUrl, fetchSankalpam, sampleSankalpam, type SankalpamQuery } from "./client";

const q: SankalpamQuery = {
  lang: "te",
  date: "2026-08-29",
  time: "06:00",
  lat: 17.385,
  lng: 78.486,
  city: "Hyderabad",
  tz: "Asia/Kolkata",
};

const respond = (status: number, body: unknown): typeof fetch =>
  async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("buildSankalpamUrl", () => {
  it("encodes every query param", () => {
    const url = new URL(buildSankalpamUrl({ ...q, city: "Edison, NJ" }, "https://api.example.com"));
    expect(url.pathname).toBe("/v1/sankalpam");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      lang: "te",
      date: "2026-08-29",
      time: "06:00",
      lat: "17.3850",
      lng: "78.4860",
      city: "Edison, NJ",
      tz: "Asia/Kolkata",
    });
  });

  it("adds purpose, name and gotra only when set", () => {
    const url = new URL(buildSankalpamUrl({ ...q, purpose: "pooja", name: " అనిరుద్ధ ", gotra: "" }, "https://x.test"));
    expect(url.searchParams.get("purpose")).toBe("pooja");
    expect(url.searchParams.get("name")).toBe("అనిరుద్ధ");
    expect(url.searchParams.has("gotra")).toBe(false);
  });
});

describe("fetchSankalpam", () => {
  it("returns live data on 200", async () => {
    const live = { sankalpam: "x", panchangam: { date: "2026-08-29" } };
    const r = await fetchSankalpam(q, { fetchImpl: respond(200, live) });
    expect(r).toEqual({ kind: "live", data: live });
  });

  it("surfaces a 400 as an input error, never the sample", async () => {
    const r = await fetchSankalpam(q, { fetchImpl: respond(400, { detail: "Invalid date/time" }) });
    expect(r).toEqual({ kind: "error", message: "Invalid date/time" });
  });

  it.each([500, 502, 404])("falls back to the sample on %i", async (status) => {
    const r = await fetchSankalpam(q, { fetchImpl: respond(status, {}) });
    expect(r.kind).toBe("sample");
  });

  it("falls back to the sample when the network fails", async () => {
    const r = await fetchSankalpam({ ...q, lang: "en" }, {
      fetchImpl: async () => {
        throw new TypeError("Failed to fetch");
      },
    });
    expect(r).toMatchObject({ kind: "sample", data: sampleSankalpam("en") });
  });

  it("falls back to the sample on a malformed 200", async () => {
    const r = await fetchSankalpam(q, { fetchImpl: respond(200, { nope: true }) });
    expect(r.kind).toBe("sample");
  });

  it("rethrows when the caller aborts", async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    await expect(
      fetchSankalpam(q, {
        signal: ctrl.signal,
        fetchImpl: async () => {
          throw new DOMException("aborted", "AbortError");
        },
      }),
    ).rejects.toThrow();
  });
});
