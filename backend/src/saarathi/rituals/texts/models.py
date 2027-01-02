from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from saarathi.core.types import Length


class TextInfo(BaseModel):
    id: str
    number: int = Field(description="The text's fixed number in the Library, the same in both scripts.")
    title: str = Field(description="Display name, in `lang`.")
    kind: Literal["vedic", "stotra", "song", "prayer", "dhyana", "sankirtana"]
    source: str = Field(description="Book and page(s) the text is typed from.")
    has_short: bool = Field(description="True if `length=short` gives a shorter version.")
    has_svara: bool = Field(
        description="True if the verses carry Vedic svara marks (U+0951 svarita, U+0952 anudatta, U+1CDA dirgha svarita)."
    )
    note: str | None = Field(
        default=None, description="Short note about the text (whom it praises, author), in `lang`."
    )


class Texts(BaseModel):
    texts: list[TextInfo]


class SearchTitles(BaseModel):
    te: str
    en: str


class SearchEntry(BaseModel):
    id: str
    titles: SearchTitles = Field(description="Title in both scripts, so either one can be searched.")
    verses: list[list[str]] = Field(description="Every verse of the full (Long) text, in `lang`, without svara marks.")


class SearchIndex(BaseModel):
    entries: list[SearchEntry]


class TextNote(BaseModel):
    text: str = Field(description="Stage direction from the book (Telugu, or English for `en`).")
    diagram: str | None = Field(
        None, description="Picture the UI draws with it (a mudra, the chamaram, harati, theertham)."
    )


class Text(TextInfo):
    length: Length
    verses: list[list[str]] = Field(description="Verses in order; each verse is a list of lines.")
    notes: list[list[TextNote]] = Field(description="Per verse: stage directions that come before it (usually none).")
    repeats: list[int] = Field(description="Per verse: how many times to recite it (the book says twice for some).")
