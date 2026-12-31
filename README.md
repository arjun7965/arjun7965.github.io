# arjun7965.github.io

[![CI](https://github.com/arjun7965/arjun7965.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/arjun7965/arjun7965.github.io/actions/workflows/ci.yml)
[![GitHub Pages](https://github.com/arjun7965/arjun7965.github.io/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/arjun7965/arjun7965.github.io/actions/workflows/pages/pages-build-deployment)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Farjunvinod.com&label=arjunvinod.com)](https://arjunvinod.com)

Personal website for Arjun Vinod, a Firmware Engineer based in Silicon Valley.

🔗 **Live Site**: [https://arjunvinod.com](https://arjunvinod.com)

## About

This repository hosts a personal portfolio website built with vanilla HTML, CSS, and JavaScript. The site features:

- **Modern Minimalist Design**: Clean, professional aesthetic with navy/teal accent colors
- **Professional Profile**: Experience and education displayed in an elegant vertical timeline
- **Reading List**: Curated collection of books spanning macroeconomics, financial systems, psychology, philosophy, and personal growth
- **Theme Toggle**: Light/dark mode with system preference detection and persistent user choice
- **Responsive Design**: Mobile-friendly layout with CSS custom properties for consistent theming

## Pages

### [index.html](https://arjunvinod.com/)
Main landing page featuring:
- Concise professional introduction
- Modern vertical timeline with connecting lines and animated dots
- Work experience at Astera Labs, Qualcomm Atheros, and GreenSight Agronomics
- Educational background from Syracuse University and KCG College of Technology
- Social media links and contact information

### [books/](https://arjunvinod.com/books/)
Reading list with:
- Self-hosted book covers (`images/covers/`), downloaded from Open Library during book updates and served locally as WebP with JPEG fallback
- List markup pre-rendered into static HTML for SEO and no-JS visitors
- "Currently Reading" badge for in-progress books
- Theme-aware placeholder generation for missing covers
- Book descriptions and Amazon/ThriftBooks links

## Design

The site uses a modern minimalist design language:

- **Color Palette**: Navy blue (#0f4c75) primary with teal (#14b8a6) accents
- **Typography**: Self-hosted Inter and JetBrains Mono (latin woff2 subsets in `fonts/`), system font stack as fallback
- **Icons**: Inline SVGs for social links and UI elements
- **Timeline**: Vertical timeline with gradient connecting lines and glowing dots
- **Cards**: Subtle shadows with hover animations and gradient accent bars
- **Accessibility**: WCAG 2.2 AA color contrast in both themes, enforced by axe-core scans in CI

## Technical Features

- **No Build Process**: Pure HTML/CSS/JavaScript - no frameworks or bundlers required
- **Accessibility**: ARIA labels, skip links, semantic HTML, keyboard navigation, `prefers-reduced-motion` support, axe-core WCAG 2.2 A/AA checks in CI
- **Performance**: Lazy loading, self-hosted covers with fixed aspect ratio (no layout shift), self-hosted fonts (no third-party requests)
- **SEO**: Meta tags, Open Graph, Twitter Cards, canonical URLs, pre-rendered content
- **PWA Ready**: Web manifest and favicon set with multiple sizes for all platforms
- **Analytics**: [GoatCounter](https://www.goatcounter.com/) — privacy-friendly, no cookies, GDPR-compliant. Dashboard at [arjunvinod.goatcounter.com](https://arjunvinod.goatcounter.com)
- **CI**: GitHub Actions runs linting, dependency license checks, unit tests, Playwright tests, visual comparisons, and Lighthouse audits on every PR and push to master

## Structure

```
.
├── index.html              # Main page
├── books/
│   └── index.html          # Reading list (served at /books/), list pre-rendered by scripts/render-books.js
├── 404.html                # Custom 404 page
├── robots.txt              # Crawler directives and sitemap pointer
├── sitemap.xml             # Sitemap for SEO
├── site.webmanifest        # PWA manifest
├── css/
│   └── styles.css          # Shared styles, theme system, @font-face rules
├── fonts/                  # Self-hosted Inter (variable) and JetBrains Mono woff2
├── js/
│   ├── books.js            # READING_LIST data, ISBN helpers, HTML generation
│   ├── book-covers.js      # Browser cover fallback and theme-aware placeholders
│   ├── site.js             # Copyright year and scroll-reveal animations
│   └── theme.js            # Theme toggle and persistence
├── scripts/
│   ├── check-internal.js   # Offline link and asset checks
│   ├── check-licenses.js   # Lockfile license checks
│   ├── check-links.js      # External link checks
│   ├── verify-deployment.js # Live deployment comparison
│   ├── fetch-covers.js     # Downloads missing covers from Open Library into images/covers/
│   ├── serve-tests.py     # Loopback HTTP server for parallel Playwright tests
│   ├── optimize-images.js  # Creates WebP versions of covers and large logos
│   └── render-books.js     # Bakes the reading list into books/index.html
├── test/
│   ├── licenses.test.js          # Dependency license checks
│   ├── reliability.test.js       # Internal links and deployment checks
│   ├── books.test.js             # Unit tests for ISBN helpers, covers, and rendered HTML
│   ├── site-integrity.test.js    # Invariants for CSP hashes, metadata, manifest, and sitemap
│   └── workflow-security.test.js # GitHub Actions SHA-pinning and permission checks
├── e2e/
│   ├── home.spec.js        # Playwright smoke tests: timeline, theme toggle, navigation, no-JS
│   ├── books.spec.js       # Playwright smoke tests: covers, placeholders, no-JS
│   ├── layout.spec.js      # Viewport fit, skip links, mobile footer, print styles
│   ├── not-found.spec.js   # Playwright smoke tests: 404 page from nested URLs
│   ├── theme.spec.js       # Theme storage resilience and deferred-script fallback tests
│   ├── visual.spec.js      # Desktop and mobile screenshot comparisons
│   ├── a11y.spec.js        # axe-core WCAG 2.2 A/AA scans and hover contrast checks
│   └── utils.js            # Shared helpers (external request blocking, error tracking)
├── images/
│   ├── covers/             # Self-hosted book covers, named by primary ISBN
│   ├── organizations/      # Self-hosted company and university marks
│   ├── favicon.ico
│   ├── favicon-16x16.png
│   ├── favicon-32x32.png
│   ├── apple-touch-icon.png
│   ├── android-chrome-192x192.png
│   ├── android-chrome-512x512.png
│   ├── books-og.png
│   └── og-image.png
├── .github/
│   ├── dependabot.yml      # Weekly grouped updates for npm dev deps and Actions
│   └── workflows/
│       ├── links.yml       # Weekly external link check
│       ├── verify-deployment.yml # Production verification after pushes to master
│       ├── ci.yml          # Lint, unit tests, e2e, and Lighthouse on every PR/push
│       └── claude.yml      # Maintainer-gated Claude Code assistant workflow
├── package.json            # Dev dependencies (linting, testing, Lighthouse)
├── .htmlhintrc             # HTMLHint configuration
├── .stylelintrc.json       # Stylelint configuration
├── eslint.config.js        # ESLint flat configuration
├── playwright.config.js    # Playwright configuration (starts its own server)
└── lighthouserc.js         # Lighthouse CI configuration
```

## Local Development

For maintenance and tests, install a Node.js version supported by `package.json`,
run `npm ci` and install the browsers with `npx playwright install chromium firefox webkit`.
Serving the static site only requires a local web server.

```bash
python3 -m http.server 4000
```

Then visit [http://localhost:4000](http://localhost:4000)

### Linting, Testing & Auditing

```bash
npm run lint          # HTMLHint + Stylelint + ESLint (HTML, CSS & JS)
npm run lint:html     # HTMLHint only
npm run lint:css      # Stylelint only
npm run lint:js       # ESLint only
npm run check:licenses # Review dependency license declarations in the lockfile
npm test              # Unit tests, site integrity, and offline internal link checks
npm run test:e2e      # Playwright tests on a dedicated loopback server on port 4173
npm run lighthouse    # Lighthouse CI (requires local server on port 4000)
```

CI runs these checks on every PR and push to master. Keep the preview on
port 4000. Playwright starts its own server and refuses to reuse an occupied
port 4173, so tests cannot silently run against a different checkout.

Use `npm run check:internal` for the offline link check alone. It checks
tracked filenames with exact case, fragment targets, image candidates and CSS
asset URLs. Stage new assets before running it.

After a push to master, the Verify production workflow waits for a successful
GitHub Pages deployment of that commit. It compares the published pages,
assets, manifest, robots.txt and sitemap against the checkout, including a
nested missing URL that must return the custom 404 page. Failed URLs are
retried to allow for cache propagation. Run `npm run check:live` from the
deployed checkout to repeat the comparison without waiting for Pages.

### Adding a Book

1. Add the entry to `READING_LIST` in `js/books.js`.
2. Run `npm run books:update`. It downloads missing JPEGs, generates WebP covers with Playwright Chromium, and renders the list. A failed step stops the command.
3. Stage the list, both cover formats and the rendered page. Run `npm test`. Review and refresh affected bookshelf screenshots on Windows as described below.

Use `node scripts/fetch-covers.js --force` only to re-download **all** originals,
then run `npm run books:update`. The update
leaves unchanged WebP files alone. Use `node scripts/optimize-images.js` to
include organization logos as well.

### Dependency licenses

`npm run check:licenses` checks every npm dependency entry in the lockfile,
including nested and optional packages. CI fails when a license is missing
or its complete expression differs from the set recorded in
`scripts/check-licenses.js`. Inspect the reported dependency path, version,
and upstream license before changing that set. The check tracks declared
metadata only. It does not assess legal compatibility or cover fonts,
book covers, logos, or GitHub Actions.

### Dependency Overrides

`package.json` pins patched versions of several transitive dev dependencies via the npm `overrides` field:

| Package | Pinned to |
|---|---|
| `brace-expansion` | `^5.0.12` |
| `tmp` | `^0.2.7` |
| `uuid` | `^14.0.0` |
| `fast-uri` | `^3.1.2` |
| `ip-address` | `^10.1.1` |
| `postcss` | `^8.5.25` |
| `chrome-launcher` | `^1.2.1` |
| `glob` | `^15.0.20` |
| `minimatch` | `^11.0.31` |
| `qs` | `^6.16.0` |
| `htmlparser2` under `postcss-html` | Same range as the direct `htmlparser2` dependency |

The HTML linter uses the HTMLHint API because its CLI calls a stream function
removed in Glob 15. The parser override lets Stylelint use the same
`htmlparser2` release as the internal-link checker.

Run `npm audit` after `npm ci` to review reported vulnerabilities.

## Technologies

- HTML5 with semantic markup
- CSS3 with custom properties (CSS variables) for theming
- Vanilla JavaScript (ES6+)
- [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), self-hosted as latin woff2 subsets
- Open Library Covers API for downloading missing covers during book updates
- HTMLHint, Stylelint, ESLint, node:test, Playwright, and Lighthouse CI for quality assurance

## Theme System

The site implements a comprehensive theme toggle:
- Auto-detects system preference on first visit
- Persists user selection in `localStorage`
- Emits custom `themeChanged` event for reactive components
- CSS custom properties enable instant theme switching

## Contact

- **Email**: [arjun@arjunvinod.com](mailto:arjun@arjunvinod.com)
- **LinkedIn**: [linkedin.com/in/avinod](https://linkedin.com/in/avinod)
- **GitHub**: [github.com/arjun7965](https://github.com/arjun7965)
- **X (Twitter)**: [twitter.com/arjun7965](https://twitter.com/arjun7965)

## License

© 2026 Arjun Vinod. All rights reserved.

### Regression checks

Chromium, Firefox and WebKit run the same functional and accessibility tests.
The narrow viewport navigation tests use touch input in all three engines.
Firefox uses a resized viewport because it lacks mobile viewport emulation.
The Windows CI job compares Chromium screenshots of the introduction,
navigation, timeline, footer, 404 content, featured book and complete reading
list. After an intentional design change, run
`npx playwright test visual.spec.js --project=chromium --update-snapshots`
on Windows and inspect the new images before committing them.

Lighthouse CI checks the median of three runs per page. The homepage has a
180 KiB transfer budget and Books has 275 KiB. CI fails when either page
exceeds its budget, scores below 100 for accessibility, or has cumulative
layout shift above 0.1. Performance below 95 and largest contentful paint
above 2.5 seconds produce warnings while we measure CI variability.
Best practices and SEO retain their 90-point warning thresholds.

`npm test` checks image file sizes (100 KiB per asset, 256 KiB for social
previews) and validates the homepage profile metadata. Run `npm run check:links`
to check outbound links online. This also runs weekly in GitHub Actions.
Restricted responses are reported as unverified. Network errors and other
unsuccessful responses fail the check.
