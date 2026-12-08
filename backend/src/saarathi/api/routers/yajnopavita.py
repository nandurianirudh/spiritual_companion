from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.gayatri.rules import build_gayatri
from saarathi.rituals.yajnopavita.rules import build_yajnopavita

router = APIRouter()


class TouchLine(BaseModel):
    mantra: str
    body_part: str | None = Field(description="head | nose | heart, or none.")


class ThreadCount(BaseModel):
    count: int
    label: str


class YajnopavitaResponse(BaseModel):
    viniyoga: list[TouchLine]
    viniyoga_instruction: str
    thread_lines: dict[str, str] = Field(description="Line said before thread n (keys '2', '3').")
    hold: list[str] = Field(description="How to hold the thread while reciting.")
    mantra: list[str]
    mantra_instruction: str
    wear: list[str] = Field(description="How the thread sits once worn.")
    remove_old: str
    remove_note: str
    when_to_change: list[str]
    thread_counts: list[ThreadCount]


class GayatriResponse(BaseModel):
    mantra: list[str]
    count: int = Field(description="Default number of recitations.")
    japa_instruction: str
    avahana: list[TouchLine] = Field(description="Long mode: nyasa lines before the japa.")
    avahana_instruction: str
    sampurnam: str = Field(description="Long mode: closing line after the japa.")
    sampurnam_instruction: str


@router.get(
    "/yajnopavita",
    response_model=YajnopavitaResponse,
    summary="Get the Yajnopavita dharana texts",
    description="Book_Books_sandhyavandhanam.pdf pp.38-45, plus user-approved additions (see rituals/yajnopavita/data.py).",
)
def yajnopavita(lang: Lang) -> dict:
    return build_yajnopavita(lang=lang)


@router.get(
    "/gayatri",
    response_model=GayatriResponse,
    summary="Get the Gayatri japa",
    description="Book_Books_sandhyavandhanam.pdf pp.15-16.",
)
def gayatri(lang: Lang) -> dict:
    return build_gayatri(lang=lang)
