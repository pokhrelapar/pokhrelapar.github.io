# Apar Pokhrel: CV + Robotics Portfolio

Vite + TypeScript, no framework. Live at https://pokhrelapar.github.io

    npm install
    npm run dev       # local dev server
    npm run build     # type-check + production build -> dist/
    npm run preview   # serve the production build locally

## Editing content
All content lives in typed files under `src/data/`: `profile.ts`, `publications.ts`,
`experience.ts`, `news.ts`, `projects.ts`, `robots.ts`, `misc.ts` (teaching).
Add bullet points to a role's `highlights` array in `experience.ts` and they render automatically.
In `experience.ts`, `featured: true` marks the roles shown in the default "All" view.

## CV button
Drop your CV at `public/assets/pdf/cv.pdf`. The "CV" button in the nav appears automatically
once the file exists (and is hidden otherwise, so there is never a dead link).

## Publishing (GitHub Pages)
This repo is named `pokhrelapar.github.io`, so it is served at the root of that domain.

1. In the repo: **Settings > Pages > Build and deployment > Source: GitHub Actions** (one-time).
2. Push to `main`. `.github/workflows/deploy.yml` builds the site and publishes it.
3. Follow progress under the **Actions** tab; the site updates about a minute after each push.

## Fleet photos & capture game

Each fleet card opens a modal. Drop real photos into `public/assets/fleet/<slug>.jpg|png|webp`
(slugs: `kilua`, `naruto`, `asta`, `yuno`, `luffy`, `levi`, `davis346`, `evk4`, `d435i`) and they
replace the built-in illustrations in the modal and on the trading card. Cards you capture are
remembered in `localStorage`.
