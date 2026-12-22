"""Read-only comparison with the saved edition archives and HelloAO verse list."""

import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile

source = Path(sys.argv[1])
assets = Path(__file__).resolve().parents[2] / 'app' / 'assets'
bible = assets / 'bible'
manifest = json.loads((bible / 'manifest.json').read_text())
chapters = {book['id']: book['chapters'] for book in manifest['books']}
assert len(chapters) == 66 and sum(chapters.values()) == 1189


def unique(pairs):
    result = dict(pairs)
    assert len(pairs) == len(result), "Duplicate JSON key"
    return result


for code, total in [('KJV', 31102), ('WEB', 31098)]:
    meta = manifest['editions'][code]
    with ZipFile(source / (code.lower() + '.zip')) as archive:
        raw = archive.read(meta['edition'] + '_vpl.txt')
    assert hashlib.sha256(raw).hexdigest() == meta['sha256']
    rows = {}
    for path in (bible / code).glob('*.json'):
        book = json.loads(path.read_text(), object_pairs_hook=unique)
        assert set(map(int, book)) == set(range(1, chapters[path.stem] + 1))
        for chapter, verses in book.items():
            assert verses
            for number, text in verses.items():
                rows[f'{path.stem} {chapter}:{number}'] = text
    assert len(rows) == total == meta['verses']
    omitted = []
    for line in raw.decode('utf-8-sig').splitlines():
        book, verse, text = line.split(' ', 2)
        ref = book + ' ' + verse
        if text:
            assert rows.pop(ref) == text, ref
        else:
            omitted.append(ref)
    assert omitted == meta['omitted'] and not rows
    print(code, total, 'exact verse matches and', len(omitted), 'blank source rows')

dataset = json.loads((source / 'references.json').read_text())
references = {
    f"Psalm {v['chapter']}:{v['verse']}" + (f"–{v['endVerse']}" if 'endVerse' in v else '')
    for v in dataset['verses'] if v['book'] == 'PSA'
}
plan = json.loads((assets / 'plan.json').read_text())
passages = {day['passage'] for day in plan['days']}
assert len(passages) == 7 and passages <= references
assert plan['notice'].strip() == (bible / 'HelloAO-LICENSE.txt').read_text().strip()
print('Seven distinct reference ranges and matching bundled notice')
