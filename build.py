"""Builds each single-file deck from src/engine.html + src/decks/*.json.

Usage: python3 build.py
Each deck JSON names its output file ("file") and page title ("title").
"""
import glob
import json
import os

ROOT = os.path.dirname(os.path.abspath(__file__))


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding="utf-8") as f:
        return f.read()


engine = read("src", "engine.html")
drawings = "\n".join(
    '<template id="drawing-%s">%s</template>'
    % (os.path.splitext(os.path.basename(p))[0], read(p).strip())
    for p in sorted(glob.glob(os.path.join(ROOT, "src", "drawings", "*.svg")))
)

for path in sorted(glob.glob(os.path.join(ROOT, "src", "decks", "*.json"))):
    deck = json.loads(read(path))
    out_name = deck.pop("file")
    title = deck.pop("title")
    # "<" is escaped so slide text can never close the <script> block early.
    data = json.dumps(deck, indent=1, ensure_ascii=False).replace("<", "\\u003c")
    html = (engine.replace("%%TITLE%%", title)
                  .replace("%%DRAWINGS%%", drawings)
                  .replace("%%DATA%%", data))
    with open(os.path.join(ROOT, out_name), "w", encoding="utf-8") as f:
        f.write(html)
    print("built", out_name, "(%d slides)" % len(deck["slides"]))
