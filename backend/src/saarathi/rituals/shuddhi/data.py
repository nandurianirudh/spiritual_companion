"""Shuddhi (prokshana) at the start of pooja, from book_Books_sandhyavandhanam.pdf
p.3 (the ప్రోక్షణ section; see documents/book_Books_sandhyavandhanam.md).

`en`: mantra lines are IAST, instruction lines are English (same deliberate
exception as Achamanam/Pranayamam: an English reader needs the stage
directions to mean something).
"""

from __future__ import annotations

VERSE = (
    "అపవిత్రః పవిత్రో వా సర్వావస్థాంగతోఽపి వా ।",
    "యః స్మరేత్ పుండరీకాక్షం స బాహ్యాభ్యంతర శుచిః ॥",
)
VERSE_INSTRUCTION = {
    "te": "తూర్పు దిశగా సుఖాసనమున కూర్చొని నమస్కారం చేస్తూ",
    "en": "Sit comfortably facing east, hands folded, and recite:",
}
MANTRA = "ఓం పుండరీకాక్షాయ నమః"
MANTRA_INSTRUCTION = {
    "te": "శిరస్సు మీద జలమును కుడిచేతి బ్రొటన వ్రేలితో చల్లుకుంటూ (మూడు సార్లు)",
    "en": "Sprinkle water on your head with the right thumb while saying this, three times.",
}
