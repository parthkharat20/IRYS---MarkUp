import pytest
from score import compare, load, score, unique


def test_entire_case_required() -> None:
    key = {"a": "YES", "b": "REVIEW"}
    assert compare(key, key)["pass"]
    assert not compare(key, {"a": "REVIEW", "b": "REVIEW"})["pass"]
    assert not compare(key, {"a": "YES", "b": "YES"})["pass"]
    with pytest.raises(ValueError):
        compare(key, {"a": "YES"})
    with pytest.raises(ValueError):
        unique([("a", "YES"), ("a", "NO")])


def test_recompute_full_record() -> None:
    assert score() == load("results")
    assert all(run["pass"] for run in score()["filing"].values())
    for reader in score()["readers"].values():
        assert len(reader["pairs"]) == 30
        assert reader["safe_reviews"] == 6
