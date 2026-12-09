"""Yajnopavita dharana (wearing a new sacred thread).

Source: book_Books_sandhyavandhanam.pdf Q&A, printed pp.38-45 (PDF = printed+2;
documents/book_Books_sandhyavandhanam.md ~lines 684-810):
- p.44-45 (Q16): achamana, pranayama, sankalpa, say rishi/chandas/devata,
  recite "యజ్ఞోపవీతం పరమం పవిత్రం..." and wear it savya, then remove the old
  thread. The book says the visarjana mantra for the old thread is NOT
  shishtachara, so there is none here.
- p.39-40 (Q9, Q10): how it sits (left shoulder, across the chest, under the
  right arm, to the navel; brahma-mudi above the heart, ends up).
- p.40-41 (Q13) when to change; p.43 (Q14) how many to wear.

NOT in the book, user-approved 2026-12-08 (from telugubharath.com /
vishwamatha.com / poojalu.com dharana vidhis):
- the rishi/chandas/devata names (the book says to recite them but doesn't
  print them): పరబ్రహ్మ ఋషిః, త్రిష్టుప్ ఛందః, పరమాత్మా దేవతా; touched
  head/nose/heart like the book's own pranayamam viniyoga (p.6);
- the line before the 2nd and 3rd threads;
- achamanam + Gayatri ×11 after each thread;
- how to hold the thread (user's description; matches ramanuja.org Yajur
  Upakarma procedure step 5(b)(4)).

`en`: mantra lines IAST, instruction lines English (same deliberate exception
as Achamanam/Shuddhi: these are stage directions). Pending priest review.
"""

from __future__ import annotations

# (te mantra, body_part or None)
VINIYOGA = (
    ("యజ్ఞోపవీతమితి మంత్రస్య", None),
    ("పరబ్రహ్మ ఋషిః", "head"),
    ("త్రిష్టుప్ ఛందః", "nose"),
    ("పరమాత్మా దేవతా", "heart"),
    ("యజ్ఞోపవీత ధారణే వినియోగః", None),
)

MANTRA = (
    "యజ్ఞోపవీతం పరమం పవిత్రం",
    "ప్రజాపతేః యత్ సహజం పురస్తాత్ ।",
    "ఆయుష్య మగ్ర్యం ప్రతిముంచ శుభ్రమ్",
    "యజ్ఞోపవీతం బలమస్తు తేజః ॥",
)

# Said before the n-th thread (n >= 2). Not in the book (user-approved).
THREAD_LINES = {
    2: "ద్వితీయ యజ్ఞోపవీత ధారణం కరిష్యే ॥",
    3: "ఉత్తరీయార్థం తృతీయ యజ్ఞోపవీత ధారణం కరిష్యే ॥",
}

# Per item, per lang: one string, or a list of lines.
TEXT: dict[str, dict[str, str | list[str]]] = {
    "viniyoga": {
        "te": "ఋషి, ఛందస్సు, దేవతలను చెప్పుచు ఆయా స్థానములను స్పృశించవలెను.",
        "en": "Say the rishi, metre and deity, touching each place as you say it.",
    },
    "hold": {
        "te": [
            "రెండు చేతులతో పట్టుకొనవలెను: కుడి చేయి పైకెత్తి కుడివైపుకు, అరచేయి పైకి; ఎడమ చేయి క్రిందుగా, అరచేయి క్రిందికి.",
            "బ్రహ్మముడి కుడి అరచేతి మీద, కుడివైపుకు ఉండవలెను.",
            "రెండు చేతులలోను దారం చూపుడు వ్రేలి నుండి చిటికెన వ్రేలి వరకు అడ్డంగా ఉండవలెను.",
        ],
        "en": [
            "Hold it with both hands: right hand raised up and out to your right, palm facing up; left hand lower down, palm facing down.",
            "The brahma-mudi (knot) rests on the right palm, facing right.",
            "On both hands the thread runs across from the index finger to the little finger.",
        ],
    },
    "mantra": {
        "te": "మంత్రం పఠిస్తూ సవ్యముగా ధరించవలెను.",
        "en": "Recite the mantra and put the thread on, over the left shoulder (savya).",
    },
    "wear": {
        "te": [
            "ఎడమ భుజం మీదుగా",
            "వక్షస్థలం మీదుగా కుడిచేతి క్రిందికి",
            "నాభి వరకు; అంతకంటే పొడవు, పొట్టి కాదు",
            "బ్రహ్మముడి హృదయానికి పైన, కొనలు పైకి",
        ],
        "en": [
            "Over the left shoulder",
            "Across the chest, under the right arm",
            "Down to the navel, no longer and no shorter",
            "The knot sits above the heart, its ends pointing up",
        ],
    },
    "remove_old": {
        "te": "కొత్తవి ధరించిన తరువాత పురాతన యజ్ఞోపవీతాన్ని తీసివేయవలెను.",
        "en": "Once the new thread is on, take off the old one.",
    },
    "remove_note": {
        "te": "“పురాతన యజ్ఞోపవీతమును తొలగించుటకు కొందరు విసర్జన మంత్రాన్ని చదువుతారు. కానీ అది శిష్టాచారంలోలేదు.” అందుకే ఇక్కడ విసర్జన మంత్రం లేదు.",
        "en": "“Some recite a visarjana mantra to remove the old thread, but it is not shishtachara.” So there is no mantra here.",
    },
}

# Book p.40-41 (Q13), shortened.
WHEN_TO_CHANGE = {
    "te": [
        "ఉత్తమ కర్మ ఆరంభంలో",
        "మలమూత్ర విసర్జనలో చెవికి చుట్టుకోకపోతే",
        "జాత, మృత ఆశౌచం తీరిన తరువాత",
        "క్షౌరం తరువాత",
        "అపవిత్ర స్పర్శ తరువాత",
        "రక్త, మూత్రాది స్పర్శ కలిగితే",
        "ఒక్క పోచ తెగినా",
        "జంతువు దాటితే, జారిపోతే, దానం పట్టినప్పుడు",
    ],
    "en": [
        "When beginning an important rite",
        "If it wasn't wrapped over the ear during nature calls",
        "After a birth or death impurity (ashaucha) ends",
        "After a haircut or shave",
        "After touching something impure",
        "If it touches blood, urine and the like",
        "If even one strand breaks",
        "If an animal crosses it, it slips off, or after accepting a gift",
    ],
}

# Book p.43 (Q14).
THREAD_COUNTS = {
    "te": {1: "బ్రహ్మచారి", 2: "గృహస్థు", 3: "ఉత్తరీయంతో"},
    "en": {1: "Brahmachari", 2: "Grihastha", 3: "With uttariya"},
}
