# Code review (round 12)

Scope: `src/ts`, `src/styles`, `src/i18n`, `src/data`, `api/`, `scripts/`, `public/`, config. The refactor was strictly
behaviour-neutral: the build, API tests and the 111 e2e checks pass, and 44 baseline screenshots (desktop and phone,
light and dusk, EN and RU, popups, nav, contact, timeline) match pixel for pixel (tolerance: 40 pixels with a difference above 8/255).

## Fixed

| Area | Finding | Change |
|---|---|---|
| Structure | 15 flat files in `src/ts`, 9 flat style files | `core / ui / features/*` for TypeScript, `themes / base / components / layout / features` for CSS; i18n runtime moved next to the dictionaries |
| Long files | `about.ts` (render of 6 blocks), `contact.ts` (form + validation + clipboard), `main.ts` (language button, ripple) | split into `intro`, `hero/stats`, `timeline`, `documents`, `skills`; `validate`, `copyMail`; `langButton`, `ripple` |
| Duplicates | `utils.ts` mixed DOM, motion and storage helpers | `core/dom`, `core/motion`, `core/storage` |
| Duplicates | Pill: two loops resetting `active` and ARIA state | one `setState` helper |
| Duplicates | Reveal: the same "add class, observe or show" in two functions | one `watch()` |
| Duplicates | Contact: field error messages written twice (client rules and server-reported fields) | `requiredError()` in `validate.ts` |
| Duplicates | Phone query string in JS and CSS | one `SMALL_SCREEN` constant (CSS keeps a commented twin) |
| Duplicates | Font stack 4x, easing curves 3x in CSS | `--font`, `--ease-out`, `--ease-spring` tokens |
| Dead code | unused dependency `@fontsource-variable/inter`, `SITE_URL`, CSS variables `--leaf` and `--shine`, i18n keys `feat.live` and `contact.telegram`, `Pill.items` | removed |
| Flaky test | scenery budget check counted CSS transitions as animations | counts running CSS animations only |

## Checked, no change needed

- **XSS:** every dynamic string put into `innerHTML` goes through `esc()` (or `rich()`, which escapes first); the remaining
  `innerHTML` strings are static markup (scenery SVG, waves).
- **API:** body size limit, honeypot, validation with a strict e-mail pattern before `reply_to`, origin check, per-IP rate limit,
  generic error codes, no secrets in the repo or in responses (the GET health check lists variable names only).
- **Dialogs:** native `<dialog>.showModal()` gives the focus trap and Esc; focus returns to the opener on close; the dialog is labelled by its title.
- **Reduced motion:** CSS animations and JS motion (background, pill, popup flight) all respect it.
- **Types:** `strict` plus `noUncheckedIndexedAccess`, no `any`, no non-null assertions in `src`.
- **Unused assets and CSS classes:** none found (document page images are loaded by path from `docPages`).

## Left as is, and why

- `LIMITS` exists in `src/config.ts` and in `api/contact.ts`. The function is deployed separately and importing from `src` would couple the two builds; a comment and a test keep them aligned.
- Colour values inside gradients (blues and greens) are repeated many times. Turning every one into a variable would hurt readability of the gradients and risks visual drift; only shared non-colour tokens were extracted.
- Pixel measurements (card sizes, paddings) stay literal; they are tuned per component.
- `popup.ts` mixes markup building and gallery behaviour (about 130 lines). Splitting it is possible but gains little now.
- Gzip size of the JS bundle is about 0.6 kB larger than before the refactor (raw size is 0.01 kB smaller): moving modules changed their order in the bundle, which compresses slightly worse. No code was added.

## Recommendations (prioritised)

1. **Content-Security-Policy header** in `vercel.json` (self-hosted fonts and images make a strict policy easy; inline theme script needs a hash).
2. **Persistent rate limit** for the contact function (the in-memory limit resets on each cold start); a small KV store would fix it.
3. **Unit tests for `validate.ts` and the date helpers** (pure functions, easy to test with the Node runner already used for the API).
4. **Visual regression in CI:** the screenshot comparison used for this refactor can run on every push (headless, reduced motion, seeded random).
5. **Localised `<noscript>` text** and a visible keyboard hint for the gallery arrows.
6. Split `popup.ts` into markup and gallery modules if the popup grows further.
