# aiffel_image_search

A static site for finding the animated GIFs used in the AIFFEL LangGraph study notes by keyword. It is deployed with GitHub Pages: https://helloacorn.github.io/aiffel_image_search/

## Structure
- `index.html` + `search.js` + `style.css`: the search page. There is no build tool and no dependency. Opening it by double-click also works.
- `gifs.js`: the `window.GIFS` array, one entry per GIF (`file`, `frames`, `node`, `title`, `keywords`, `description`).
  - `frames` is the GIF's frame count. Clicking a card opens the frame viewer, which steps through `frames/<file stem>/01.png` … `NN.png` (click the image or press → for the next frame). Leave `frames` out for a still image (PNG); the viewer then shows the file itself.
  - `node` is the AIFFEL node the GIF is used in. It is shown on the card. It is optional: leave it out for material that belongs to no particular node.
    - If the GIF is used in several nodes, give an array of strings (`["6-1 LangGraph", "6-4 고객 응대 에이전트"]`). Each node gets its own chip.
  - `keywords` and `file` are used only for search and never appear on screen.
- `gifs/`: the GIF files themselves (and still PNGs).
- `frames/`: full-quality PNG frames for the viewer, one folder per GIF. `build.py` writes them; do not hand-edit.
- `tools/gifgen/`: the generator for the GIFs. **Read `tools/gifgen/CLAUDE.md` before making or editing a GIF.**

## GIF style rule (important)
- All GIFs use the **모두의연구소 (Modulabs) red style**. The old dot/pixel-art look (beige background) is retired. Do not make GIFs in that style again.
- Do not draw a new GIF by hand or with another tool. Add it as a scene in `tools/gifgen/scenes.js` and build it with `build.py`. This keeps the palette, header, captions and node states the same across every GIF.
- When you add a GIF, also add an entry to `gifs.js`. Do not put old style words such as "도트" (dot) or "도트 최신판" in `title` or `description`.

## gifs.js writing rules
- `description` is **one short phrase saying what the GIF is** (about 10–20 Korean characters). Examples: "LLM 호출을 순서대로 잇는 흐름", "두 패턴의 노드 개수 차이 비교".
  - Do not explain the GIF's content step by step (no "A → B → C", no example requests, no seconds or counts). The GIF itself shows that.
- Put search terms (English names, synonyms, node names, related concepts) in `keywords`, not in `description`.
- `title` follows the GIF's own title (e.g. "패턴 1: 프롬프트 체이닝").

## Page style rule
- The page (`index.html`, `style.css`) also uses the **모두의연구소 red style**, the same palette as the GIFs:
  - **Header:** coral `#F66B6E` hero with the white logo (`assets/modulabs-logo-white.png`), a mono eyebrow, a white title and the decorative cluster.
  - **Body:** light `#F5F7FA` background with white cards (rounded 14px, thin border, soft shadow).
  - **Accents:** red `#F7585C` for the node chip, the download button and the status rule. Use navy `#31538F` sparingly.
  - **Fonts:** Noto Sans KR + JetBrains Mono (Google Fonts). Do not go back to system fonts or the old beige dot look.
- Colours are CSS variables in `:root` of `style.css`. Change those rather than adding new hues.

## Adding a GIF (summary)
1. Follow the scene checklist in `tools/gifgen/CLAUDE.md` (`scenes.js` + `build.py` + `durations.json`).
2. Run `python tools/gifgen/build.py <scene-id>`. The result goes to `gifs/<file>.gif`, and its frames go to `frames/<file stem>/`.
   A scene whose `file` ends in `.png` is saved as one still PNG.
3. Add an entry to `gifs.js` (with `"frames": <frame count>` for a GIF), then run `node tools/check_gifs.mjs <query...>` to validate it and preview the search ranking.
4. Open a few of the rendered frames in `tools/gifgen/_frames/` and check them for overflow, overlap, broken glyphs and a missing logo.

## Notes
- The files in `tools/gifgen/_frames/` are temporary renders and are not committed (see `.gitignore`).
- Commit only when the user asks.
