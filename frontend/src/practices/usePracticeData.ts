/**
 * Data hooks behind PracticeFlow, split out so the flow component is layout only.
 */
import { useEffect, useState } from "react";
import {
  fetchPanchangam,
  fetchPractices,
  fetchSandhya,
  fetchUpacharas,
  type Lang,
  type Length,
  type Practice,
  type Purpose,
  type SandhyaResponse,
  type UpacharasResponse,
} from "../api/client";
import { UPACHARAS_STEP, SANDHYA_STEP } from "../pooja/flow";
import { nowIn, type Place } from "../sankalpam/places";
import { isLate, timeOf } from "../sandhya/sandhya";
import { sandhyaForTime } from "./sandhya";

/**
 * The practice (undefined while loading, null if unknown), its upacharas when it has
 * them, and the purpose (which sandhya; picked by the clock until the user changes it).
 */
export function usePractice(id: string, lang: Lang, tz: string) {
  const [practice, setPractice] = useState<Practice | null | undefined>(undefined);
  const [ups, setUps] = useState<UpacharasResponse | null>(null);
  const [purpose, setPurpose] = useState<Purpose | null>(null);

  useEffect(() => {
    let live = true;
    fetchPractices(lang).then((list) => live && setPractice(list.find((x) => x.id === id) ?? null));
    return () => {
      live = false;
    };
  }, [id, lang]);

  useEffect(() => {
    if (!practice || purpose) return;
    const purposes = practice.purposes as Purpose[];
    const byClock = sandhyaForTime(nowIn(tz).time);
    setPurpose(purposes.includes(byClock) ? byClock : purposes[0]!);
  }, [practice, purpose, tz]);

  const hasUpacharas = !!practice?.steps.includes(UPACHARAS_STEP);
  useEffect(() => {
    if (!hasUpacharas) return;
    let live = true;
    fetchUpacharas(lang).then((u) => live && setUps(u));
    return () => {
      live = false;
    };
  }, [hasUpacharas, lang]);

  return { practice, ups, purpose, setPurpose, hasUpacharas };
}

/**
 * Sandhyavandanam's steps for the purpose, and whether its main time has passed
 * (book Q40: the clock vs today's sunrise/sunset from `/v1/panchangam`). If the
 * Panchangam can't be fetched, "late" stays false and the toggle still works.
 */
export function useSandhya(enabled: boolean, purpose: Purpose | null, lang: Lang, length: Length, place: Place) {
  const [sd, setSd] = useState<SandhyaResponse | null>(null);
  const [lateByClock, setLateByClock] = useState(false);

  useEffect(() => {
    if (!enabled || !purpose) return;
    let live = true;
    fetchSandhya(timeOf(purpose), lang, length).then((r) => live && setSd(r));
    return () => {
      live = false;
      setSd(null);
    };
  }, [enabled, purpose, lang, length]);

  const lateAfter = sd?.late_after;
  useEffect(() => {
    if (!lateAfter) return;
    let live = true;
    const { date, time } = nowIn(place.tz);
    fetchPanchangam({ lang, date, time, city: place.city, lat: place.lat, lng: place.lng, tz: place.tz }).then((p) => {
      if (live && p) setLateByClock(isLate(lateAfter, Date.now(), Date.parse(p.sunrise), Date.parse(p.sunset)));
    });
    return () => {
      live = false;
    };
  }, [lateAfter, lang, place]);

  return { sd, lateByClock, loading: enabled && !!purpose && !sd };
}

export const hasSandhyaStep = (p: Practice | null | undefined) => !!p?.steps.includes(SANDHYA_STEP);
