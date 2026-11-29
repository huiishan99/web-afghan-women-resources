"""Build the local Chinese webfont from the generated Chinese pages."""

import argparse
from html.parser import HTMLParser
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


class PageText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.characters = set()

    def handle_data(self, text):
        self.characters.update(char for char in text if ord(char) >= 0x2E80)

    def handle_starttag(self, tag, attributes):
        for name, value in attributes:
            if name in {"alt", "aria-label", "placeholder", "data-format"} and value:
                self.handle_data(value)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Upstream Noto Sans SC variable TTF")
    args = parser.parse_args()

    docs = Path(__file__).resolve().parents[1] / "docs"
    pages = sorted((docs / "zh").rglob("index.html"))
    if not pages:
        parser.error("Run node scripts/build.mjs first")
    text = PageText()
    for page in pages:
        text.feed(page.read_text(encoding="utf-8"))
    text.close()

    options = subset.Options(name_IDs=["*"], name_languages=["*"])
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text="".join(sorted(text.characters)))
    with TTFont(args.source, recalcTimestamp=False) as font:
        subsetter.subset(font)
        font.flavor = "woff2"
        font.save(docs / "assets" / "fonts" / "noto-sans-sc.woff2")


if __name__ == "__main__":
    main()
