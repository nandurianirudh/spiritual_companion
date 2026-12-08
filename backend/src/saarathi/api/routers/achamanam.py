from __future__ import annotations

from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.achamanam.rules import build_achamanam
from saarathi.rituals.achamanam.steps import achamanam_steps

router = APIRouter()


class AchamanamStep(BaseModel):
    kind: Literal["sip", "touch"]
    mantra: str
    instruction: str
    body_part: str = Field(description="lips | eye | nostril | ear | shoulder | navel | heart | head")
    side: Literal["right", "left"] | None = Field(description="The practitioner's own side, if any.")
    fingers: str = Field(description="gokarna | index_thumb | ring_thumb | little_thumb | all5 | palm")


class AchamanamResponse(BaseModel):
    achamanam: str = Field(description="Fixed Achamanam text, in the language requested via `lang`.")
    steps: list[AchamanamStep] = Field(default=[], description="The same text as guided steps (3 sips, 13 touches).")


@router.get(
    "/achamanam",
    response_model=AchamanamResponse,
    summary="Get the fixed Achamanam text",
    description=(
        "Returns the fixed Achamanam wording (source: "
        "book_Books_sandhyavandhanam.pdf pp.4-6) — no dynamic slots, "
        "nothing varies by request other than `lang`. `en` has mantra lines "
        "IAST-romanized and instruction lines translated to English."
    ),
)
def achamanam(lang: Lang) -> dict:
    return {"achamanam": build_achamanam(lang=lang), "steps": achamanam_steps(lang)}
