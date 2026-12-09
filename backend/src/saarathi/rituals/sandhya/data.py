"""Sandhyavandanam main part (book steps 6-24), for pratah / madhyahnika / sayam.

Source: book_Books_sandhyavandhanam.pdf printed pp.9-25 (PDF page = printed
+ 2), typed from the PAGE IMAGES (the .md transcription drops a line of
ఆపోహిష్ఠా and garbles the dig devata closing line), plus its Q&A:
Q20/Q28 (arghya standing, east morning/noon, west evening), Q40 (main time
per sandhya, for the chaturtha arghya), Q43 (japa hands: navel / heart /
nose), Q52 (marjanam drops only on the head).

User decisions 2026-12-09 (documents/BACKLOG.md, Q1-Q12):
- morning prashana viniyoga as printed; noon/evening prashana and upasthanam
  viniyoga lines are NOT in the book, taken from Narayana Yati's
  Sandhyavandana Bhashyam (vishvasa.github.io; Rangachari's "Sri Vaishnava
  Brahmanas" agrees for noon) and flagged `review=True`;
- evening prashana keeps the book's యద్రాత్రియా;
- atma pradakshina every time, after the last arghya;
- pranayamam before japa ×11 (Long) / ×3 (Short); ashtakshari ×11 / ×3
  (ఓం నమో నారాయణాయ: as in the Nityanusandhanam's Narayanopanishat);
  Gayatri default 11 (book allows 10, 28, 108, 1008);
- pravara said twice, as printed.

Adaptations (not printed, obvious from context): the noon/evening wording in
the arghya and upasthanam sankalpa lines (same {time} words as the Sankalpam
purposes); punar marjanam spells out the ఆపోహిష్ఠా the book abbreviates; the
avahana's closing "stand up" is dropped in the evening, when japa is seated.

`en`: mantra lines IAST, instruction lines English (same deliberate exception
as Achamanam). Pending priest review, all of it.
"""

from __future__ import annotations

TIMES = ("pratah", "madhyahnika", "sayam")

# Same words as the Sankalpam purposes (rituals/sankalpam/purpose.py).
TIME_WORD = {"pratah": "ప్రాతః", "madhyahnika": "మాధ్యాహ్నిక", "sayam": "సాయం"}


def M(te: str, **kw) -> dict:
    """A recited line; `en` is generated IAST."""
    return {"kind": "mantra", "te": te, **kw}


def I(te: str, en: str, **kw) -> dict:
    """An instruction line; `en` is an English translation."""
    return {"kind": "instruction", "te": te, "en": en, **kw}


GAYATRI = (
    "ఓమ్ భూర్భువస్సువః ।",
    "తత్సవితుర్వరేణ్యమ్ భర్గో దేవస్య",
    "ధీమహి ధియో యోనః ప్రచోదయాత్ ॥",
)

APOHISHTA = (
    "ఓమ్ ఆపోహిష్ఠామయో భువ స్థాన ఊర్జే దధాతన",
    "మహేరణాయ చక్షసే,",
    "యోవశ్శివతమోరస స్తస్య భాజయతే హనః",
    "ఉశతీరివ మాతరః",
    "తస్మా అరంగ మామవో యస్యక్షయాయ జిన్వథ,",
    "ఆపోజనయథా చనః ॥",
)

MARJANAM = [
    M("ఆపోహిష్ఠేతి మంత్రస్య సింధుద్వీప ఋషిః, గాయత్రీ ఛందః, ఆపో దేవతా, ప్రోక్షణే వినియోగః"),
    I(
        "జలమును శిరస్సున చల్లుకుంటూ (ఒక్క నీటిచుక్కయైనను నేలపై పడకుండా, తలపైన మాత్రమే)",
        "Sprinkle water on your head as you recite (only on the head; let no drop fall on the floor).",
    ),
    *[M(x) for x in APOHISHTA],
]

