"""Validate rendered page identity and image references before publication."""
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit


def validate(root):
    def load(name):
        return json.loads((root / name).read_text(encoding="utf-8"))

    status = load("status.json")
    snapshot = load("snapshot.json")
    cards = snapshot["data"]["cards"]
    index = load("garden/static/contentIndex.json")
    ids = {card["id"] for card in cards}
    home = [card["id"] for card in cards if card["title"] == "About"]
    if len(home) != 1 or not ids or len(ids) != len(cards) or len(ids) != status["cards"]:
        raise ValueError("Missing homepage or incomplete published snapshot")
    if status["updatedAt"] != snapshot["updatedAt"]:
        raise ValueError("Inconsistent snapshot date")
    if "index" not in index or len(index) != len(ids):
        raise ValueError("Missing or extra pages in Quartz output")
    rendered = {home[0] if slug == "index" else slug.split("/")[-1] for slug in index}
    if rendered != ids:
        raise ValueError("Quartz slug mismatch")
    rendered_assets = set()
    for slug in index:
        page = root / "garden" / (slug + ".html")
        if not page.is_file() or not page.stat().st_size:
            raise ValueError("Missing rendered page")
        for src in re.findall(r'<img\b[^>]*?\bsrc="([^"]+)"', page.read_text(encoding="utf-8")):
            if "blog/assets/" in src:
                asset_path = urlsplit(src).path
                if not asset_path.startswith("/blog/assets/"):
                    raise ValueError("Quartz rewrote a shared picture under the wrong path")
                rendered_assets.add(asset_path)
    expected_assets = set()
    for card in cards:
        for image in re.findall(r'/blog/assets/([a-f0-9]{64}\.[a-z0-9]+)', card["content"]):
            expected_assets.add("/blog/assets/" + image)
            if not (root.parent.parent / "assets" / image).is_file():
                raise ValueError("Missing cached image")
    if not expected_assets.issubset(rendered_assets):
        raise ValueError("Quartz omitted a shared picture")
    print(f"Verified {len(ids)} matching pages before switch")


if __name__ == "__main__":
    validate(Path(sys.argv[1]))
