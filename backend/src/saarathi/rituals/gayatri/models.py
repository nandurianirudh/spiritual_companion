from __future__ import annotations

from pydantic import BaseModel, Field

from saarathi.core.types import BodyPart


class TouchLine(BaseModel):
    mantra: str
    body_part: BodyPart | None = Field(description="Where to touch while saying it, if anywhere.")


class Gayatri(BaseModel):
    mantra: list[str]
    count: int = Field(description="Default number of recitations.")
    japa_instruction: str
    avahana: list[TouchLine] = Field(description="Long mode: nyasa lines before the japa.")
    avahana_instruction: str
    sampurnam: str = Field(description="Long mode: closing line after the japa.")
    sampurnam_instruction: str
