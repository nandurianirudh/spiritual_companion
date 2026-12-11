# Text corpus

Typed from page images of `documents/nityanusthanam_230312_184928.pdf`
(Mumukshujana Mahapeetham Nityanusandhanam; its PDF text layer is unusable). Each module
holds one `TEXT` string with the source page(s) in its docstring.

Format: verses are separated by a blank line, lines within a verse by a newline.

Short/Long markers (parsed by `rituals/texts/rules.py`, never shown):
- `@s` on its own line marks the next verse as part of the Short version.
- `@short` on its own line: everything after it is the Short version.
- No marker: Short == Long.

Vedic svara (accent) marks are NOT included yet: no machine-readable accented
source was reachable, and hand-reading accents from scans risks errors.
All texts are pending priest review.
