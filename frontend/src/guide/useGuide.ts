import { useEffect, useState } from "react";
import { fetchGuide, type AchamanamResponse, type Lang, type PranayamamResponse } from "../api/client";
import { useReconnects } from "../api/offline";

export function useGuide<T extends "achamanam" | "pranayamam">(step: T, lang: Lang) {
  type R = T extends "achamanam" ? AchamanamResponse : PranayamamResponse;
  const key = `${step}|${lang}`;
  // Keyed so a reconnect refetch swaps the data in place without a loading flash.
  const [got, setGot] = useState<{ key: string; data: R | null } | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const net = useReconnects();
  useEffect(() => {
    let live = true;
    fetchGuide(step, lang).then((d) => live && setGot({ key, data: d as R | null }));
    return () => {
      live = false;
    };
  }, [step, lang, key, attempt, net]);
  const data = got?.key === key ? got.data : undefined;
  return {
    data,
    retry: () => {
      setGot(undefined);
      setAttempt((a) => a + 1);
    },
  };
}
