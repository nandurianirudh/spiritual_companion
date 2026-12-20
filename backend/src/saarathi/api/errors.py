"""One error shape for every API error: {"error": {"code", "message", "param"}}.

FastAPI's own 422 validation errors become 400 here, so a client only has
to handle 400 (bad input), 404 (unknown id/route), 429 (rate limited, sent
by the Vercel firewall), 500 and 502 (provider down).
"""

from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from starlette.exceptions import HTTPException as StarletteHTTPException

from saarathi.panchangam.inputs import InputError

log = logging.getLogger("saarathi.api")

CODES = {
    400: "invalid_param",
    404: "not_found",
    405: "method_not_allowed",
    429: "rate_limited",
    502: "provider_unavailable",
}


class ErrorBody(BaseModel):
    code: str = Field(description="invalid_param | not_found | rate_limited | provider_unavailable | internal")
    message: str = Field(description="Plain-English explanation; the UI shows its own localized text.")
    param: str | None = Field(None, description="The query/path parameter at fault, for 400s.")


class ErrorResponse(BaseModel):
    error: ErrorBody


class ApiError(Exception):
    def __init__(self, status: int, message: str, *, param: str | None = None, code: str | None = None) -> None:
        super().__init__(message)
        self.status = status
        self.message = message
        self.param = param
        self.code = code or CODES.get(status, "error")


def _body(status: int, code: str, message: str, param: str | None = None) -> JSONResponse:
    return JSONResponse(status_code=status, content={"error": {"code": code, "message": message, "param": param}})


# Shared `responses=` for routers, so /docs lists the error cases.
ERRORS_400: dict[int | str, dict[str, Any]] = {400: {"model": ErrorResponse, "description": "Bad input"}}
ERRORS_404: dict[int | str, dict[str, Any]] = {404: {"model": ErrorResponse, "description": "Unknown id"}}
ERRORS_502: dict[int | str, dict[str, Any]] = {
    502: {"model": ErrorResponse, "description": "Panchangam provider unavailable"}
}


def install(app: FastAPI) -> None:
    @app.exception_handler(ApiError)
    async def _api_error(_: Request, e: ApiError) -> JSONResponse:
        return _body(e.status, e.code, e.message, e.param)

    @app.exception_handler(InputError)
    async def _input_error(_: Request, e: InputError) -> JSONResponse:
        return _body(400, "invalid_param", str(e), e.param)

    @app.exception_handler(RequestValidationError)
    async def _validation(_: Request, e: RequestValidationError) -> JSONResponse:
        first = e.errors()[0] if e.errors() else {}
        loc = [str(x) for x in first.get("loc", ()) if x not in ("query", "path", "body")]
        param = loc[0] if loc else None
        message = first.get("msg", "Invalid request")
        return _body(400, "invalid_param", f"{param}: {message}" if param else message, param)

    @app.exception_handler(StarletteHTTPException)
    async def _http(_: Request, e: StarletteHTTPException) -> JSONResponse:
        return _body(e.status_code, CODES.get(e.status_code, "error"), str(e.detail))

    @app.exception_handler(Exception)
    async def _unexpected(_: Request, e: Exception) -> JSONResponse:
        # Anything unhandled still answers in the one error shape (audit item 30); details go to the log only.
        log.exception("Unhandled error", exc_info=e)
        return _body(500, "internal", "Something went wrong on our side.")
