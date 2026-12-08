from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.shuddhi.rules import build_shuddhi

router = APIRouter()


class ShuddhiStep(BaseModel):
    lines: list[str] = Field(description="Mantra lines (Telugu, or IAST for `en`).")
    instruction: str = Field(description="What to do (Telugu, or English for `en`).")


class ShuddhiResponse(BaseModel):
    steps: list[ShuddhiStep]


@router.get(
    "/shuddhi",
    response_model=ShuddhiResponse,
    summary="Get the Shuddhi (prokshana) steps",
    description="అపవిత్రః పవిత్రో వా... then ఓం పుండరీకాక్షాయ నమః ×3 "
    "(book_Books_sandhyavandhanam.pdf, ప్రోక్షణ).",
)
def shuddhi(lang: Lang) -> dict:
    return {"steps": build_shuddhi(lang=lang)}
