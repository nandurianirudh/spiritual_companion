import { useEffect, useRef, useState } from "react";
import {
  fetchPractices,
  fetchSandhya,
  fetchSankalpam,
  fetchUpacharas,
  type Lang,
  type Length,
  type Practice,
  type Purpose,
  type SandhyaResponse,
  type UpacharasResponse,
} from "../api/client";
import { href } from "../nav/route";
import { BeforeBegin } from "../pooja/BeforeBegin";
import { buildSlots, loadPlace, MAIN_STEPS, SANDHYA_STEP, savePlace, sections, UPACHARAS_STEP, YAJNOPAVITA_STEP, type Slot } from "../pooja/flow";
import { SegmentBar } from "../pooja/SegmentBar";
import { UpacharaCard } from "../pooja/UpacharaCard";
import { placeOf, useProfile } from "../profile/profile";
import { nowIn } from "../sankalpam/places";
import { SandhyaCard } from "../sandhya/SandhyaCard";
import { isLate, timeOf, visibleSteps } from "../sandhya/sandhya";
import { STEP_TITLES, StepView } from "../steps/StepView";
import { t } from "../ui/i18n";
import { type Dir, useSwipe } from "../ui/swipe";
import { DharanaBefore } from "../yajnopavita/DharanaBefore";
import { PURPOSE_LABELS, sandhyaForTime } from "./sandhya";

