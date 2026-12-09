from __future__ import annotations

from fastapi import APIRouter, Query

from saarathi.api.deps import Lang, Length
from saarathi.api.errors import ERRORS_400
from saarathi.rituals.sandhya.models import Sandhya, SandhyaTime
from saarathi.rituals.sandhya.rules import build_sandhya

router = APIRouter(tags=["Sandhyavandanam"], responses=ERRORS_400)


@router.get(
    "/sandhya",
    response_model=Sandhya,
    summary="Get the Sandhyavandanam steps after the Sankalpam",
    description="Book_Books_sandhyavandhanam.pdf pp.9-25 for pratah, madhyahnika or sayam. "
    "Lines with `review` are not in the book (see rituals/sandhya/data.py).",
)
def sandhya(
    lang: Lang = "te",
    time: SandhyaTime = Query("pratah", description="Which sandhya."),
    length: Length = "long",
) -> Sandhya:
    return build_sandhya(time, lang=lang, length=length)
