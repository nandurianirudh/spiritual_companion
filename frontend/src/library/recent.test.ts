import { beforeEach, describe, expect, it } from "vitest";
import { addRecent, getRecent } from "./recent";

const store = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  },
});

describe("recently opened", () => {
  beforeEach(() => store.clear());

  it("keeps the last five, newest first, each once", () => {
    for (const id of ["a", "b", "c", "d", "e", "f", "c"]) addRecent(id);
    expect(getRecent()).toEqual(["c", "f", "e", "d", "b"]);
  });

  it("ignores garbage in storage", () => {
    store.set("saarathi.librecent.v1", "{oops");
    expect(getRecent()).toEqual([]);
  });
});
