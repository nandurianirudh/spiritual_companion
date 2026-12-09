import { useEffect } from "react";

/** The browser tab / screen-reader page title: "<what's on screen> · Saarathi". */
export function useTitle(title: string | null | undefined) {
  useEffect(() => {
    if (title) document.title = `${title} · Saarathi`;
  }, [title]);
}
