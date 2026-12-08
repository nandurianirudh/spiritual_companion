from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.patra.rules import build_patra

router = APIRouter()


class Vessel(BaseModel):
    id: str
    num: str = Field(description="Number shown on the vessel (P = pratigraha in the 5 set).")
    position: Literal["near_right", "near_left", "far_left", "far_right", "centre", "toward_lord"]
    name: str
    use: str = Field(description="What it is for (Telugu, or English for `en`).")
    times: int | None = Field(None, description="Uddharini spoons per offering from this vessel.")


class PatraResponse(BaseModel):
    count: int
    vessels: list[Vessel]


@router.get(
    "/patra",
    response_model=PatraResponse,
    summary="Get the panchapatra (vessel) layout for pooja",
    description="5 vessels + pratigraha, or 2 (pooja water + pratigraha). Positions are "
    "relative to the performer. Sri Vaishnava thiruvaradhanam sources; pending priest review.",
)
def patra(lang: Lang, count: int = Query(5, description="5 or 2.")) -> dict:
    try:
        return build_patra(count=count, lang=lang)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
