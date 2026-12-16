"""Practices: named flows of reusable steps (user decision 2026-12-08).

A practice is just an ordered list of step ids plus the Sankalpam purposes
it can use. Adding a practice = adding a row here; the web UI renders any
step id it knows. Step ids map 1:1 to `/v1/<step>` endpoints.
"""

from __future__ import annotations

STEPS = ("patra", "shuddhi", "waking", "achamanam", "pranayamam", "sankalpam", "upacharas", "yajnopavita", "sandhya")

PRACTICES: tuple[dict, ...] = (
    {
        "id": "sandhyavandanam",
        "title": {"te": "సంధ్యావందనం", "en": "Sandhyavandanam"},
        # Book steps 1-5 (prokshana..sankalpam), then "sandhya", which the UI expands
        # into book steps 6-24 for the chosen time (`/v1/sandhya`).
        "steps": ["shuddhi", "achamanam", "pranayamam", "sankalpam", "sandhya"],
        "purposes": ["sandhya_pratah", "sandhya_madhyahnika", "sandhya_sayam"],
    },
    {
        "id": "yajnopavita",
        "title": {"te": "యజ్ఞోపవీత ధారణం", "en": "Yajnopavita dharana"},
        # Preparation, then "yajnopavita", which the UI expands per thread into
        # dharana -> achamanam -> Gayatri ×11, then removing the old thread.
        "steps": ["achamanam", "pranayamam", "sankalpam", "yajnopavita"],
        "purposes": ["yajnopavita"],
    },
    {
        "id": "pooja",
        "title": {"te": "షోడశోపచార పూజ", "en": "Shodashopachara pooja"},
        # Preparation (patra setup, shuddhi, waking the Lord, achamanam..sankalpam), then the 16 upacharas as one step
        # that the UI expands into 16 cards (`/v1/upacharas`).
        "steps": ["patra", "shuddhi", "waking", "achamanam", "pranayamam", "sankalpam", "upacharas"],
        "purposes": ["pooja"],
    },
)
