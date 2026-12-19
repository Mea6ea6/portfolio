<div align="center">
  <img src="images/x-icon/__x-icon.svg" width="88" alt="Portfolio icon">

# Portfolio
**Frontend developer portfolio of Igor Malikov — static HTML, CSS and vanilla JS.**

[![Live demo](https://img.shields.io/badge/Live%20demo-open-111827?style=for-the-badge)](https://portfolio-sigma-liart-35.vercel.app/)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)

<img src="docs/screenshots/home-desktop.png" width="720" alt="Portfolio hero section">
</div>

## About
A single-page personal portfolio: a short intro, tools, a timeline, downloadable documents and a filterable list of projects (course work, crypto-site landing mockups and multi-page projects). It is built without frameworks or a build step; content is rendered from plain data arrays by small component scripts.

## Screenshots
| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/home-desktop.png" width="520" alt="Hero, desktop"> | <img src="docs/screenshots/home-mobile.png" width="200" alt="Hero, mobile"> |

<img src="docs/screenshots/portfolio-desktop.png" width="720" alt="Projects section with filters">

## Features
- **Sections:** hero, Dev Tools (skills), About me, Portfolio and a Contacts footer, with anchor navigation.
- **Projects filter:** All / Multi-page / Landing / Course buttons show or hide project cards with a fade transition (`components/Filter.js`).
- **Project cards:** rendered from `utils/constants.js` via an HTML `<template>`; each has GitHub and preview links.
- **Tools:** skill badges (CSS, HTML, JS, React, TypeScript, VS Code, GitHub, Git, Figma, …) rendered from data, each linking to documentation.
- **Timeline:** education and work history rendered from data (`components/Timeline.js`).
- **Documents:** an accordion with the resume (download) and course certificates in English and Russian, stored as PDFs in `docs/`.
- **Copy to clipboard:** the contact button copies the value to the clipboard with a "copied" tooltip (`components/Copy.js`).
- Responsive layout, dark design with CSS custom properties in `variables/root.css`. There is no theme switcher.

## Tech stack
- HTML5, CSS3 (custom properties, `normalize.css`, local fonts)
- Vanilla JavaScript (no bundler, no dependencies)
- Hosting on Vercel

## Project structure
```
index.html        # page markup and <template>s
components/       # Tool, Timeline, Docs, Filter, Project, Copy scripts
utils/            # constants.js — data for tools, timeline, docs, projects
pages/            # index.css, index.js (page entry)
variables/        # CSS custom properties
vendor/           # normalize.css and fonts
images/           # favicon, header background, photo
docs/             # resume and certificate PDFs, screenshots
```

## Getting started
No install needed. Open `index.html` in a browser, or serve the folder:
```bash
npx serve .
```

## Notes
Personal project. Some project links point to educational layout mockups; brand names and logos belong to their owners.
