from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.practices.models import Practices
from saarathi.rituals.practices.rules import build_practices

router = APIRouter(tags=["Practices"], responses=ERRORS_400)


@router.get("/practices", response_model=Practices, summary="List practices and their steps")
def practices(lang: Lang = "te") -> Practices:
    return build_practices(lang=lang)
