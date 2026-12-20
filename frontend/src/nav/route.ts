import { useEffect, useState } from "react";

export type Tab = "today" | "library" | "profile";
export type Route =
  | { tab: "today" }
  | { tab: "today"; practice: string }
  | { tab: "library"; step?: string }
  | { tab: "library"; text: string }
  | { tab: "profile"; page?: "about" | "faq" | "terms" };

/** Hash routes keep the app a static site: #/home (old #/today still works), #/practice/<id>, #/library[/<step>], #/library/text/<id>, #/profile[/about|/faq|/terms]. */
export function parseRoute(hash: string): Route {
  try {
    return parse(hash);
  } catch {
    return { tab: "today" }; // a malformed link (bad %-escape) opens Today, never a blank screen
  }
}

function parse(hash: string): Route {
  const [a, b, c] = hash.replace(/^#\/?/, "").split("/");
  if (a === "practice" && b) return { tab: "today", practice: decodeURIComponent(b) };
  if (a === "library" && b === "text" && c) return { tab: "library", text: decodeURIComponent(c) };
  if (a === "library") return b ? { tab: "library", step: decodeURIComponent(b) } : { tab: "library" };
  if (a === "profile") return b === "about" || b === "faq" || b === "terms" ? { tab: "profile", page: b } : { tab: "profile" };
  // Short links from the search-friendly pages (/about, /faq, /terms) and the footer.
  if (a === "about" || a === "faq" || a === "terms") return { tab: "profile", page: a };
  return { tab: "today" };
}

export const href = {
  today: "#/home",
  practice: (id: string) => `#/practice/${encodeURIComponent(id)}`,
  library: (step?: string) => (step ? `#/library/${encodeURIComponent(step)}` : "#/library"),
  libraryText: (id: string) => `#/library/text/${encodeURIComponent(id)}`,
  profile: "#/profile",
  about: "#/profile/about",
  faq: "#/profile/faq",
  terms: "#/profile/terms",
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
