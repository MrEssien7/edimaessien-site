# edimaessien.dev

Portfolio site for Edima Essien. Hand-written HTML, CSS and JavaScript with no libraries: canvas films, a small WebGL city
and scroll-driven pictures. Vite only puts the pages together.

```sh
npm install
npm run dev      # local dev server
npm run build    # production build to dist/, then prints /resume/ to resume.pdf
npm run preview  # serve dist/ locally
npm run og       # retake the shared-link pictures (after a build)
npm run icons    # redraw the icons from the signature
```

## Where things are

| What | Where |
|---|---|
| Front page, in parts | `src/home/*.html`, put together by `plugins/home.js` |
| Its styles and scripts | `src/home/*.css`, `src/home/*.js` (plain scripts sharing one scope, in the order `plugins/home.js` lists) |
| Projects and their facts | `MADE` in `src/home/made.js`. It fills both the sheet on the front page and the project's own page |
| Project pages (`/tend/`, `/land/`, `/drip/`, `/virteam/`, `/water-quality/`) | Written by `plugins/home.js`. Titles, descriptions and the story only they tell: `src/home/pages.mjs` |
| The interactive piece behind each "Lights on" | `src/home/exhibits.js` |
| Quotes from people | `PEOPLE` in `src/home/life.js`. A line goes up only once that person has approved it |
| Résumé page and PDF | `content/resume.json` |
| Pictures, data, font | `public/img`, `public/fonts` |

Every number and claim on the page should trace back to something real. Pictures made in 3D say so.

Live at https://edimaessien.dev.

## Hosting

- **Netlify** builds from `netlify.toml`. Every push to `main` goes live, and every other branch gets a preview at `<branch>--edimaessien.netlify.app`.
- **Domain:** registered at Porkbun, with DNS on Netlify (nameservers `dns1`–`dns4.p06.nsone.net`). `edimaessien.dev` is the primary domain, and `www` and `http://` redirect to it.
- **HTTPS:** a Let's Encrypt certificate that Netlify provisions and renews automatically. `.dev` is HSTS-preloaded, so HTTPS is required.


## The fan in "How it works"

`public/img/how-tall.webp` (phones) and `how-wide.webp` (laptops) each hold a whole film: small trimmed pictures, one behind
the other in a single file. `src/home/film.js` says where each one starts, when it happens and where it sits on the screen, and
`cut()` in `src/home/how.js` opens them one by one as the section comes near. An image viewer shows only the first picture.

## Old sites (retired October 2026)

- **edima-essien.netlify.app** (separate Netlify site, drag-and-drop deploys, no repo) now serves only a
  `_redirects` file: `/resume.html` → `/resume/`, `/portfolio.html` → `/#work`, `/resume.pdf` → `/resume.pdf`,
  everything else → `https://edimaessien.dev/` (all 301). The bundle lives in `../edima-essien-redirect`.
  To roll back, publish the 2026-07-09 13:03 deploy (`6a4f9c33…`) from that site's Deploys page.
- **mressien7.github.io/e**: GitHub Pages turned off for the `e` repo (its only build never published).
  The repo is untouched and its website field points to edimaessien.dev.

## Credits

- Typeface: [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), SIL Open Font License (`public/fonts/LICENSE.txt`).
- Map data on the Land page: © OpenStreetMap contributors, offered under the Open Database License, with heights from Natural
  Resources Canada. Contains information licensed under the Open Government Licence - Canada. See `public/img/land-data.txt`.
- Water readings: RAEON community science sites, [DataStream](https://doi.org/10.25976/zu5d-w808).

The look before this one (October to December 2026) is commit `b75b31b`: check it out, or publish its deploy again in Netlify.
