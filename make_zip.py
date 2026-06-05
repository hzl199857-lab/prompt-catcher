import json
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"


PACKAGE_FILES = [
    "manifest.json",
    "background.js",
    "content.js",
    "content.css",
    "options.html",
    "options.js",
    "options.css",
    "icons/icon16.png",
    "icons/icon48.png",
    "icons/icon128.png",
]


def create_zip() -> Path:
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    version = manifest.get("version", "dev")
    output = DIST / f"prompt-catcher-v{version}.zip"

    missing = [name for name in PACKAGE_FILES if not (ROOT / name).is_file()]
    if missing:
        raise FileNotFoundError("Missing package files: " + ", ".join(missing))

    DIST.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as zipf:
        for name in PACKAGE_FILES:
            zipf.write(ROOT / name, name)
            print(f"Added: {name}")

    return output


if __name__ == "__main__":
    package = create_zip()
    print(f"\nCreated: {package}")
