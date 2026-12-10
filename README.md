# Apar Pokhrel — CV + Robotics Portfolio

Vite + TypeScript, no framework.

    npm install
    npm run dev      # local dev
    npm run build    # type-check + production build -> dist/

## Editing content
All content lives in `src/data/*.ts` (typed). Add bullets to a role's `highlights`
array in `experience.ts` and they render automatically.

## Before deploying
- Put your CV at `public/assets/pdf/cv.pdf` (the old site served it at /assets/pdf/cv.pdf).
- Push to `main`; `.github/workflows/deploy.yml` publishes to GitHub Pages
  (Settings > Pages > Source: GitHub Actions).
