import { useEffect, useState } from "react";
import type { Lang } from "../api/client";
import { useReconnects } from "../api/offline";

/** Loads one lang-keyed resource; returns null until the copy for `lang` is in. */
export function useLangData<T>(lang: Lang, load: (lang: Lang) => Promise<T>): T | null {
  const [data, setData] = useState<{ lang: Lang; body: T } | null>(null);
  const net = useReconnects();
  useEffect(() => {
    let live = true;
    load(lang).then((body) => live && setData({ lang, body }));
    return () => {
      live = false;
    };
  }, [lang, load, net]);
  return data && data.lang === lang ? data.body : null;
}
