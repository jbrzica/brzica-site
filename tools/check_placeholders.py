#!/usr/bin/env python3
"""Ispisuje sve sto jos treba upisati prije objave.   python3 tools/check_placeholders.py"""
import os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bad = 0
for d, _, fs in os.walk(root):
    for f in sorted(fs):
        if f.endswith((".html", ".xml", ".txt")):
            p = os.path.join(d, f); t = open(p, encoding="utf-8").read()
            found = {}
            for pat in (r"\[UPISATI[^\]]*\]", r"YOURDOMAIN\.com", r"OPISI-SLIKU", r'name="access_key" value=""'):
                for m in re.finditer(pat, t):
                    found[m.group(0)] = found.get(m.group(0), 0) + 1
            for k, n in found.items():
                bad += 1; print("%s: %s (x%d)" % (os.path.relpath(p, root), k, n))
print("\nGOTOVO, nema ostataka." if not bad else "\nJos za urediti: %d mjesta." % bad)
