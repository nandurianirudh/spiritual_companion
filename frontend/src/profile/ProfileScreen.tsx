import { useEffect, useState } from "react";
import { fetchGotras, type Gotra, type Lang } from "../api/client";
import { href } from "../nav/route";
import { PLACES } from "../sankalpam/places";
import { tx } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { type Length, type Profile, type Seating, type Threads, useProfile } from "./profile";
import { useReconnects } from "../api/offline";

const OTHER = "__other__";

export function ProfileScreen() {
  const [saved, save] = useProfile();
  const lang = saved.lang;
  const tl = lang === "te" ? "te" : undefined;
  const L = (te: string, en: string) => tx(lang, te, en);
  useTitle(L("వివరాలు", "Profile"));
  const [draft, setDraft] = useState<Profile>(saved);
  // The header pills save straight to the profile; keep the form in step with them.
  useEffect(() => {
    setDraft((d) => ({ ...d, lang: saved.lang, length: saved.length, theme: saved.theme, patras: saved.patras, seating: saved.seating, threads: saved.threads }));
  }, [saved.lang, saved.length, saved.theme, saved.patras, saved.seating, saved.threads]);
  const [done, setDone] = useState(false);
  const [gotras, setGotras] = useState<Gotra[]>([]);
  const net = useReconnects();
  useEffect(() => {
    fetchGotras().then(setGotras);
  }, [net]);
  const known = gotras.find((g) => [g.en, g.te, g.id].some((n) => n.toLowerCase() === draft.gotra.trim().toLowerCase()));
  const [other, setOther] = useState(false);
  const gotraChoice = other || (draft.gotra && gotras.length > 0 && !known) ? OTHER : (known?.en ?? "");
  const set = (patch: Partial<Profile>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setDone(false);
  };

  return (
    <main className="screen">
      <header className="hero">
        <p className="eyebrow" lang={tl}>{L("వివరాలు", "Profile")}</p>
        <h1>
          About you <span lang="te">వివరాలు</span>
        </h1>
        <p className="lede" lang={tl}>{L("ఒకసారి ఇస్తే ప్రతి సంకల్పంలో వాడతాం. ఈ పరికరంలో మాత్రమే దాచుతాం.", "Entered once, used in every Sankalpam. Saved only on this device.")}</p>
      </header>
      <form
        className="card form"
        lang={tl}
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...draft, name: draft.name.trim(), gotra: draft.gotra.trim() });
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
        <div className="field">
          <label htmlFor="p-lang">{L("లిపి", "Script")}</label>
          <select id="p-lang" value={draft.lang} onChange={(e) => set({ lang: e.target.value as Lang })}>
            <option value="te">తెలుగు</option>
            <option value="en">English (IAST)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-length">{L("పాఠం నిడివి", "Recitation length")}</label>
          <select id="p-length" value={draft.length} onChange={(e) => set({ length: e.target.value as Length })}>
            <option value="short">{L("సంక్షిప్త (ఆచారం)", "Short (customary)")}</option>
            <option value="long">{L("పూర్తి పాఠం", "Long (full text)")}</option>
          </select>
          <p className="hint">{L("మంగళం, మంత్రపుష్పం మొదలైన పాఠాలకు. పైన బటన్‌లో కూడా మార్చవచ్చు.", "Default for mangalam, mantrapushpam and other recitations. Also on the header pill.")}</p>
        </div>
        <div className="field">
          <label htmlFor="p-threads">{L("ధరించే యజ్ఞోపవీతాలు", "Yajnopavitas worn")}</label>
          <select id="p-threads" value={draft.threads} onChange={(e) => set({ threads: Number(e.target.value) as Threads })}>
            <option value="1">{L("1 (బ్రహ్మచారి)", "1 (brahmachari)")}</option>
            <option value="2">{L("2 (గృహస్థు)", "2 (grihastha)")}</option>
            <option value="3">{L("3 (ఉత్తరీయంతో)", "3 (with uttariya)")}</option>
          </select>
          <p className="hint">{L("యజ్ఞోపవీత ధారణకు; దాని ప్రారంభంలో కూడా ఎంచుకోవచ్చు.", "Used by Yajnopavita dharana; also chosen at its start.")}</p>
        </div>
        <div className="field">
          <label htmlFor="p-patras">{L("పూజా పాత్రలు", "Pooja vessels (patras)")}</label>
          <select id="p-patras" value={draft.patras} onChange={(e) => set({ patras: e.target.value === "2" ? 2 : 5 })}>
            <option value="5">{L("5 పాత్రలు + ప్రతిగ్రహ", "5 patras + pratigraha")}</option>
            <option value="2">{L("2 పాత్రలు (పూజా జలం + ప్రతిగ్రహ)", "2 patras (pooja water + pratigraha)")}</option>
          </select>
          <p className="hint">{L("పూజ ప్రారంభంలో కూడా ఎంచుకోవచ్చు.", "Also chosen at the start of the pooja.")}</p>
        </div>
        <div className="field">
          <label htmlFor="p-seating">{L("మీరు కూర్చునే విధం", "Seating")}</label>
          <select id="p-seating" value={draft.seating} onChange={(e) => set({ seating: e.target.value as Seating })}>
            <option value="facing">{L("స్వామికి ఎదురుగా", "Facing the Lord")}</option>
            <option value="left">{L("స్వామి ఎడమవైపు", "Lord on your left")}</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="p-guide">{L("పాత్రల సూచన (కదలిక)", "Patra guide (animation)")}</label>
          <select id="p-guide" value={draft.patraGuide ? "on" : "off"} onChange={(e) => set({ patraGuide: e.target.value === "on" })}>
            <option value="on">{L("చూపు", "On")}</option>
            <option value="off">{L("వద్దు", "Off")}</option>
          </select>
          <p className="hint">{L("పూజ కార్డులపై ప్రతి సమర్పణకు ఏ పాత్రో చూపుతుంది.", "Shows which vessel each offering uses on the pooja cards.")}</p>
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
      <a className="card practice-card" href={href.about} lang={tl}>
        <span className="practice-title">{L("ఈ యాప్ గురించి", "About Saarathi")}</span>
        <span className="practice-meta">{L("సారథి ఎందుకు, ఎవరు చేశారు", "Why it was made, and by whom")}</span>
        <span className="chev" aria-hidden="true">›</span>
      </a>
      <p className="footer" lang={tl}>{L("బ్రౌజర్ డేటా తుడిచినా, ఫోన్ మార్చినా ఈ వివరాలు పోతాయి.", "Clearing your browser data or switching phones removes the profile.")}</p>
    </main>
  );
}
