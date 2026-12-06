# Heyang Shang — Academic Homepage

Live site: [https://heyangshang.github.io](https://heyangshang.github.io)

A lightweight, dependency-free static academic homepage built with semantic HTML, modern CSS, and vanilla JavaScript. No Jekyll, Ruby, Node, or build pipeline is required.

## Structure

```text
.
├── index.html                   # Main homepage (About, News, Research, Miscellaneous)
├── news/index.html              # Standalone News archive page
├── archive/                     # Archived legacy files (excluded from public deploy)
├── assets/
│   ├── css/style.css            # Light & dark editorial theme styles
│   ├── js/main.js               # Theme switcher, filter tabs, BibTeX copy, lightbox
│   ├── img/                     # Portrait photos, news photos & handwritten monogram favicon
│   └── pdf/                     # Paper slides & PDFs
├── publications/index.html      # Redirect stub to /#publications
├── miscellaneous/index.html     # Redirect stub to /#miscellaneous
└── .github/workflows/deploy.yml # Fast static deploy to gh-pages
```

## Local Preview

Open `index.html` directly in a browser, or run a local static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Updating Content

- **Bio / News / Publications**: Edit [index.html](index.html) directly under the `#about`, `#news`, or `#publications` sections.
- **Slides / PDFs**: Place files in `assets/pdf/` and link them inside the corresponding paper card.
- **Deploy**: Push to `main` — GitHub Actions publishes the static files to `gh-pages` in seconds.
