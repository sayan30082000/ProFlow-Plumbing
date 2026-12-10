# ProFlow-Plumbing

ProFlow Plumbing – A modern, premium plumbing service website featuring immersive 3D visuals, interactive animations, responsive design, and a user-friendly experience to showcase plumbing services and drive customer inquiries.

**Live site: https://proflow-plumbing-bobby.netlify.app**

Also on GitHub Pages: https://sayan30082000.github.io/ProFlow-Plumbing/

This is the **Night Shift** design. Five pages (Home, Services, Pricing, About, Contact) plus a 404, with a 3D valve-wheel hero.

Built with React 19, TypeScript, Vite 6, Tailwind CSS 4, three.js / React Three Fiber, GSAP and Motion.

## Run it

```bash
npm install
npm run dev      # http://localhost:5313
npm run build    # production build in dist/
```

## Sample details (replace before a real launch)

The site is a design-capstone demo, so its business details are **sample data**: the brief's values plus typical 2026 US figures. The footer says so.

- Phone, email, hours, service area, licence, insurance, guarantee, arrival time, after-hours fee and plan prices: `src/content/business.ts`.
- The "Common jobs" rate card on `/pricing` and the starting price/time on each service card: `src/content/prices.ts`.
- Reviews (Home and About) are sample reviews from the brief; swap in real ones, used with permission.
- Photos are Unsplash images (`src/content/photos.ts`).
- The booking form on `/contact` is a preview and does not send anything yet.
- `public/robots.txt` and `public/sitemap.xml` use `https://www.proflowplumbing.example`; swap in the real domain.
- Once the details are real, remove the sample-data line from `src/components/Footer.tsx`.

A value wrapped in square brackets (e.g. `[Phone]`) still renders as a dashed placeholder chip, so any detail can be blanked out again the same way.

## Publishing

The main live site is on Netlify (https://proflow-plumbing-bobby.netlify.app), served from the site root. `public/_redirects` sends every path to `index.html`, so links straight to a page such as `/services` work there.

Every push to `main` also rebuilds the site and publishes it to the `gh-pages` branch (`.github/workflows/pages.yml`), which GitHub Pages serves at https://sayan30082000.github.io/ProFlow-Plumbing/. The workflow sets `PAGES_BASE_PATH=/ProFlow-Plumbing` so the site works from that sub-folder; locally it runs from `/` as usual.

Design tokens, components and motion rules are documented in `DESIGN-SYSTEM.md`.

## Licence

Apache License 2.0. See `LICENSE`.
