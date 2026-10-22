#!/usr/bin/env python3
"""Zamjenjuje https://YOURDOMAIN.com pravom domenom u svim datotekama.

    python3 tools/set_domain.py https://romanbrzica.com
"""
import os, sys
if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit(__doc__)
new = sys.argv[1].rstrip("/")
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
n = 0
for d, _, fs in os.walk(root):
    for f in fs:
        if f.endswith((".html", ".xml", ".txt", ".md")):
            p = os.path.join(d, f)
            t = open(p, encoding="utf-8").read()
            if "https://YOURDOMAIN.com" in t:
                open(p, "w", encoding="utf-8").write(t.replace("https://YOURDOMAIN.com", new)); n += 1
print("Zamijenjeno u %d datoteka." % n)
