from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.pranayamam.models import Pranayamam
from saarathi.rituals.pranayamam.rules import build_pranayamam_guide

router = APIRouter(tags=["Preparation"], responses=ERRORS_400)


@router.get(
    "/pranayamam",
    response_model=Pranayamam,
    summary="Get the fixed Pranayamam text",
    description=(
        "Returns the fixed Pranayamam wording (source: "
        "book_Books_sandhyavandhanam.pdf pp.6-7) — no dynamic slots, "
        "nothing varies by request other than `lang`. `en` has mantra lines "
        "IAST-romanized and instruction lines translated to English."
    ),
)
def pranayamam(lang: Lang = "te") -> Pranayamam:
    return build_pranayamam_guide(lang=lang)
