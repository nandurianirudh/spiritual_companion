# Text corpus

Typed from page images of `documents/nityanusthanam_230312_184928.pdf`
(Mumukshujana Mahapeetham Nityanusandhanam; its PDF text layer is unusable), except
texts whose `data.py` entry says `"book": "stutimala"`: those are from the Sripathi
Stutimala (`documents/book_Books_Sripathi_Stutimala_Telugu-1.md`), and `"book": "bhajana"`: those (`sk_*`) are from
`documents/bhajanakeertnalu.pdf` (Bhajana Keertanalu, page images). Each module
holds one `TEXT` string with the source page(s) in its docstring.

Format: verses are separated by a blank line, lines within a verse by a newline.

Sankirtanas (`sk_*`): the pallavi (with any anupallavi) is the first verse, then one
verse per charanam. The book's return-to-pallavi cue (॥నారాయణ॥) is each verse's last
line; its ప॥ / అ॥ labels and charanam numbers are left out.

Short/Long markers (parsed by `rituals/texts/rules.py`, never shown):
- `@s` on its own line marks the next verse as part of the Short version.
- `@short` on its own line: everything after it is the Short version.
- No marker: Short == Long.

Verse markers (lines starting with `@` before a verse, any order):
- `@cue <id>`: a stage direction shown before the verse, from `CUES` in `data.py`
  (chamaram, harati, theertham, door, wake, surabhi, mriga); the UI shows its
  icon (mudras are described in words). The API returns them in `notes`.
- `@x<n>` (n = 2-9): say the verse n times; the reader counts 1/n … n/n. The API
  returns `repeats`.

Vedic svara (accent) marks follow the Nityanusthanam book, which prints them on
Purusha Suktam, Sri Suktam, Narayanopanishat and Mantrapushpam (pp.114-140):
underline = anudatta U+0952 (॒), line above = svarita U+0951 (॑), double line
above = dirgha svarita U+1CDA (᳚). A mark goes after the whole syllable (after
its vowel sign, ం or ః), never after a halant. They were placed by aligning an
accented Taittiriya reference (used to check only, never copied) and then read
against the book page by page; where the two differ the book is followed, and
`documents/svara-notes.md` lists those places for the reviewer. The app can hide
them (reader setting `svaras`); `has_svara` on a text says whether it has any.
All texts are pending priest review.
