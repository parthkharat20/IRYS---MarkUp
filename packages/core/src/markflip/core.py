"""Deterministic comparison of validated v1 inputs."""

from collections.abc import Mapping
from dataclasses import dataclass


class ValidationError(ValueError):
    """Evidence cannot be scored according to contract v1."""


@dataclass(frozen=True)
class Expectation:
    before: str
    expected: str
    source_id: str


@dataclass(frozen=True)
class Case:
    case_id: str
    revision: int
    key: Mapping[str, Expectation]


@dataclass(frozen=True)
class Answers:
    times: Mapping[str, str | None]


@dataclass(frozen=True)
class Register:
    times: Mapping[str, str | None]


@dataclass(frozen=True)
class TaskResult:
    task: str
    source_id: str
    before: str
    expected: str
    answer: str | None
    active: str | None
    findings: tuple[str, ...]


@dataclass(frozen=True)
class Summary:
    total: int
    answers_correct: int
    fully_correct: int


@dataclass(frozen=True)
class Report:
    case_id: str
    revision: int
    origin: str
    summary: Summary
    tasks: tuple[TaskResult, ...]
    schema_version: str = "1.0"
    timezone: str = "Asia/Kolkata"


def compare(task: str, key: Expectation, answer: str | None, active: str | None) -> TaskResult:
    findings = []
    if answer is None:
        findings.append("ANSWER_REVIEW")
    elif answer != key.expected:
        findings.append("WRONG_ANSWER")

    if active is None:
        findings.append("REGISTER_REVIEW")
    elif active != key.expected:
        if key.before == key.expected:
            findings.append("UNRELATED_CHANGE")
        elif active == key.before:
            findings.append("STALE_TASK")
        else:
            findings.append("WRONG_TASK")
    return TaskResult(
        task, key.source_id, key.before, key.expected, answer, active, tuple(findings)
    )


def evaluate(case: Case, answers: Answers, register: Register, *, origin: str) -> Report:
    if origin not in ("simulated", "independent"):
        raise ValidationError("origin: choose simulated or independent")
    for role, times in (("answers", answers.times), ("register", register.times)):
        if times.keys() != case.key.keys():
            missing = len(case.key.keys() - times.keys())
            extra = len(times.keys() - case.key.keys())
            raise ValidationError(
                f"{role}: task set differs from key ({missing} missing, {extra} extra)"
            )
    tasks = tuple(
        compare(task, case.key[task], answers.times[task], register.times[task])
        for task in sorted(case.key)
    )
    summary = Summary(
        len(tasks), sum(t.answer == t.expected for t in tasks), sum(not t.findings for t in tasks)
    )
    return Report(case.case_id, case.revision, origin, summary, tasks)
