import { type ReactNode, useEffect, useId, useState } from "react";
import { fetchGotras, fetchUpacharas, type Gotra, type Lang } from "../api/client";
import { href } from "../nav/route";
import { PLACES } from "../sankalpam/places";
import { t, tx } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { type Length, type Profile, type Seating, type Theme, type Threads, useProfile } from "./profile";
import { useReconnects } from "../api/offline";
import { SIZE_LABELS, useReaderPrefs } from "../pooja/readerPrefs";

const OTHER = "__other__";

type Section = "profile" | "settings";

/**
 * The "You · మీరు" tab (user-approved 2026-12-09): two collapsible sections, one
 * open at a time. Profile (name, gotra, place) is a form saved with its button;
 * Settings (script, theme, default length, practice options) save on tap, since
 * they no longer sit as pills in the header. About is a row underneath.
 */
export function ProfileScreen() {
  const [saved, save] = useProfile();
  const lang = saved.lang;
  const tl = lang === "te" ? "te" : undefined;
  const L = (te: string, en: string) => tx(lang, te, en);
  useTitle(t(lang, "you"));
  const [open, setOpen] = useState<Section | null>("profile");
  const toggle = (s: Section) => setOpen((o) => (o === s ? null : s));
  const setting = (patch: Partial<Profile>) => save({ ...saved, ...patch });

  return (
    <main className="screen">
      <header className="hero">
        <h1 lang={tl}>{t(lang, "you")}</h1>
      </header>
      <Accordion
        title={t(lang, "profile")}
        sub={L("పేరు, గోత్రం, ప్రదేశం · సంకల్పంలో వాడతాం", "Name, gotra, place · used in the Sankalpam")}
        open={open === "profile"}
        onToggle={() => toggle("profile")}
        lang={lang}
      >
        <ProfileForm />
      </Accordion>
      <Accordion
        title={t(lang, "settings")}
        sub={L("లిపి, రూపం, పాఠం నిడివి, పాత్రలు, యజ్ఞోపవీతాలు…", "Script, theme, length, vessels, threads…")}
        open={open === "settings"}
        onToggle={() => toggle("settings")}
        lang={lang}
      >
        <p className="acc-sub">{L("యాప్", "App")}</p>
        <Seg<Lang>
          label={L("లిపి", "Script")}
          value={saved.lang}
          options={[
            ["te", "తెలుగు"],
            ["en", "English"],
          ]}
          onChange={(v) => setting({ lang: v })}
        />
        <Seg<Theme>
          label={L("రూపం", "Theme")}
          value={saved.theme}
          options={[
            ["light", t(lang, "light")],
            ["dark", t(lang, "dark")],
            ["system", L("ఫోన్ లాగా", "System")],
          ]}
          onChange={(v) => setting({ theme: v })}
        />
        <Seg<Length>
          label={L("పాఠం నిడివి (డిఫాల్ట్)", "Recitation length (default)")}
          hint={L("ఆచరణలో, రెండు రూపాలున్న పాఠాలలో పైన బటన్‌తో కూడా మార్చవచ్చు.", "Also on the button at the top inside a practice, and on texts that have both versions.")}
          value={saved.length}
          options={[
            ["short", t(lang, "short")],
            ["long", t(lang, "long")],
          ]}
          onChange={(v) => setting({ length: v })}
        />
        <p className="acc-sub">{L("ఆచరణ", "Practice")}</p>
        <Seg<"5" | "2">
          label={L("పూజా పాత్రలు", "Pooja vessels (patras)")}
          hint={L("పూజ ప్రారంభంలో కూడా ఎంచుకోవచ్చు.", "Also chosen at the start of the pooja.")}
          value={saved.patras === 2 ? "2" : "5"}
          options={[
            ["5", L("5 + ప్రతిగ్రహ", "5 + pratigraha")],
            ["2", L("2 + ప్రతిగ్రహ", "2 + pratigraha")],
          ]}
          onChange={(v) => setting({ patras: v === "2" ? 2 : 5 })}
        />
        <Seg<Seating>
          label={L("మీరు కూర్చునే విధం", "Seating")}
          value={saved.seating}
          options={[
            ["facing", L("స్వామికి ఎదురుగా", "Facing the Lord")],
            ["left", L("స్వామి ఎడమవైపు", "Lord on your left")],
          ]}
          onChange={(v) => setting({ seating: v })}
        />
        <Seg<"on" | "off">
          label={L("పాత్రల సూచన (కదలిక)", "Patra guide (animation)")}
          hint={L("పూజ కార్డులపై ప్రతి సమర్పణకు ఏ పాత్రో చూపుతుంది.", "Shows which vessel each offering uses on the pooja cards.")}
          value={saved.patraGuide ? "on" : "off"}
          options={[
            ["on", L("చూపు", "On")],
            ["off", L("వద్దు", "Off")],
          ]}
          onChange={(v) => setting({ patraGuide: v === "on" })}
        />
        <Seg<"1" | "2" | "3">
          label={L("ధరించే యజ్ఞోపవీతాలు", "Yajnopavitas worn")}
          hint={L("1 బ్రహ్మచారి, 2 గృహస్థు, 3 ఉత్తరీయంతో.", "1 brahmachari, 2 grihastha, 3 with uttariya.")}
          value={String(saved.threads) as "1" | "2" | "3"}
          options={[
            ["1", "1"],
            ["2", "2"],
            ["3", "3"],
          ]}
          onChange={(v) => setting({ threads: Number(v) as Threads })}
        />
        <TextSizeSetting lang={lang} />
        <SvaraSetting lang={lang} />
        <AshtottaramField lang={lang} value={saved.ashtottaram} onChange={(v) => setting({ ashtottaram: v })} />
      </Accordion>
      <a className="card practice-card" href={href.about} lang={tl}>
        <span className="practice-title">{L("ఈ యాప్ గురించి", "About Saarathi")}</span>
        <span className="practice-meta">{L("సారథి ఎందుకు, ఎవరు చేశారు", "Why it was made, and by whom")}</span>
        <span className="chev" aria-hidden="true">›</span>
      </a>
      <p className="footer" lang={tl}>
        {L("అన్నీ ఈ పరికరంలో మాత్రమే దాచుతాం. బ్రౌజర్ డేటా తుడిచినా, ఫోన్ మార్చినా పోతాయి.", "Everything is saved only on this device. Clearing your browser data or switching phones removes it.")}
      </p>
    </main>
  );
}

