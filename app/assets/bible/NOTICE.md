# Scripture sources

Downloaded the verse-per-line archives from eBible.org on 2026-12-21. Both editions contain 66 books and 1,189 chapters. See [manifest](manifest.json) for archive links, text file SHA-256 digests and blank references. Run `python3 scripts/prepare-bible.py /path/to/archives` from app with archives named kjv.zip and web.zip. Each book file maps chapter number to verse number to exact text. Empty source verses have no text to show. No fallback text is added.

- [King James Version](https://ebible.org/details.php?id=engkjv) from CrossWire Bible Society and eBible.org, 1769 text, eng-kjv2006. Public domain per source. The publisher identifies special UK Crown rights. Confirm permission for any UK distribution before release. [Publisher notice](https://ebible.org/eng-kjv2006/copyright.htm).
- [World English Bible Updated](https://ebible.org/details.php?id=engwebp), engwebp, public domain. World English Bible is a trademark of eBible.org. Wording is unchanged. [Publisher notice](https://ebible.org/engwebp/copyright.htm).
- Seven references selected from [AO Lab's verse list](https://bible.helloao.org/docs/reference/datasets/), under the [MIT license](HelloAO-LICENSE.txt). Reflection questions and prayer points come from [the M1 design](../../../docs/design/VOICE.md).
