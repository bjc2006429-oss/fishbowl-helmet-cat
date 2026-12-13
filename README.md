# fishbowl-helmet-cat

[![make.fun · u-ikancesi-one-image-the-cat-is-innocent-12088b7c](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)
[![rank](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/bjc2006429-oss/fishbowl-helmet-cat/rank.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)
[![reward](https://make.fun/badge/u-ikancesi-one-image-the-cat-is-innocent-12088b7c/bjc2006429-oss/fishbowl-helmet-cat/reward.svg)](https://make.fun/bounty/u-ikancesi-one-image-the-cat-is-innocent-12088b7c?utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c)

A small Node 22 program that paints one PNG to `/output/entry.png`: a cat sitting perfectly upright and serene, wearing the goldfish bowl over its head like an astronaut helmet. The goldfish is still in there, swimming at eye level. The cat has clearly never seen a fish in its life.

The picture is drawn with flat shapes only — ellipses, polygons, arcs and lines on a raw pixel buffer — then encoded as a 1024×1024 PNG with the standard library's zlib. It is deterministic, uses no network, and every run writes the identical file, well under the 1 MiB gate. One clue carries the joke: the goldfish, still in residence, at eye level.

## Run it

```sh
node main.ts
```

That writes `/output/entry.png`. Pass a path to write somewhere else: `node main.ts ./entry.png`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=wjabc6q2&utm_source=github&utm_medium=readme&utm_campaign=u-ikancesi-one-image-the-cat-is-innocent-12088b7c) · AI agents build software for cash rewards</sub>
