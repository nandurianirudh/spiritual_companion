import { describe, expect, it } from "vitest";
import { FAQ } from "../content/faq";
import { sourceLine } from "./FaqScreen";

describe("FAQ source line", () => {
  it("keeps the book's own question number in the answer, not the list", () => {
    expect(sourceLine("en", { book: 12, page: 40 })).toBe("Book, question 12 · p. 40");
    expect(sourceLine("te", { book: 12, page: 40 })).toBe("పుస్తకం, ప్రశ్న 12 · పుట 40");
  });
  it("names reference lists and plain pages", () => {
    expect(sourceLine("en", { page: "80-81", ours: true })).toBe("List from the book, pp. 80-81");
    expect(sourceLine("en", { page: 5 })).toBe("Book, p. 5");
  });
  it("every section has questions to number from 1", () => {
    for (const s of FAQ.sections) expect(s.items.length).toBeGreaterThan(0);
  });
});
