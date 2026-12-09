from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.achamanam.models import Achamanam
from saarathi.rituals.achamanam.rules import build_achamanam_guide

router = APIRouter(tags=["Preparation"], responses=ERRORS_400)


@router.get(
    "/achamanam",
    response_model=Achamanam,
    summary="Get the fixed Achamanam text",
    description=(
        "Returns the fixed Achamanam wording (source: "
        "book_Books_sandhyavandhanam.pdf pp.4-6) — no dynamic slots, "
        "nothing varies by request other than `lang`. `en` has mantra lines "
        "IAST-romanized and instruction lines translated to English."
    ),
)
def achamanam(lang: Lang = "te") -> Achamanam:
    return build_achamanam_guide(lang=lang)
