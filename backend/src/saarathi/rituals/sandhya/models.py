from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from saarathi.core.types import BodyPart, Length

SandhyaTime = Literal["pratah", "madhyahnika", "sayam"]
Direction = Literal["east", "south", "west", "north", "up", "down", "sky", "earth"]
Diagram = Literal["sprinkle", "palm", "arghya", "compass", "avahana", "sun_mudra"]


class SandhyaLine(BaseModel):
    kind: Literal["mantra", "instruction"] = Field(description="mantra (recited) | instruction (stage direction).")
    text: str
    body_part: BodyPart | None = Field(description="Touch while saying it.")
    direction: Direction | None
    direction_label: str | None
    diagram: Diagram | None = Field(description="Diagram shown beside this line (e.g. sun_mudra).")
    review: bool = Field(description="Not in the book (web-sourced), pending priest review.")


class Ashtakshari(BaseModel):
    mantra: str
    count: int
    note: str


class SandhyaStep(BaseModel):
    id: str
    title: str
    segment: Literal["preparation", "gayatri", "upasthanam"] = Field(description="Progress-bar group.")
    ref: Literal["achamanam", "pranayamam", "gayatri", "pravara"] | None = Field(description="Existing card to show.")
    posture: Literal["sit", "stand"] | None
    facing: Literal["east", "west"] | None
    count: int = Field(description="Repetitions (arghya 3, pranayamam before japa, Gayatri japa).")
    conditional: Literal["late"] | None = Field(description="late: only once the main time has passed.")
    diagram: Diagram | None
    breath_only: bool = Field(description="Pranayamam without its own viniyoga lines.")
    lines: list[SandhyaLine] = Field(description="Shown before the ref card / the step's text.")
    after: list[SandhyaLine]
    hymn: list[list[SandhyaLine]] = Field(
        description="Long recitation as verses (upasthanam), shown after `lines` in the recitation box / reader."
    )
    mantra: list[SandhyaLine] = Field(description="The mantra repeated `count` times (arghya, japa).")
    ashtakshari: Ashtakshari | None


class Sandhya(BaseModel):
    time: SandhyaTime
    length: Length
    late_after: Literal["sunrise", "madhyahna_end", "sunset"] = Field(description="Book Q40.")
    late_note: str
    steps: list[SandhyaStep]
