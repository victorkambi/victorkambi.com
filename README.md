# victorkambi.com

Victor Kambi's portfolio: a timeline of work, newest year first, with a short
film above each project, then About and Contact. Plus a 404 page. It's plain
HTML, CSS and JS with no build step, deployed to GitHub Pages.

```
site/
  index.html   timeline, About, Contact
  404.html     served by GitHub Pages for any unknown path
  styles.css   all styles
  script.js    plays the films, the menu, the clock
  films/       each film in two shapes and two formats, and its stills
  fonts/       Inter (variable, Latin subset, OFL licence) and digits.woff2,
               ten thin Inter digits for the years
  og-2.png     1200x630 image shown when the site is shared
  favicon.*, favicon-96x96.png, apple-touch-icon.png, icon-*.png, site.webmanifest
```

## Preview

```sh
python3 -m http.server 8000 -d site
```

Then open http://localhost:8000. Use root-relative paths (`/styles.css`) in
`404.html`, because GitHub Pages serves it at whatever URL was requested.

## Edit

- **Project:** copy an `<li class="project">` into its year in `index.html`.
  `data-film` is the file name of its film, and `--field` is the first colour
  of the film, shown while it loads. Only the first project's still is
  `fetchpriority="high"`; the rest are `loading="lazy"`. For a new year, copy a
  whole `<section class="year">`.
- **Film:** silent, 60 fps, and the last frame runs into the first. Each needs
  `<name>-wide` (1616x1080) and `<name>-square` (1080x1080, for phones held
  upright), both as `.h264.mp4` and `.av1.mp4`. `script.js` picks AV1 only where
  the device has a decoder chip for it. `<name>-wide.avif` and
  `<name>-square.avif` must be the exact first frame, because the film takes
  over from it. `-calm.avif` is an optional better still for visitors who asked
  for less motion. New version of a film: use a new name, since films are cached.
- **Encoding**, from a master with an H.264 or better source:

  ```sh
  C="-color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range tv -movflags +faststart -an"
  ffmpeg -i master.mp4 -vf crop=1616:1080 -c:v libx264 -preset slow -crf 23 -tune animation -pix_fmt yuv420p $C name-wide.h264.mp4
  ffmpeg -i master.mp4 -vf crop=1616:1080 -c:v libsvtav1 -preset 5 -crf 41 -pix_fmt yuv420p10le -g 240 $C name-wide.av1.mp4
  ```
- **Stand-ins:** the BomaOS Console screens in its film are illustrative and
  labelled so. Drop the label once it shows the real app.
- **CV:** the link opens a PDF on Google Drive. To update it, open the file in
  Drive and choose More > File information > Manage versions > Upload new
  version; the link stays the same. Don't upload it as a new file, because that
  gets a new link. `site/Victor_Kambi_2026_CV.pdf` stays for old direct links.
- **Share image:** `concepts/share/og.html` is the source of `site/og-2.png`. Serve
  the repo root, capture that page at 1200x630 and keep the PNG under 300 KB.
  Apps cache it by URL, so give a changed image a new file name (`og-3.png`) in
  `og:image`. `og.png` is the first one, kept for links shared before 2027. Check the result at https://previewa.link/check?url=victorkambi.com.
- **Icons:** the icon links carry `?v=`; bump it when they change. Every PNG and `favicon.ico` is drawn from `favicon.svg`. The Apple
  and maskable ones are full squares, because the phone rounds them itself.
- **Layout:** the sizes at the top of `styles.css` follow from each other. On
  wide windows `--hold` is where a year stops, worked out so that a project's
  name stands on the baseline of the digits. The same two media queries are
  repeated in `script.js` and in the `<picture>` tags; change them together.
- **CSS or JS changes:** bump `?v=` on `/styles.css` and `/script.js` in
  `index.html` and `404.html`. Both files are cached for 4 hours, so without a
  new URL visitors get new HTML with old styles.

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
