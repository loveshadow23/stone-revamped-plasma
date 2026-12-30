#!/usr/bin/env bash
set -euo pipefail

if (($#)); then
    echo "Usage: $0" >&2
    echo "Builds ../Stone-VERSION.tar.gz from this source directory." >&2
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
            contents/konsole/StoneImage.colorscheme \
            contents/konsole/stone-wallpaper-dim.jpg; do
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
archive="../Stone-$version.tar.gz"
tar --owner=0 --group=0 --numeric-owner -czf "$archive" -C "$stage" "$id"
echo "Built $archive"
