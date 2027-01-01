"""Registry of recitation texts ("inserts") that practices attach to steps.

Texts are typed from Nityanusthanam (Mumukshujana Mahapeetham;
documents/nityanusthanam_230312_184928.pdf, PDF page == printed page), or from
the Jeeyar Educational Trust's Sripathi Stutimala where `book` is "stutimala"
(printed pages; typed in documents/book_Books_Sripathi_Stutimala_Telugu-1.md), or
from Bhajana Keertanalu where it is "bhajana" (documents/bhajanakeertnalu.pdf, PDF
page == printed page; its text layer is unusable, so typed from page images).
Wording lives in `corpus/<id>.py`; see corpus/README.md for the format and
the Short/Long markers. Not priest-verified.

kind: vedic (suktam/upanishad), stotra (shloka, ashtottaram), song (Telugu keertana),
prayer (Telugu prose prayer), dhyana (one dhyana sloka each),
sankirtana (bhajana keertanas).
note: optional lang-keyed line about the text (whom it praises, author), sourced
(dhyana notes: koyil.org taniyans, ramanuja.org, drikpanchang; user OK 2026-12-11).
"""

from __future__ import annotations

TEXTS: dict[str, dict] = {
    "dhyana": {"title": {"te": "ధ్యాన శ్లోకం", "en": "Dhyāna ślōka"}, "kind": "stotra", "pages": "7"},
    "lali": {"title": {"te": "లాలి", "en": "Lāli"}, "kind": "song", "pages": "84-86"},
    "rama_keertana": {"title": {"te": "శ్రీరామా జయరామా", "en": "Śrīrāmā jayarāmā"}, "kind": "song", "pages": "87-88"},
    "purusha_suktam": {"title": {"te": "పురుష సూక్తము", "en": "Puruṣa sūktam"}, "kind": "vedic", "pages": "114-119"},
    "sri_suktam": {"title": {"te": "శ్రీ సూక్తము", "en": "Śrī sūktam"}, "kind": "vedic", "pages": "120-124"},
    "narayanopanishat": {
        "title": {"te": "శ్రీమన్నారాయణోపనిషత్తు", "en": "Śrīman nārāyaṇōpaniṣat"},
        "kind": "vedic",
        "pages": "125-129",
    },
    "krishna_ashtottaram": {
        "title": {"te": "శ్రీకృష్ణాష్టోత్తరం", "en": "Śrī kṛṣṇa aṣṭōttaram"},
        "kind": "stotra",
        "pages": "37-39",
    },
    "lakshmi_ashtottaram": {
        "title": {"te": "శ్రీలక్ష్మ్యష్టోత్తరం", "en": "Śrī lakṣmī aṣṭōttaram"},
        "kind": "stotra",
        "pages": "40-43",
    },
    "rama_ashtottaram": {
        "title": {"te": "శ్రీరామాష్టోత్తరం", "en": "Śrī rāma aṣṭōttaram"},
        "kind": "stotra",
        "pages": "100-102",
    },
    "goda_ashtottaram": {
        "title": {"te": "శ్రీగోదాష్టోత్తరం", "en": "Śrī gōdā aṣṭōttaram"},
        "kind": "stotra",
        "pages": "103-106",
    },
    "ramanuja_ashtottaram": {
        "title": {"te": "శ్రీరామానుజాష్టోత్తరం", "en": "Śrī rāmānuja aṣṭōttaram"},
        "kind": "stotra",
        "pages": "110-113",
    },
    "mangalam": {"title": {"te": "మంగళం", "en": "Maṅgaḷam"}, "kind": "stotra", "pages": "93-98"},
    "mantrapushpam": {"title": {"te": "మంత్రపుష్పం", "en": "Mantrapuṣpam"}, "kind": "vedic", "pages": "130-140"},
    "panchayudha": {
        "title": {"te": "పంచాయుధ స్తోత్రము", "en": "Pañcāyudha stōtram"},
        "kind": "stotra",
        "pages": "25-27",
    },
    "sharanagati": {"title": {"te": "శరణాగతి", "en": "Śaraṇāgati"}, "kind": "stotra", "pages": "27"},
    "varadobhava": {"title": {"te": "వరదోభవ", "en": "Varadōbhava"}, "kind": "song", "pages": "79-80"},
    "samashti_prarthana_pratah": {
        "title": {"te": "సమష్టి ప్రార్థన · ప్రాతఃకాలం", "en": "Samaṣṭi prārthana · Prātaḥkālam"},
        "kind": "prayer",
        "pages": "3-5",
    },
    "samashti_prarthana_ratri": {
        "title": {"te": "సమష్టి ప్రార్థన · రాత్రి", "en": "Samaṣṭi prārthana · Rātri"},
        "kind": "prayer",
        "pages": "3-6",
    },
    "gayatri_dhyeya": {
        "title": {"te": "ధ్యేయస్సదా · గాయత్రీ మంత్రము", "en": "Dhyēyassadā · Gāyatrī mantramu"},
        "kind": "stotra",
        "pages": "7, 187",
    },
    "gurustuti_1": {"title": {"te": "గురుస్తుతి 1", "en": "Gurustuti 1"}, "kind": "stotra", "pages": "9"},
    "gurustuti_2": {"title": {"te": "గురుస్తుతి 2", "en": "Gurustuti 2"}, "kind": "stotra", "pages": "1"},
    "dhyana_srisailesa": {
        "title": {"te": "శ్రీశైలేశ దయాపాత్రం", "en": "Śrīśailēśa dayāpātraṁ"},
        "kind": "dhyana",
        "pages": "8",
        "note": {
            "te": "మణవాళ మామునుల తనియన్. సంప్రదాయం ప్రకారం శ్రీరంగనాథుడే (నంపెరుమాళ్) దీనిని అనుగ్రహించారు.",
            "en": "Taniyan on Manavala Mamunigal. By tradition, Sri Ranganatha (Namperumal) himself composed it.",
        },
    },
    "dhyana_lakshminatha": {
        "title": {"te": "లక్ష్మీనాథ సమారంభాం", "en": "Lakṣmīnātha samāraṁbhāṁ"},
        "kind": "dhyana",
        "pages": "8",
        "note": {
            "te": "గురుపరంపర తనియన్: శ్రీమన్నారాయణుని నుండి మన ఆచార్యుల వరకు. రచన: కూరత్తాళ్వాన్.",
            "en": "Taniyan on the guru parampara, from the Lord to our own acharya. By Kurathazhwan.",
        },
    },
    "dhyana_yo_nityam": {
        "title": {"te": "యో నిత్యమచ్యుత", "en": "Yō nityamacyuta"},
        "kind": "dhyana",
        "pages": "8",
        "note": {"te": "శ్రీ రామానుజుల తనియన్. రచన: కూరత్తాళ్వాన్.", "en": "Taniyan on Sri Ramanuja. By Kurathazhwan."},
    },
    "dhyana_mata_pita": {
        "title": {"te": "మాతా పితా యువతయః", "en": "Mātā pitā yuvatayaḥ"},
        "kind": "dhyana",
        "pages": "8",
        "note": {
            "te": "నమ్మాళ్వార్ తనియన్. రచన: ఆళవందార్ (యామునాచార్యులు).",
            "en": "Taniyan on Nammalwar. By Alavandar (Yamunacharya).",
        },
    },
    "dhyana_bhutam_sarascha": {
        "title": {"te": "భూతం సరశ్చ", "en": "Bhūtaṁ saraśca"},
        "kind": "dhyana",
        "pages": "8",
        "note": {
            "te": "ఆళ్వార్లు, శ్రీ రామానుజుల తనియన్: ప్రతి ఆళ్వార్ పేరు ఇందులో ఉంది. రచన: పరాశర భట్టర్.",
            "en": "Taniyan on the Alwars and Sri Ramanuja; it names each Alwar. By Parasara Bhattar.",
        },
    },
    "dhyana_asmaddesika": {
        "title": {"te": "అస్మద్దేశిక", "en": "Asmaddēśika"},
        "kind": "dhyana",
        "pages": "168",
        "note": {
            "te": "మన ఆచార్యుని నుండి శ్రీమన్నారాయణుని వరకు గురుపరంపరను వరుసగా స్మరించే శ్లోకం.",
            "en": "Recalls the line of acharyas, from our own acharya back to Sriman Narayana.",
        },
    },
    "dhyana_savyam_padam": {
        "title": {"te": "సవ్యం పాదం", "en": "Savyaṁ pādaṁ"},
        "kind": "dhyana",
        "pages": "10",
        "note": {
            "te": "మూలమంత్ర ధ్యాన శ్లోకం: దేవేరులతో సేవించబడుతూ ఆదిశేషునిపై కూర్చున్న వైకుంఠనాథుని రూపం.",
            "en": "Dhyana sloka of the mula mantra: Vaikunthanatha seated on Adisesha, attended by the Devis.",
        },
    },
    "dhyana_lakshmim_ksheera": {
        "title": {"te": "లక్ష్మీం క్షీరసముద్రరాజతనయాం", "en": "Lakṣmīṁ kṣīrasamudra"},
        "kind": "dhyana",
        "pages": "10",
        "note": {
            "te": "శ్రీ మహాలక్ష్మి ధ్యాన శ్లోకం; సాధారణంగా శ్రీసూక్తంతో కలిపి పఠిస్తారు.",
            "en": "Dhyana sloka on Sri Mahalakshmi, often recited with the Sri Suktam.",
        },
    },
    "ramayana_chamaram": {
        "title": {"te": "చామర శ్లోకములు (రామాయణం)", "en": "Cāmara ślōkas (Rāmāyaṇa)"},
        "kind": "stotra",
        "pages": "99",
    },
    # Sripathi Stutimala thiruvaradhana kramam (user-approved 2026-12-16).
    "suprabhatam": {
        "title": {"te": "మేల్కొలుపు", "en": "Mēlkolupu"},
        "kind": "stotra",
        "pages": "30-31",
        "book": "stutimala",
        "note": {
            "te": "స్వామిని మేల్కొలిపే శ్లోకాలు. పెద్ద విధానంలో ముందు తలుపు తెరిచేటప్పుడు చదివే తిరుప్పావై పాశురం.",
            "en": "Verses to wake the Lord. Long adds the Tiruppavai pasuram read while opening the door.",
        },
    },
    "kavata_pasuram": {
        "title": {"te": "కవాటం తెరిచే పాశురం", "en": "Kavāṭam pāśuram"},
        "kind": "stotra",
        "pages": "30",
        "book": "stutimala",
        "note": {
            "te": "తిరుప్పావై పాశురం, తలుపు తెరిచేటప్పుడు చదువుతారు.",
            "en": "A Tiruppavai pasuram, read while opening the shrine door.",
        },
    },
    "naivedya_slokas": {
        "title": {"te": "నివేదన శ్లోకాలు", "en": "Nivēdana ślōkas"},
        "kind": "stotra",
        "pages": "38",
        "book": "stutimala",
    },
    "sattumurai": {
        "title": {"te": "శాత్తుముఱై", "en": "Śāttumuṟai"},
        "kind": "stotra",
        "pages": "40",
        "book": "stutimala",
        "note": {
            "te": "చామరం వీస్తూ రెండు తిరుప్పావై పాశురాలు (ఒక్కొక్కటి రెండుసార్లు), హారతి చూపుతూ పల్లాండు.",
            "en": "Two Tiruppavai pasurams while fanning the chamaram (each twice), then Pallandu with the harati.",
        },
    },
    "sattumurai_vazhi": {
        "title": {"te": "తీర్థం · వాళి తిరునామాలు", "en": "Tīrtham · vāḷi tirunāmams"},
        "kind": "stotra",
        "pages": "41",
        "book": "stutimala",
    },
    "vishnu_sahasranamam": {
        "title": {"te": "శ్రీవిష్ణు సహస్రనామ స్తోత్రము", "en": "Śrī viṣṇu sahasranāma stōtram"},
        "kind": "stotra",
        "pages": "113-130",
        "book": "stutimala",
        "note": {
            "te": "పూర్వ పీఠిక, ధ్యానం, వేయి నామాలు, ఉత్తర పీఠికతో పూర్తి స్తోత్రం (మహాభారతం, అనుశాసనిక పర్వం).",
            "en": "The full stotram with purva peetika, dhyanam, the thousand names and uttara peetika (Mahabharata, Anushasana parva).",
        },
    },
    # Bhajana Keertanalu (user-picked 2027-01-01); raga, tala and author as the book prints them.
    "sk_narayana_krishna": {
        "title": {"te": "నారాయణ కృష్ణ వామన", "en": "Nārāyaṇa kr̥ṣṇa vāmana"},
        "kind": "sankirtana",
        "pages": "101-102",
        "book": "bhajana",
        "note": {
            "te": "పున్నాగ రాగం, ఆది తాళం. రచన: శ్రీ ముత్తీవి సుందరరామదాసు.",
            "en": "Punnaga ragam, Adi talam. By Sri Muttivi Sundararamadasu.",
        },
    },
    "sk_narayana_hari": {
        "title": {"te": "నారాయణహరి గోవిందాయని", "en": "Nārāyaṇahari gōvindāyani"},
        "kind": "sankirtana",
        "pages": "26-27",
        "book": "bhajana",
        "note": {
            "te": "శంకరాభరణ రాగం, ఆది తాళం. రచన: శ్రీ సీతారామయతీంద్ర గురుదేవులు.",
            "en": "Shankarabharanam ragam, Adi talam. By Sri Sitaramayatindra.",
        },
    },
    "sk_ramanuja": {
        "title": {"te": "రామానుజ రామానుజ", "en": "Rāmānuja rāmānuja"},
        "kind": "sankirtana",
        "pages": "154",
        "book": "bhajana",
        "note": {
            "te": "శంకరాభరణ రాగం, రూపక తాళం. రచన: ఒకానొక భక్తులు.",
            "en": "Shankarabharanam ragam, Rupaka talam. By a devotee the book does not name.",
        },
    },
    "sk_jaya_gopala": {
        "title": {"te": "నారాయణ నారాయణ జయగోపాలహరే", "en": "Nārāyaṇa nārāyaṇa jayagōpālaharē"},
        "kind": "sankirtana",
        "pages": "154",
        "book": "bhajana",
        "note": {
            "te": "రచన: శ్రీ ఆదిశంకరులు (పుస్తకం ప్రకారం).",
            "en": "By Sri Adi Shankara, according to the book.",
        },
    },
    "sk_shyamasundara": {
        "title": {"te": "శ్యామసుందర బాలకృష్ణా", "en": "Śyāmasundara bālakr̥ṣṇā"},
        "kind": "sankirtana",
        "pages": "35-36",
        "book": "bhajana",
        "note": {
            "te": "హిందూస్థాన్ తోడి రాగం, ఏక తాళం. రచన: శ్రీ సీతారామయతీంద్ర గురుదేవులు.",
            "en": "Hindustani Todi ragam, Eka talam. By Sri Sitaramayatindra.",
        },
    },
}

