"""Package the built inspector and an existing SDK wheel for static download."""

import argparse
import hashlib
import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "apps/web/probe/dist"
EXTENSION = ROOT / "apps/extension"
EXCLUDED = {
    "markflip-extension.zip",
    "markflip-sdk.whl",
    "markflip-replay.zip",
    "walkthrough.mp4",
    "hosted-walkthrough.webm",
    "markflip-demo.mp4",
}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--wheel", type=Path, required=True)
    args = parser.parse_args()
    if not (WEB / "index.html").is_file():
        parser.error("Build the PDF inspector first")
    if not args.wheel.is_file() or not args.wheel.name.endswith("-py3-none-any.whl"):
        parser.error("Supply a built Python SDK wheel")
    manifest = json.loads((EXTENSION / "manifest.json").read_text())
    if manifest.get("permissions") or manifest.get("host_permissions"):
        parser.error("The extension should not request browser permissions")

    archive_path = WEB / "markflip-extension.zip"
    with zipfile.ZipFile(archive_path, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(WEB.rglob("*")):
            if path.is_file() and path.name not in EXCLUDED and not path.name.endswith(".whl"):
                archive.write(path, "markflip-extension/" + path.relative_to(WEB).as_posix())
        for name in ("manifest.json", "background.js", "popup.html", "popup.css", "popup.js"):
            archive.write(EXTENSION / name, "markflip-extension/" + name)

    wheel = WEB / args.wheel.name
    shutil.copyfile(args.wheel, wheel)
    for path in (archive_path, wheel):
        print(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}")


if __name__ == "__main__":
    main()
