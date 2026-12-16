from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from saarathi.rituals.patra.models import PatraMove


class UpacharaItem(BaseModel):
    type: Literal["offering", "text", "ashtottaram", "theertham"]
    formula: bool = Field(False, description="offering: shown after the common formula lines.")
    lines: list[str] = Field([], description="offering: the offering line(s).")
    text_id: str | None = Field(None, description="text: id for `/v1/texts/{id}`.")
    title: str | None = None
    long_only: bool = Field(False, description="text/ashtottaram: recited in Long mode only.")
    patra: PatraMove | None = Field(
        None, description="offering / theertham: water moved, for the patra guide (theertham: source `all`)."
    )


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


class Upacharas(BaseModel):
    formula: list[str] = Field(description="సమస్త పరివార సమేతాయ ... shown before each formula offering.")
    upacharas: list[Upachara]
    closing: list[str]
    ashtottarams: list[TextRef] = Field(description="Choices for the ashtottaram in Pushpam.")
