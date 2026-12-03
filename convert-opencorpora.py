#!/usr/bin/env python3
"""Convert OpenCorpora XML dictionary to data/dictionary.json.
Usage: python scripts/convert-opencorpora.py /path/to/dict.opcorpora.xml
"""
import sys, xml.etree.ElementTree as ET, json, re
from collections import defaultdict
from pathlib import Path
if len(sys.argv) < 2:
    raise SystemExit("Укажите путь к XML: python scripts/convert-opencorpora.py dict.opcorpora.xml")
src=Path(sys.argv[1]); out=Path("data/dictionary.json")
words=defaultdict(set); word_re=re.compile(r"^[а-яё]+$",re.I)
tree=ET.parse(src); root=tree.getroot()
for lemma in root.findall(".//lemma"):
    l=lemma.find("l")
    if l is None: continue
    word=(l.attrib.get("t") or "").lower().replace("ё","ё").strip()
    tags={g.attrib.get("v") for g in l.findall("g")}
    if "NOUN" not in tags or not word_re.fullmatch(word): continue
    # Keep common lexical nouns; exclude proper-name and organization/geographic tags.
    if tags.intersection({"Name","Surn","Patr","Geox","Orgn","Abbr"}): continue
    # Exclude words with no singular form (plural-only nouns).
    has_singular=any("sing" in {g.attrib.get("v") for g in f.findall("g")} for f in lemma.findall("f"))
    if not has_singular: continue
    words[word[0]].add(word)
data={k:sorted(v) for k,v in sorted(words.items())}
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding="utf-8")
total=sum(map(len,data.values()))
print(f"Готово: {out}, слов: {total}")
for k,v in data.items(): print(f"{k}: {len(v)}")
