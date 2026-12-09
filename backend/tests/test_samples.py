"""The frontend's bundled offline samples must equal what the backend builds now.
Regenerate with `npm run gen:samples` (frontend/) after changing any ritual text."""

import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import gen_samples  # noqa: E402

BUILT = gen_samples.build_samples()


@pytest.mark.parametrize("name", sorted(BUILT))
def test_sample_is_current(name):
    committed = json.loads((gen_samples.OUT / name).read_text(encoding="utf-8"))
    assert committed == json.loads(gen_samples.dumps(BUILT[name])), f"{name} is stale: run `npm run gen:samples`"