PRASHANA = {
    "pratah": [
        M(
            "సూర్యశ్చేత్యస్య మంత్రస్య నారాయణ ఋషిః, ప్రకృతి ఛందః, "
            "సూర్య మామన్యు మన్యుపతయ రాత్రిర్దేవతాః, జలాభిమంత్రణే వినియోగః"
        ),
        I("అరచేతిలోకి నీటిని తీసుకొని", "Take water in your right palm."),
        M("ఓం సూర్యశ్చ మామన్యుశ్చ మన్యుపతయశ్చ"),
        M("మన్యుకృతేభ్యః, పాపేభ్యో రక్షన్తామ్ ।"),
        M("యద్రాత్రియా పాపమకార్షం, మనసా వాచా హస్తాభ్యామ్"),
        M("పద్భ్యాముదరేణ శిశ్నా, రాత్రిస్తదవలుమ్పతు ।"),
        M("యత్కించ దురితం మయి, ఇదమహం మామమృతయోనౌ,"),
        M("సూర్యే జ్యోతిషి జుహోమి స్వాహా ॥"),
        I("అని చేతిలోని జలమును త్రాగవలెను.", "Then drink the water in your palm."),
    ],
    "madhyahnika": [
        M(
            "ఆపః పునన్త్విత్యనువాకస్య ఆప ఋషిః, అనుష్టుప్ ఛందః, బ్రహ్మణస్పతిర్దేవతా, అపాం ప్రాశనే వినియోగః",
            review=True,
        ),
        I("అరచేతిలోకి నీటిని తీసుకొని", "Take water in your right palm."),
        M("ఆపః పునన్తు పృథివీం పృథివీ పూతా పునాతుమామ్ ।"),
        M("పునన్తు బ్రహ్మణస్పతిర్బ్రహ్మ పూతా పునాతుమామ్ ।"),
        M("యదుచ్ఛిష్టమభోజ్యం యద్వా దుశ్చరితం మమ"),
        M("సర్వం పునంతు మామాపోఽసతాంచ ప్రతిగ్రహగ్ స్వాహా ॥"),
        I("అని చేతిలోని జలమును త్రాగవలెను.", "Then drink the water in your palm."),
    ],
    "sayam": [
        M(
            "అగ్నిశ్చేత్యనువాకస్య సూర్య ఋషిః, గాయత్రీ ఛందః, అగ్నిర్దేవతా, అపాం ప్రాశనే వినియోగః",
            review=True,
        ),
        I("అరచేతిలోకి నీటిని తీసుకొని", "Take water in your right palm."),
        M("ఓం అగ్నిశ్చ మామన్యుశ్చ మన్యుపతయశ్చ"),
        M("మన్యుకృతేభ్యః, పాపేభ్యో రక్షన్తామ్ ।"),
        M("యద్రాత్రియా పాపమకార్షం, మనసా వాచా హస్తాభ్యామ్"),
        M("పద్భ్యాముదరేణ శిశ్నా, అహస్తదవలుమ్పతు ।"),
        M("యత్కించ దురితం మయి, ఇదమహం మామమృతయోనౌ,"),
        M("సత్యే జ్యోతిషి జుహోమి స్వాహా ॥"),
        I("అని చేతిలోని జలమును త్రాగవలెను.", "Then drink the water in your palm."),
    ],
}

PUNAR_MARJANAM = [
    M("ఆద్యమంత్రస్య వాసుదేవ ఋషిః, ఆపో దేవతా, అనుష్టుప్ ఛందః, ప్రోక్షణే వినియోగః"),
    I(
        "బ్రొటన వ్రేలితో శిరస్సు మీద నీళ్ళను చల్లుకుంటూ",
        "Sprinkle water on your head with the right thumb as you recite.",
    ),
    M("ఓం దధిక్రావ్ణో అకారిషం జిష్ణోరశ్వస్య వాజినః ।"),
    M("సురభినో ముఖాకరత్ ప్రణ ఆయూగంషి తారిషత్ ॥"),
    *[M(x) for x in APOHISHTA],
]

ARGHYA_SANKALPA = {
    "pratah": "ప్రాతస్సంధ్యావందనార్ఘ్య ప్రదానం కరిష్యే ॥",
    "madhyahnika": "మాధ్యాహ్నిక సంధ్యావందనార్ఘ్య ప్రదానం కరిష్యే ॥",
    "sayam": "సాయంసంధ్యావందనార్ఘ్య ప్రదానం కరిష్యే ॥",
}
SANKALPA_HEAD = "పూర్వోక్త ఏవంగుణ విశేషణ విశిష్టాయాం అస్యాం శుభతిథౌ భగవద్భాగవతాచార్య కైంకర్యరూపేణ "

