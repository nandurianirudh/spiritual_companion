from __future__ import annotations

from pydantic import BaseModel, Field


class Waking(BaseModel):
    intro: str = Field(description="What to do first (Telugu, or English for `en`).")
    verses_text: str = Field(description="Text id (`/v1/texts/{id}`) of the 3 waking verses.")
    claps: int = Field(description="How many claps wake the Lord.")
    clap: str = Field(description="The clap instruction.")
    door: str = Field(description="Open the door.")
    door_text: str = Field(description="Text id of the pasuram read while opening the door (Long only).")
    after: str = Field(description="Remove the old flowers.")
    pages: str = Field(description="Sripathi Stutimala page(s).")
