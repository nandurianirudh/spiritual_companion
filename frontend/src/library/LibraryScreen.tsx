import { useEffect, useMemo, useState } from "react";
import { fetchPractices, fetchSearchIndex, fetchTexts, fetchUpacharas, type Practice, type SearchIndex, type TextInfo, type UpacharasResponse } from "../api/client";
import { BLOCKS, BLOCKS_NOTE, GROUP_TITLES, libraryGroups, type Block, type Group } from "./groups";
import { LibrarySearch, RecentList, RowCode, RowNumber, SearchResults } from "./LibrarySearch";
import { addRecent, getRecent } from "./recent";
import { buildDocs, search, type Hit } from "./search";
import { href } from "../nav/route";
import { useProfile } from "../profile/profile";
import { SankalpamScreen } from "../sankalpam/SankalpamScreen";
import { STEP_TITLES, StepView } from "../steps/StepView";
import { backLabel, t } from "../ui/i18n";
import { useTitle } from "../ui/useTitle";
import { Loading } from "../ui/Loading";
import { useReconnects } from "../api/offline";

/** Kept while the app is open, so Back from a text returns to the same results. */
let lastQuery = "";

export function LibraryScreen({ step }: { step?: string }) {
  const [profile] = useProfile();
  const { lang } = profile;
  const tl = lang === "te" ? "te" : undefined;
  useTitle(step && step in STEP_TITLES ? STEP_TITLES[step]![lang] : step === "sankalpam" ? null : t(lang, "library"));
  const [texts, setTexts] = useState<TextInfo[] | null | undefined>(undefined);
  const [practices, setPractices] = useState<Practice[]>([]);
  const [ups, setUps] = useState<UpacharasResponse | null>(null);
  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [query, setQueryState] = useState(lastQuery);
  const setQuery = (q: string) => {
    lastQuery = q;
    setQueryState(q);
  };
  // Once the box is tapped the recent list stays, so tapping a row below never shifts it away.
  const [opened, setOpened] = useState(false);
  const net = useReconnects();
  useEffect(() => {
    if (step && step in STEP_TITLES) addRecent(`step:${step}`);
  }, [step]);
  useEffect(() => {
    if (step) return;
    let live = true;
    fetchTexts(lang).then((x) => live && setTexts(x));
    fetchPractices(lang).then((x) => live && setPractices(x));
    fetchUpacharas(lang).then((x) => live && setUps(x));
    fetchSearchIndex(lang).then((x) => live && setIndex(x));
    return () => {
      live = false;
    };
  }, [lang, step, net]);

  const groups = useMemo(() => {
    const blockTitles = Object.fromEntries(BLOCKS.map((b) => [b, STEP_TITLES[b]![lang]])) as Record<Block, string>;
    return libraryGroups(lang, blockTitles, practices, texts ?? null, ups);
  }, [lang, practices, texts, ups]);
  const docs = useMemo(() => buildDocs(groups, index, STEP_TITLES), [groups, index]);
  const codes = useMemo(() => new Map(docs.map((d) => [`${d.group.id}/${d.row.id}`, d.row.code])), [docs]);
  const hits = useMemo(() => search(docs, query), [docs, query]);

  const recent = useMemo(
    () =>
      (opened ? getRecent() : []).flatMap((key): Hit[] => {
        for (const group of groups) {
          const row = group.rows.find((r) => key === (group.id === "blocks" ? `step:${r.id}` : r.id));
          if (row) return [{ group, row: { ...row, code: codes.get(`${group.id}/${row.id}`) }, titleMarks: [] }];
        }
        return [];
      }),
    [opened, groups, codes],
  );

  if (step === "sankalpam") return <SankalpamScreen />;

  if (step && step in STEP_TITLES) {
    const title = STEP_TITLES[step]!;
    return (
      <main className="screen flow">
        <header className="flow-head">
          <a className="back" href={href.library()} aria-label={backLabel(lang, "library")}>
            ‹
          </a>
          <div>
            <p className="eyebrow" lang={tl}>
              {t(lang, "library")}
            </p>
            <h1 className="flow-title" lang={tl}>
              {title[lang]}
            </h1>
          </div>
        </header>
        <section className="card result">
          <StepView step={step} lang={lang} purpose="sandhya_pratah" />
        </section>
      </main>
    );
  }

  const href_ = (g: Group, id: string) => (g.id === "blocks" ? href.library(id) : href.libraryText(id));

  return (
    <main className={query ? "screen lib-searching" : "screen"}>
      <header className="hero">
        <h1 lang={tl}>{t(lang, "library")}</h1>
        <p className="lede" lang={tl}>
          {lang === "te" ? "ప్రతి భాగం, ప్రతి పాఠం విడిగా." : "Every part and recitation on its own."}
        </p>
      </header>
      <LibrarySearch lang={lang} query={query} onQuery={setQuery} onOpen={() => setOpened(true)} firstHit={hits?.[0]} />
      {hits && texts !== undefined && <SearchResults lang={lang} hits={hits} query={query} />}
      {!hits && recent.length > 0 && <RecentList lang={lang} hits={recent} />}
      <div className="lib-cols" hidden={hits !== null}>
        {groups.map((g) => (
          <section key={g.id} className="lib-group" aria-labelledby={`lib-${g.id}`}>
            <h2 className="lib-head" id={`lib-${g.id}`} lang={tl}>
              <span>{GROUP_TITLES[g.id][lang]}</span>
              {g.id === "blocks" && <small>{BLOCKS_NOTE[lang]}</small>}
            </h2>
            <ul className="lib-list">
              {g.rows.map((r) => (
                <li key={r.id}>
                  <a className="lib-row" href={href_(g, r.id)}>
                    <span className="lib-title" lang={tl}>
                      <RowNumber n={r.number} />
                      {r.title}
                    </span>
                    {(r.tags.length > 0 || r.where) && (
                      <span className="lib-meta" lang={tl}>
                        {r.tags.map((tag) => (
                          <span key={tag} className="lib-tag">
                            {tag}
                          </span>
                        ))}
                        {r.where && <span>{r.where}</span>}
                      </span>
                    )}
                    <RowCode code={codes.get(`${g.id}/${r.id}`)} />
                    <span className="chev" aria-hidden="true">
                      ›
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {texts === undefined && <Loading lang={lang} lines={2} />}
      {texts === null && (
        <p className="notice" lang={tl}>
          {t(lang, "couldntLoad")}
        </p>
      )}
    </main>
  );
}
