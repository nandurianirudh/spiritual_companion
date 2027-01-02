# Changelog

All notable changes to Saarathi. Dates are when the change reached `main`.

## [Unreleased]

### Added
- Library search: results update with every letter, in Telugu and English at once (shyama finds శ్యామ). It looks in titles and in every line of every text, forgives small typos, and a line result opens the text at that verse. It runs on the device: what you type is never sent.
- Every Library text has a fixed number, shown beside its name. Search finds a text by its number (41), or by the first letters of its name (nkv finds నారాయణ కృష్ణ వామన). Those letters are shown at the end of its row and on its page. Tapping the empty search box lists what you opened last, kept only on this device.
- Library group సంకీర్తనలు · Sankirtanalu with five keertanas from Bhajana Keertanalu, in Telugu and IAST, each with its raga, tala and author: నారాయణ కృష్ణ వామన, నారాయణహరి గోవిందాయని, రామానుజ రామానుజ, నారాయణ నారాయణ జయగోపాలహరే, శ్యామసుందర బాలకృష్ణా. In the read-along the pallavi stays pinned on top, since it is sung again after every charanam.
- The Library's Songs (లాల, శ్రీరామా జయరామా, వరదోభవ) moved into Sankirtanalu, so there is one section for all of them.
- Time zone setting: India (IST) by default, a short list of common zones, then every zone with search. Every time on screen shows on that clock with its label, and the Library Sankalpam converts the time you enter to the place's clock.
- "Use my location" in Profile.
- Laptop layout from 900 px: top bar with the chariot emblem, Library in two columns, and guided practices with the step list on the left.
- FAQ page: questions about Saarathi (including who made it), the Sandhyavandanam book's questions and answers (Jeeyar Educational Trust, 2001) with page numbers, and the Panchangam and place lists from the back of the book. One language at a time; the English is marked as an AI translation checked against the Telugu.
- Terms and Privacy page, in English and Telugu.
- Home (was Today): the chariot emblem, then a "Right now" panchangam card for your place (year, ayana, ritu, masa, paksha, tithi and nakshatra with their change times, vara, the current sandhya, sunrise and sunset; yoga and karana on a tap), then the practices. Offline it shows the last values it saw, with their time.
- Phones: a top bar on every screen but Home and About, with the chariot and Saarathi centred, a back arrow below Home, Library and You, and the Short/Long switch on the right. Inside a practice or a Library item the bottom tabs step aside.
- Home and About open with the chariot and the name together as one large header.
- About page section "How to use it". "About the creator" moved to the FAQ.
- New logo: the chariot emblem, used everywhere (bars, browser tab icon, home-screen icon, shared-link preview). The earlier wheel mark is kept in documents/brand/wheel, unused.
- Plain HTML copies of About, FAQ and Terms at /about/, /faq/ and /terms/ with structured data, plus robots.txt and sitemap.xml.
- CI: ruff format check, pip-audit and npm audit. Python 3.13 pinned; Node 20.19+ required.

### Changed
- First visit opens in English; a saved script choice stays.
- The Today tab is now Home (హోమ్ in Telugu); old #/today links still open it.
- FAQ: sections fold and start closed, each with its question count; questions are numbered 1, 2, 3 in each section with an arrow that turns when open; the book's own question number moves to the end of the answer; the AI-translation note is one line with "Read more".
- Laptop: the Short/Long switch sits in the top bar, and Home, Library and You keep one width so they never shift.
- Small fixes: Gokarna thumb and index stay cream in dark mode; the Library Sankalpam profile link uses the app colour; a text's browser tab shows its name and its pages read "pp. 114-119"; About has one title; a broken practice link has its own heading and tab title; the arrows on You match the FAQ; every back button is named "Back to …".
- Library Sankalpam opens on Shodashopachara pooja at the current time.
- English Sankalpam names the Panchangam in IAST (śarad ṛtau, kṛṣṇa pakṣē) instead of the provider's plain English.
- Telugu mode: Telugu titles, place names, gotra list, the save word భద్రపరచు, page labels (పుట), text size letters (అ), and step names in the ం form.
- Vessels and seating are chosen once, on "Before you begin".
- One switch style for every choice; tap targets at least 44 px; one header style on Library pages.
- Credits read "Nanduri VPS Anirudh" (also known as Anirudh Nanduri or Nanduri Anirudh). Contact is LinkedIn only.
- `CLAUDE.md` content moved to `AGENTS.md`.

### Fixed
- The bathing song was titled లాలి; the book prints లాల. Two slips in its text now match the book too (ముఖమును తెరచి, డహో భువననాథ).
- A "!" in a recitation no longer wraps onto a line of its own.
- Laptop read-along: the verses sit in the centre, in line with the title and buttons.
- The ‹ n/N › row in guided steps no longer hides under the bottom buttons.
- The step count no longer jumps while the sandhya clock check loads.
- An old practice link shows a "couldn't find" card with a way back.
- Offline on a first visit: the bundled copies are saved once the app is installed for offline use, and the Offline strip says when a text is the bundled copy.
- The service worker never saves /docs, /openapi.json or /health as the app.
- The "pratigraha" label stays inside its plate.
- Unexpected server errors answer in the usual error shape.
- Reduced motion turns off smooth scrolling in the reader; a blocked copy says so.
- Older Safari (before 17.4) no longer breaks requests that combine a timeout with a cancel.

## [0.1.0] - 2026-12-18

First public version, built in pull requests 1 to 24.

### Added
- Sankalpam generator from the live Telugu Panchangam (TeluguPanchangam.app), with ritual-time transitions, place line, purpose, name and gotra (#1, #2).
- Practice-based navigation: Today, Library, Profile (#3).
- Guided Achamanam and Pranayamam with body diagram, hand poses and breath ring (#4).
- Gotra list and pravara for seven gotras (#5).
- Shodashopachara pooja: 16 upacharas, recitation texts and the vessel guide (#6, #7).
- Yajnopavita dharana flow (#8).
- Full Sandhyavandanam for morning, midday and evening (#10).
- Swipe between cards; recitations in an expanding reader (#11).
- Offline app, API error shape, CI (#12).
- Nityanusandhanam credit and 16 more texts (#18).
- Ritual expert's corrections to the pooja (#19).
- Long-word wrapping on phones and a text-size setting (#23).
- Custom domain saarathi.nandurianirudh.com (#24).