# Each text's fixed number: shown next to its name and found by the Library search (user
# decision 2027-01-01). This is the only place numbers live; the app reads them from the API,
# so a change here reaches every screen by itself. People learn and call out these numbers:
# give a new text the next free one, and don't renumber or reuse an old one without the user.
NUMBERS: dict[str, int] = {
    "purusha_suktam": 1,
    "sri_suktam": 2,
    "narayanopanishat": 3,
    "mantrapushpam": 4,
    "krishna_ashtottaram": 5,
    "lakshmi_ashtottaram": 6,
    "rama_ashtottaram": 7,
    "goda_ashtottaram": 8,
    "ramanuja_ashtottaram": 9,
    "dhyana": 10,
    "mangalam": 11,
    "panchayudha": 12,
    "sharanagati": 13,
    "gayatri_dhyeya": 14,
    "gurustuti_1": 15,
    "gurustuti_2": 16,
    "ramayana_chamaram": 17,
    "suprabhatam": 18,
    "kavata_pasuram": 19,
    "naivedya_slokas": 20,
    "sattumurai": 21,
    "sattumurai_vazhi": 22,
    "vishnu_sahasranamam": 23,
    "dhyana_srisailesa": 24,
    "dhyana_lakshminatha": 25,
    "dhyana_yo_nityam": 26,
    "dhyana_mata_pita": 27,
    "dhyana_bhutam_sarascha": 28,
    "dhyana_asmaddesika": 29,
    "dhyana_savyam_padam": 30,
    "dhyana_lakshmim_ksheera": 31,
    "lali": 32,
    "rama_keertana": 33,
    "varadobhava": 34,
    "samashti_prarthana_pratah": 35,
    "samashti_prarthana_ratri": 36,
    "sk_narayana_krishna": 37,
    "sk_narayana_hari": 38,
    "sk_ramanuja": 39,
    "sk_jaya_gopala": 40,
    "sk_shyamasundara": 41,
}

