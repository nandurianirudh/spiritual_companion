"""Registry of recitation texts ("inserts") that practices attach to steps.

Every text is typed from Nityanusthanam (Mumukshujana Mahapeetham;
documents/nityanusthanam_230312_184928.pdf, PDF page == printed page).
Wording lives in `corpus/<id>.py`; see corpus/README.md for the format and
the Short/Long markers. Not priest-verified; no Vedic svara marks yet.

kind: vedic (suktam/upanishad), stotra (shloka, ashtottaram), song (Telugu keertana),
prayer (Telugu prose prayer), dhyana (one dhyana sloka each).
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
    "rama_ashtottaram": {"title": {"te": "శ్రీరామాష్టోత్తరం", "en": "Śrī rāma aṣṭōttaram"}, "kind": "stotra", "pages": "100-102"},
    "goda_ashtottaram": {"title": {"te": "శ్రీగోదాష్టోత్తరం", "en": "Śrī gōdā aṣṭōttaram"}, "kind": "stotra", "pages": "103-106"},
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
    "dhyana_srisailesa": {"title": {"te": "శ్రీశైలేశ దయాపాత్రం", "en": "Śrīśailēśa dayāpātraṁ"}, "kind": "dhyana", "pages": "8"},
    "dhyana_lakshminatha": {"title": {"te": "లక్ష్మీనాథ సమారంభాం", "en": "Lakṣmīnātha samāraṁbhāṁ"}, "kind": "dhyana", "pages": "8"},
    "dhyana_yo_nityam": {"title": {"te": "యో నిత్యమచ్యుత", "en": "Yō nityamacyuta"}, "kind": "dhyana", "pages": "8"},
    "dhyana_mata_pita": {"title": {"te": "మాతా పితా యువతయః", "en": "Mātā pitā yuvatayaḥ"}, "kind": "dhyana", "pages": "8"},
    "dhyana_bhutam_sarascha": {"title": {"te": "భూతం సరశ్చ", "en": "Bhūtaṁ saraśca"}, "kind": "dhyana", "pages": "8"},
    "dhyana_asmaddesika": {"title": {"te": "అస్మద్దేశిక", "en": "Asmaddēśika"}, "kind": "dhyana", "pages": "168"},
    "dhyana_savyam_padam": {"title": {"te": "సవ్యం పాదం", "en": "Savyaṁ pādaṁ"}, "kind": "dhyana", "pages": "10"},
    "dhyana_lakshmim_ksheera": {"title": {"te": "లక్ష్మీం క్షీరసముద్రరాజతనయాం", "en": "Lakṣmīṁ kṣīrasamudra"}, "kind": "dhyana", "pages": "10"},
    "ramayana_chamaram": {
        "title": {"te": "చామర శ్లోకములు (రామాయణం)", "en": "Cāmara ślōkas (Rāmāyaṇa)"},
        "kind": "stotra",
        "pages": "99",
    },
}

# Pushpam (upachara 11) offers one of these in Long mode; the user picks which.
ASHTOTTARAMS = (
    "krishna_ashtottaram",
    "lakshmi_ashtottaram",
    "rama_ashtottaram",
    "goda_ashtottaram",
    "ramanuja_ashtottaram",
)

SOURCE = {"te": "నిత్యానుష్ఠానము", "en": "Nityānuṣṭhānamu"}
