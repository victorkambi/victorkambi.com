# victorkambi.com

Victor Kambi's portfolio: one page with Work and About tabs, plus a 404 page.
It's plain HTML, CSS and JS with no build step, deployed to GitHub Pages.

```
site/
  index.html   Work list + About panel
  404.html     served by GitHub Pages for any unknown path
  styles.css   all styles (palettes, layout, components)
  script.js    tab switching (#work / #about), hover highlight and previews, clock under the nav
  media/       preview images for the Work list
  fonts/       Inter, self-hosted (variable, Latin subset, OFL licence)
  og.png       1200x630 image shown when the site is shared
  favicon.*, favicon-96x96.png, apple-touch-icon.png, icon-*.png, site.webmanifest
```

## Preview

```sh
python3 -m http.server 8000 -d site
```

Then open http://localhost:8000. Use root-relative paths (`/styles.css`) in
`404.html`, because GitHub Pages serves it at whatever URL was requested.

## Edit

- **Work item:** copy an `<li>` in `.work-list` in `index.html`: an `<a class="row">`
  with its `<figure class="stage">` and `<p class="note">` right after it. Point the
  row's `aria-describedby` at the note's id. Only the first item's image
  is `fetchpriority="high"`; the rest are `loading="lazy" fetchpriority="low"`. Use a `<div class="row">` for an item
  without a public link yet. Give the stage a colour (`--stage-bg`) in
  `styles.css`, and add one to `repeat(7, auto)` in `.work-panel`.
- **Preview image:** replace the file in `site/media/` and update its `width` and
  `height` in `index.html`. Only BomaOS Console is drawn from
  `concepts/shared/screens.js`; drop its "Illustrative screen" caption once it
  is a real capture.
- **CV:** the link opens a PDF on Google Drive. To update it, open the file in
  Drive and choose More > File information > Manage versions > Upload new
  version; the link stays the same. Don't upload it as a new file, because that
  gets a new link. `site/Victor_Kambi_2026_CV.pdf` stays for old direct links.
- **Share image:** `concepts/share/og.html` is the source of `site/og.png`. Serve
  the repo root, capture that page at 1200x630 and keep the PNG under 300 KB.
  Apps cache it by URL, so give a changed image a new file name (`og-2.png`) in
  `og:image`. Check the result at https://previewa.link/check?url=victorkambi.com.
- **Icons:** every PNG and `favicon.ico` is drawn from `favicon.svg`. The Apple
  and maskable ones are full squares, because the phone rounds them itself.
- **Colours:** the two palettes are `html[data-experience='work'|'about']` at
  the top of `styles.css`, with display-p3 versions below.

- **Motion:** put movement inside `@media (prefers-reduced-motion: no-preference)`.
  Colour and opacity transitions can sit outside it.
- **Tabs:** the inactive panel is `hidden="until-found"`, so find-in-page can
  reach it and `script.js` switches tabs on a match. Don't set `display` on a
  hidden panel; use `:not([hidden])`.
- **CSS or JS changes:** bump `?v=` on `/styles.css` and `/script.js` in
  `index.html` and `404.html`. Both files are cached for 4 hours, so without a
  new URL visitors get new HTML with old styles.

The 404 page pulls the Work list from `index.html` at runtime
(`<div data-include="#work">`), so there's only one copy to edit.

## Concepts

`concepts/` holds two design explorations that are **not deployed**:
`raster/` (after rsms.me) and `playground/` (after tracyqjx.com). Both share
`concepts/shared/` for the Tajji brand palette, the device frames and the
rebuilt product screens. Those screens are illustrative HTML, not captures
of the real apps. Preview everything from the repo root:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000/concepts/.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which uploads `site/`
to GitHub Pages. `site/CNAME` keeps the custom domain.
