import { useEffect, useRef, useState } from "react";
import { practiceTitle, type Lang, type Length, type Purpose } from "../api/client";
import { href } from "../nav/route";
import { BeforeBegin } from "../pooja/BeforeBegin";
import { buildSlots, loadPlace, MAIN_STEPS, savePlace, sections, YAJNOPAVITA_STEP, type Slot } from "../pooja/flow";
import { barSections, SegmentBar, StepList } from "../pooja/SegmentBar";
import { UpacharaCard } from "../pooja/UpacharaCard";
import { placeOf, useProfile } from "../profile/profile";
import { useLengthPill } from "../ui/lengthPill";
import { SandhyaCard } from "../sandhya/SandhyaCard";
import { visibleSteps } from "../sandhya/sandhya";
import { STEP_TITLES, StepView } from "../steps/StepView";
import { countOf, t, tx } from "../ui/i18n";
import { Loading } from "../ui/Loading";
import { useSwipe } from "../ui/swipe";
import { useTitle } from "../ui/useTitle";
import { DharanaBefore } from "../yajnopavita/DharanaBefore";
import { PURPOSE_LABELS } from "./sandhya";
import { type FlowNav, useFlowKeys } from "./useFlowKeys";
import { hasSandhyaStep, usePractice, useSandhya } from "./usePracticeData";

