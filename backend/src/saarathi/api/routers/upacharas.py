from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.upacharas.models import Upacharas
from saarathi.rituals.upacharas.rules import build_upacharas

router = APIRouter(tags=["Pooja"], responses=ERRORS_400)


@router.get(
    "/upacharas",
    response_model=Upacharas,
    summary="Get the 16 upacharas of Shodasopachara pooja",
    description="Nityanusthanam pp.82-99, grouped into the customary 16. Recitations are "
    "referenced by text id; fetch them from `/v1/texts/{id}`.",
)
def upacharas(lang: Lang = "te") -> Upacharas:
    return build_upacharas(lang=lang)