function Accordion({ title, sub, open, onToggle, lang, children }: { title: string; sub: string; open: boolean; onToggle: () => void; lang: Lang; children: ReactNode }) {
  const id = useId();
  const tl = lang === "te" ? "te" : undefined;
  return (
    <section className="card acc" lang={tl}>
      <button type="button" className="acc-h" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span>
          <b>{title}</b>
          <small>{sub}</small>
        </span>
        <span className="acc-caret" aria-hidden="true">
          {open ? "⌃" : "⌄"}
        </span>
      </button>
      <div className="acc-b" id={id} hidden={!open}>
        {children}
      </div>
    </section>
  );
}

function Seg<V extends string>({ label, hint, value, options, onChange }: { label: string; hint?: string; value: V; options: [V, string][]; onChange: (v: V) => void }) {
  return (
    <div className="field">
      <span className="choice-label">{label}</span>
      <div className="choice" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} lang={/[ఀ-౿]/.test(text) ? "te" : undefined}>
            {text}
          </button>
        ))}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

function AshtottaramField({ lang, value, onChange }: { lang: Lang; value: string; onChange: (v: string) => void }) {
  const [list, setList] = useState<{ id: string; title: string }[]>([]);
  const net = useReconnects();
  useEffect(() => {
    let live = true;
    fetchUpacharas(lang).then((u) => live && setList(u.ashtottarams));
    return () => {
      live = false;
    };
  }, [lang, net]);
  if (list.length === 0) return null;
  return (
    <div className="field">
      <label htmlFor="p-ashtottaram">{tx(lang, "అష్టోత్తరం", "Ashtottaram")}</label>
      <select id="p-ashtottaram" value={value} onChange={(e) => onChange(e.target.value)}>
        {!list.some((a) => a.id === value) && <option value={value}>{value}</option>}
        {list.map((a) => (
          <option key={a.id} value={a.id}>
            {a.title}
          </option>
        ))}
      </select>
      <p className="hint">{tx(lang, "పూర్తి పాఠంలో పుష్ప పూజకు. పూజ ప్రారంభంలో కూడా ఎంచుకోవచ్చు.", "Recited at Pushpam in Long mode. Also chosen at the start of the pooja.")}</p>
    </div>
  );
}

