import { useEffect, useState } from "react";

export type Tab = "today" | "library" | "profile";
export type Route =
  | { tab: "today" }
  | { tab: "today"; practice: string }
  | { tab: "library"; step?: string }
  | { tab: "library"; text: string }
  | { tab: "profile"; about?: boolean };

/** Hash routes keep the app a static site: #/today, #/practice/<id>, #/library[/<step>], #/library/text/<id>, #/profile[/about]. */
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
  if (a === "profile") return b === "about" ? { tab: "profile", about: true } : { tab: "profile" };
  return { tab: "today" };
}

export const href = {
  today: "#/today",
  practice: (id: string) => `#/practice/${encodeURIComponent(id)}`,
  library: (step?: string) => (step ? `#/library/${encodeURIComponent(step)}` : "#/library"),
  libraryText: (id: string) => `#/library/text/${encodeURIComponent(id)}`,
  profile: "#/profile",
  about: "#/profile/about",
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
