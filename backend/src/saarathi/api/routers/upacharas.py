from __future__ import annotations

from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.upacharas.rules import build_upacharas

router = APIRouter()


class PatraMove(BaseModel):
    source: str = Field(description="5-patra vessel id (`/v1/patra`); with 2 patras it is always pooja_jalam.")
    target: Literal["pratigraha", "lord"] = Field(description="lord = abhishekam.")
    times: int = Field(1, description="Uddharini spoons: arghya 1, padya 2, achamaniya 3, snaniya 1.")


class UpacharaItem(BaseModel):
    type: Literal["offering", "text", "ashtottaram"]
    formula: bool = Field(False, description="offering: shown after the common formula lines.")
    lines: list[str] = Field([], description="offering: the offering line(s).")
    text_id: str | None = Field(None, description="text: id for `/v1/texts/{id}`.")
    title: str | None = None
    long_only: bool = Field(False, description="text/ashtottaram: recited in Long mode only.")
    patra: PatraMove | None = Field(None, description="offering: water moved, for the patra guide.")


class Upachara(BaseModel):
    id: str
    n: int = Field(description="1-16.")
    title: str
    instruction: str
    pages: str = Field(description="Nityanusthanam page(s).")
    items: list[UpacharaItem]


class TextRef(BaseModel):
    id: str
    title: str


class UpacharasResponse(BaseModel):
    formula: list[str] = Field(description="సమస్త పరివార సమేతాయ ... shown before each formula offering.")
    upacharas: list[Upachara]
    closing: list[str]
    ashtottarams: list[TextRef] = Field(description="Choices for the ashtottaram in Pushpam.")


@router.get(
    "/upacharas",
    response_model=UpacharasResponse,
    summary="Get the 16 upacharas of Shodasopachara pooja",
    description="Nityanusthanam pp.82-99, grouped into the customary 16. Recitations are "
    "referenced by text id; fetch them from `/v1/texts/{id}`.",
)
def upacharas(lang: Lang) -> dict:
    return build_upacharas(lang=lang)