/** Name, gotra and place: typed, so saved with a button rather than on every key. */
function ProfileForm() {
  const [saved, save] = useProfile();
  const lang = saved.lang;
  const L = (te: string, en: string) => tx(lang, te, en);
  const [draft, setDraft] = useState({ name: saved.name, gotra: saved.gotra, placeId: saved.placeId });
  const [done, setDone] = useState(false);
  const [gotras, setGotras] = useState<Gotra[]>([]);
  const net = useReconnects();
  useEffect(() => {
    fetchGotras().then(setGotras);
  }, [net]);
  const known = gotras.find((g) => [g.en, g.te, g.id].some((n) => n.toLowerCase() === draft.gotra.trim().toLowerCase()));
  const [other, setOther] = useState(false);
  const gotraChoice = other || (draft.gotra && gotras.length > 0 && !known) ? OTHER : (known?.en ?? "");
  const set = (patch: Partial<typeof draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDone(false);
  };

  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        save({ ...saved, placeId: draft.placeId, name: draft.name.trim(), gotra: draft.gotra.trim() });
        setDone(true);
      }}
    >
      <div className="field">
        <label htmlFor="p-name">{L("పేరు", "Name")}</label>
        <input id="p-name" maxLength={80} autoComplete="given-name" placeholder={L("మీ పేరు", "Type your name")} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
        <p className="hint">{L("మీరు పఠించే లిపిలో రాయండి. యజ్ఞోపవీత, పూజ సంకల్పాలలో వాడతాం.", "Write it in the script you recite in. Used in yajnopavita and pooja Sankalpams.")}</p>
      </div>
      <div className="field">
        <label htmlFor="p-gotra">{L("గోత్రం", "Gotra")}</label>
        <select
          id="p-gotra"
          value={gotraChoice}
          onChange={(e) => {
            const v = e.target.value;
            setOther(v === OTHER);
            set({ gotra: v === OTHER ? "" : v });
          }}
        >
          <option value="">{L("మీ గోత్రం ఎంచుకోండి", "Choose your gotra")}</option>
          {gotras.map((g) => (
            <option key={g.id} value={g.en}>
              {g.en} ({g.te})
            </option>
          ))}
          <option value={OTHER}>{L("ఇతరం (టైప్ చేయండి)", "Other (type it)")}</option>
        </select>
        {gotraChoice === OTHER && (
          <input
            aria-label={L("మీ గోత్రం", "Your gotra")}
            maxLength={40}
            placeholder={L("మీ గోత్రం", "Type your gotra")}
            value={draft.gotra}
            onChange={(e) => set({ gotra: e.target.value })}
          />
        )}
        {gotraChoice === OTHER && (
          <p className="hint">{L("సంకల్పంలో టైప్ చేసినట్లే వస్తుంది. ప్రవర జాబితాలోని గోత్రాలకు మాత్రమే.", "Used as typed in the Sankalpam. Pravara is only available for gotras in the list.")}</p>
        )}
      </div>
      <div className="field">
        <label htmlFor="p-place">{L("ప్రదేశం", "Place")}</label>
        <select id="p-place" value={draft.placeId} onChange={(e) => set({ placeId: e.target.value })}>
          {PLACES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.city}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="primary">
        {L("దాచు", "Save")}
      </button>
      {done && (
        <p className="hint" role="status">
          {L("ఈ పరికరంలో దాచాం.", "Saved on this device.")}
        </p>
      )}
    </form>
  );
}

/** One saved recitation text size, shared with the అఅ button and the reader's A−/A+ (2026-12-17). */
function TextSizeSetting({ lang }: { lang: Lang }) {
  const [prefs, setPrefs] = useReaderPrefs();
  type Step = "0" | "1" | "2" | "3";
  return (
    <Seg<Step>
      label={t(lang, "textSize")}
      hint={tx(lang, "శ్లోకాలు, మంత్రాల అక్షరాలకు మాత్రమే.", "For verses and mantras only.")}
      value={String(prefs.size) as Step}
      options={SIZE_LABELS.map((l, i) => [String(i) as Step, l])}
      onChange={(v) => setPrefs({ ...prefs, size: Number(v) })}
    />
  );
}

/** Vedic svara marks on Purusha Suktam, Sri Suktam, Narayanopanishat, Mantrapushpam (a device reading setting). */
function SvaraSetting({ lang }: { lang: Lang }) {
  const [prefs, setPrefs] = useReaderPrefs();
  const L = (te: string, en: string) => tx(lang, te, en);
  return (
    <Seg<"on" | "off">
      label={L("వేద స్వరాలు", "Vedic svara marks")}
      hint={L(
        "పురుష సూక్తం, శ్రీ సూక్తం, నారాయణోపనిషత్తు, మంత్రపుష్పంలో పుస్తకంలోని స్వర గుర్తులు.",
        "The book's accent marks on Purusha Suktam, Sri Suktam, Narayanopanishat and Mantrapushpam.",
      )}
      value={prefs.svaras ? "on" : "off"}
      options={[
        ["on", L("చూపు", "On")],
        ["off", L("వద్దు", "Off")],
      ]}
      onChange={(v) => setPrefs({ ...prefs, svaras: v === "on" })}
    />
  );
}
