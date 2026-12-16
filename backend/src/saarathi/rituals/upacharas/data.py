"""Shodasopachara pooja: the 16 upacharas, from Nityanusthanam pp.82-99
(Mumukshujana Mahapeetham; PDF page == printed page).

The book lists ~23 offerings; the user chose the customary 16 Telugu
grouping (2026-12-08), with the book's smaller offerings as sub-steps inside
a card, in book order. Each item is one of:
  ("offer", te_line[, patra])          formula + offering line (book's pattern)
  ("line", te_line[, patra])           offering line the book prints without formula
  patra = 5-patra vessel id the water comes from (to the pratigraha), or
  (vessel id, "lord") for abhishekam; see rituals/patra/data.py
  ("text", text_id, mode)     a recitation from rituals/texts; mode = "both" | "long"
  ("ashtottaram",)            the user's chosen ashtottaram (Long only)
  ("theertham",)              end of the aradhana: every patra's water goes into the
                              pratigraha and is given as theertham (Stutimala p.41)

Naivedyam's verses and the sattumurai are from Sripathi Stutimala pp.38-42
(Long only, user decision 2026-12-16).

Instructions are short stage directions written for the app (not book text).
"""

from __future__ import annotations

FORMULA = ("సమస్త పరివార సమేతాయ", "సర్వదివ్యమంగళ స్వరూపాయ", "శ్రీమతే నారాయణాయ నమః ।")

# Arghya before padya: Sripathi Stutimala p.33 and the Sri Vaishnava
# thiruvaradhanam kramams (user decision 2026-12-15); Nityanusthanam p.83 has
# padya first. The offering lines themselves are Nityanusthanam's.
_ARGHYA_PADYA_ACHAMANA = (
    ("offer", "హస్తయోః అర్ఘ్యం సమర్పయామి ॥", "arghyam"),
    ("offer", "పాదయోః పాద్యం సమర్పయామి ॥", "padyam"),
    ("offer", "ముఖే ఆచమనీయం సమర్పయామి ॥", "achamaniyam"),
)

