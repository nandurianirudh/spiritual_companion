from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.gayatri.models import Gayatri
from saarathi.rituals.gayatri.rules import build_gayatri
from saarathi.rituals.yajnopavita.models import Yajnopavita
from saarathi.rituals.yajnopavita.rules import build_yajnopavita

router = APIRouter(tags=["Yajnopavita"], responses=ERRORS_400)


@router.get(
    "/yajnopavita",
    response_model=Yajnopavita,
    summary="Get the Yajnopavita dharana texts",
    description="Book_Books_sandhyavandhanam.pdf pp.38-45, plus user-approved additions (see rituals/yajnopavita/data.py).",
)
def yajnopavita(lang: Lang = "te") -> Yajnopavita:
    return build_yajnopavita(lang=lang)


@router.get(
    "/gayatri",
    response_model=Gayatri,
    summary="Get the Gayatri japa",
    description="Book_Books_sandhyavandhanam.pdf pp.15-16.",
)
def gayatri(lang: Lang = "te") -> Gayatri:
    return build_gayatri(lang=lang)
