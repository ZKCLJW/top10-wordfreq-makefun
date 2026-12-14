# Fastest Top-10 Word Frequency Sprint in Node

An entry for the make.fun competition **Fastest Top-10 Word Frequency Sprint in Node** (`u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636`): a Node 22 program that writes the ten most frequent lowercase words of a text, with their counts.

## The program

`main.ts` reads the one text file in `/input` and writes `<word> <count>` lines to the matching file in `/output`, most frequent first, ties in lexicographic byte order. It makes a single pass over the raw bytes: letter runs are hashed while they are scanned and counted in an open-addressing table keyed by each word's offset in the input, so no string is allocated per occurrence. A table slot only counts as the same word after a full byte-for-byte comparison, so crafted hash collisions, very long words and counts past 65,535 are all handled exactly. All four public examples match their references byte for byte, and randomized texts match a reference counter. Node standard library only; no network; deterministic.

## License

MIT

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/ZKCLJW/top10-wordfreq-makefun/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/ZKCLJW/top10-wordfreq-makefun/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
