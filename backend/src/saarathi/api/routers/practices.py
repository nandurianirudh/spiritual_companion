from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.practices.data import PRACTICES

router = APIRouter()


class Practice(BaseModel):
    id: str
    title: str = Field(description="Display name, in `lang`.")
    steps: list[str] = Field(description="Step ids in order; each is also a `/v1/<step>` endpoint.")
    purposes: list[str] = Field(description="Sankalpam `purpose` values this practice uses; first is the default.")


class PracticesResponse(BaseModel):
    practices: list[Practice]


@router.get("/practices", response_model=PracticesResponse, summary="List practices and their steps")
def practices(lang: Lang) -> dict:
    return {"practices": [{**p, "title": p["title"][lang]} for p in PRACTICES]}
