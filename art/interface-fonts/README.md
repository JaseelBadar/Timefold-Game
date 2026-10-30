# Interface typography sources

Downloaded from the official Google Fonts repository on 28 October 2026:

- [Alegreya regular variable source](https://github.com/google/fonts/blob/main/ofl/alegreya/Alegreya%5Bwght%5D.ttf)
- [Alegreya italic variable source](https://github.com/google/fonts/blob/main/ofl/alegreya/Alegreya-Italic%5Bwght%5D.ttf)
- [Barlow Condensed Medium source](https://github.com/google/fonts/blob/main/ofl/barlowcondensed/BarlowCondensed-Medium.ttf)

Both families are distributed under SIL Open Font License 1.1. The complete notices are preserved in `public/proof/fonts/OFL-Alegreya.txt` and `public/proof/fonts/OFL-Barlow.txt`.

`python scripts/pack-proof-fonts.py` pins Alegreya to regular weight, subsets Latin and punctuation, and writes WOFF2 copies into `public/proof/fonts`. The three webfonts total 69,636 bytes. The original TTF files stay here as production sources and are not served to players.

Typography direction: Alegreya's calligraphic construction for notes, titles and voice; Barlow Condensed Medium for engraved instrument numerals, switches and object labels. The split-baseline TIMEFOLD wordmark is ordinary accessible text styled in CSS. All text remains selectable and localizable.

The 30 October revision adds [Cinzel's variable source](https://github.com/google/fonts/blob/main/ofl/cinzel/Cinzel%5Bwght%5D.ttf) for the opening and entry headings, downloaded from the official Google Fonts repository. Copyright 2020 The Cinzel Project Authors; SIL OFL 1.1 notice in `public/proof/fonts/OFL-Cinzel.txt`. The local WOFF2 is 47,816 bytes, converted with fontTools (`TTFont.flavor = 'woff2'`). Its original TTF is retained here. Existing Alegreya and Barlow files are unchanged.
