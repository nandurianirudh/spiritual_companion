from __future__ import annotations

from pydantic import BaseModel, Field

from saarathi.rituals.sankalpam.purpose import Purpose


class Practice(BaseModel):
    id: str
    title: str = Field(description="Display name, in `lang`.")
    steps: list[str] = Field(description="Step ids in order; each is also a `/v1/<step>` endpoint.")
    purposes: list[Purpose] = Field(description="Sankalpam `purpose` values this practice uses; first is the default.")


class Practices(BaseModel):
    practices: list[Practice]
