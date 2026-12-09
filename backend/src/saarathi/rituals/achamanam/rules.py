"""Returns the fixed Achamanam text for the requested lang. No dynamic
slots — unlike Sankalpam/Pravara, nothing here varies per request."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.rituals.achamanam.models import Achamanam
from saarathi.rituals.achamanam.steps import achamanam_steps
from saarathi.rituals.achamanam.template import ACHAMANAM_TEMPLATES


def build_achamanam(*, lang: str = "te") -> str:
    validate_lang(lang)
    return ACHAMANAM_TEMPLATES[lang]


def build_achamanam_guide(*, lang: str = "te") -> Achamanam:
    """The text plus the same text as guided steps."""
    return Achamanam(achamanam=build_achamanam(lang=lang), steps=achamanam_steps(lang))
