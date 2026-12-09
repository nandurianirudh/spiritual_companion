"""Checks on Panchangam request inputs, run before any provider call.

Shared by the API and the CLI so a bad value is a clear error (API: 400)
instead of a crash or a wasted round trip to the provider.
"""

from __future__ import annotations

import math
import re
from datetime import date as date_cls
from functools import cache
from zoneinfo import available_timezones

# Dates the app accepts. Wide enough for any real use, and keeps date
# arithmetic (prev/next day) away from the calendar's edges.
MIN_DATE = date_cls(1950, 1, 1)
MAX_DATE = date_cls(2100, 12, 31)

# Coordinates are rounded to 2 decimals (~1 km) before the provider is
# called: Panchangam values don't change over that distance, it keeps the
# exact spot out of logs, and nearby requests share one cache entry.
COORD_DECIMALS = 2

_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


class InputError(ValueError):
    """A request value is out of range or malformed. `param` names it."""

    def __init__(self, param: str, message: str) -> None:
        super().__init__(message)
        self.param = param


@cache
def _zones() -> frozenset[str]:
    return frozenset(available_timezones())


def validate_date(value: str) -> str:
    if not _DATE_RE.match(value):
        raise InputError("date", f"date must be YYYY-MM-DD, got {value!r}")
    try:
        d = date_cls.fromisoformat(value)
    except ValueError as e:
        raise InputError("date", f"{value!r} is not a real date") from e
    if not MIN_DATE <= d <= MAX_DATE:
        raise InputError("date", f"date must be between {MIN_DATE} and {MAX_DATE}")
    return value


def validate_time(value: str | None) -> str | None:
    if value is not None and not _TIME_RE.match(value):
        raise InputError("time", f"time must be 24h HH:MM, got {value!r}")
    return value


def validate_tz(value: str) -> str:
    if value not in _zones():
        raise InputError("tz", f"Unknown timezone {value!r}; use an IANA name like Asia/Kolkata")
    return value


def validate_coords(lat: float, lng: float) -> tuple[float, float]:
    if not (math.isfinite(lat) and -90 <= lat <= 90):
        raise InputError("lat", "lat must be between -90 and 90")
    if not (math.isfinite(lng) and -180 <= lng <= 180):
        raise InputError("lng", "lng must be between -180 and 180")
    return round(lat, COORD_DECIMALS), round(lng, COORD_DECIMALS)
