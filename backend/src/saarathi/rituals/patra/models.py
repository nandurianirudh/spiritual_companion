from __future__ import annotations

from enum import IntEnum
from typing import Literal

from pydantic import BaseModel, Field


class PatraCount(IntEnum):
    """How many water vessels: the full 5 (+ pratigraha) or the 2-vessel adaptation."""

    five = 5
    two = 2


# Cells of Sripathi Stutimala's p.23 grid, named as seen facing the Lord (see data.py).
Position = Literal["lord_side", "left", "centre", "right", "your_side", "your_side_right"]


class Vessel(BaseModel):
    id: str
    num: str = Field(description="Number shown on the vessel (P = pratigraha in the 5 set).")
    position: Position
    name: str
    use: str = Field(description="What it is for (Telugu, or English for `en`).")
    times: int | None = Field(None, description="Uddharini spoons per offering from this vessel.")


class Patra(BaseModel):
    count: PatraCount
    vessels: list[Vessel]


class PatraMove(BaseModel):
    source: str = Field(
        description="5-patra vessel id (`/v1/patra`), or `all` (every vessel, for the theertham); "
        "with 2 patras it is always pooja_jalam."
    )
    target: Literal["pratigraha", "lord"] = Field(description="lord = abhishekam.")
    times: int = Field(1, description="Uddharini spoons: arghya 1, padya 2, achamaniya 3, snaniya 1.")
