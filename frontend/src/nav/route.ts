import { useEffect, useState } from "react";

export type Tab = "today" | "library" | "profile";
export type Route =
  | { tab: "today" }
  | { tab: "today"; practice: string }
  | { tab: "library"; step?: string }
  | { tab: "profile" };

/** Hash routes keep the app a static site: #/today, #/practice/<id>, #/library[/<step>], #/profile. */
export function parseRoute(hash: string): Route {
  const [a, b] = hash.replace(/^#\/?/, "").split("/");
  if (a === "practice" && b) return { tab: "today", practice: decodeURIComponent(b) };
  if (a === "library") return b ? { tab: "library", step: decodeURIComponent(b) } : { tab: "library" };
  if (a === "profile") return { tab: "profile" };
  return { tab: "today" };
}

export const href = {
  today: "#/today",
  practice: (id: string) => `#/practice/${encodeURIComponent(id)}`,
  library: (step?: string) => (step ? `#/library/${encodeURIComponent(step)}` : "#/library"),
  profile: "#/profile",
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
