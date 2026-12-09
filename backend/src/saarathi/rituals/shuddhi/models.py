from __future__ import annotations

from pydantic import BaseModel, Field


class ShuddhiStep(BaseModel):
    lines: list[str] = Field(description="Mantra lines (Telugu, or IAST for `en`).")
    instruction: str = Field(description="What to do (Telugu, or English for `en`).")


class Shuddhi(BaseModel):
    steps: list[ShuddhiStep]