UPACHARAS: tuple[dict, ...] = (
    {
        "id": "dhyanam",
        "title": {"te": "ధ్యానం", "en": "Dhyānam"},
        "instruction": {"te": "స్వామిని మనసులో ధ్యానించవలెను.", "en": "Meditate on the Lord's form."},
        "pages": "7, 82",
        "items": (("text", "dhyana", "both"), ("offer", "ధ్యాయామి ।\nధ్యానం సమర్పయామి ॥")),
    },
    {
        "id": "avahanam",
        "title": {"te": "ఆవాహనం", "en": "Āvāhanam"},
        "instruction": {"te": "స్వామిని ఆహ్వానించవలెను.", "en": "Invite the Lord into the image."},
        "pages": "82",
        "items": (("offer", "ఆవాహయామి ।\nఆవాహనం సమర్పయామి ॥"),),
    },
    {
        "id": "asanam",
        "title": {"te": "ఆసనం", "en": "Āsanam"},
        "instruction": {"te": "స్వాగతం పలికి ఆసనం సమర్పించవలెను.", "en": "Welcome the Lord and offer a seat."},
        "pages": "82",
        "items": (("offer", "స్వాగతం సమర్పయామి ॥"), ("offer", "రత్నఖచిత దివ్యసింహాసనం సమర్పయామి ॥")),
    },
    {
        "id": "arghyam",
        "title": {"te": "అర్ఘ్యం", "en": "Arghyam"},
        "instruction": {"te": "హస్తములకు జలము సమర్పించవలెను.", "en": "Offer water to the hands."},
        "pages": "83",
        "items": (("offer", "హస్తయోః అర్ఘ్యం సమర్పయామి ॥", "arghyam"),),
    },
    {
        "id": "padyam",
        "title": {"te": "పాద్యం", "en": "Pādyam"},
        "instruction": {"te": "పాదములకు జలము సమర్పించవలెను.", "en": "Offer water at the feet."},
        "pages": "83",
        "items": (("offer", "పాదయోః పాద్యం సమర్పయామి ॥", "padyam"),),
    },
    {
        "id": "achamaniyam",
        "title": {"te": "ఆచమనీయం", "en": "Ācamanīyam"},
        "instruction": {"te": "ముఖమునకు ఆచమన జలము సమర్పించవలెను.", "en": "Offer water to sip."},
        "pages": "83",
        "items": (("offer", "ముఖే ఆచమనీయం సమర్పయామి ॥", "achamaniyam"),),
    },
    {
        "id": "snanam",
        "title": {"te": "స్నానం", "en": "Snānam"},
        "instruction": {
            "te": "మధుపర్కం సమర్పించి, అభిషేకం చేస్తూ క్రింది వాటిని పఠించవలెను.",
            "en": "Offer madhuparka, then bathe the Lord while reciting the texts below.",
        },
        "pages": "83-89",
        "items": (
            ("offer", "మధుపర్కం సమర్పయామి ॥", "snaniyam"),
            ("line", "మధుపర్కానంతరం శుద్ధాచమనీయం సమర్పయామి ॥", "achamaniyam"),
            ("offer", "స్నానాసనం సమర్పయామి ॥"),
            ("line", "స్నానం ॥", ("snaniyam", "lord")),
            ("text", "lali", "long"),
            ("text", "rama_keertana", "both"),
            ("text", "purusha_suktam", "both"),
            ("text", "sri_suktam", "both"),
            ("text", "narayanopanishat", "long"),
            ("offer", "స్నానానంతరం శుద్ధాచమనీయం సమర్పయామి ॥", "achamaniyam"),
        ),
    },
    {
        "id": "vastram",
        "title": {"te": "వస్త్రం", "en": "Vastram"},
        "instruction": {"te": "వస్త్రములు సమర్పించవలెను.", "en": "Offer clothes."},
        "pages": "89",
        "items": (("offer", "ధౌతవస్త్రం సమర్పయామి ॥"), ("offer", "దివ్యపీతాంబరయుగ్మం సమర్పయామి ॥")),
    },
    {
        "id": "yajnopavitam",
        "title": {"te": "యజ్ఞోపవీతం", "en": "Yajñōpavītam"},
        "instruction": {"te": "యజ్ఞోపవీతం సమర్పించవలెను.", "en": "Offer the sacred thread."},
        "pages": "89",
        "items": (("offer", "దివ్యసువర్ణ యజ్ఞోపవీతం సమర్పయామి ॥"),),
    },
    {
        "id": "gandham",
        "title": {"te": "గంధం", "en": "Gandham"},
        "instruction": {"te": "ఊర్ధ్వపుండ్రములు, చందనం సమర్పించవలెను.", "en": "Offer ūrdhvapuṇḍra and sandal paste."},
        "pages": "89-90",
        "items": (("offer", "ఊర్ధ్వపుండ్రాన్ సమర్పయామి ॥"), ("offer", "దివ్యశ్రీచందనం సమర్పయామి ॥")),
    },
    {
        "id": "pushpam",
        "title": {"te": "పుష్పం", "en": "Puṣpam"},
        "instruction": {
            "te": "అలంకారములు చేసి, పుష్పములతో పూజించవలెను.",
            "en": "Adorn the Lord and worship with flowers.",
        },
        "pages": "90-91",
        "items": (
            ("offer", "సర్వాలంకారాన్ సమర్పయామి ॥"),
            ("offer", "పుష్పైః పూజయామి ॥"),
            ("ashtottaram",),
            *_ARGHYA_PADYA_ACHAMANA,
        ),
    },
    {
        "id": "dhupam",
        "title": {"te": "ధూపం", "en": "Dhūpam"},
        "instruction": {"te": "ధూపం చూపించవలెను.", "en": "Offer incense."},
        "pages": "91",
        "items": (("offer", "ధూపం ఆఘ్రాపయామి ॥"),),
    },
    {
        "id": "deepam",
        "title": {"te": "దీపం", "en": "Dīpam"},
        "instruction": {"te": "దీపం చూపించవలెను.", "en": "Show the lamp."},
        "pages": "91",
        "items": (("offer", "దీపం దర్శయామి ॥"), ("offer", "ధూపదీపానంతరం శుద్ధాచమనీయం సమర్పయామి ॥", "achamaniyam")),
    },
    {
        "id": "naivedyam",
        "title": {"te": "నైవేద్యం", "en": "Naivēdyam"},
        "instruction": {"te": "నైవేద్యం నివేదించవలెను.", "en": "Offer food."},
        "pages": "92; Stutimala 38",
        "items": (
            ("offer", "భోజ్యాసనం సమర్పయామి ॥"),
            ("text", "naivedya_slokas", "long"),
            ("line", "నివేదనం ॥"),
            ("offer", "మధ్యే మధ్యే పానీయం సమర్పయామి ॥", "snaniyam"),
            *_ARGHYA_PADYA_ACHAMANA,
        ),
    },
    {
        "id": "tambulam_neerajanam",
        "title": {"te": "తాంబూలం, నీరాజనం", "en": "Tāmbūlam, nīrājanam"},
        "instruction": {
            "te": "తాంబూలం సమర్పించి, కర్పూర నీరాజనం ఇస్తూ మంగళం పాడవలెను.",
            "en": "Offer betel, then wave the camphor flame while singing mangalam.",
        },
        "pages": "93-98",
        "items": (
            ("offer", "కర్పూరతాంబూలం సమర్పయామి ॥"),
            ("line", "తాంబూల చర్వణానంతరం\nశుద్ధ ఆచమనీయం సమర్పయామి ॥", "achamaniyam"),
            ("offer", "నీరాజనం సమర్పయామి ॥"),
            ("text", "mangalam", "both"),
            ("offer", "నీరాజనానంతరం శుద్ధాచమనీయం సమర్పయామి ॥", "achamaniyam"),
        ),
    },
    {
        "id": "mantrapushpam_chamaram",
        "title": {"te": "మంత్రపుష్పం, చామరం", "en": "Mantrapuṣpam, cāmaram"},
        "instruction": {
            "te": "మంత్రపుష్పం సమర్పించి, చామరం వీచవలెను.",
            "en": "Offer flowers with the mantrapushpam, then fan with the chamaram.",
        },
        "pages": "98-99, 130-140; Stutimala 40-42",
        "items": (
            ("offer", "సువర్ణదివ్య మంత్రపుష్పం సమర్పయామి ॥"),
            ("text", "mantrapushpam", "both"),
            ("offer", "చామరం వీజయామి ॥"),
            ("text", "ramayana_chamaram", "both"),
            ("text", "sattumurai", "long"),
            ("theertham",),  # Long only, with the sattumurai
            ("text", "sattumurai_vazhi", "long"),
        ),
    },
)

# p.99: closing lines after the 16th upachara (note: విగ్రహాయ, as printed).
CLOSING = (
    "సమస్త పరివార సమేతాయ",
    "సర్వదివ్యమంగళ విగ్రహాయ",
    "శ్రీమతే నారాయణాయ నమః ।",
    "సర్వోపచారాన్ సమర్పయామి ॥",
    "విశ్రాంత్యాసనం సమర్పయామి ॥",
)
