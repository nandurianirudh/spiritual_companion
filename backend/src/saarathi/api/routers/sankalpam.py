from __future__ import annotations

from fastapi import APIRouter, Query
from pydantic import BaseModel, Field

from saarathi.api.deps import Lang
from saarathi.api.errors import ERRORS_400, ERRORS_502
from saarathi.api.place import PlaceParams, fetch
from saarathi.panchangam.schema import Panchangam
from saarathi.rituals.sankalpam.purpose import Purpose
from saarathi.rituals.sankalpam.rules import resolve_sankalpam

router = APIRouter(tags=["Sankalpam"], responses={**ERRORS_400, **ERRORS_502})


class Desha(BaseModel):
    region_id: str = Field(description="Curated place the location snapped to, or 'default' (book wording).")
    label: str
    needs_review: bool = Field(description="True while a priest still has to confirm this row's wording.")


class SankalpamResponse(BaseModel):
    sankalpam: str = Field(description="Filled Sankalpam text, in the language requested via `lang`.")
    slots: dict[str, str] = Field(
        default_factory=dict,
        description="The exact strings filled into the text, keyed by slot (the 8 Panchangam slots, "
        "plus name/gotra when used). Use these, not `panchangam`, to highlight the text.",
    )
    desha: Desha
    location_default: bool = Field(description="True if no lat/lng was sent and Hyderabad was used.")
    panchangam: Panchangam = Field(
        description="Canonical Panchangam values the Sankalpam was resolved against, "
        "including each anga's transition time and next value."
    )


class PanchangamResponse(BaseModel):
    panchangam: Panchangam
    location_default: bool = Field(description="True if no lat/lng was sent and Hyderabad was used.")


@router.get(
    "/sankalpam",
    response_model=SankalpamResponse,
    summary="Generate a Sankalpam for a date, location, and ritual time",
    description=(
        "Resolves the Panchangam (samvatsara/masa/tithi/nakshatra/yoga/karana/...) for the "
        "given date and location, at the given ritual time, and fills the fixed Sankalpam "
        "template with those values. Tithi/nakshatra/yoga/karana are each independently "
        "checked against the ritual time; see the field docs on `time` for details. "
        "Never cached; lat/lng are rounded to ~1 km before the provider is called."
    ),
)
def sankalpam(
    place: PlaceParams,
    lang: Lang = "te",
    purpose: Purpose = Query("sandhya_pratah", description="Practice the Sankalpam is for; sets the closing clause."),
    name: str = Query("", max_length=80, description="Performer's name (yajnopavita/pooja only), in `lang`'s script."),
    gotra: str = Query("", max_length=40, description="Performer's gotra (yajnopavita/pooja only)."),
) -> SankalpamResponse:
    panchangam = fetch(place, lang)
    result = resolve_sankalpam(
        panchangam, lang=lang, purpose=purpose, name=name, gotra=gotra, te_panchangam=_telugu_side(place, lang)
    )
    return SankalpamResponse(
        sankalpam=result.text,
        slots=result.slots,
        desha=Desha(region_id=result.region.id, label=result.region.label, needs_review=result.region.review),
        location_default=place.location_default,
        panchangam=panchangam,
    )


def _telugu_side(place: PlaceParams, lang: str) -> Panchangam | None:
    """For an en Sankalpam, the Telugu Panchangam whose names it romanizes (cached like any
    fetch). If that one call fails, the en text keeps the provider's English names."""
    if lang != "en":
        return None
    try:
        return fetch(place, "te")
    except Exception:  # noqa: BLE001 - best effort; the en side already succeeded
        return None


@router.get(
    "/panchangam",
    response_model=PanchangamResponse,
    summary="Get the Panchangam (incl. sunrise/sunset) for a date, place and time",
    description="Same inputs and resolution as `/v1/sankalpam`, without the text. Never cached.",
)
def panchangam(place: PlaceParams, lang: Lang = "te") -> PanchangamResponse:
    return PanchangamResponse(panchangam=fetch(place, lang), location_default=place.location_default)
