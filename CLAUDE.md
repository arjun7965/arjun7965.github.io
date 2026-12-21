# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Local Development

```bash
python3 -m http.server 4000
```

Then visit http://localhost:4000. No build step or bundler — the site is pure HTML/CSS/JS.

## Linting, Testing & Auditing

Run before pushing changes:

```bash
npm run lint          # HTMLHint + Stylelint + ESLint (HTML, CSS & JS)
npm run lint:html     # HTMLHint only
npm run lint:css      # Stylelint only
npm run lint:js       # ESLint only
npm run check:licenses # Check dependency declarations against the license baseline
npm test              # Unit tests and offline site integrity checks
npm run test:e2e      # Playwright starts a dedicated server on port 4173
npm run lighthouse    # Lighthouse CI requires a local server on port 4000
```

CI runs these checks on every PR and push to master. Playwright tests allow
requests only to the test server. The Windows job compares Chromium screenshots.
See README.md for browser installation, visual updates and deployment checks.

## Architecture

- `index.html` contains the homepage and Experience/Education timeline.
- `books/index.html` serves the generated bookshelf at `/books/`. Never hand-edit
  the markup between the reading-list markers.
- `404.html` is the GitHub Pages fallback. Local URLs must be root-absolute.
- `css/styles.css` holds shared styles. Page-specific rules live in inline style blocks.
- The shared inline bootstrap sets the theme before paint. Keep its bytes and
  CSP hash synchronized across all pages. Deferred `js/theme.js` wires the switch
  and synchronizes theme changes. `js/site.js` manages copyright and scroll reveal.
- `js/books.js` holds the reading list, ISBN helpers and HTML generator.
  `js/book-covers.js` handles runtime JPEG retries and themed SVG placeholders.

## Adding a Book

1. Update `READING_LIST` in `js/books.js` with a required `isbn` and optional comma-separated `altIsbns`.
2. Run `npm run books:update` with Playwright Chromium installed.
3. Stage the JPEG, WebP, list and rendered HTML together. Run `npm test` and review affected visual baselines on Windows.

## Workflow

- **Branching**: Create a new branch for larger or more complex changes; small/trivial fixes can go directly to master.
- **Commits**: Use conventional commits (`fix:`, `feat:`, `refactor:`, `style:`, `docs:`, `chore:`). Keep messages concise.
- **Always commit and push** when asked — do not just stage.

## Theme System

Themes are toggled via a `data-theme="dark"` attribute on `<html>`. All colors are CSS custom properties defined in `:root` (light) and `[data-theme="dark"]` (dark) in `styles.css`. The user's choice is persisted in `localStorage` under the key `theme`.
