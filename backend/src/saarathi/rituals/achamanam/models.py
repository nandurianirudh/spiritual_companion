from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from saarathi.core.types import BodyPart, Side

Fingers = Literal["gokarna", "index_thumb", "ring_thumb", "little_thumb", "all5", "palm"]


class AchamanamStep(BaseModel):
    kind: Literal["sip", "touch"]
    mantra: str
    instruction: str
    body_part: BodyPart
    side: Side | None = Field(description="The practitioner's own side, if any.")
    fingers: Fingers


class Achamanam(BaseModel):
    achamanam: str = Field(description="Fixed Achamanam text, in the language requested via `lang`.")
    steps: list[AchamanamStep] = Field(description="The same text as guided steps (3 sips, 13 touches).")
