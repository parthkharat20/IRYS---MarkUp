"""Local integration checks and negative controls for the recorded exports."""

import json
from pathlib import Path

import pytest

from .destination import Workspace
from .replay import LAB, register, replay
from .source import sources


@pytest.mark.parametrize(("name", "changed"), [("always-edit", 3), ("skip-unchanged", 0)])
def test_recorded_destinations(name: str, changed: int) -> None:
    data = json.loads((LAB / f"{name}.json").read_bytes())
    assert replay(data) == {
        "fully_correct": {"fresh": 3, "original": 3, "update": 3, "repeat": 3},
        "total_per_step": 3,
        "changed_on_repeat": changed,
    }
    # Deliberately substitute a pre-update observation. The importer still reports the new dates.
    data["stages"]["update"].update(
        {key: data["stages"]["original"][key] for key in ("native", "export")}
    )
    assert replay(data)["fully_correct"]["update"] == 0


def test_disagreeing_export_or_replaced_record_is_invalid() -> None:
    data = json.loads((LAB / "skip-unchanged.json").read_bytes())
    stage = data["stages"]["repeat"]
    stage["native"][0]["uid_sha256"] = "0" * 64
    with pytest.raises(ValueError, match="identity changed"):
        replay(data)
    stage["export"][0]["due"] += 60
    with pytest.raises(ValueError, match="must agree"):
        register(stage)
    stage["native"].append(stage["native"][0])
    with pytest.raises(ValueError, match="duplicate"):
        register(stage)


def test_local_store(tmp_path: Path) -> None:
    store = Workspace(tmp_path / "workspace")
    values = {"filing": "2027-01-01 00:04"}
    store.deliver(values, True)
    first = store.export()
    assert register(first) == values
    store.deliver(values, True)
    assert store.export()["native"] == first["native"]
    store.deliver({"filing": "2027-01-02 00:04"}, True)
    updated = store.export()
    assert register(updated) == {"filing": "2027-01-02 00:04"}
    assert updated["native"][0]["uid_sha256"] == first["native"][0]["uid_sha256"]
    with pytest.raises(FileExistsError):
        Workspace(tmp_path / "workspace")
    with pytest.raises(ValueError, match="wildcard"):
        Workspace(tmp_path / "*")


def test_unknown_pdf_never_reaches_parser(tmp_path: Path) -> None:
    (tmp_path / "notice.pdf").write_bytes(b"wrong")
    with pytest.raises(ValueError, match="revision"):
        sources(tmp_path)
