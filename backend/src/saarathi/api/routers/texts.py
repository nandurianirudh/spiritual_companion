from __future__ import annotations

from fastapi import APIRouter

from saarathi.api.deps import Lang, Length
from saarathi.api.errors import ERRORS_400, ERRORS_404, ApiError
from saarathi.rituals.texts.models import Text, Texts
from saarathi.rituals.texts.rules import UnknownTextError, build_text, list_texts

router = APIRouter(tags=["Recitations"], responses=ERRORS_400)


@router.get("/texts", response_model=Texts, summary="List recitation texts (suktams, stotras, songs)")
def texts(lang: Lang = "te") -> Texts:
    return list_texts(lang=lang)


@router.get(
    "/texts/{text_id}",
    response_model=Text,
    responses=ERRORS_404,
    summary="Get one recitation text",
    description="Telugu, or IAST for `lang=en` (transliteration, not translation). "
    "`length=short` gives the customary short form where one exists, else the full text.",
)
def text(text_id: str, lang: Lang = "te", length: Length = "long") -> Text:
    try:
        return build_text(text_id, lang=lang, length=length)
    except UnknownTextError as e:
        raise ApiError(404, f"Unknown text {text_id!r}", param="text_id") from e
