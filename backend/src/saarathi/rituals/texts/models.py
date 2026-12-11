from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from saarathi.core.types import Length


class TextInfo(BaseModel):
    id: str
    title: str = Field(description="Display name, in `lang`.")
    kind: Literal["vedic", "stotra", "song", "prayer", "dhyana"]
    source: str = Field(description="Book and page(s) the text is typed from.")
    has_short: bool = Field(description="True if `length=short` gives a shorter version.")
    note: str | None = Field(default=None, description="Short note about the text (whom it praises, author), in `lang`.")


class Texts(BaseModel):
    texts: list[TextInfo]


class Text(TextInfo):
    length: Length
    verses: list[list[str]] = Field(description="Verses in order; each verse is a list of lines.")
