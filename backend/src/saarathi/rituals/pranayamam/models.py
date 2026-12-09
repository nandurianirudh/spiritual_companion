from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

from saarathi.core.types import BodyPart, Side


class ViniyogaLine(BaseModel):
    mantra: str
    body_part: BodyPart | None = Field(description="Where to touch while saying it, if anywhere.")


class BreathPhase(BaseModel):
    phase: Literal["puraka", "kumbhaka", "rechaka"]
    open_nostril: Side | None
    instruction: str
    lines: list[str]


class PranayamamSteps(BaseModel):
    viniyoga: list[ViniyogaLine]
    mudra: str
    phases: list[BreathPhase]


class Pranayamam(BaseModel):
    pranayamam: str = Field(description="Fixed Pranayamam text, in the language requested via `lang`.")
    steps: PranayamamSteps = Field(description="The same text as guided steps.")
