"""Builds the one-file, works-offline version: 2BAC-English-Diagnostic-Test.html
Usage: python3 build-single.py"""
import os

here = os.path.dirname(os.path.abspath(__file__))
read = lambda n: open(os.path.join(here, n), encoding="utf-8").read()

html = read("index.html")
js = "\n".join(read(n) for n in ("items.js", "print.js", "app.js"))
assert "</script" not in js.lower()
html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + read("styles.css") + "\n</style>")
html = html.replace('<script src="items.js"></script>\n<script src="print.js"></script>\n<script src="app.js"></script>', "<script>\n" + js + "\n</script>")
assert 'src="' not in html and 'href="styles' not in html
with open(os.path.join(here, "2BAC-English-Diagnostic-Test.html"), "w", encoding="utf-8") as f:
    f.write(html)
print("built", len(html) // 1024, "KB")
