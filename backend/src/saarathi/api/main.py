"""FastAPI app. Thin wrapper only — no Panchangam/ritual logic lives here.
Each ritual gets one router under `routers/`, mounted at `/v1`; the web UI
(and any future client) talks to these routes."""

from __future__ import annotations

import os
from importlib.metadata import version
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from fastapi.routing import APIRoute
from pydantic import BaseModel, Field

from saarathi.api import errors
from saarathi.api.cache import CacheControlMiddleware
from saarathi.api.routers import (
    achamanam,
    patra,
    practices,
    pranayamam,
    pravara,
    sandhya,
    sankalpam,
    shuddhi,
    texts,
    upacharas,
    waking,
    yajnopavita,
)

API_PREFIX = "/v1"

# Origins allowed to call the API from a browser. Vite dev server by default;
# override with SAARATHI_CORS_ORIGINS="https://app.example.com,https://..." in prod.
DEFAULT_CORS_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")

VERSION = version("saarathi")


def _operation_id(route: APIRoute) -> str:
    """Operation ids are the handler names (e.g. `sankalpam`), so generated clients read well."""
    return route.name


app = FastAPI(
    title="saarathi",
    version=VERSION,
    description=(
        "Guided Telugu daily practices: Sankalpam from live Panchangam data (date, place, ritual time), "
        "Sandhyavandanam, Shodasopachara pooja, Yajnopavita dharana and their recitation texts, "
        "in Telugu (`te`) or IAST (`en`). Texts are typed from the user's books and are pending "
        "priest review. Every error has the shape `{error: {code, message, param}}`."
    ),
)
errors.install(app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        o.strip()
        for o in os.environ.get("SAARATHI_CORS_ORIGINS", ",".join(DEFAULT_CORS_ORIGINS)).split(",")
        if o.strip()
    ],
    allow_methods=["GET"],
    allow_headers=["*"],
)
# Cache-Control per route (see api/cache.py): book texts cached at the CDN, errors and
# personal routes never.
app.add_middleware(CacheControlMiddleware)


class HealthResponse(BaseModel):
    status: str = Field(examples=["ok"])
    version: str = Field(description="Backend package version.")
    commit: str | None = Field(description="Git commit of this deploy (Vercel), if known.")


@app.get("/health", response_model=HealthResponse, summary="Liveness check", tags=["Meta"])
def health() -> HealthResponse:
    sha = os.environ.get("VERCEL_GIT_COMMIT_SHA")
    return HealthResponse(status="ok", version=VERSION, commit=sha[:7] if sha else None)


def _openapi() -> dict[str, Any]:
    """FastAPI's 422s are answered as 400s (api/errors.py), so drop them from the spec."""
    if app.openapi_schema is None:
        spec = get_openapi(title=app.title, version=app.version, description=app.description, routes=app.routes)
        for path in spec["paths"].values():
            for op in path.values():
                op.get("responses", {}).pop("422", None)
        for name in ("HTTPValidationError", "ValidationError"):
            spec.get("components", {}).get("schemas", {}).pop(name, None)
        app.openapi_schema = spec
    return app.openapi_schema


app.openapi = _openapi  # type: ignore[method-assign]

for _module in (
    sankalpam,
    pravara,
    achamanam,
    pranayamam,
    practices,
    shuddhi,
    upacharas,
    texts,
    patra,
    yajnopavita,
    sandhya,
    waking,
):
    app.include_router(_module.router, prefix=API_PREFIX, generate_unique_id_function=_operation_id)
