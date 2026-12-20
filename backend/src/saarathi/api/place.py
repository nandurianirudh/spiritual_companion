"""Date/place/time query parameters shared by /v1/sankalpam and /v1/panchangam."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Annotated
from zoneinfo import ZoneInfo

import httpx
from fastapi import Depends, Query

from saarathi.api.errors import ApiError
from saarathi.panchangam.client import get_panchangam
from saarathi.panchangam.inputs import validate_tz
from saarathi.panchangam.schema import Panchangam

# Used when the caller sends no location; the response says so (`location_default`).
DEFAULT_PLACE = {"lat": 17.385, "lng": 78.486, "city": "Hyderabad"}


@dataclass(frozen=True)
class Place:
    date: str | None
    lat: float
    lng: float
    city: str
    tz: str
    time: str | None
    location_default: bool


def _place(
    date: str | None = Query(
        None,
        max_length=10,
        description="Ritual date, YYYY-MM-DD (1950-2100). Defaults to today's date in `tz`.",
        examples=["2026-08-29"],
    ),
    lat: float | None = Query(
        None,
        ge=-90,
        le=90,
        description="Latitude, decimal degrees. Omit both lat and lng for Hyderabad.",
        examples=[17.385],
    ),
    lng: float | None = Query(
        None,
        ge=-180,
        le=180,
        description="Longitude, decimal degrees. Omit both lat and lng for Hyderabad.",
        examples=[78.486],
    ),
    city: str | None = Query(
        None, max_length=60, description="Display label only; not sent to the provider.", examples=["Hyderabad"]
    ),
    tz: str = Query(
        "Asia/Kolkata",
        max_length=64,
        description="IANA timezone of the place; also gives the default date and time.",
        examples=["Asia/Kolkata"],
    ),
    time: str | None = Query(
        None,
        max_length=5,
        description="Ritual time, 24h `HH:MM`. Decides which side of each anga's transition "
        "(tithi/nakshatra/yoga/karana) applies. Defaults to the current time in `tz`.",
        examples=["06:00"],
    ),
) -> Place:
    if (lat is None) != (lng is None):
        raise ApiError(400, "Send both lat and lng, or neither", param="lat" if lat is None else "lng")
    default = lat is None
    return Place(
        date=date,
        lat=DEFAULT_PLACE["lat"] if lat is None else lat,  # type: ignore[arg-type]
        lng=DEFAULT_PLACE["lng"] if lng is None else lng,  # type: ignore[arg-type]
        city=city if city is not None else (str(DEFAULT_PLACE["city"]) if default else ""),
        tz=tz,
        time=time,
        location_default=default,
    )


PlaceParams = Annotated[Place, Depends(_place)]


def fetch(place: Place, lang: str) -> Panchangam:
    """Panchangam for `place`; InputError (-> 400) on bad input, 502 if the provider fails."""
    date = place.date or datetime.now(ZoneInfo(validate_tz(place.tz))).date().isoformat()
    try:
        return get_panchangam(
            date, place.lat, place.lng, city=place.city, tz=place.tz, lang=lang, ritual_time=place.time
        )
    except httpx.HTTPError as e:
        # Upstream outage/refusal is not the caller's fault: 502, not 500.
        raise ApiError(502, "Panchangam provider unavailable.") from e
