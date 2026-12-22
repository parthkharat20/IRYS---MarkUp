"""Contract checks for the optional loopback transport."""

import importlib
import json
from dataclasses import asdict
from pathlib import Path

import pytest

from markflip import evaluate, load_answers, load_case, load_register

ROOT = Path(__file__).resolve().parents[1]
ESIC = ROOT / "benchmarks/public/esic"
MHI = ROOT / "benchmarks/public/mhi"


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch, tmp_path: Path):
    pytest.importorskip("fastapi")
    testclient = pytest.importorskip("starlette.testclient")
    monkeypatch.syspath_prepend(str(ROOT / "apps/api"))
    serve = importlib.import_module("serve")
    app = serve.create_app(tmp_path / "no-static-bundle")
    with testclient.TestClient(app, base_url="http://127.0.0.1") as client:
        yield client


def evidence(case: Path) -> dict[str, str]:
    return {
        "metadata": (case / "case.json").read_text(),
        "key": (case / "key.csv").read_text(),
        "answers": (case / "answers.csv").read_text(),
        "register": (case / "register.csv").read_text(),
        "origin": "simulated",
    }


@pytest.mark.parametrize(("case", "golden"), [(ESIC, "esic-stale"), (MHI, "mhi-clean")])
def test_http_replay_matches_cli_report(client, case: Path, golden: str) -> None:
    result = client.post("/api/v1/evaluate", json=evidence(case))
    assert result.status_code == 200
    assert result.headers["cache-control"] == "no-store"
    assert result.json() == json.loads((ROOT / f"contracts/examples/{golden}.json").read_text())


def test_corrected_snapshot_is_replayable() -> None:
    sample = ROOT / "benchmarks/demo"
    report = evaluate(
        load_case(ESIC),
        load_answers(ESIC / "answers.csv"),
        load_register(sample / "esic-corrected-register.csv"),
        origin="simulated",
    )
    assert json.loads(json.dumps(asdict(report))) == json.loads(
        (sample / "esic-corrected.json").read_text()
    )
    assert report.summary.fully_correct == 3


def test_http_rejects_invalid_inputs_without_leaking_rejected_content(client) -> None:
    bad = evidence(ESIC) | {"register": "private value"}
    invalid = client.post("/api/v1/evaluate", json=bad)
    assert invalid.status_code == 422
    assert invalid.json()["error"].startswith("register:")
    assert "private value" not in invalid.text
    assert client.post("/api/v1/evaluate", json={"path": "/tmp/register.csv"}).status_code == 400
    assert client.post("/api/v1/evaluate", data=bad).status_code == 415
    assert (
        client.post("/api/v1/evaluate", json=bad | {"register": "x" * 1048576}).status_code == 413
    )


def test_http_restricts_host_and_browser_origin(client) -> None:
    endpoint = "/api/v1/evaluate"
    assert (
        client.post(endpoint, json=evidence(ESIC), headers={"Host": "workspace.test"}).status_code
        == 400
    )
    assert (
        client.post(
            endpoint, json=evidence(ESIC), headers={"Origin": "https://workspace.test"}
        ).status_code
        == 403
    )
    assert (
        client.post(
            endpoint, json=evidence(ESIC), headers={"Origin": "http://127.0.0.1"}
        ).status_code
        == 200
    )
    assert client.get("/api/v1/evaluate").status_code == 405
