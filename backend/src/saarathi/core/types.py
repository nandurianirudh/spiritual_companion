"""Closed vocabularies shared by ritual models, the API schema and the frontend.

Declared as `Literal`s so the OpenAPI schema (and the generated `schema.ts`)
carries them as enums; validators here are for the CLI and plain callers.
"""

from __future__ import annotations

from typing import Literal, get_args

Length = Literal["short", "long"]
LENGTHS: tuple[str, ...] = get_args(Length)

# Places a mantra line is touched while reciting (shared by the frontend's body diagram).
BodyPart = Literal["lips", "eye", "nostril", "ear", "shoulder", "navel", "heart", "head", "nose", "seat"]
Side = Literal["right", "left"]


def validate_length(length: str) -> str:
    if length not in LENGTHS:
        raise ValueError(f"Unsupported length {length!r}; must be one of {list(LENGTHS)}")
    return length
