import { beforeEach, describe, expect, it } from "vitest";
import {
  OFFLINE_HEADER,
  blankSankalpam,
  buildSankalpamUrl,
  checkPlace,
  clearCache,
  fetchGotras,
  fetchPanchangam,
  fetchSankalpam,
  fetchText,
  type SankalpamQuery,
} from "./client";
import { isOffline, markLive } from "./offline";

const q: SankalpamQuery = {
  lang: "te",
  date: "2026-08-29",
  time: "06:00",
  lat: 17.385,
  lng: 78.486,
  city: "Hyderabad",
  tz: "Asia/Kolkata",
};

const respond =
  (status: number, body: unknown, headers: Record<string, string> = {}): typeof fetch =>
  async () =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

const down: typeof fetch = async () => {
  throw new TypeError("Failed to fetch");
};

beforeEach(() => {
  clearCache();
  markLive();
});

describe("buildSankalpamUrl", () => {
  it("encodes every query param, lat/lng at 2 decimals", () => {
    const url = new URL(buildSankalpamUrl({ ...q, city: "Edison, NJ" }, "https://api.example.com"));
    expect(url.pathname).toBe("/v1/sankalpam");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      lang: "te",
      date: "2026-08-29",
      time: "06:00",
      lat: "17.39",
      lng: "78.49",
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

describe("checkPlace", () => {
  it("accepts a normal query", () => expect(checkPlace(q)).toBeNull());
  it.each([
    [{ lat: 91 }, "lat"],
    [{ lng: -181 }, "lng"],
    [{ date: "2026-02-30" }, "date"],
    [{ date: "1900-01-01" }, "date"],
    [{ time: "24:00" }, "time"],
    [{ time: "6:00" }, "time"],
  ])("flags %o as %s", (patch, param) => expect(checkPlace({ ...q, ...patch })).toBe(param));
});

describe("fetchSankalpam", () => {
  it("returns live data on 200", async () => {
    const live = { sankalpam: "x", panchangam: { date: "2026-08-29" } };
    const r = await fetchSankalpam(q, { fetchImpl: respond(200, live) });
    expect(r).toEqual({ kind: "live", data: live });
  });

  it("surfaces a 400 as an input error on its parameter", async () => {
    const r = await fetchSankalpam(q, {
      fetchImpl: respond(400, { error: { code: "invalid_param", message: "bad date", param: "date" } }),
    });
    expect(r).toEqual({ kind: "invalid", param: "date", message: "bad date" });
  });

  it("says rate_limited on 429", async () => {
    expect((await fetchSankalpam(q, { fetchImpl: respond(429, {}) })).kind).toBe("rate_limited");
  });

  it.each([500, 502, 404])("is unavailable on %i, never the sample", async (status) => {
    expect(await fetchSankalpam(q, { fetchImpl: respond(status, {}) })).toEqual({ kind: "unavailable", status });
  });

  it("is unavailable when the network fails or the body is malformed", async () => {
    expect((await fetchSankalpam(q, { fetchImpl: down })).kind).toBe("unavailable");
    expect((await fetchSankalpam(q, { fetchImpl: respond(200, { nope: true }) })).kind).toBe("unavailable");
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

describe("blankSankalpam", () => {
  it("leaves every panchangam value as ____", () => {
    const text = blankSankalpam("te", "pooja");
    expect(text).toContain("____ సంవత్సరే");
    expect(text).not.toContain("పరాభవ");
  });
});

describe("book texts (cachedGet)", () => {
  const gotras = { gotras: [{ key: "కౌశిక", te: "కౌశిక", en: "Kaushika" }] };

  it("keeps a live answer for the session", async () => {
    let calls = 0;
    const f: typeof fetch = async (...a) => {
      calls++;
      return respond(200, gotras)(...a);
    };
    await fetchGotras(f);
    await fetchGotras(f);
    expect(calls).toBe(1);
    expect(isOffline()).toBe(false);
  });

  it("falls back to the bundled copy, marks offline, and never caches the fallback", async () => {
    const fallback = await fetchGotras(down);
    expect(fallback.length).toBeGreaterThan(0);
    expect(isOffline()).toBe(true);
    const live = await fetchGotras(respond(200, gotras));
    expect(live).toEqual(gotras.gotras);
    expect(isOffline()).toBe(false);
  });

  it("marks offline when the service worker served its saved copy", async () => {
    const text = { id: "t", title: "T", verses: [] };
    await fetchText("t", "te", "short", respond(200, text, { [OFFLINE_HEADER]: "1" }));
    expect(isOffline()).toBe(true);
  });

  it("returns null for a text it can't load", async () => {
    expect(await fetchText("nope", "te", "short", respond(404, {}))).toBeNull();
  });
});

describe("fetchPanchangam", () => {
  it("shares one request per place and minute, null on failure", async () => {
    let calls = 0;
    const f: typeof fetch = async (...a) => {
      calls++;
      return respond(200, { panchangam: { sunrise: "06:01" } })(...a);
    };
    const [a, b] = await Promise.all([fetchPanchangam(q, f), fetchPanchangam(q, f)]);
    expect(a).toEqual({ sunrise: "06:01" });
    expect(b).toBe(a);
    expect(calls).toBe(1);
    expect(await fetchPanchangam({ ...q, date: "2026-08-30" }, down)).toBeNull();
  });
});

describe("back online", () => {
  it("clears the saved answers and the Offline strip so screens refetch live", async () => {
    const { reconnected } = await import("./offline");
    let calls = 0;
    const f: typeof fetch = async (...a) => {
      calls++;
      return respond(200, { gotras: [] }, { [OFFLINE_HEADER]: "1" })(...a);
    };
    await fetchGotras(f);
    expect(isOffline()).toBe(true);
    reconnected();
    expect(isOffline()).toBe(false);
    await fetchGotras(f);
    expect(calls).toBe(2);
  });
});

describe("sankalpam reuse", () => {
  it("asks once while the panchangam is still valid, again after it changes", async () => {
    let calls = 0;
    const body = {
      sankalpam: "x",
      panchangam: {
        sunrise: "2026-08-29T06:03:05+05:30",
        transitions: { yoga: { name: "a", end_time: "2026-08-29T06:35:47+05:30", next_name: "b" } },
      },
    };
    const f: typeof fetch = async (...a) => {
      calls++;
      return respond(200, body)(...a);
    };
    await fetchSankalpam({ ...q, time: "06:10" }, { fetchImpl: f });
    await fetchSankalpam({ ...q, time: "06:20" }, { fetchImpl: f });
    expect(calls).toBe(1);
    await fetchSankalpam({ ...q, time: "06:40" }, { fetchImpl: f });
    expect(calls).toBe(2);
    await fetchSankalpam({ ...q, time: "06:20", name: "x" }, { fetchImpl: f });
    expect(calls).toBe(3); // a different name is a different text
  });
});
