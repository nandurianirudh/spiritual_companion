from __future__ import annotations

from pydantic import BaseModel, Field

from saarathi.rituals.gayatri.models import TouchLine


class ThreadCount(BaseModel):
    count: int
    label: str


class Yajnopavita(BaseModel):
    viniyoga: list[TouchLine]
    viniyoga_instruction: str
    thread_lines: dict[str, str] = Field(description="Line said before thread n (keys '2', '3').")
    hold: list[str] = Field(description="How to hold the thread while reciting.")
    mantra: list[str]
    mantra_instruction: str
    wear: list[str] = Field(description="How the thread sits once worn.")
    remove_old: str
    remove_note: str
    when_to_change: list[str]
    thread_counts: list[ThreadCount]