ARGHYA_HOW = I(
    "ఉంగరం వ్రేలితో నీటిని స్పృశించి లేచి నిలబడి దోసిలితో నిండా నీరు తీసుకొని కాళ్ళ మడమలెత్తి "
    "రెండు చేతుల చిటికెన వ్రేళ్ళ అంచుల నుండి, పైకి చిమ్ముతున్నట్లు తన కాలిపై పడకుండా "
    "నీటిని వదలవలెను. ఇలా 3 సార్లు అర్ఘ్యము విడి విడిగ వదలవలెను.",
    "Touch water with the ring finger. Stand, fill both cupped hands with water, rise onto "
    "your toes, and release the water from the little-finger edges of both hands, as if "
    "tossing it upward, so that it does not fall on your feet. Give the arghya 3 times, "
    "one at a time.",
)

FACING = {"pratah": "east", "madhyahnika": "east", "sayam": "west"}
FACE_LINE = {
    "east": I("తూర్పు దిక్కునకు తిరిగి", "Face east."),
    "west": I("పశ్చిమ దిక్కునకు తిరిగి", "Face west."),
}

CHATURTHA = [
    M("ముఖ్యకాలాతిక్రమణ దోష పరిహారార్థం చతుర్థార్ఘ్య ప్రదానం కరిష్యే ॥"),
    I(
        "అని కుడి ఉంగరపు వ్రేలితో నీటిని తాకవలెను. లేచి నిలబడి మరియొక మారు అర్ఘ్య ప్రదానం చేయవలెను.",
        "Touch water with the right ring finger, stand, and give one more arghya.",
    ),
    *[M(x) for x in GAYATRI],
]

PRADAKSHINA = [
    I(
        "కుడి చేతిలోనికి నీరు తీసుకుని ప్రదక్షిణము చేసి, ఎవరిపైనను పడకుండగ తలచుట్టు త్రిప్పుచు నీటిని విడువవలెను.",
        "Take water in your right hand and turn around clockwise. Circle the hand around your "
        "head and let the water go, so that it falls on no one, saying:",
    ),
    M("అసావాదిత్యో బ్రహ్మ"),
]

TARPANAM_NAMES = (
    "కేశవం",
    "నారాయణం",
    "మాధవం",
    "గోవిందం",
    "విష్ణుం",
    "మధుసూదనం",
    "త్రివిక్రమం",
    "వామనం",
    "శ్రీధరం",
    "హృషీకేశం",
    "పద్మనాభం",
    "దామోదరం",
    "శ్రీ వాసుదేవం",
)
TARPANAM = [
    I(
        "లేచి నిలబడి నీళ్ళను వదులుతూ ద్వాదశనామాలతో దేవతా తర్పణము చేయవలెను.",
        "Standing, offer water to the deities, letting some go with each name.",
    ),
    *[M(f"ఓమ్ {n} తర్పయామి") for n in TARPANAM_NAMES],
]

# Book step 14: the viniyoga said before the japa pranayamams.
JAPA_VINIYOGA = [
    I("కూర్చుని, ఆయా స్థానములను స్పృశిస్తూ", "Sit down. Touch each place as you say its line."),
    M("ప్రణవస్య పరబ్రహ్మా ఋషిః", body_part="head"),
    M("దైవీ గాయత్రీ ఛందః", body_part="nose"),
    M("పరమాత్మా దేవతా", body_part="heart"),
    M("భూరాది సప్త వ్యాహృతీనాం, అత్రి, భృగు, కుత్స, వసిష్ఠ, గౌతమ, కాశ్యప, ఆంగీరసో ఋషయః", body_part="head"),
    M("గాయత్రీ, ఉష్ణిక్, అనుష్టుప్, బృహతీ, పంక్తి, త్రిష్టుప్, జగత్యశ్ఛందాంసి", body_part="nose"),
    M("అగ్నివాయ్వర్క వాగీశ ఇంద్రవరుణ విశ్వేదేవాః దేవతాః", body_part="heart"),
    M("ఓమాప ఇత్యస్య బ్రహ్మా ఋషిః, అనుష్టుప్ ఛందః, పరమాత్మా దేవతా, ప్రాణాయామే వినియోగః"),
]

