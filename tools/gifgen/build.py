"""Render every frame of gen.html with headless Chrome and assemble the GIFs.

usage: python build.py [scene ...] [--out DIR] [--frames-only]
  scenes: p1 p2 p3 p4 p5 ovp rag expo (default: all)
  A scene whose file ends in .png is saved as one still PNG instead of a GIF.
  Every GIF scene also writes its frames to frames/<gif stem>/NN.png for the site's frame viewer
  (this happens with --frames-only too, so you can refresh the viewer frames without touching the GIF).
Frame timings come from durations.json (per-frame delays in ms); a GIF missing there
gets 1500 ms per frame and 3000 ms on the last one.
Style rules and the checklist for adding a scene: see CLAUDE.md in this folder.
"""
import json, os, shutil, subprocess, sys, pathlib, tempfile
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
SCENES = {  # id: (gif file, size, frame count)
    "p1": ("pattern1_min.gif", (1200, 600), 6),
    "p2": ("pattern2_min.gif", (1200, 600), 7),
    "p3": ("pattern3_parallel.gif", (1200, 720), 15),
    "p4": ("pattern4_min.gif", (1200, 600), 8),
    "p5": ("pattern5_min.gif", (1200, 600), 6),
    "ovp": ("orchestrator_vs_parallel_dot.gif", (1200, 784), 9),
    "rag": ("rag-state_edit.gif", (1200, 940), 13),
    "wva": ("workflow_vs_agent.gif", (1200, 784), 8),
    "expo": ("expo_structure.png", (1200, 720), 1),  # a .png file name = one still image
}
# Scenes kept in their own files: scenes/<id>.js (the SCENES.<id> definition) + scenes/<id>.json
# {"file", "w", "h", "frames", optional "durations"}. These can be added without touching the files above.
EXTRA_DUR = {}
for meta in sorted((HERE / "scenes").glob("*.json")):
    m = json.loads(meta.read_text(encoding="utf-8"))
    SCENES[meta.stem] = (m["file"], (m["w"], m["h"]), m["frames"])
    if m.get("durations"):
        EXTRA_DUR[m["file"]] = {"durations": m["durations"]}


def shoot(sid, i, size, outdir):
    png = outdir / f"{sid}_{i:02d}.png"
    url = (HERE / "gen.html").as_uri() + f"#{sid}/{i}"
    prof = tempfile.mkdtemp(prefix="gifgen-chrome-")  # own profile so several builds can run at once
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}",
                    "--force-device-scale-factor=1", f"--window-size={size[0]},{size[1]}",
                    "--virtual-time-budget=4000", f"--screenshot={png}", url],
                   check=True, capture_output=True)
    shutil.rmtree(prof, ignore_errors=True)
    im = Image.open(png).convert("RGB")
    if im.size != size:
        im = im.crop((0, 0, *size))
        im.save(png)
    return png


def main():
    args = sys.argv[1:]
    out = HERE.parent.parent / "gifs"
    if "--out" in args:
        k = args.index("--out"); out = pathlib.Path(args[k + 1]); del args[k:k + 2]
    frames_only = "--frames-only" in args
    args = [a for a in args if not a.startswith("--")]
    ids = args or list(SCENES)
    dur = json.loads((HERE / "durations.json").read_text(encoding="utf-8"))
    dur.update(EXTRA_DUR)
    fdir = HERE / "_frames"; fdir.mkdir(exist_ok=True); out.mkdir(parents=True, exist_ok=True)
    for sid in ids:
        name, size, n = SCENES[sid]
        pngs = [shoot(sid, i, size, fdir) for i in range(n)]
        print(sid, "frames:", n)
        if n > 1:  # frame-by-frame viewer on the site: frames/<gif stem>/01.png, 02.png, ...
            vdir = HERE.parent.parent / "frames" / pathlib.Path(name).stem
            if vdir.exists():
                for old in vdir.glob("*.png"): old.unlink()
            vdir.mkdir(parents=True, exist_ok=True)
            for i, png in enumerate(pngs, 1):
                Image.open(png).convert("RGB").save(vdir / f"{i:02d}.png", optimize=True)
            print("  -> frames/" + vdir.name, n, "PNG")
        if frames_only:
            continue
        if name.endswith(".png"):  # still image: save the single frame as-is
            Image.open(pngs[0]).save(out / name)
            print("  ->", out / name, os.path.getsize(out / name) // 1024, "KB")
            continue
        # new GIF without a durations.json entry: 1.5s per step, 3s on the last frame
        d = list(dur[name]["durations"]) if name in dur else [1500] * (n - 1) + [3000]
        if len(d) > n:  # fold surplus original frames into the last one
            d = d[:n - 1] + [sum(d[n - 1:])]
        ims = [Image.open(p).convert("RGB") for p in pngs]
        pal = [im.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE) for im in ims]
        pal[0].save(out / name, save_all=True, append_images=pal[1:], duration=d, loop=0, optimize=True, disposal=1)
        print("  ->", out / name, os.path.getsize(out / name) // 1024, "KB")


if __name__ == "__main__":
    main()
