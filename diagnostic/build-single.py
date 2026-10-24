"""Builds ONE offline file (English-Diagnostic.html) from index.html + css + js.
Usage: python3 build-single.py
For listening audio, keep an /audio folder next to the file (audio/ted.mp3); otherwise TED's player is used."""
import os, re

here = os.path.dirname(os.path.abspath(__file__))
read = lambda p: open(os.path.join(here, p), encoding="utf-8").read()

html = read("index.html")
html = re.sub(r'<link rel="(manifest|icon)"[^>]*>\n?', "", html)
html = html.replace('<link rel="stylesheet" href="css/app.css">', "<style>\n" + read("css/app.css") + "\n</style>")
scripts = ["bank", "engine", "store", "auth", "test", "report", "main"]
js = "\n".join(read("js/%s.js" % n) for n in scripts)
assert "</script" not in js.lower()
html = re.sub(r'(<script src="js/[a-z]+\.js"></script>\n?)+', lambda m: "<script>\n" + js + "\n</script>\n", html)
assert 'src="js/' not in html and 'href="css/' not in html
out = os.path.join(here, "English-Diagnostic.html")
open(out, "w", encoding="utf-8").write(html)
print("built English-Diagnostic.html", len(html) // 1024, "KB")