AVAHANA_BEFORE = [
    I("కూర్చుని దోసిలి తెరచి ఆహ్వాన ముద్ర చూపిస్తూ", "Seated, open your cupped hands in the invitation (avahana) mudra:"),
    M("ఓం ఆయాతు వరదా దేవ్యక్షరం బ్రహ్మ సమ్మితమ్ ।"),
    M("గాయత్రీం ఛందసాం మాతేదం బ్రహ్మ జుషస్వనః ॥"),
    M("ఓజోసి సహోసి బలమసి భ్రాజోసి దేవానాం ధామనామాసి"),
    M("విశ్వమసి విశ్వాయుస్సర్వమసి సర్వాయురభిభూరోమ్ ॥"),
    I(
        "అని హృదయములోనికి భగవానుణ్ణి ఆహ్వానిస్తున్నట్లు తనవైపు తిప్పుకుంటూ",
        "Turn your hands toward yourself, as if inviting the Lord into your heart:",
    ),
    M("గాయత్రీమావాహయామి"),
]
# Then the touches (rituals/gayatri AVAHANA), then:
AVAHANA_AFTER = {
    "stand": I("అని ఉంగరం వేలితో నీటిని తాకి నిలబడాలి.", "Touch water with the ring finger and stand up."),
    "sit": I("అని ఉంగరం వేలితో నీటిని తాకవలెను.", "Touch water with the ring finger."),
}

JAPA_POSTURE = {"pratah": "stand", "madhyahnika": "stand", "sayam": "sit"}
JAPA_HANDS = {
    "pratah": I("చేతులను నాభి దగ్గర చేర్చి ఉంచవలెను.", "Hold your hands at the navel."),
    "madhyahnika": I("చేతులను హృదయం దగ్గర చేర్చి ఉంచవలెను.", "Hold your hands at the heart."),
    "sayam": I("చేతులను ముక్కునకు ఎదురుగా చేర్చి ఉంచవలెను.", "Hold your hands in front of your nose."),
}
JAPA_BEFORE = [
    I(
        "రెండు చేతులను కలిపి, వ్రేళ్ళపై లెక్కించుటకై వస్త్రముతో మూసుకొని గాయత్రీ మంత్రమును జపించాలి. "
        "యజ్ఞోపవీతమును పట్టుకొన నవసరము లేదు.",
        "Join both hands and cover them with a cloth to count on the fingers. "
        "There is no need to hold the yajnopavita.",
    ),
    I(
        "సూర్య మండలమున పద్మాసీనుడు, సర్వాభరణ భూషితుడు, శంఖ చక్రాద్యాయుధ ధారియగు నారాయణుని "
        "మనస్సున ధ్యానిస్తూ, సూర్యునకు అభిముఖుడై",
        "Facing the sun, meditate on Narayana seated on a lotus in the sun's orb, adorned with "
        "every ornament, holding the conch, the discus and his other weapons.",
    ),
]
JAPA_COUNT_NOTE = I(
    "10, 28, 108, 1008 సార్లు గాని జపం చేయవలయును. అవసరమైనచో సంఖ్యను మార్చుకొనవచ్చును.",
    "The book gives 10, 28, 108 or 1008 times. Change the count if you need to.",
)
ASHTAKSHARI = "ఓం నమో నారాయణాయ"
ASHTAKSHARI_NOTE = I(
    "దీనితో పాటు అష్టాక్షరీ మంత్రమును చేర్చుటయు ఆచారము కలదు.",
    "It is customary to add the ashtakshari mantra as well.",
)
JAPA_AFTER = [
    M("గాయత్ర్యై గాయత్రీ ఛందో గాయత్రీ మహామంత్ర జపం సంపూర్ణమ్ ॥"),
    I("అని చేతిలోనికి జలమును తీసుకొని ఆ జలమును వదులుతూ", "Take water in your hand and let it go, saying:"),
    M("సర్వం శ్రీకృష్ణార్పణమస్తు"),
    I("అని కూర్చుని", "Then sit down."),
]

