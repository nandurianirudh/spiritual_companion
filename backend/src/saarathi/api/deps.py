"""Shared request parameters for the ritual routers."""

from __future__ import annotations

from typing import Annotated

from fastapi import Query

from saarathi.core.lang import Lang as LangValue
from saarathi.core.types import Length as LengthValue

Lang = Annotated[
    LangValue,
    Query(
        description="Output script: `te` (Telugu) or `en` (IAST-romanized). Same wording "
        "either way — not a translation, just a different script.",
        examples=["te"],
    ),
]

Length = Annotated[LengthValue, Query(description="`short` or `long`.", examples=["short"])]
