/**
 * Writes plain HTML copies of About, FAQ and Terms to dist/about/, dist/faq/ and dist/terms/
 * after `vite build`, so search engines and AI answers can read them (the app itself uses hash
 * routes that crawlers skip). Same words as the app: content/*.json. English, with structured data
 * (Person, FAQPage). Each page links into the app. No email address anywhere: contact is LinkedIn.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const read = (p) => JSON.parse(readFileSync(join(root, "src/content", p), "utf8"));
const about = read("about.json").en;
const terms = read("terms.json");
const faq = read("faq.json");

const SITE = "https://saarathi.nandurianirudh.com";
const LINKEDIN = "https://www.linkedin.com/in/anirudh-nanduri";
const PERSON = {
  "@type": "Person",
  "@id": `${SITE}/#creator`,
  name: "Nanduri VPS Anirudh",
  alternateName: ["Anirudh Nanduri", "Nanduri Anirudh", "Nanduri V P S Anirudh"],
  jobTitle: "AI and product professional",
  url: "https://nandurianirudh.com",
  sameAs: [LINKEDIN, "https://github.com/nandurianirudh"],
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...obj }).replace(/</g, "\\u003c")}</script>`;

/** Same rules as the app's FAQ answers: blank lines split paragraphs, "- " lines make a list. */
function answer(text) {
  const out = [];
  let list = [];
  const flush = () => list.length && (out.push(`<ul>${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`), (list = []));
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith("- ")) list.push(line.slice(2));
    else (flush(), out.push(`<p>${esc(line)}</p>`));
  }
  flush();
  return out.join("\n");
}

function page({ path, title, description, body, data = [] }) {
  const url = `${SITE}${path}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${url}" />
<meta name="theme-color" content="#7a2e1d" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Saarathi" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/og-image.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png" />
<link rel="stylesheet" href="/pages.css" />
${data.map(ld).join("\n")}
</head>
<body>
<header class="top"><a class="brand" href="/"><img src="/emblem.webp" alt="" width="36" height="36" />Saarathi</a><a class="open" href="/#/home">Open Saarathi ›</a></header>
<main>
<img class="emblem" src="/emblem.webp" alt="Saarathi: Sri Krishna as Arjuna's charioteer" width="120" height="120" />
${body}
</main>
<footer><span>© 2026 Nanduri VPS Anirudh</span> <nav><a href="/about/">About</a> · <a href="/faq/">FAQ</a> · <a href="/terms/">Terms</a> · <a href="${LINKEDIN}" rel="noopener">LinkedIn</a></nav></footer>
</body>
</html>
`;
}

const write = (dir, html) => {
  mkdirSync(join(dist, dir), { recursive: true });
  writeFileSync(join(dist, dir, "index.html"), html);
};

// ---- About ----
write(
  "about",
  page({
    path: "/about/",
    title: "About Saarathi: daily rites, step by step",
    description: "Saarathi guides Sandhyavandanam, Yajnopavita dharana and Shodashopachara pooja step by step, in Telugu or English, with the Sankalpam filled in from today's Telugu Panchangam.",
    body: [
      `<h1>About Saarathi</h1>`,
      ...about.sections.map(
        (s) =>
          `<section><h2>${esc(s.heading)}</h2>${(s.paras ?? []).map((p) => `<p>${esc(p)}</p>`).join("")}${
            s.list ? `<ul>${s.list.map(([n, t]) => `<li><b>${esc(n)}:</b> ${esc(t)}</li>`).join("")}</ul>` : ""
          }</section>`,
      ),
      `<p class="note">${esc(about.review)}</p>`,
      `<p>${esc(about.privacy)} <a href="/terms/">Terms and Privacy</a></p>`,
      `<p><a href="/faq/#who">${esc(about.madeBy)}</a></p>`,
      `<p><a class="button" href="/#/profile/about">Open in the app ›</a></p>`,
    ].join("\n"),
    data: [
      {
        "@type": "WebApplication",
        name: "Saarathi",
        url: `${SITE}/`,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Any (web)",
        inLanguage: ["te", "en"],
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        creator: PERSON,
      },
    ],
  }),
);

// ---- FAQ ----
const items = faq.sections.flatMap((s) => s.items);
write(
  "faq",
  page({
    path: "/faq/",
    title: "Saarathi FAQ: Sandhyavandanam questions and answers",
    description: "Who made Saarathi, and the questions and answers from the Sandhyavandanam book by Jeeyar Educational Trust: sandhya times, yajnopavita, achamanam, arghya, Gayatri japa and more.",
    body: [
      `<h1>Frequently asked questions</h1>`,
      `<p class="note">${esc(faq.aiNote)}</p>`,
      ...faq.sections.map(
        (s) =>
          `<section><h2>${esc(s.title.en)}</h2>${s.id === "basics" ? `<p class="small">${esc(faq.source.en)}</p>` : ""}${s.note ? `<p class="small">${esc(s.note.en)}</p>` : ""}${s.items
            .map(
              (i, n) =>
                `<article id="${esc(i.id)}"><h3>${n + 1}. ${esc(i.q.en)}</h3>${answer(i.a.en)}${
                  i.own ? `<h4>In his own words</h4>${i.own.en.map((p) => `<p>${esc(p)}</p>`).join("")}` : ""
                }${i.link ? `<p><a href="${esc(i.link)}" rel="noopener">Find Nanduri Anirudh on LinkedIn</a></p>` : ""}${
                  i.page ? `<p class="small">${i.ours ? "List from the book, " : i.book ? `Book, question ${i.book} · ` : "Book, "}${/[-–,]/.test(String(i.page)) ? "pp." : "p."} ${esc(i.page)}</p>` : ""
                }</article>`,
            )
            .join("\n")}</section>`,
      ),
      `<p><a class="button" href="/#/profile/faq">Open in the app (Telugu or English) ›</a></p>`,
    ].join("\n"),
    data: [
      {
        "@type": "FAQPage",
        mainEntity: items.map((i) => ({
          "@type": "Question",
          name: i.q.en,
          acceptedAnswer: { "@type": "Answer", text: i.a.en.replace(/^- /gm, "").replace(/\n+/g, " ") },
        })),
      },
      PERSON,
    ],
  }),
);

// ---- Terms ----
const t = terms.en;
write(
  "terms",
  page({
    path: "/terms/",
    title: "Saarathi: Terms and Privacy",
    description: "Saarathi keeps your details on your own device, asks for no account and does not track you. Contact is through LinkedIn.",
    body: [
      `<h1>${esc(t.title)}</h1>`,
      `<p class="small">${esc(terms.version.en)}</p>`,
      `<p class="note">${esc(t.short)}</p>`,
      ...t.blocks.map(
        (b) =>
          `<section><h2>${esc(b.heading)}</h2>${(b.paras ?? []).map((p) => `<p>${esc(p)}</p>`).join("")}${
            b.list ? `<ul>${b.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""
          }${b.heading.startsWith("5.") ? `<p><a href="${LINKEDIN}" rel="noopener">Message me on LinkedIn</a></p>` : ""}</section>`,
      ),
      `<p><a class="button" href="/#/profile/terms">Open in the app ›</a></p>`,
    ].join("\n"),
  }),
);

console.log("prerendered /about/ /faq/ /terms/");
