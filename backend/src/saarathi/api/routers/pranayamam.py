from __future__ import annotations

from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.pranayamam.rules import build_pranayamam
from saarathi.rituals.pranayamam.steps import pranayamam_steps

router = APIRouter()


class ViniyogaLine(BaseModel):
    mantra: str
    body_part: str | None = Field(description="head | nose | heart | seat, or none.")


class BreathPhase(BaseModel):
    phase: Literal["puraka", "kumbhaka", "rechaka"]
    open_nostril: Literal["left", "right"] | None
    instruction: str
    lines: list[str]


class PranayamamSteps(BaseModel):
    viniyoga: list[ViniyogaLine]
    mudra: str
    phases: list[BreathPhase]


class PranayamamResponse(BaseModel):
    pranayamam: str = Field(description="Fixed Pranayamam text, in the language requested via `lang`.")
    steps: PranayamamSteps | None = Field(default=None, description="The same text as guided steps.")


@router.get(
    "/pranayamam",
    response_model=PranayamamResponse,
    summary="Get the fixed Pranayamam text",
    description=(
        "Returns the fixed Pranayamam wording (source: "
        "book_Books_sandhyavandhanam.pdf pp.6-7) — no dynamic slots, "
        "nothing varies by request other than `lang`. `en` has mantra lines "
        "IAST-romanized and instruction lines translated to English."
    ),
)
def pranayamam(lang: Lang) -> dict:
    return {"pranayamam": build_pranayamam(lang=lang), "steps": pranayamam_steps(lang)}
