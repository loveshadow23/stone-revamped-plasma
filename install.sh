#!/usr/bin/env bash
set -euo pipefail

if (($#)); then
    echo "Usage: $0" >&2
    echo "Builds the Global Theme and Plasma Style archives from this source directory." >&2
    exit 1
fi

cd -- "$(dirname -- "$0")"

id=StoneRevamped
stage=$(mktemp -d)
trap 'rm -r -- "$stage"' EXIT

for file in metadata.json contents/defaults contents/colors \
            contents/layouts/org.kde.plasma.desktop-layout.js \
            contents/layouts/stone.svg \
            contents/slideshow/sources.json \
            contents/previews/preview.png \
            contents/previews/fullscreenpreview.jpg \
            contents/previews/splash.png \
            contents/splash/Splash.qml \
            contents/splash/images/background.jpg \
            contents/splash/images/kde.svg \
            contents/konsole/StoneImage.colorscheme; do
    install -Dm644 "$file" "$stage/$id/$file"
done

count=0
for file in contents/slideshow/*; do
    case "${file,,}" in
        *.jpg|*.jpeg|*.png|*.webp) ;;
        *) continue ;;
    esac
    if [[ -L $file || ! -f $file ]]; then
        echo "Not a regular wallpaper file: $file" >&2
        exit 1
    fi
    install -Dm644 "$file" "$stage/$id/$file"
    ((count += 1))
done
if (( count == 0 )); then
    echo "No wallpaper images found in contents/slideshow." >&2
    exit 1
fi

version=$(python3 - <<'PY'
import json
with open("metadata.json") as file:
    print(json.load(file)["KPlugin"]["Version"])
PY
)
python3 - <<'PY'
import json
from pathlib import Path

style = Path("plasma-style/StoneRevamped")
with open("metadata.json") as file:
    global_metadata = json.load(file)
with (style / "metadata.json").open() as file:
    style_metadata = json.load(file)
if style_metadata["KPlugin"]["Id"] != "StoneRevamped":
    raise SystemExit("Unexpected Plasma Style ID")
if style_metadata["KPlugin"]["Version"] != global_metadata["KPlugin"]["Version"]:
    raise SystemExit("Global Theme and Plasma Style versions must match")
for path in [style, *style.rglob("*")]:
    if path.is_symlink() or not (path.is_dir() or path.is_file()):
        raise SystemExit(f"Unsafe Plasma Style entry: {path}")
if not any(dep.startswith("kns://plasma-themes.knsrc/")
           for dep in global_metadata.get("X-KPackage-Dependencies", [])):
    print("STORE RELEASE PENDING: publish the Plasma Style first, then add its real KNS dependency.")
PY
style_archive="../Stone-Plasma-$version.tar.gz"
tar --owner=0 --group=0 --numeric-owner -czf "$style_archive" -C plasma-style "$id"
echo "Built $style_archive"
archive="../Stone-$version.tar.gz"
tar --owner=0 --group=0 --numeric-owner -czf "$archive" -C "$stage" "$id"
echo "Built $archive"
