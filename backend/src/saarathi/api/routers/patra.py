from __future__ import annotations

from fastapi import APIRouter, Query

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.patra.models import Patra, PatraCount
from saarathi.rituals.patra.rules import build_patra

router = APIRouter(tags=["Pooja"], responses=ERRORS_400)


@router.get(
    "/patra",
    response_model=Patra,
    summary="Get the panchapatra (vessel) layout for pooja",
    description="5 vessels + pratigraha, or 2 (pooja water + pratigraha). Positions are "
    "relative to the performer. Sri Vaishnava thiruvaradhanam sources; pending priest review.",
)
def patra(lang: Lang = "te", count: PatraCount = Query(PatraCount.five, description="5 or 2.")) -> Patra:
    return build_patra(count=int(count), lang=lang)
