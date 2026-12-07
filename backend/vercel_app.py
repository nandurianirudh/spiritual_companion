"""Vercel entrypoint for the FastAPI service (see the repo-root vercel.json).

Vercel resolves `module:attr` entrypoints to a file under backend/, which
doesn't account for the src/ layout, so this shim re-exports the real app.
The sys.path line covers builds where the project itself isn't installed.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "src"))

from saarathi.api import app  # noqa: E402

__all__ = ["app"]
