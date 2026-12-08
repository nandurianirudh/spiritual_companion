import { useEffect, useState } from "react";
import { fetchGuide, type AchamanamResponse, type Lang, type PranayamamResponse } from "../api/client";

export function useGuide<T extends "achamanam" | "pranayamam">(step: T, lang: Lang) {
  type R = T extends "achamanam" ? AchamanamResponse : PranayamamResponse;
  const [data, setData] = useState<R | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setData(undefined);
    fetchGuide(step, lang).then((d) => live && setData(d as R | null));
    return () => {
      live = false;
    };
  }, [step, lang, attempt]);
  return { data, retry: () => setAttempt((a) => a + 1) };
}
