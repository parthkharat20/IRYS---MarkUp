# Local development

## Phase 0 · macOS

Extract the archive on your Desktop. It already has a single top-level IRYS folder. If that folder exists, compare the contents before merging to avoid overwriting local work. To extract missing files from a ZIP saved in Downloads without replacing existing files, use

```sh
unzip -n "$HOME/Downloads/IRYS.zip" -d "$HOME/Desktop"
cd "$HOME/Desktop/IRYS"
python3 --version
python3 scripts/check_foundation.py
```

If Finder already extracted the archive, move the complete folder to the Desktop and start with the second command. The check works from the extracted directory, even without Git. It requires Python 3.9+ with the standard library. Prefer Python 3.12 for the project. With Make available, `make check` is equivalent.

## Local Git

The archive intentionally excludes Git history, remotes and IDE state. If this folder is a new stand-alone project and Git is installed, first check `git rev-parse --show-toplevel`. Only initialise when it reports that there is no repository and this is the intended root.

```sh
git init -b main
git status --short
```

Open the root in your editor so the agent sees [AGENTS.md](../AGENTS.md) and [NEXT.md](../NEXT.md). No extensions are mandatory. A local Git repository does not publish anything.

## Toolchain by milestone

| When | Tooling | Boundary |
|---|---|---|
| Foundation | Python standard library, optional Git and Make | No installation step or keys |
| MF-01 | Python 3.12, uv, pytest, Ruff, mypy | Core, tests and CLI. Root TOML provides settings. |
| MF-03 | Isolated consumer and build environment | Package install and reproducible examples |
| Browser app | Node 24 with npm, React, TypeScript, Tailwind, Playwright | Web viewer and end-to-end tests |
| Local transport | FastAPI and Uvicorn | Loopback file replay |

The version files select runtime families. The root project defines one Python distribution under `packages/core/src`. Development dependencies are locked in `uv.lock`. Install with `uv sync --locked --python 3.12`. Run tests through the same environment. Install the local transport with `uv sync --locked --group app --python 3.12`. Use `npm ci` with the web lockfile in `apps/web`. Avoid two package managers for one environment.

## Configuration

[.env.example](../.env.example) documents planned safe defaults. There is no runtime consuming environment values yet. Leave it alone in Phase 0. When an adapter needs local settings, copy to a new ignored `.env` only if there is no existing local configuration. Require explicit opt-in before network or sandbox writes. Keep credentials out of frontend variables.

Local run records belong in `.local/runs/<run-id>/`. Keep snapshots, raw captures and the reviewed key separate. Do not save secrets in editor settings or run notes. See [security](../SECURITY.md).

## Troubleshooting

- Missing `python3` or Python older than 3.9 — install a Python 3.12 interpreter for your OS, then retry using that executable.
- Link or fixture failure — check the archive root and filename case. Verify the original before replacing a file. Do not regenerate checksums just to silence a failure.
- Existing folder with conflicting files — extract into a separate directory and compare. The ZIP does not delete pre-existing content.
- Green foundation check — the repository is structurally consistent. Product tests begin with MF-01.
