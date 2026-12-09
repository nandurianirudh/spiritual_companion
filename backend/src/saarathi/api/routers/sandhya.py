from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.rituals.sandhya.rules import build_sandhya, validate_length, validate_time

router = APIRouter()


class SandhyaLine(BaseModel):
    kind: str = Field(description="mantra (recited) | instruction (stage direction).")
    text: str
    body_part: str | None = Field(description="head | nose | heart: touch while saying it.")
    direction: str | None = Field(description="east | south | west | north | up | down | sky | earth.")
    direction_label: str | None
    diagram: str | None = Field(description="Diagram id shown beside this line (e.g. sun_mudra).")
    review: bool = Field(description="Not in the book (web-sourced), pending priest review.")


class Ashtakshari(BaseModel):
    mantra: str
    count: int
    note: str


class SandhyaStep(BaseModel):
    id: str
    title: str
    segment: str = Field(description="preparation | gayatri | upasthanam (progress bar).")
    ref: str | None = Field(description="Existing card to show: achamanam | pranayamam | gayatri | pravara.")
    posture: str | None = Field(description="sit | stand.")
    facing: str | None = Field(description="east | west.")
    count: int = Field(description="Repetitions (arghya 3, pranayamam before japa, Gayatri japa).")
    conditional: str | None = Field(description="late: only once the main time has passed.")
    diagram: str | None
    breath_only: bool = Field(description="Pranayamam without its own viniyoga lines.")
    lines: list[SandhyaLine] = Field(description="Shown before the ref card / the step's text.")
    after: list[SandhyaLine]
    hymn: list[list[SandhyaLine]] = Field(
        description="Long recitation as verses (upasthanam), shown after `lines` in the recitation box / reader."
    )
    mantra: list[SandhyaLine] = Field(description="The mantra repeated `count` times (arghya, japa).")
    ashtakshari: Ashtakshari | None


class SandhyaResponse(BaseModel):
    time: str
    length: str
    late_after: str = Field(description="sunrise | madhyahna_end | sunset (book Q40).")
    late_note: str
    steps: list[SandhyaStep]


@router.get(
    "/sandhya",
    response_model=SandhyaResponse,
    summary="Get the Sandhyavandanam steps after the Sankalpam",
    description="Book_Books_sandhyavandhanam.pdf pp.9-25 for pratah, madhyahnika or sayam. "
    "Lines with `review` are not in the book (see rituals/sandhya/data.py).",
)
def sandhya(
    lang: Lang,
    time: str = Query("pratah", description="pratah | madhyahnika | sayam."),
    length: str = Query("long", description="short | long."),
) -> dict:
    try:
        validate_time(time)
        validate_length(length)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return build_sandhya(time, lang=lang, length=length)