UPASTHANAM_HEAD = [
    I(
        "ఉంగరం వేలితో నీటిని తాకవలెను. లేచి నిలబడి నమస్కారం చేస్తూ",
        "Touch water with the ring finger, stand, and join your palms in namaskaram:",
    ),
    M("ఉత్తమే శిఖరే దేవీ భూమ్యాం పర్వతమూర్ధని ।"),
    M("బ్రాహ్మణేభ్యో హ్యనుజ్ఞానం గచ్ఛ దేవి యథాసుఖమ్ ॥"),
]
# Grouped into verses (one rik each, after the viniyoga) for the read-along reader.
UPASTHANAM = {
    "pratah": [
        [
            M(
                "అస్య మంత్రస్య విశ్వామిత్ర ఋషిః, ప్రథమన గాయత్రీ ఛందః, ద్వితీయ తృతీయా త్రిష్టుప్ఛందః, "
                "మిత్రార్య పరమాత్మా దేవతా, ఉపస్థానే వినియోగః"
            ),
        ],
        [
            M("మిత్రస్య చర్షణీ ధృతశ్రవో దేవస్య సానసిమ్ ।"),
            M("సత్యం చిత్రశ్రవస్తమమ్ ।"),
        ],
        [
            M("మిత్రో జనాన్ యాతయతి ప్రజానన్"),
            M("మిత్రో దాధార పృథివీముతద్యామ్ ।"),
            M("మిత్రః కృష్టీరనిమిషాభిచష్టే"),
            M("సత్యాయ హవ్యం ఘృతవద్విధేమ ।"),
        ],
        [
            M("ప్రసమిత్ర మర్తో అస్తు ప్రయస్వాన్"),
            M("యస్త ఆదిత్య శిక్షతి వ్రతేన ।"),
            M("న హన్యతే న జీయతే త్వోతో"),
            M("నైనమగ్ంహో అశ్నోత్యంతితో న దూరాత్ ॥"),
        ],
    ],
    "madhyahnika": [
        [
            M(
                "ఆసత్యేనేతి షడృచస్య హిరణ్యస్తూప ఋషిః, ఆద్యయోః త్రిష్టుప్, ఉపరి చతసృణాం గాయత్రీ జగతీ "
                "ఉష్ణిక్ త్రిష్టుభశ్ఛందాంసి, సవితా దేవతా, మాధ్యాహ్నిక సంధ్యోపస్థానే వినియోగః",
                review=True,
            ),
        ],
        [
            M("ఆసత్యేన రజసా వర్తమానో నివేశయన్నమృతం మర్త్యంచ ।"),
            M("హిరణ్యయేన సవితా రథేనా దేవో యాతి భువనా విపశ్యన్ ॥"),
        ],
        [
            M("ఉద్వయం తమసస్పరి పశ్యంతో జ్యోతిరుత్తరమ్ ।"),
            M("దేవం దేవత్రా సూర్యమగన్మ జ్యోతిరుత్తమమ్ ॥"),
        ],
        [
            M("ఉదుత్యం జాతవేదసం దేవం వహన్తి కేతవః ।"),
            M("దృశే విశ్వాయ సూర్యమ్ ॥"),
        ],
        [
            M("చిత్రం దేవానాముదగాదనీకం"),
            M("చక్షుర్మిత్రస్య వరుణస్యాగ్నేః ।"),
            M("ఆప్రా ద్యావాపృథివీ అంతరిక్షగ్ం"),
            M("సూర్య ఆత్మా జగతస్తస్థుషశ్చ ॥"),
        ],
        [
            M("తచ్చక్షుర్దేవహితం పురస్తాచ్ఛుక్రముచ్చరత్ ॥"),
            M("పశ్యేమ శరదశ్శతం జీవేమ శరదశ్శతం"),
            M("నందామ శరదశ్శతం మోదామ శరదశ్శతం"),
            M("భవామ శరదశ్శతగ్ం శృణువామ శరదశ్శతం"),
            M("ప్రబ్రవామ శరదశ్శతమజీతాస్యామ శరదశ్శతం"),
            M("జ్యోక్చ సూర్యం దృశే ॥"),
        ],
        [
            I(
                "రెండు చేతులను ముద్రగా నేర్పరచి ఆ వ్రేళ్ళ మధ్యలో నుండి సూర్యుని చూడవలెను.",
                "Form a mudra with both hands and look at the sun through the gap between your fingers:",
                diagram="sun_mudra",
            ),
            M("య ఉదగాన్మహతోర్ణవా ద్విభ్రాజమాన స్సరిరస్య మధ్యాత్"),
            M("సమా వృషభో లోహితాక్ష స్సూర్యో విపశ్చిన్మనసా పునాతు ॥"),
        ],
    ],
    "sayam": [
        [
            M(
                "ఇమం మే ఇతి మంత్రస్య దేవరాత ఋషిః, గాయత్రీ జగతీ త్రిష్టుభశ్ఛందాంసి, సవితా దేవతా, ఉపస్థానే వినియోగః",
                review=True,
            ),
        ],
        [
            M("ఇమం మే వరుణ శ్రుధీహవ మద్యా చ మృడయ ।"),
            M("త్వామవస్యురాచకే ।"),
        ],
        [
            M("తత్త్వా యామి బ్రహ్మణా వందమానస్తదాశాస్తే యజమానో హవిర్భిః ।"),
            M("అహేడమానో వరుణేహ బోధ్యురుశగ్ం స మాన ఆయుః ప్రమోషీః ॥"),
        ],
        [
            M("యచ్చిద్ధి తే విశో యథా ప్రదేవ వరుణ వ్రతమ్ ।"),
            M("మినీమసి ద్యవిద్యవి ॥"),
        ],
        [
            M("యత్కించేదం వరుణ దైవ్యే జనేఽభిద్రోహం మనుష్యాశ్చరామసి ।"),
            M("అచిత్తీ యత్తవ ధర్మా యుయోపిమ మా నస్తస్మాదేనసో దేవ రీరిషః ॥"),
        ],
        [
            M("కితవాసో యద్రిరిపుర్న దీవి యద్వా ఘా సత్యముత యన్న విద్మ ।"),
            M("సర్వా తా విష్య శిథిరేవ దేవాథా తే స్యామ వరుణ ప్రియాసః ॥"),
        ],
    ],
}

