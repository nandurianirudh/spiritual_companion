"""Practices in `lang`, for the Today screen."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.rituals.practices.data import PRACTICES
from saarathi.rituals.practices.models import Practice, Practices


def build_practices(*, lang: str = "te") -> Practices:
    validate_lang(lang)
    return Practices(practices=[Practice.model_validate({**p, "title": p["title"][lang]}) for p in PRACTICES])
