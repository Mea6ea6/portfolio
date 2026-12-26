<div align="center">
  <img src="public/favicon.svg" width="88" alt="Portfolio icon">

# Portfolio
**Frontend portfolio of Igor Malikov: vanilla TypeScript + Vite, English and Russian, in a Frutiger Aero style (glossy glass, sky, bubbles, leaves).**

[![Live demo](https://img.shields.io/badge/Live%20demo-open-111827?style=for-the-badge)](https://portfolio-sigma-liart-35.vercel.app/)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)
![Resend](https://img.shields.io/badge/Resend-000000?style=flat&logo=resend&logoColor=white)

<img src="docs/screenshots/home-desktop.png" width="720" alt="Portfolio home screen">
</div>

## About
A single-page personal portfolio: a featured project (Lectern), 22 other projects with screenshot popups, skills, an about section with a timeline tree and document cards, and a contact form. The look is Frutiger Aero (the 2004-2013 Windows Vista / early iOS era): a bright sky with clouds and a sun, a green meadow, glass bubbles and leaves floating in the background, glossy aqua gel buttons and frosted glass panels with a split reflection. The dark theme is the same scene at dusk. Popups still fly out of the tapped card with a 3D tilt, as on my [wishlist](https://github.com/Mea6ea6/wishlist) site. Everything is drawn with CSS, inline SVG and a little JavaScript; there are no image assets for the decoration. There is no UI framework; everything is TypeScript modules built by Vite.

## Screenshots
| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/home-desktop.png" width="520" alt="Hero, desktop"> | <img src="docs/screenshots/home-mobile.png" width="200" alt="Hero, mobile"> |

<img src="docs/screenshots/about-desktop.png" width="720" alt="About section">
<img src="docs/screenshots/timeline-desktop.png" width="720" alt="Timeline as a tree">
<img src="docs/screenshots/documents-desktop.png" width="720" alt="Document cards with previews">
<img src="docs/screenshots/featured-desktop.png" width="720" alt="Featured project block">
<img src="docs/screenshots/projects-desktop.png" width="720" alt="Project cards with filters">
<img src="docs/screenshots/popup-desktop.png" width="720" alt="Project popup with a screenshot gallery">
<img src="docs/screenshots/home-dark-ru-desktop.png" width="720" alt="Dusk (dark) theme, Russian language">
<img src="docs/screenshots/popup-dark-ru-desktop.png" width="720" alt="Popup in the dark theme, Russian language">
<img src="docs/screenshots/contact-desktop.png" width="720" alt="Skills and contact form">
<img src="docs/screenshots/popup-mobile.png" width="200" alt="Popup on mobile">

## Features
- **TypeScript, strict.** `npm run build` type-checks (`strict`, `noUncheckedIndexedAccess`) before bundling.
- **English by default, Russian on a button.** A typed dictionary (`src/i18n/en.ts`, `ru.ts`): the Russian file must have exactly the same keys or the build fails. The choice is stored in `localStorage` and sets `<html lang>`, the title and the meta tags. Russian plural forms use `Intl.PluralRules`.
- **Light (sky) and dark (dusk) themes** with a no-flash inline script, glass panels, aqua gel buttons and a moving aqua drop under the active filter and section. Text always sits on frosted glass panels to stay readable over the busy background.
- **Lectern** has its own section with its own heading; **Projects** is a filterable grid of the other repositories. Each card opens a popup that flies out of the card, with a screenshot gallery (arrows, thumbnails, keyboard), description, stack and live/source links. Only public repositories are listed.
- **Page flow:** hero (exactly one screen high, `100svh`, with a row of highlights: years of experience, project count, Lectern, open to remote; the section pill sits in the header row next to the RU and theme buttons and sticks to the top of the screen when you scroll), skills, about (static photo, facts, timeline tree, documents), Lectern, projects, contact. Blocks fade in one after another while scrolling (IntersectionObserver; off with reduced motion).
- **Animated background:** CSS clouds plus glass bubbles, water drops, aqua spheres and SVG leaves drift in random directions (`src/ts/features/background/background.ts`; transforms only, no blur filters, fewer shapes on phones, paused in hidden tabs, still with reduced motion).
- **Documents:** project-style cards (same card component). A card opens the same popup with every PDF page as a webp gallery (`public/docs/<doc>/<n>.webp`, made with `pdftoppm`; sizes in `src/data/docPages.ts`), a short EN/RU description of the contents and a Download button.
- **Scrollbars** are styled as slim aqua gel thumbs on a glass track (dusk variant in the dark theme); Firefox uses `scrollbar-color`.
- **Popup layout:** on wide screens the gallery sits left and the text right, so Lectern and the other popups fit 1440x800 and larger without scrolling; on small screens the popup scrolls and the action buttons stay stuck to its bottom.
- **Popups:** the gallery frame takes the exact shape of each picture; while a popup is open the background animation is paused (`html.modal`), the dialog has no backdrop blur and the next picture is preloaded.
- **About:** key phrases are bold (`**...**` in the dictionaries), the text runs full width under the facts and the static photo, every paragraph has the same bullet style.
- **Scenery (all static SVG/CSS):** far hills with windmills (two slowly turning) and solar panels behind the meadow, two layers of water waves at the bottom, a soft aurora in the dusk theme only, faint wet-floor reflections under the hero highlights, Lectern, About and the contact form, and glossy gel tiles for the skill icons. Motion is transform/opacity only and is paused while a popup is open, while the tab is hidden and with reduced motion; phones get no spinning, no second windmill and no extra solar rows.
- **Skyline:** a static glass-skyscraper city (`public/city.svg`, lit-window `city-dusk.svg` in the dark theme) stands on the meadow at the bottom of the scene. It is one cached SVG, no animation.
- **Performance:** 4 drifting shapes on desktop (3 on phones), 2 clouds, no `backdrop-filter` at rest (panels use plain translucent gradients; only the open popup blurs), no `filter` effects on moving things, transform/opacity-only animations, scroll handlers throttled with `requestAnimationFrame`, off-screen pulse animation paused, lazy images with width/height. In headless Chromium a scripted scroll gives a steady 16.7 ms/frame with no long tasks; backdrop-filter elements went from 6 to 1 (the closed dialog) and floating shapes from 10 to 4.
- **Dates are computed in the browser:** age (from the birth date), years of experience (from `EXPERIENCE_START`, 2019) and the current year. Nothing to update by hand; see `src/ts/core/dates.ts`.
- **Direct contacts:** "Copy e-mail" and Telegram buttons sit in the form's button row, the address itself is not shown on the page.
- **Press effect:** every button sinks when pressed (scale, 2px drop, inset shadow, dimmed gloss) and springs back; primary buttons also send out a glow ring. Transform/opacity/box-shadow only, off with reduced motion; `touch-action: manipulation` removes the tap delay.
- **Contact form** that posts to a Vercel function (`api/contact.ts`) and sends an e-mail through Resend. Client and server validation, length limits, a honeypot field, per-IP rate limit, CORS limited to the site origin, clear success and error states, and a readable message when the API is not configured.
- **Accessibility:** skip link, visible focus, labels and `aria-*` on the form and popups, live status region, `prefers-reduced-motion` support, no horizontal scroll from 1440 px down to 320 px.
- **SEO:** one `<title>`, canonical and Open Graph / Twitter tags with an image.
- Self-hosted Nunito (`@fontsource-variable/nunito`, a rounded humanist sans with Cyrillic): no calls to Google Fonts.

## Tech stack
- TypeScript, Vite, plain CSS (modules per area, Aero tokens in `theme.css`)
- Vercel (static hosting + one serverless function), Resend REST API
- `simple-icons` for skill icons (only the used ones are bundled)

## Architecture
```
index.html              page skeleton, meta tags, theme bootstrap script
api/contact.ts          Vercel function: validation, rate limit, Resend
public/                 favicon, photo, og.png, city and wave SVGs, resume and certificates (PDF)
  docs/<doc>/<n>.webp   every PDF page as an image for the document popup
  projects/<id>/        optimised screenshots (webp) + thumb.webp per project
src/
  main.ts               entry point: loads fonts and styles (in cascade order), starts each module once
  config.ts             contact endpoint and form limits
  i18n/                 en.ts (defines the keys), ru.ts (same keys, checked), index.ts (runtime: t, plural, language state)
  data/                 projects.ts (EN/RU texts), shots.ts and docPages.ts (generated), skills.ts
  ts/
    core/               dom ($, esc, rich), motion (reduced motion, small-screen query), storage, dates
    ui/                 dialog (popup flight), tilt, pill (moving highlight), reveal (appear on scroll),
                        theme, langButton, ripple
    features/
      nav/              section pill with scroll-spy
      projects/         projects (filters, cards, featured block), popup (gallery for projects and documents)
      about/, hero/, timeline/, documents/, skills/   renderers for the data-driven blocks
      contact/          contact (form + submit), validate, copyMail
      background/       background (sky shapes), scenery (far hills, waves, aurora)
  styles/
    themes/             theme.css: tokens for light and dusk
    base/               base, motion (reveal, popup pause), scrollbars
    components/         glass (surfaces, buttons, headings), cards, popup, effects (hover, press)
    layout/             header (hero, nav pill, filters bar)
    features/           background, scenery, about, timeline, documents, skills, contact
scripts/
  check-i18n.ts         dictionary / markup / screenshot-caption consistency (runs in build)
  test-api.ts           tests for api/contact.ts with a fake Resend
  e2e.py                Playwright check of the built site (EN/RU, popups, form, overflow, budgets)
docs/                   screenshots used in this README and CODE_REVIEW.md
vercel.json             framework vite, output dir, security headers
```

**Rules of thumb.** `core` knows nothing about features; `ui` holds reusable behaviours; each feature folder exports a `setupX()` (or `renderX()` for data-driven blocks) that `main.ts` or `about.ts` calls. Features may import `core`, `ui`, `i18n` and `data`, never each other (two exceptions: `documents` opens the projects popup, `hero` reuses the experience text from `about`). CSS files are imported in `main.ts` in cascade order; shared values (font, easing, colours) are variables in `themes/theme.css`.

**How i18n works.** All visible text lives in `src/i18n/en.ts` (the key list) and `ru.ts` (same keys; the build fails if they differ). Static markup uses `data-i18n="key"` (text) or `data-i18n-attr="attr:key"`. Code that builds DOM calls `t("key", { vars })`, `plural("unit.exp", n)` or `loc({ en, ru })` for project texts, and re-renders on `onLangChange`. Wrap a phrase in `**double stars**` inside About texts to make it bold.

**How to add a project.** Add an entry to `projects` in `src/data/projects.ts` (EN and RU text, stack, links). Put screenshots in `public/projects/<id>/` (plus `thumb.webp`) and list them in `src/data/shots.ts`; add a `shot.<name>` caption to both dictionaries. `npm run build` checks the rest.

## Getting started
```bash
npm install
npm run dev          # dev server (the contact form needs the API, see below)
npm run build        # i18n check + strict type check + production build into dist/
npm run preview      # serve the production build
npm run test:api     # unit-style tests of api/contact.ts
python3 scripts/e2e.py   # optional: Playwright end-to-end check (needs `npm run build` first)
```

## Contact form setup
The form posts JSON to `/api/contact`. The function sends the message with the [Resend](https://resend.com) REST API using `fetch`; there are no secrets in the repository.

1. Create a Resend API key and verify a sending domain (or use Resend's test sender while experimenting).
2. In Vercel: **Project → Settings → Environment Variables**, add:

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `RESEND_API_KEY` | yes | `re_...` | Resend API key |
| `CONTACT_TO` | yes | `you@example.com` | where messages are delivered (comma-separated list allowed) |
| `CONTACT_FROM` | yes | `Portfolio <contact@your-domain.com>` | sender on a verified Resend domain |
| `ALLOWED_ORIGIN` | recommended | `https://portfolio-sigma-liart-35.vercel.app` | site origin(s), comma separated. If empty, only requests from the same host are accepted |

3. Redeploy so the function sees the variables. Locally, `vercel dev` runs the site and the function together (put the values in an untracked `.env.local`; `.env.example` lists the names).

How it behaves:
- Missing variables: HTTP 503 `{ "ok": false, "error": "not_configured" }`; the form shows a clear message.
- Validation: name up to 80 characters, a valid e-mail up to 120, message 10 to 2000 characters (limits live in `api/contact.ts` and `src/config.ts`, keep them in sync). Messages are sent as plain text; line breaks are removed from the subject.
- Honeypot: a hidden `website` field; if it is filled the function answers success and sends nothing.
- Rate limit: 3 messages per IP per 10 minutes, kept in memory of the function instance. It slows bursts but is best effort; add a Vercel Firewall rate-limit rule for a strict limit.
- CORS: `Access-Control-Allow-Origin` is returned only for an allowed origin; others get 403.
- When Resend refuses a message the function logs its status, error name and reason (no keys, no visitor text) and answers `provider_rejected`; network failures answer `send_failed`.

## Troubleshooting the contact form
- Open `https://<your-site>/api/contact` in a browser: it answers `{"ok":true,"configured":true,...}` or lists the **names** of missing variables (never values).
- `not_configured` (503): a variable is missing, or the project was not redeployed after adding it. Variables apply only to new deployments.
- `forbidden` (403): `ALLOWED_ORIGIN` does not match the address you opened the site from (scheme + host, no path, no trailing slash).
- `provider_rejected` (502): Resend refused the message. Typical reasons: `CONTACT_FROM` is on a domain that is not verified, or you use the test sender `onboarding@resend.dev` while `CONTACT_TO` is not the e-mail of the Resend account. Vercel runtime logs show Resend's reason (`Resend rejected the message 403 validation_error ...`).
- Without a verified domain use `CONTACT_FROM=onboarding@resend.dev` and `CONTACT_TO=<the e-mail you registered at Resend with>`.
- If `/api/contact` shows a Vercel login page instead of JSON, Deployment Protection is covering that address: open the production domain, or relax protection in Project → Settings → Deployment Protection.

## Editing content
- **Projects:** `src/data/projects.ts` (EN and RU text, stack, links). Screenshots go to `public/projects/<id>/` and are listed in `src/data/shots.ts`; every screenshot name needs a `shot.<name>` caption in both dictionaries (the build checks this).
- **UI texts, about, timeline:** `src/i18n/en.ts` and `ru.ts`.
- **Birth date and experience start:** `src/ts/core/dates.ts`.
- **Site URL for meta tags:** `index.html` (canonical, `og:url`, `og:image`) and `src/config.ts`.

## Deploy
The Vercel project auto-deploys from `main`. `vercel.json` sets the Vite framework preset and `dist` as the output directory; files in `api/` become serverless functions.

## License / Notes
Personal portfolio. Project screenshots belong to the respective repositories; brand names in the crypto and pawn-shop mockups belong to their owners.