# Pushpam (upachara 11) offers one of these in Long mode; the user picks which.
ASHTOTTARAMS = (
    "krishna_ashtottaram",
    "lakshmi_ashtottaram",
    "rama_ashtottaram",
    "goda_ashtottaram",
    "ramanuja_ashtottaram",
)

SOURCES = {
    "nityanusthanam": {"te": "నిత్యానుష్ఠానము", "en": "Nityānuṣṭhānamu"},
    "stutimala": {"te": "శ్రీపతి స్తుతిమాల", "en": "Śrīpati stutimāla"},
    "bhajana": {"te": "భజన కీర్తనలు", "en": "Bhajana kīrtanalu"},
}

# Stage directions a corpus verse can carry (`@cue <id>`), from the Stutimala's
# bracketed instructions (pp.30-41). `en` is English, as for every instruction.
# `diagram`: the icon the UI shows with it (mudra drawings: backlog, user 2026-12-16).
CUES: dict[str, dict[str, str]] = {
    "door": {"te": "తలుపు తెరిచేటప్పుడు", "en": "While opening the door:", "diagram": "door"},
    "wake": {"te": "స్వామిని మేల్కొలుపుతూ", "en": "Waking the Lord:", "diagram": "wake"},
    "surabhi": {
        "te": (
            "ప్రసాదాన్ని ప్రోక్షించి, తులసి ఉంచి, సురభి (ధేను) ముద్ర చూపండి: రెండు చేతులూ ఛాతీ ముందు,"
            " అరచేతులు ఎదురెదురుగా; కుడి చూపుడు వ్రేలు ఎడమ మధ్య వ్రేలికి, ఎడమ చూపుడు కుడి మధ్యకి,"
            " కుడి ఉంగరపు వ్రేలు ఎడమ చిటికెనకి, ఎడమ ఉంగరపు కుడి చిటికెనకి కొనలు తాకించి,"
            " కొనలను క్రిందికి తిప్పండి. నాలుగు జతలు ఆవు పొదుగులా వేలాడుతాయి; బొటనవ్రేళ్ళు విడిగా."
        ),
        "en": (
            "Sprinkle the food, place tulasi on it and show the surabhi (dhenu) mudra: hands in front"
            " of the chest, palms facing each other; touch the tips of right index to left middle, left"
            " index to right middle, right ring to left little, left ring to right little, then turn"
            " the joined tips down, like a cow's udder. Thumbs apart."
        ),
        "diagram": "surabhi_mudra",
    },
    "mriga": {
        "te": (
            "మృగ ముద్ర (లేదా గ్రాస ముద్ర) చూపుతూ ఆరగింపు చేయండి. మృగ ముద్ర: కుడి చేతి బొటన, మధ్య,"
            " ఉంగరపు వ్రేళ్ళ కొనలు కలిపి, చూపుడు, చిటికెన వ్రేళ్ళు పైకి."
        ),
        "en": (
            "Show the mriga (or grasa) mudra as you offer the food. Mriga mudra: join the tips of the"
            " right thumb, middle and ring fingers; index and little fingers up."
        ),
        "diagram": "mriga_mudra",
    },
    "chamaram": {
        "te": "చామరం వీస్తూ. ప్రతి పాశురం రెండుసార్లు",
        "en": "Fanning the chamaram. Read each pasuram twice.",
        "diagram": "chamaram",
    },
    "harati": {"te": "హారతి వెలిగించి, స్వామికి చూపుతూ", "en": "Light the harati and show it to the Lord:", "diagram": "harati"},
    "theertham": {"te": "తీర్థాన్ని అందరికీ ఇస్తూ", "en": "While giving theertham to everyone:", "diagram": "theertham"},
}