export function PracticeFlow({ id }: { id: string }) {
  const [profile] = useProfile();
  const { lang } = profile;
  const place = placeOf(profile);
  const { practice, ups, purpose, setPurpose, hasUpacharas } = usePractice(id, lang, place.tz);
  // Every practice changes with Short/Long (counts, formula, Gayatri touches); an unknown link doesn't.
  const hasSandhya = hasSandhyaStep(practice);
  const { sd, lateByClock, loading: sandhyaLoading } = useSandhya(hasSandhya, purpose, lang, profile.length, place);
  // -1 = "Before you begin"; otherwise a slot index. Kept for the sitting.
  const [index, setIndex] = useState(() => loadPlace(id) || -1);
  const [cardLength, setCardLength] = useState<Record<number, Length>>({});
  const [reading, setReading] = useState(false);
  // Chaturtha arghya: from the clock vs today's sunrise/sunset (book Q40); the toggle overrides.
  const [lateOverride, setLateOverride] = useState<boolean | null>(null);
  // Swipe and ← / → move between cards in every practice (user decision 2026-12-09); the
  // buttons stay. `nav` holds the current card's moves so the hooks below (which must run
  // before the loading returns) always see this render's values.
  const nav = useRef<FlowNav>({ can: () => false, go: () => {} });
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
  useFlowKeys(nav, reading, swipe.enter);
  const late = lateOverride ?? lateByClock;

  const isDharana = !!practice?.steps.includes(YAJNOPAVITA_STEP);
  // Practices with a main (maroon) part get the two-colour bar and a "Before you begin" screen.
  const hasMain = !!practice?.steps.some((s) => MAIN_STEPS.includes(s));
  // Before you begin has its own Short/Long choice in the card, so the top one waits (fix 6).
  useLengthPill(practice != null && (index >= 0 || !hasMain));
  useEffect(() => {
    if (practice && !hasMain && index < 0) setIndex(0);
  }, [practice, hasMain, index]);

  const loading = practice === undefined || (hasUpacharas && !ups) || sandhyaLoading;
  const slots: Slot[] = practice
    ? buildSlots(practice.steps, ups?.upacharas.length ?? 0, profile.threads, sd ? visibleSteps(sd.steps, late) : [])
    : [];
  const titleOf = (s: Slot) => {
    if (s.kind === "upachara") return ups?.upacharas[s.n - 1]?.title ?? String(s.n);
    if (s.kind === "sandhya") return s.step.title;
    const base = STEP_TITLES[s.step]?.[lang] ?? s.step;
    // Dharana slots name their thread when there's more than one: "ధారణం 2".
    return s.thread && profile.threads > 1 && s.step === "dharana" ? `${base} ${s.thread}` : base;
  };
  const i = Math.min(index, slots.length - 1);
  const slot = !loading && i >= 0 ? (slots[i] ?? null) : null;
  const cardTitle = loading || !practice ? null : slot ? titleOf(slot) : t(lang, "beforeBegin");
  useTitle(practice === null ? tx(lang, "కనబడలేదు", "Not found") : practice && cardTitle ? `${cardTitle} · ${practice.title}` : (practice?.title ?? null));

  if (loading)
    return (
      <main className="screen flow">
        <header className="flow-head">
          <div>
            <h1 className="flow-title" lang={lang === "te" ? "te" : undefined}>
              {practice?.title ?? practiceTitle(id, lang) ?? "…"}
            </h1>
          </div>
        </header>
        <Loading lang={lang} />
      </main>
    );
  if (practice === null)
    return (
      <main className="screen flow">
        <h1 className="flow-title" lang={lang === "te" ? "te" : undefined}>
          {tx(lang, "అనుష్ఠానం కనబడలేదు", "Practice not found")}
        </h1>
        <section className="card form" lang={lang === "te" ? "te" : undefined}>
          <p className="missing-title">{tx(lang, "ఈ అనుష్ఠానం కనబడలేదు.", "We couldn't find that practice.")}</p>
          <p className="hint">{tx(lang, "లింక్ పాతది కావచ్చు.", "The link may be old.")}</p>
          <a className="primary as-button" href={href.today}>
            {tx(lang, "హోమ్‌కు వెళ్ళు ›", "Back to Home ›")}
          </a>
        </section>
      </main>
    );

  const { prep, main } = sections(slots);
  const titles = slots.map(titleOf);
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
    body = isDharana ? (
      <DharanaBefore lang={lang} />
    ) : (
      <BeforeBegin lang={lang} kind={hasUpacharas ? "pooja" : "sandhya"} ashtottarams={ups?.ashtottarams ?? []} />
    );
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
        onReading={setReading}
        inFlow
      />
    );
  }

  const listSections = hasMain
    ? barSections(prep, main, i, lang, isDharana ? t(lang, "dharana") : undefined, hasSandhya ? sandhyaGroups(slots, lang) : undefined)
    : [{ label: practice.title, from: 0, count: slots.length }];

  return (
    <main className="screen flow flow-split">
      {/* Laptop only (CSS): the steps on the left like the book's contents page. */}
      <aside className="flow-aside" aria-label={t(lang, "stepList")} lang={tl}>
        <p className="aside-title">{practice.title}</p>
        <p className="aside-count">
          {i < 0 ? t(lang, "beforeBegin") : `${t(lang, "stepOf")} ${countOf(lang, i + 1, slots.length)}`}
        </p>
        <div className="aside-bar" aria-hidden="true">
          <i style={{ width: `${(Math.max(i, 0) / Math.max(slots.length - 1, 1)) * 100}%` }} />
        </div>
        <StepList sections={listSections} titles={titles} index={i} lang={lang} onPick={(n) => n !== i && go(n)} inPanel />
      </aside>
      <div className="flow-main">
        <header className="flow-head">
          <div>
            <p className="eyebrow" lang={tl}>
              {practice.title}
            </p>
            <h1 className="flow-title" lang={tl}>
              {cardTitle}
            </h1>
          </div>
          {/* Screen readers hear where they are on every card change. */}
          <p className="sr-only" aria-live="polite" lang={tl}>
            {slot ? `${t(lang, "stepOf")} ${countOf(lang, i + 1, slots.length)}: ${cardTitle}` : cardTitle}
          </p>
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
              <select aria-label={lang === "te" ? "ఏ సంధ్య" : "Which sandhya"} className="compact" value={purpose} onChange={(e) => setPurpose(e.target.value as Purpose)}>
                {(practice.purposes as Purpose[]).map((p) => (
                  <option key={p} value={p}>
                    {PURPOSE_LABELS[p][lang]}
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
          <div className={i < 0 ? "flow-nav solo begin" : i <= first ? "flow-nav solo" : "flow-nav"} lang={tl}>
            {/* No greyed-out Back on the first screen (audit item 20). */}
            {i > first && (
              <button type="button" className="secondary" onClick={() => go(i - 1)}>
                {t(lang, "back")}
              </button>
            )}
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
      </div>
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
