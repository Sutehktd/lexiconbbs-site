# Lexicon BBS

Official static website for [www.lexiconbbs.com](https://www.lexiconbbs.com): Lexicon BBS, UltiNode, and UltiLink.

GitHub Pages serves this repository from `main`. There is no build step.

## Pages

- `index.html` — home, origin story, quick connect
- `ultinode.html` — UltiNode features, requirements, install
- `ultilink.html` — C64, macOS, and iOS UltiLink
- `boards.html` — directory loaded from `data/boards.json`
- `downloads.html` — latest GitHub Releases, with offline fallback
- `terminal.html` — browser terminal and local preview demo

## Custom domain

`CNAME` contains `www.lexiconbbs.com`.

## Add a board

Edit `data/boards.json`, or open a submission issue with the **Submit UltiNode Board** template.

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
