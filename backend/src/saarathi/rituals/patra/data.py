"""Panchapatra (vessel) setup for Shodasopachara pooja.

Neither of the user's books describes the vessel layout, so this follows
Sri Vaishnava thiruvaradhanam write-ups (user-approved 2026-12-08):
- positions: Oppiliappan list, Laghu ThiruvArAdhanam
  (ibiblio.org/sripedia/oppiliappan/archives/jan05/msg00064.html), redrawn
  relative to the performer: arghya near right, padya near left (clockwise),
  achamaniya far left, snaniya far right, shuddhodaka (sarvartha toyam) centre,
  pratigraha between the plate and the Lord;
- uses: granthams.koyil.org srivaishnava-thiruvaradhanam (vessel 4 =
  snaniya, madhuvargam, paniya) and ramanuja.org bhakti dec98/0158 (water
  collected in the pratigraha is the theertham given afterwards).
The 2-patra set (pooja water + pratigraha) is our adaptation (user-approved).
Pending priest review.

`en`: names are IAST of the Telugu, uses are English (same deliberate
exception as Shuddhi/Achamanam: the reader needs to know what to do).
"""

from __future__ import annotations

COUNTS = (5, 2)

# id -> uddharini spoons per offering (`times`, offering vessels only), Telugu
# name, uses. Spoons are the user's family practice (2026-12-08): padya 1,
# arghya 2, achamaniya and shuddhachamaniya 3, snaniya 1; the uddharini is rinsed
# in shuddhodaka after every spoon. (ramanuja.org bhakti dec98/0158 gives
# arghya 1, padya 2, achamaniya 3 and notes counts vary by tradition.)
VESSELS: dict[str, dict] = {
    "arghyam": {"times": 2, "te": "అర్ఘ్యం", "use_te": "హస్తములకు", "use_en": "for the hands"},
    "padyam": {"times": 1, "te": "పాద్యం", "use_te": "పాదములకు", "use_en": "for the feet"},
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
        "te": "ప్రతిగ్రహ పాత్ర",
        "use_te": "సమర్పించిన జలము ఇందులో పోయవలెను; ఇదే తీర్థం",
        "use_en": "pour each offering here; this is the theertham",
    },
}

# Positions relative to the performer, looking at the plate:
# near_right/near_left/far_left/far_right/centre on the plate, and
# "toward_lord" = between the plate and the Lord.
LAYOUTS: dict[int, tuple[tuple[str, str, str], ...]] = {
    # (vessel id, number shown, position)
    5: (
        ("arghyam", "1", "near_right"),
        ("padyam", "2", "near_left"),
        ("achamaniyam", "3", "far_left"),
        ("snaniyam", "4", "far_right"),
        ("shuddhodakam", "5", "centre"),
        ("pratigraha", "P", "toward_lord"),
    ),
    2: (
        ("pooja_jalam", "1", "near_right"),
        ("pratigraha", "2", "toward_lord"),
    ),
}
