from __future__ import annotations

from fastapi import APIRouter, Query

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400, ApiError
from saarathi.rituals.pravara.data import GOTRA_NAMES
from saarathi.rituals.pravara.models import Gotras, Pravara
from saarathi.rituals.pravara.rules import (
    DEFAULT_NAME,
    DEFAULT_SHAKHA,
    DEFAULT_SUTRA,
    build_pravara,
    list_gotras,
)

router = APIRouter(tags=["Pravara"], responses=ERRORS_400)


@router.get(
    "/pravara",
    response_model=Pravara,
    summary="Generate a Pravara/Abhivadana for a gotra",
    description=(
        "Looks up the pravara rishis for the given gotra and fills the fixed "
        "Pravara/Abhivadana template with them plus sutra/shakha/name. "
        f"Known gotras (Telugu or English spelling accepted): {sorted(GOTRA_NAMES)}."
    ),
)
def pravara(
    gotra: str = Query(
        ...,
        max_length=40,
        description=f"Gotra name, Telugu or English spelling. One of: {sorted(GOTRA_NAMES)}.",
        examples=["కౌశిక"],
    ),
    sutra: str | None = Query(
        None,
        max_length=40,
        description="Sutra (e.g. Apastamba). Defaults to the source example's, in `lang`.",
        examples=[DEFAULT_SUTRA["te"]],
    ),
    shakha: str | None = Query(
        None,
        max_length=40,
        description="Vedic shakha (e.g. Krishna Yajus). Defaults to the source example's, in `lang`.",
        examples=[DEFAULT_SHAKHA["te"]],
    ),
    name: str | None = Query(
        None,
        max_length=80,
        description="Person's name, as it appears before 'దాస శర్మాహం'/'dāsa śarmāhaṁ'. "
        "Defaults to the source example's, in `lang`.",
        examples=[DEFAULT_NAME["te"]],
    ),
    lang: Lang = "te",
) -> Pravara:
    try:
        return Pravara(pravara=build_pravara(gotra, sutra=sutra, shakha=shakha, name=name, lang=lang))
    except ValueError as e:
        raise ApiError(400, str(e), param="gotra") from e


@router.get("/gotras", response_model=Gotras, summary="Gotras the app has pravara data for")
def gotras() -> Gotras:
    return list_gotras()
