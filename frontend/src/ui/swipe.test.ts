import { describe, expect, it } from "vitest";
import { classify, commits, dirOf } from "./swipe";

describe("swipe", () => {
  it("waits for enough movement, then locks sideways only when clearly sideways", () => {
    expect(classify(5, 3)).toBeNull();
    expect(classify(30, 5)).toBe("x");
    expect(classify(-30, 10)).toBe("x");
    // A diagonal scroll is a scroll, not a swipe.
    expect(classify(20, 18)).toBe("y");
    expect(classify(2, 40)).toBe("y");
  });

  it("commits past 30% of the width or on a quick flick", () => {
    expect(commits(130, 800, 390)).toBe(true);
    expect(commits(-60, 200, 390)).toBe(true);
    expect(commits(60, 600, 390)).toBe(false);
    expect(commits(20, 100, 390)).toBe(false);
  });

  it("swiping left goes forward", () => {
    expect(dirOf(-50)).toBe(1);
    expect(dirOf(50)).toBe(-1);
  });
});
