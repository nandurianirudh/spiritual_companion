from __future__ import annotations

from pydantic import BaseModel, Field


class Pravara(BaseModel):
    pravara: str = Field(description="Filled Pravara/Abhivadana text, in the language requested via `lang`.")


class Gotra(BaseModel):
    id: str = Field(description="Canonical (Telugu) key; also accepted as the `gotra` param anywhere.")
    te: str
    en: str
    rishis: int = Field(description="Number of pravara rishis (3 = trayarsheya, 5 = pancharsheya).")


class Gotras(BaseModel):
    gotras: list[Gotra]
