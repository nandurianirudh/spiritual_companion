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
import { useReconnects } from "../api/offline";

/**
 * The practice (undefined while loading, null if unknown), its upacharas when it has
 * them, and the purpose (which sandhya; picked by the clock until the user changes it).
 */
export function usePractice(id: string, lang: Lang, tz: string) {
  const [practice, setPractice] = useState<Practice | null | undefined>(undefined);
  const [ups, setUps] = useState<UpacharasResponse | null>(null);
  const [purpose, setPurpose] = useState<Purpose | null>(null);
  const net = useReconnects();

  useEffect(() => {
    let live = true;
    fetchPractices(lang).then((list) => live && setPractice(list.find((x) => x.id === id) ?? null));
    return () => {
      live = false;
    };
  }, [id, lang, net]);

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
  }, [hasUpacharas, lang, net]);

  return { practice, ups, purpose, setPurpose, hasUpacharas };
}

/**
 * Sandhyavandanam's steps for the purpose, and whether its main time has passed
 * (book Q40: the clock vs today's sunrise/sunset from `/v1/panchangam`). If the
 * Panchangam can't be fetched, "late" stays false and the toggle still works.
 */
export function useSandhya(enabled: boolean, purpose: Purpose | null, lang: Lang, length: Length, place: Place) {
  const key = `${purpose}|${lang}|${length}`;
  // Keyed so a reconnect refetch swaps the steps in place without a loading flash.
  const [got, setGot] = useState<{ key: string; sd: SandhyaResponse } | null>(null);
  const [lateByClock, setLateByClock] = useState(false);
  // Which late_after the clock check has answered for: the step list waits for it, so the
  // count doesn't jump from 26 to 28 a moment after the screen opens (audit item 10).
  const [checked, setChecked] = useState<string | null>(null);
  const net = useReconnects();

  useEffect(() => {
    if (!enabled || !purpose) return;
    let live = true;
    fetchSandhya(timeOf(purpose), lang, length).then((r) => live && setGot({ key, sd: r }));
    return () => {
      live = false;
    };
  }, [enabled, purpose, lang, length, key, net]);
  const sd = got?.key === key ? got.sd : null;

  const lateAfter = sd?.late_after;
  useEffect(() => {
    if (!lateAfter) return;
    let live = true;
    const { date, time } = nowIn(place.tz);
    // Don't hold the screen for long on a slow network: after 3 s show the steps without it.
    const giveUp = window.setTimeout(() => live && setChecked(lateAfter), 3000);
    fetchPanchangam({ lang, date, time, city: place.city, lat: place.lat, lng: place.lng, tz: place.tz }).then((p) => {
      if (!live) return;
      if (p) setLateByClock(isLate(lateAfter, Date.now(), Date.parse(p.sunrise), Date.parse(p.sunset)));
      setChecked(lateAfter);
    });
    return () => {
      live = false;
      window.clearTimeout(giveUp);
    };
  }, [lateAfter, lang, place]);

  const waiting = !sd || (!!sd.late_after && checked !== sd.late_after);
  return { sd, lateByClock, loading: enabled && !!purpose && waiting };
}

export const hasSandhyaStep = (p: Practice | null | undefined) => !!p?.steps.includes(SANDHYA_STEP);
