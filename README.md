# Lexicon BBS

Official static website for [www.lexiconbbs.com](https://www.lexiconbbs.com): Lexicon BBS, UltiNode, and UltiLink.

GitHub Pages serves this repository from `main`. There is no build step.

## Pages

- `index.html` — home, first-time sysop start, origin story, quick connect
- `get-started.html` — numbered path for a first-time sysop: IP address and hostname, download, install, customize
- `install.html` — web install guide for UltiNode, based on the Installation Manual
- `ultinode.html` — UltiNode features, requirements, install
- `ultilink.html` — C64, macOS, and iOS UltiLink
- `boards.html` — directory loaded from `data/boards.json`
- `downloads.html` — latest GitHub Releases, with offline fallback
- `terminal.html` — browser terminal and local preview demo
- `banner-maker.html` — PETSCII Banner Maker for UltiNode login/logoff art (`js/banner-maker.js`, `css/banner-maker.css`)

## Starter Art Pack

`tools/build_art_pack.py` (Python 3, standard library only) builds the eight UltiNode Starter Art Pack screens and writes:

- `downloads/ultinode-starter-art-pack.zip` — `.PRG` (2004-byte UltiNode format), `.petmate`, PNG previews, README.txt
- `js/starter-art-pack.js` — the same screens, palette and big-title font for the Banner Maker
- `js/c64-chargen.js` — the C64 character ROM (901225-01) as base64

```bash
python3 tools/build_art_pack.py --chargen /path/to/chargen-901225-01.bin
```

The generated files are committed; re-run the tool after changing any screen. Output is reproducible.

## Custom domain

`CNAME` contains `www.lexiconbbs.com`.

## Add a board

Edit `data/boards.json`, or open a submission issue with the **Submit UltiNode Board** template.

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