DIG_DEVATA = [
    I("ఒక్కొక్క దిక్కునకు నమస్కరిస్తూ", "Turn to each direction and bow:"),
    M("సంధ్యాయై నమః", direction="east"),
    M("సావిత్ర్యై నమః", direction="south"),
    M("గాయత్ర్యై నమః", direction="west"),
    M("సరస్వత్యై నమః", direction="north"),
    M("సర్వాభ్యో దేవతాభ్యో నమః"),
    M("కామోకార్షీన్మన్యురకార్షీన్నమో నమః"),
]

PRAVARA_HOW = I(
    "శిరస్సు వంచి చేతులతో చెవులను స్పృశిస్తూ",
    "Bow your head and touch your ears with your hands:",
)

_DIG = {
    "east": M("ప్రాచ్యై దిశై నమః", direction="east"),
    "south": M("దక్షిణాయై దిశై నమః", direction="south"),
    "west": M("ప్రతీచ్యై దిశై నమః", direction="west"),
    "north": M("ఉదీచ్యై దిశై నమః", direction="north"),
}
_DIG_REST = [
    M("ఊర్ధ్వాయ నమః", direction="up"),
    M("అధరాయ నమః", direction="down"),
    M("అంతరిక్షాయ నమః", direction="sky"),
    M("భూమ్యై నమః", direction="earth"),
]
DIG_NAMASKARAM_HOW = I("దిక్కులను నమస్కరిస్తూ", "Bow to each direction:")
DIG_ORDER = {
    "pratah": ("east", "south", "west", "north"),
    "madhyahnika": ("east", "south", "west", "north"),
    "sayam": ("west", "north", "east", "south"),
}
# How each direction is shown, for the UI's line labels.
DIRECTION_HOW = {
    "east": {"te": "తూర్పును చూస్తూ", "en": "Facing east"},
    "south": {"te": "దక్షిణను చూస్తూ", "en": "Facing south"},
    "west": {"te": "పడమరను చూస్తూ", "en": "Facing west"},
    "north": {"te": "ఉత్తరమును చూస్తూ", "en": "Facing north"},
    "up": {"te": "పైకి చూస్తూ చేతులెత్తి", "en": "Look up, hands raised"},
    "down": {"te": "క్రిందకు చేతులు చూపిస్తూ", "en": "Point your hands down"},
    "sky": {"te": "పైకి చూస్తూ", "en": "Look up"},
    "earth": {"te": "క్రిందకు చూస్తూ", "en": "Look down"},
}