export function PracticeFlow({ id }: { id: string }) {
  const [profile] = useProfile();
  const { lang } = profile;
  const [practice, setPractice] = useState<Practice | null | undefined>(undefined);
  const [ups, setUps] = useState<UpacharasResponse | null>(null);
  // -1 = "Before you begin" (pooja only); otherwise a slot index. Kept for the sitting.
  const [index, setIndex] = useState(() => loadPlace(id) || -1);
  const [purpose, setPurpose] = useState<Purpose | null>(null);
  const [cardLength, setCardLength] = useState<Record<number, Length>>({});
  const [reading, setReading] = useState(false);
  const [sd, setSd] = useState<SandhyaResponse | null>(null);
  // Chaturtha arghya: from the clock vs today's sunrise/sunset (book Q40); the toggle overrides.
  const [lateByClock, setLateByClock] = useState(false);
  const [lateOverride, setLateOverride] = useState<boolean | null>(null);
  // Swipe and ← / → move between cards in every practice (user decision 2026-12-09); the
  // buttons stay. `nav` holds the current card's moves so the hooks below (which must run
  // before the loading returns) always see this render's values.
  const nav = useRef<{ can: (d: Dir) => boolean; go: (d: Dir) => void }>({ can: () => false, go: () => {} });
  const [hint, setHint] = useState(showSwipeHint);
  const swipe = useSwipe({
    onSwipe: (d) => {
      nav.current.go(d);
      if (hint) setHint(hideSwipeHint());
    },
    can: (d) => nav.current.can(d),
    disabled: reading,
    follow: true,
  });
  const enter = swipe.enter;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      const el = e.target as HTMLElement | null;
      if (!d || reading || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (el?.closest?.("input, select, textarea, [contenteditable=true]")) return;
      if (!nav.current.can(d)) return;
      nav.current.go(d);
      enter(d);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reading, enter]);

  useEffect(() => {
    let live = true;
    fetchPractices(lang).then((list) => {
      if (!live) return;
      const p = list.find((x) => x.id === id) ?? null;
      setPractice(p);
      if (p && !purpose) {
        const purposes = p.purposes as Purpose[];
        const byClock = sandhyaForTime(nowIn(placeOf(profile).tz).time);
        setPurpose(purposes.includes(byClock) ? byClock : purposes[0]!);
      }
      if (p?.steps.includes(UPACHARAS_STEP)) fetchUpacharas(lang).then((u) => live && setUps(u));
    });
    return () => {
      live = false;
    };
  }, [id, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasSandhya = !!practice?.steps.includes(SANDHYA_STEP);
  useEffect(() => {
    if (!hasSandhya || !purpose) return;
    let live = true;
    setSd(null);
    fetchSandhya(timeOf(purpose), lang, profile.length).then((r) => live && setSd(r));
    return () => {
      live = false;
    };
  }, [hasSandhya, purpose, lang, profile.length]);
  const place = placeOf(profile);
  useEffect(() => {
    if (!hasSandhya || !purpose || !sd) return;
    const ctrl = new AbortController();
    const { date, time } = nowIn(place.tz);
    fetchSankalpam({ lang, purpose, date, time, city: place.city, lat: place.lat, lng: place.lng, tz: place.tz }, { signal: ctrl.signal })
      .then((r) => {
        if (r.kind !== "live") return;
        const { sunrise, sunset } = r.data.panchangam;
        setLateByClock(isLate(sd.late_after, Date.now(), Date.parse(sunrise), Date.parse(sunset)));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [hasSandhya, purpose, sd, place.tz, place.city, place.lat, place.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  const late = lateOverride ?? lateByClock;

  const hasUpacharas = !!practice?.steps.includes(UPACHARAS_STEP);
  const isDharana = !!practice?.steps.includes(YAJNOPAVITA_STEP);
  // Practices with a main (maroon) part get the two-colour bar and a "Before you begin" screen.
  const hasMain = !!practice?.steps.some((s) => MAIN_STEPS.includes(s));
  useEffect(() => {
    if (practice && !hasMain && index < 0) setIndex(0);
  }, [practice, hasMain, index]);

  if (practice === undefined || (hasUpacharas && !ups) || (hasSandhya && purpose && !sd))
    return (
      <main className="screen">
        <div className="skeleton" aria-hidden="true">
          <span />
          <span />
        </div>
      </main>
    );
  if (practice === null)
    return (
      <main className="screen">
        <p className="notice">
          This practice isn't available. <a href={href.today}>{t(lang, "today")}</a>
        </p>
      </main>
    );

  const slots: Slot[] = buildSlots(practice.steps, ups?.upacharas.length ?? 0, profile.threads, sd ? visibleSteps(sd.steps, late) : []);
  const { prep, main } = sections(slots);
  const titleOf = (s: Slot) => {
    if (s.kind === "upachara") return ups?.upacharas[s.n - 1]?.title ?? String(s.n);
    if (s.kind === "sandhya") return s.step.title;
    const base = STEP_TITLES[s.step]?.[lang] ?? s.step;
    // Dharana slots name their thread when there's more than one: "ధారణం 2".
    return s.thread && profile.threads > 1 && s.step === "dharana" ? `${base} ${s.thread}` : base;
  };
  const titles = slots.map(titleOf);
  const i = Math.min(index, slots.length - 1);
  const slot = i >= 0 ? slots[i]! : null;
  const last = i === slots.length - 1;
  const go = (n: number) => {
    setIndex(n);
    savePlace(id, Math.max(n, 0));
    setReading(false);
    window.scrollTo(0, 0);
  };
  const tl = lang === "te" ? "te" : undefined;
  const first = hasMain ? -1 : 0;
  nav.current = { can: (d) => (d === 1 ? !last : i > first), go: (d) => go(i + d) };

  let body;
  if (!slot) {
    body = isDharana ? <DharanaBefore lang={lang} /> : <BeforeBegin lang={lang} ashtottarams={ups?.ashtottarams ?? []} />;
  } else if (slot.kind === "upachara" && ups) {
    const up = ups.upacharas[slot.n - 1]!;
    body = (
      <UpacharaCard
        key={slot.n}
        up={up}
        total={ups.upacharas.length}
        formula={ups.formula}
        closing={slot.n === ups.upacharas.length ? ups.closing : undefined}
        lang={lang}
        length={cardLength[slot.n] ?? profile.length}
        onLength={(l) => setCardLength((x) => ({ ...x, [slot.n]: l }))}
        ashtottaram={profile.ashtottaram}
        ashtottaramTitle={ups.ashtottarams.find((a) => a.id === profile.ashtottaram)?.title ?? profile.ashtottaram}
        onReading={setReading}
        patras={profile.patras}
        seating={profile.seating}
        patraGuide={profile.patraGuide}
      />
    );
  } else if (slot.kind === "sandhya") {
    body = (
      <SandhyaCard
        key={slot.step.id}
        step={slot.step}
        lang={lang}
        late={late}
        onLate={slot.step.id === "arghya" ? setLateOverride : undefined}
        lateNote={sd?.late_note}
        onReading={setReading}
      />
    );
  } else if (slot.kind === "step") {
    body = purpose && (
      <StepView
        key={i}
        step={slot.step}
        lang={lang}
        purpose={purpose}
        thread={slot.thread}
        threads={profile.threads}
        length={profile.length}
      />
    );
  }

  return (
    <main className="screen flow">
      <header className="flow-head">
        <div>
          <p className="eyebrow" lang={tl}>
            {practice.title}
          </p>
          <h1 className="flow-title" lang={tl}>
            {slot ? titleOf(slot) : t(lang, "beforeBegin")}
          </h1>
        </div>
      </header>

      {hasMain ? (
        <SegmentBar
          prep={prep}
          main={main}
          index={i}
          onJump={go}
          lang={lang}
          titles={titles}
          mainLabel={isDharana ? t(lang, "dharana") : undefined}
          groups={hasSandhya ? sandhyaGroups(slots, lang) : undefined}
        />
      ) : (
        <ol className="progress" aria-label={`${i + 1} / ${slots.length}`}>
          {slots.map((_, n) => (
            <li key={n} className={n < i ? "done" : n === i ? "current" : undefined}>
              <button type="button" onClick={() => go(n)} aria-current={n === i ? "step" : undefined} lang={tl}>
                {titles[n]}
              </button>
            </li>
          ))}
        </ol>
      )}

      <section className="card result swipe" {...swipe.handlers} style={swipe.style}>
        {practice.purposes.length > 1 && purpose && slot?.kind === "step" && slot.step === "sankalpam" && (
          <div className="result-head">
            <select aria-label="Which sandhya" className="compact" value={purpose} onChange={(e) => setPurpose(e.target.value as Purpose)}>
              {(practice.purposes as Purpose[]).map((p) => (
                <option key={p} value={p}>
                  {PURPOSE_LABELS[p]}
                </option>
              ))}
            </select>
          </div>
        )}
        {body}
      </section>

      {hint && !reading && slot && (
        <p className="swipe-hint" lang={tl}>
          {t(lang, "swipeHint")}
        </p>
      )}
      {!reading && (
        <div className="flow-nav" lang={tl}>
          <button type="button" className="secondary" disabled={i <= first} onClick={() => go(i - 1)}>
            {t(lang, "back")}
          </button>
          {last ? (
            <a
              className="primary as-button"
              href={href.today}
              onClick={() => {
                savePlace(id, 0);
              }}
            >
              {t(lang, "done")}
            </a>
          ) : (
            <button type="button" className="primary" onClick={() => go(i + 1)}>
              {i < 0 ? t(lang, "begin") : `${t(lang, "next")}: ${titles[i + 1]}`}
            </button>
          )}
        </div>
      )}
    </main>
  );
}

/** Sandhyavandanam's maroon part, split into its Gayatri and upasthanam groups. */
function sandhyaGroups(slots: Slot[], lang: Lang) {
  const n = (seg: string) => slots.filter((s) => s.kind === "sandhya" && s.step.segment === seg).length;
  return [
    { count: n("gayatri"), label: t(lang, "gayatriPart") },
    { count: n("upasthanam"), label: t(lang, "upasthanamPart") },
  ];
}

const HINT_KEY = "saarathi.swipeHint";

/** The one-time "swipe to move" hint: touch screens only, until the first swipe. */
function showSwipeHint(): boolean {
  try {
    return !!window.matchMedia?.("(pointer: coarse)").matches && localStorage.getItem(HINT_KEY) !== "seen";
  } catch {
    return false;
  }
}

function hideSwipeHint(): false {
  try {
    localStorage.setItem(HINT_KEY, "seen");
  } catch {
    /* storage blocked: hide for this visit only */
  }
  return false;
}
