"""Waking the Lord before the pooja (Sripathi Stutimala pp.30-31; user decision
2026-12-16: its own preparation step, after Shuddhi and before Achamanam).

The book: recite the 3 waking verses, wake the Lord with 3 claps, open the door
(reading the Tiruppavai pasuram నాయగనాయ్…, p.30) and remove the old flowers.
Short leaves out the door pasuram. `en` instructions are English (same deliberate
exception as Achamanam).
"""

from __future__ import annotations

VERSES_TEXT = "suprabhatam"
DOOR_TEXT = "kavata_pasuram"
CLAPS = 3

INTRO = {
    "te": "పెరుమాళ్ళ సన్నిధికి చేరి, ఈ శ్లోకాలతో స్వామిని మేల్కొలపండి.",
    "en": "Come before the Lord and wake Him with these verses.",
}
CLAP = {
    "te": "మూడుసార్లు చప్పట్లు చరచి స్వామిని మేల్కొలపండి.",
    "en": "Clap three times to wake the Lord.",
}
DOOR = {
    "te": "తలుపులు తెరవండి.",
    "en": "Open the shrine door.",
}
AFTER = {
    "te": "నిర్మాల్యం (నిన్నటి పూలు, తులసి) తొలగించండి.",
    "en": "Remove yesterday's flowers and tulasi (nirmalyam).",
}
PAGES = "30-31"