def dig_namaskaram(time: str) -> list[dict]:
    return [DIG_NAMASKARAM_HOW, *[_DIG[d] for d in DIG_ORDER[time]], *_DIG_REST]


SURYA_VANDANAM = [
    I("నమస్కారం చేస్తూ", "With palms joined:"),
    M("ధ్యేయస్సదా సవితృమండల మధ్యవర్తీ"),
    M("నారాయణస్సరసిజాసన సన్నివిష్టః ।"),
    M("కేయూరవాన్ మకరకుండలవాన్ కిరీటీ"),
    M("హారీ హిరణ్మయవపుః ధృతశంఖచక్రః ॥"),
    M("శంఖచక్రగదాపాణే ద్వారకానిలయాచ్యుత ।"),
    M("గోవింద పుండరీకాక్ష రక్షమాం శరణాగతమ్ ॥"),
]

SAMARPANAM = [
    I("చేతిలోనికి జలమును తీసుకొని", "Take water in your hand:"),
    M("కాయేన వాచా మనసేంద్రియైర్వా"),
    M("బుద్ధ్యాత్మనా వా ప్రకృతేస్స్వభావాత్ ।"),
    M("కరోమి యద్యత్సకలం పరస్మై"),
    M("నారాయణాయేతి సమర్పయామి ॥"),
    I("అని నీరు విడచి పెట్టవలెను. దక్షిణ దిశవైపు తిరిగి", "Let the water go. Then turn to face south:"),
    M("శ్రీరంగమంగళమణిం కరుణానివాసం"),
    M("శ్రీవేంకటాద్రిశిఖరాలయకాలమేఘమ్ ।"),
    M("శ్రీహస్తిశైలశిఖరోజ్జ్వలపారిజాతం"),
    M("శ్రీశం నమామి శిరసా యదుశైలదీపమ్ ॥"),
    I("తీర్థమును త్రాగుతూ", "Drink the tirtham, saying:"),
    M("సర్వం శ్రీకృష్ణార్పణమస్తు"),
]

TITLES = {
    "marjanam": ("మార్జనము", "Marjanam"),
    "prashana": ("జలాభిమంత్రణ", "Prashana (sipping water)"),
    "achamanam": ("ఆచమనము", "Achamanam"),
    "punar_marjanam": ("పునర్మార్జనము", "Punar marjanam"),
    "pranayamam": ("ప్రాణాయామము", "Pranayamam"),
    "arghya": ("అర్ఘ్య ప్రదానము", "Arghya pradanam"),
    "chaturtha_arghya": ("చతుర్థార్ఘ్యం", "Chaturtha arghya"),
    "pradakshina": ("ప్రదక్షిణము", "Atma pradakshina"),
    "tarpanam": ("తర్పణం", "Tarpanam"),
    "japa_viniyoga": ("ప్రాణాయామ వినియోగం", "Pranayamam viniyoga"),
    "avahana": ("గాయత్రీ ఆవాహన", "Gayatri avahana"),
    "japa": ("గాయత్రీ జపము", "Gayatri japa"),
    "upasthanam": ("ఉపస్థానము", "Upasthanam"),
    "dig_devata": ("దిగ్దేవతా నమస్కారం", "Dig devata namaskaram"),
    "pravara": ("ప్రవర", "Abhivadanam (pravara)"),
    "dig_namaskaram": ("దిఙ్నమస్కారం", "Dig namaskaram"),
    "surya_vandanam": ("సూర్యవందనము", "Surya vandanam"),
    "samarpanam": ("సమర్పణము", "Samarpanam"),
}

# Book Q40: when the main time has passed, for the chaturtha arghya.
LATE_AFTER = {"pratah": "sunrise", "madhyahnika": "madhyahna_end", "sayam": "sunset"}
LATE_NOTE = {
    "te": "ముఖ్యకాలం దాటినందున (ప్రశ్న 40)",
    "en": "Shown because the main time has passed (book Q40).",
}
