# gifgen: the GIF generator in 모두의연구소 red style

Every GIF in this repo is made with this tool, in this style. Do not go back to the old dot/pixel-art look (beige background, pixel font). Build new GIFs on the same primitives and rules described here, not with a fresh look.

## How it works
- `gen.html#<scene>/<frame>` draws one frame. It loads the fonts first and then draws again, so the text metrics are right.
- `scenes.js`: the shared primitives plus the `SCENES` definitions (frames and `draw()`).
- `scenes/<id>.js` + `scenes/<id>.json`: a scene kept in its own file (the preferred way for new scenes). `gen.html` loads `scenes/<id>.js` when `scenes.js` does not define the id, and `build.py` reads `scenes/<id>.json` (`file`, `w`, `h`, `frames`, optional `durations`; an `entry` key holding the `gifs.js` item is allowed and ignored). Several scenes can then be added at once without editing the shared files. Name scene-local helpers with an `<id>_` prefix, because every scene file shares the page's global scope.
- `build.py`: takes a headless Chrome screenshot of each frame, then assembles the GIF with Pillow (255 colours, no dither, loop).
- `durations.json`: delay in ms for each frame, keyed by GIF filename.
- `assets/modulabs-logo-red.png`: the logo pre-tinted red. CSS `mask-image` does not work on `file://`, so the page uses `<img>`.
- Run it with `python tools/gifgen/build.py [scene...]`. With no arguments it builds every scene. Add `--frames-only` to render PNGs only, or `--out DIR` to change the output folder.
- It needs Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`), `pip install pillow`, and an internet connection to load Google Fonts.

## Style rules (do not change)
**Palette:** use only these colours. Add no other hues (green, purple, yellow and so on).

| Use | Colour |
|---|---|
| Accent: running, current arrow, emphasized text, rule, progress bar | red `#F7585C` |
| Evaluator, Send worker, sub-agent nodes (solid) | soft coral `#F98386` |
| LLM nodes | pink `#FDE3E4` / border `#F3AEB0` |
| Code and search nodes | pale navy `#E9EEF7` / border `#A9BBDA` (marker navy `#31538F`) |
| Done Out/END, done progress bars, arrived results | navy `#31538F` |
| In, Out, request text, placeholder nodes | white / border `#CFD3DA` |
| Text | ink `#333333`, ink2 `#5b5b62`, muted `#9a9aa0` |

**Fonts:** Noto Sans KR for body text and Korean, Archivo for Latin display words (Aggregator, State), JetBrains Mono for labels, counters and key names.

**Frame layout** (width 1200, height is set per scene):
- y 0–110: header. It is drawn automatically by `renderFrame()`: rule (red 170px + gray), red mono eyebrow `AIFFEL · <node>`, title (`<b>패턴 N</b> · name`, where the `<b>` part shows in red), logo and legend at the top right. Keep diagram content out of this band.
- Diagram band: from y≈120 to `h-90`. Center the diagram horizontally and use the width.
- `h-78`: the caption card (white card, red stripe on the left, counter `n/N`, and `END` on the last frame). There is no progress bar along the bottom edge (it was removed on purpose; do not add it back).

**Node states** (`node({st})`):
- `n`: normal.
- `act`: running (red 3px border + red glow).
- `ghost`: not yet run or visited (white).
- `dim`: branch not chosen (faded).
- `done`: finished Out/END (solid navy).
- For a placeholder such as "the 1 worker drawn in the graph", use `ph:1` (dashed outline).

**Edges** (`edge({st})`):
- `hot`: the transition happening in this frame (thick red).
- `on`: already used (dark gray).
- `idle`: not used (light gray).
- `dim`: faded.
- Draw conditional and dynamic branches (routing, Send, loops) with `dash:1`.
- Use `edges([...])` so that `hot` is always drawn on top.

**Progress bars:** `bar:{n, k, mode:'run'|'done', label}`. Running segments are red, finished ones navy. `label` takes `'57%'` while running and the time taken, such as `'4초'`, once done.

**Badges:** `badge(x, y, text, style)` where style is:
- `fail`: red.
- `pass`: navy.
- `warn`: pink, for things like missed items.
- `sub`: coral, for the sub-agent label.

**Captions:** one short sentence. Wrap only the key word in `<span class="k">` to make it red; do not highlight more than that.

**Storytelling:** one frame shows one change. A typical sequence is:
1. Overall structure (all `idle`).
2. The request comes in.
3. Each step moves `hot` → `on`.
4. The result (`done`).
5. A summary frame (`n:'끝'`).

## Checklist for adding a scene
1. In `scenes.js`, add `SCENES.<id> = { file, w, h, eb, title, legend, frames, draw(F, i) }`.
   - `legend` is `[[kind, label], ...]`, where kind is one of `llm`, `code`, `eval`, `worker`, `sub`, `io`.
   - Each frame needs at least `{ n:'1/6', cap:'...' }`. The last frame uses `n:'끝'`.
   - Inside `draw`, use only `node`, `edge(s)`, `bar`, `badge` and `txt`. Do not hard-code new colours; use `C.*` and `KIND`.
2. Add the line `"<id>": ("<file>.gif", (w, h), frame count)` to `SCENES` in `build.py`. The frame count must equal `frames.length`.
3. To control timing, add `"<file>.gif": {"durations": [...]}` to `durations.json`. Leave it out to get the defaults (1500 ms per frame, 3000 ms on the last).
4. Run `python tools/gifgen/build.py <id> --frames-only`, open the riskiest frames in `_frames/<id>_NN.png` (first, densest, last), and check them for overflow, overlap, broken glyphs, a missing logo, and text that collides with the header or caption band.
5. Once they look right, run `python tools/gifgen/build.py <id>` to write `gifs/<file>.gif`, then add the entry to the root `gifs.js`. Keep its `description` to one short phrase saying what the GIF is, and put search terms in `keywords` (see the root `CLAUDE.md`).

## Existing scenes (examples to follow)
| id | file | what to learn from it |
|---|---|---|
| `p1` | pattern1_min.gif | a linear chain, progress bars |
| `p2` | pattern2_min.gif | branching (`dash`) + `dim` |
| `p3` | pattern3_parallel.gif | parallel timing, Aggregator arrival squares, sub-agent group |
| `p4` | pattern4_min.gif | dynamic Send workers, placeholder (`ph`) |
| `p5` | pattern5_min.gif | a loop edge, FAIL/PASS badges |
| `ovp` | orchestrator_vs_parallel_dot.gif | a two-panel comparison |
| `rag` | rag-state_edit.gif | cumulative visited state + State table highlights |
