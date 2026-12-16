"""Panchapatra (vessel) setup for Shodasopachara pooja.

Source: Sripathi Stutimala (book_Books_Sripathi_Stutimala_Telugu-1.pdf, the
reviewer's book; printed page = PDF page - 10), తిరువారాధన క్రమము pp.22-36
(user decision 2026-12-15, after a ritual expert's review):
- positions: p.23 "పంచపాత్రలను ఉంచు క్రమము", a 3x3 grid with the Lord at the
  top: స్నాన (పూర్ణజలకుంభం) top centre; అర్ఘ్య, పాద్య, ఆచమన across the middle;
  శుద్ధజల bottom centre, పతద్గ్రహపాత్ర bottom right. Positions below are named
  in that frame, i.e. as seen sitting FACING the Lord (the app's default). The
  book seats the performer at the Lord's right (p.29 item 26), so the Lord is on
  their left; the UI rotates the same layout for that seating;
- spoons: p.33, arghya once, padya twice, achamana thrice (also acharya.org
  thiruvArAdhana-kramam and srivaishnavam.com/aradhana.htm); the uddharini is
  rinsed in shuddhodaka once after each offering (p.28 item 13, p.33);
- uses: granthams.koyil.org srivaishnava-thiruvaradhanam (snaniya vessel also
  serves madhuvargam and paniya) and ramanuja.org bhakti dec98/0158 (water
  collected in the pratigraha is the theertham given afterwards).
The 2-patra set (pooja water + pratigraha) is our adaptation (user-approved).
Pending priest review.

`en`: names are IAST of the Telugu, uses are English (same deliberate
exception as Shuddhi/Achamanam: the reader needs to know what to do).
"""

from __future__ import annotations

COUNTS = (5, 2)

# id -> uddharini spoons per offering (`times`, offering vessels only), Telugu
# name, uses. Spoons per Sripathi Stutimala p.33 (user decision 2026-12-15,
# replacing the 2026-12-08 family counts): arghya 1, padya 2, achamaniya and
# shuddhachamaniya 3, snaniya 1.
VESSELS: dict[str, dict] = {
    "arghyam": {"times": 1, "te": "అర్ఘ్యం", "use_te": "హస్తములకు", "use_en": "for the hands"},
    "padyam": {"times": 2, "te": "పాద్యం", "use_te": "పాదములకు", "use_en": "for the feet"},
    "achamaniyam": {"times": 3, "te": "ఆచమనీయం", "use_te": "ఆచమనమునకు", "use_en": "to sip"},
    "snaniyam": {
        "times": 1,
        "te": "స్నానీయం",
        "use_te": "స్నానం, మధుపర్కం, పానీయం",
        "use_en": "bath, madhuparkam, drinking water",
    },
    "shuddhodakam": {
        "te": "శుద్ధోదకం",
        "use_te": "ఉద్ధరిణి శుద్ధి చేయుటకు",
        "use_en": "to rinse the uddharini",
    },
    "pooja_jalam": {"te": "పూజా జలం", "use_te": "అన్ని ఉపచారములకు", "use_en": "for every offering"},
    "pratigraha": {
        # Stutimala p.28 item 14: పతద్గ్రహపాత్ర (పటికము) holds the offered arghya etc.
        # and the abhisheka water; that theertham is given to everyone after the aradhana.
        "te": "ప్రతిగ్రహ పాత్ర",
        "use_te": "ఖాళీ పాత్ర (పతద్గ్రహం). సమర్పించిన ప్రతి జలమూ, అభిషేక జలమూ ఇందులో పోయాలి; పూజ తరువాత ఇదే తీర్థంగా అందరికీ ఇవ్వాలి",
        "use_en": "an empty bowl (patadgraha): pour every offered water, and the abhishekam water, into it; after the pooja this is the theertham given to everyone",
    },
}

# Cells of the book's 3x3 grid, seen facing the Lord (Lord beyond the top row):
# lord_side = top centre, left / centre / right = middle row,
# your_side = bottom centre, your_side_right = bottom right.
LAYOUTS: dict[int, tuple[tuple[str, str, str], ...]] = {
    # (vessel id, number shown, position)
    5: (
        ("arghyam", "1", "left"),
        ("padyam", "2", "centre"),
        ("achamaniyam", "3", "right"),
        ("snaniyam", "4", "lord_side"),
        ("shuddhodakam", "5", "your_side"),
        ("pratigraha", "P", "your_side_right"),
    ),
    2: (
        ("pooja_jalam", "1", "centre"),
        ("pratigraha", "2", "your_side_right"),
    ),
}
