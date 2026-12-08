"""Location-aware desha line: direction from Srirangam + the river pair.

Sri Vaishnava wording, Srirangam anchor (user decision 2026-12-07). The
rows are a curated table, never generated: customary wording beats a
computed bearing. A ritual location snaps to the nearest curated place
within SNAP_KM; anything else (other Indian cities, abroad) keeps the
book's fixed wording, శ్రీరంగస్య ఉత్తర … గంగాకావేర్యోః (bhavana of Bharata khanda).

Source of each row: "Location-aware Sankalpam: research" doc, section A
(directions are great-circle bearings from Srirangam 10.863, 78.690,
bucketed to 8 points). Rows marked review=True still need a priest's pick
(Peddamuttevi sits at 21.7°, just under the uttara/ishanya border;
Bengaluru and Mumbai river pairs have alternatives).
"""

from __future__ import annotations

from dataclasses import dataclass
from math import asin, cos, radians, sin, sqrt

SNAP_KM = 150.0

_DIRS = {
    "uttara": {"te": "ఉత్తర", "en": "uttara"},
    "ishanya": {"te": "ఈశాన్య", "en": "īśānya"},
    "vayavya": {"te": "వాయవ్య", "en": "vāyavya"},
}

_RIVERS = {
    "ganga-kaveri": {"te": "గంగాకావేర్యోర్మధ్యదేశే", "en": "gaṅgākāvēryōrmadhyadēśē"},
    "krishna-godavari": {"te": "కృష్ణాగోదావర్యోర్మధ్యదేశే", "en": "kṛṣṇāgōdāvaryōrmadhyadēśē"},
    "krishna-kaveri": {"te": "కృష్ణాకావేర్యోర్మధ్యదేశే", "en": "kṛṣṇākāvēryōrmadhyadēśē"},
    "godavari-krishna": {"te": "గోదావరీకృష్ణయోర్మధ్యదేశే", "en": "gōdāvarīkṛṣṇayōrmadhyadēśē"},
}


@dataclass(frozen=True)
class Region:
    id: str
    label: str
    lat: float
    lng: float
    direction: str
    rivers: str
    review: bool = False


REGIONS: tuple[Region, ...] = (
    Region("hyderabad", "Hyderabad", 17.385, 78.486, "uttara", "krishna-godavari"),
    Region("vijayawada", "Vijayawada", 16.506, 80.648, "uttara", "krishna-godavari"),
    Region("tempalle", "Tempalle (Gannavaram)", 16.590, 80.831, "uttara", "krishna-godavari"),
    Region("peddamuttevi", "Peddamuttevi (Movva)", 16.226, 80.917, "uttara", "krishna-godavari", review=True),
    Region("bengaluru", "Bengaluru", 12.972, 77.595, "vayavya", "krishna-kaveri", review=True),
    Region("mumbai", "Mumbai", 19.076, 72.878, "vayavya", "godavari-krishna", review=True),
)

# The book's own wording (printed p.8), used when no curated place is near.
DEFAULT = Region("default", "Default (book wording)", 0.0, 0.0, "uttara", "ganga-kaveri")


def _km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    p1, p2 = radians(lat1), radians(lat2)
    dp, dl = p2 - p1, radians(lng2 - lng1)
    a = sin(dp / 2) ** 2 + cos(p1) * cos(p2) * sin(dl / 2) ** 2
    return 2 * 6371.0 * asin(sqrt(a))


def nearest_region(lat: float, lng: float) -> Region:
    best = min(REGIONS, key=lambda r: _km(lat, lng, r.lat, r.lng))
    return best if _km(lat, lng, best.lat, best.lng) <= SNAP_KM else DEFAULT


def desha_forms(region: Region, lang: str) -> dict[str, str]:
    return {"direction": _DIRS[region.direction][lang], "rivers": _RIVERS[region.rivers][lang]}
