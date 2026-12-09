from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.shuddhi.models import Shuddhi
from saarathi.rituals.shuddhi.rules import build_shuddhi

router = APIRouter(tags=["Preparation"], responses=ERRORS_400)


@router.get(
    "/shuddhi",
    response_model=Shuddhi,
    summary="Get the Shuddhi (prokshana) steps",
    description="అపవిత్రః పవిత్రో వా... then ఓం పుండరీకాక్షాయ నమః ×3 "
    "(book_Books_sandhyavandhanam.pdf, ప్రోక్షణ).",
)
def shuddhi(lang: Lang = "te") -> Shuddhi:
    return build_shuddhi(lang=lang)
