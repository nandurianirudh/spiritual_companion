"""Fills the Sankalpam template: Panchangam slots, desha line, closing clause."""

from __future__ import annotations

from dataclasses import dataclass, field

from saarathi.core.lang import validate_lang
from saarathi.panchangam.schema import Panchangam
from saarathi.rituals.pravara.data import GOTRA_NAMES, resolve_gotra
from saarathi.rituals.sankalpam.desha import (
    DEFAULT,
    Region,
    desha_forms,
    nearest_region,
)
from saarathi.rituals.sankalpam.forms import iast_slot_forms, slot_forms
from saarathi.rituals.sankalpam.purpose import closing, uses_name, validate_purpose
from saarathi.rituals.sankalpam.template import SANKALPAM_TEMPLATES, SLOT_FIELDS


@dataclass(frozen=True)
class SankalpamResult:
    text: str
    slots: dict[str, str] = field(default_factory=dict)
    region: Region = DEFAULT


def gotra_form(gotra: str, lang: str) -> str:
    """A known gotra in `lang`'s script ("Kaushika" -> "కౌశిక" for te);
    anything else is used exactly as typed."""
    key = resolve_gotra(gotra) if gotra.strip() else None
    return GOTRA_NAMES[key][lang] if key else gotra.strip()


def resolve_sankalpam(
    panchangam: Panchangam,
    *,
    lang: str = "te",
    purpose: str = "sandhya_pratah",
    name: str = "",
    gotra: str = "",
    te_panchangam: Panchangam | None = None,
) -> SankalpamResult:
    """`te_panchangam` (same date, place and time, Telugu side) gives the en slots in IAST;
    without it the en slots keep the provider's plain English names."""
    validate_lang(lang)
    validate_purpose(purpose)
    missing = [f for f in SLOT_FIELDS if not getattr(panchangam, f)]
    if missing:
        raise ValueError(f"Panchangam missing required field(s) for Sankalpam: {missing}")
    slots = iast_slot_forms(te_panchangam) if lang == "en" and te_panchangam else slot_forms(panchangam, lang)
    loc = panchangam.location
    region = nearest_region(loc.latitude, loc.longitude)
    text = SANKALPAM_TEMPLATES[lang].format(
        **slots,
        **desha_forms(region, lang),
        closing=closing(purpose, lang, name=name.strip(), gotra=gotra_form(gotra, lang)),
    )
    if uses_name(purpose):
        if name.strip():
            slots["name"] = name.strip()
        if gotra.strip():
            slots["gotra"] = gotra_form(gotra, lang)
    return SankalpamResult(text=text, slots=slots, region=region)


def build_sankalpam(
    panchangam: Panchangam, *, lang: str = "te", purpose: str = "sandhya_pratah", name: str = "", gotra: str = ""
) -> str:
    return resolve_sankalpam(panchangam, lang=lang, purpose=purpose, name=name, gotra=gotra).text
