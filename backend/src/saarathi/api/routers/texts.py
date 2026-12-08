from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.texts.rules import build_text, list_texts

router = APIRouter()


class TextInfo(BaseModel):
    id: str
    title: str = Field(description="Display name, in `lang`.")
    kind: Literal["vedic", "stotra", "song"]
    source: str = Field(description="Book and page(s) the text is typed from.")
    has_short: bool = Field(description="True if `length=short` gives a shorter version.")


class TextsResponse(BaseModel):
    texts: list[TextInfo]


class TextResponse(TextInfo):
    length: Literal["short", "long"]
    verses: list[list[str]] = Field(description="Verses in order; each verse is a list of lines.")


@router.get("/texts", response_model=TextsResponse, summary="List recitation texts (suktams, stotras, songs)")
def texts(lang: Lang) -> dict:
    return {"texts": list_texts(lang=lang)}


@router.get(
    "/texts/{text_id}",
    response_model=TextResponse,
    summary="Get one recitation text",
    description="Telugu, or IAST for `lang=en` (transliteration, not translation). "
    "`length=short` gives the customary short form where one exists, else the full text.",
)
def text(
    text_id: str,
    lang: Lang,
    length: str = Query("long", description="`short` or `long`.", examples=["short"]),
) -> dict:
    try:
        return build_text(text_id, lang=lang, length=length)
    except KeyError as e:
        raise HTTPException(status_code=404, detail=f"Unknown text {text_id!r}") from e
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
