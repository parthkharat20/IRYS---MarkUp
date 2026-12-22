"""Loopback-only MarkFlip application. The evaluator remains independently installable."""

import json
from dataclasses import asdict
from pathlib import Path

import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse, Response
from starlette.middleware.base import RequestResponseEndpoint
from starlette.middleware.trustedhost import TrustedHostMiddleware
from starlette.staticfiles import StaticFiles

from markflip import ValidationError, evaluate
from markflip.files import parse_answers, parse_case, parse_register

DIST = Path(__file__).resolve().parents[1] / "web/dist"
MAX_BODY = 1024 * 1024
INPUT_FIELDS = {"metadata", "key", "answers", "register", "origin"}
HEADERS = {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": (
        "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; "
        "form-action 'self'"
    ),
}


def error(status: int, message: str) -> JSONResponse:
    return JSONResponse({"error": message}, status_code=status)


def create_app(dist: Path = DIST) -> FastAPI:
    app = FastAPI(openapi_url=None)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])

    @app.middleware("http")
    async def security_headers(request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        response.headers.update(HEADERS)
        return response

    @app.get("/api/v1/health")
    async def health() -> dict[str, bool]:
        return {"ready": True}

    @app.post("/api/v1/evaluate")
    async def replay(request: Request) -> JSONResponse:
        origin = request.headers.get("origin")
        if request.headers.get("sec-fetch-site") in {"cross-site", "same-site"} or (
            origin is not None and origin != str(request.base_url).rstrip("/")
        ):
            return error(403, "Use the MarkFlip page served by this local app.")
        if request.headers.get("content-type", "").split(";", 1)[0].strip() != "application/json":
            return error(415, "Send a JSON object containing the four evidence files and origin.")

        body = bytearray()
        async for chunk in request.stream():
            if len(body) + len(chunk) > MAX_BODY:
                return error(413, "The combined request must be at most 1 MiB.")
            body.extend(chunk)
        try:
            data = json.loads(body.decode("utf-8"))
        except (ValueError, RecursionError):
            return error(400, "Invalid UTF-8 JSON request.")
        if (
            not isinstance(data, dict)
            or data.keys() != INPUT_FIELDS
            or not all(isinstance(value, str) for value in data.values())
        ):
            return error(400, "Supply metadata, key, answers, register and origin as text fields.")

        try:
            report = evaluate(
                parse_case(data["metadata"], data["key"]),
                parse_answers(data["answers"]),
                parse_register(data["register"]),
                origin=data["origin"],
            )
        except ValidationError as exc:
            return error(422, str(exc))
        return JSONResponse(asdict(report))

    if (dist / "index.html").is_file():
        app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")

        @app.get("/")
        async def review() -> FileResponse:
            return FileResponse(dist / "index.html")

    return app


if __name__ == "__main__":
    if not (DIST / "index.html").is_file():
        raise SystemExit("Build the web client first with npm --prefix apps/web run build.")
    uvicorn.run(create_app(), host="127.0.0.1", port=8765, access_log=False)
