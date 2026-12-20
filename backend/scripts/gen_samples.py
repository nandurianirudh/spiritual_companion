"""Build the frontend's bundled offline samples from the backend itself.

    uv run python scripts/gen_samples.py        # rewrite frontend/src/api/sample-*.json
    (or from frontend/: npm run gen:samples)

`tests/test_samples.py` fails if the committed files drift from this output.
The Sankalpam sample is built from the offline provider fixtures
(tests/fixtures/, 2026-08-29 Hyderabad 06:00); `blanks` holds each purpose's
text with every Panchangam slot left as ____ (the UI's "continue with blanks").
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any
from unittest import mock

from saarathi.core.lang import SUPPORTED_LANGS
from saarathi.panchangam import client as pc
from saarathi.panchangam.schema import Location, Panchangam
from saarathi.rituals.gayatri.rules import build_gayatri
from saarathi.rituals.patra.rules import build_patra
from saarathi.rituals.practices.rules import build_practices
from saarathi.rituals.pravara.rules import list_gotras
from saarathi.rituals.sandhya.models import SandhyaTime
from saarathi.rituals.sandhya.rules import build_sandhya
from saarathi.rituals.sankalpam.purpose import BLANK, PURPOSES
from saarathi.rituals.sankalpam.rules import resolve_sankalpam
from saarathi.rituals.sankalpam.template import SLOT_FIELDS
from saarathi.rituals.shuddhi.rules import build_shuddhi
from saarathi.rituals.upacharas.rules import build_upacharas
from saarathi.rituals.waking.rules import build_waking
from saarathi.rituals.yajnopavita.rules import build_yajnopavita

BACKEND = Path(__file__).resolve().parents[1]
FIXTURES = BACKEND / "tests" / "fixtures"
OUT = BACKEND.parent / "frontend" / "src" / "api"
TIMES: tuple[SandhyaTime, ...] = ("pratah", "madhyahnika", "sayam")


def _fixture_day(date: str, *_: object) -> dict[str, Any]:
    data: dict[str, Any] = json.loads((FIXTURES / f"provider-{date}.json").read_text())
    return data


def _sankalpam(lang: str) -> dict[str, Any]:
    with mock.patch.object(pc, "_fetch_day", _fixture_day):
        p = pc.get_panchangam("2026-08-29", 17.385, 78.486, city="Hyderabad", lang=lang, ritual_time="06:00")
        te = pc.get_panchangam("2026-08-29", 17.385, 78.486, city="Hyderabad", lang="te", ritual_time="06:00")
    r = resolve_sankalpam(p, lang=lang, te_panchangam=te)
    return {
        "sankalpam": r.text,
        "slots": r.slots,
        "desha": {"region_id": r.region.id, "label": r.region.label, "needs_review": r.region.review},
        "location_default": False,
        "panchangam": p.model_dump(),
    }


def _blank(lang: str, purpose: str) -> str:
    p = Panchangam(
        date="",
        location=Location(city="", latitude=0.0, longitude=0.0, timezone="Asia/Kolkata"),
        is_adhika_masa=False,
        sunrise="",
        sunset="",
        **dict.fromkeys(SLOT_FIELDS, BLANK),
        **{f: BLANK for f in ("tithi", "nakshatra", "yoga", "karana") if f not in SLOT_FIELDS},
    )
    return resolve_sankalpam(p, lang=lang, purpose=purpose).text


def build_samples() -> dict[str, Any]:
    langs = SUPPORTED_LANGS
    return {
        "sample-sankalpam.json": {
            **{lang: _sankalpam(lang) for lang in langs},
            "blanks": {lang: {purpose: _blank(lang, purpose) for purpose in PURPOSES} for lang in langs},
        },
        "sample-practices.json": {lang: build_practices(lang=lang).model_dump() for lang in langs},
        "sample-gotras.json": list_gotras().model_dump(),
        "sample-pooja.json": {
            lang: {
                "upacharas": build_upacharas(lang=lang).model_dump(),
                "shuddhi": build_shuddhi(lang=lang).model_dump(),
                "waking": build_waking(lang=lang).model_dump(),
                "patra": {str(n): build_patra(count=n, lang=lang).model_dump() for n in (5, 2)},
            }
            for lang in langs
        },
        "sample-yajnopavita.json": {
            lang: {
                "yajnopavita": build_yajnopavita(lang=lang).model_dump(),
                "gayatri": build_gayatri(lang=lang).model_dump(),
            }
            for lang in langs
        },
        "sample-sandhya.json": {
            lang: {t: build_sandhya(t, lang=lang, length="long").model_dump(mode="json") for t in TIMES}
            for lang in langs
        },
    }


def dumps(data: Any) -> str:
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def main() -> None:
    for name, data in build_samples().items():
        (OUT / name).write_text(dumps(data), encoding="utf-8")
        print(f"wrote {name}", file=sys.stderr)


if __name__ == "__main__":
    main()
