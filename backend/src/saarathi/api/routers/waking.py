from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.waking.models import Waking
from saarathi.rituals.waking.rules import build_waking

router = APIRouter(tags=["Preparation"], responses=ERRORS_400)


@router.get(
    "/waking",
    response_model=Waking,
    summary="Get the waking-the-Lord step",
    description="Three waking verses, three claps, open the door (with a Tiruppavai pasuram in Long), "
    "remove the old flowers (Sripathi Stutimala pp.30-31).",
)
def waking(lang: Lang = "te") -> Waking:
    return build_waking(lang=lang)
