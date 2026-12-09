# ProFlow-Plumbing

ProFlow Plumbing – A modern, premium plumbing service website featuring immersive 3D visuals, interactive animations, responsive design, and a user-friendly experience to showcase plumbing services and drive customer inquiries.

**Live site: https://sayan30082000.github.io/ProFlow-Plumbing/**

This is the **Night Shift** design. Five pages (Home, Services, Pricing, About, Contact) plus a 404, with a 3D valve-wheel hero.

Built with React 19, TypeScript, Vite 6, Tailwind CSS 4, three.js / React Three Fiber, GSAP and Motion.

## Run it

```bash
npm install
npm run dev      # http://localhost:5313
npm run build    # production build in dist/
```

## Filling in the real details

Every business fact (phone, email, hours, service area, licence, insurance, guarantee, prices, response time) lives in one file: `src/content/business.ts`. Each value is a placeholder token such as `[Phone]` until you replace it. Tokens show on the site as dashed cyan chips; real values show as plain text, and the call links become `tel:` links automatically.

- Reviews are empty slots until real, permitted reviews are added.
- Photos are placeholders from Unsplash (`src/content/photos.ts`), each tagged "Placeholder photo".
- The booking form on `/contact` is a preview and does not send anything yet.
- `public/robots.txt` and `public/sitemap.xml` use `https://www.proflowplumbing.example`; swap in the real domain.

## Publishing

Every push to `main` rebuilds the site and publishes it to the `gh-pages` branch (`.github/workflows/pages.yml`), which GitHub Pages serves at the live link above. The workflow sets `PAGES_BASE_PATH=/ProFlow-Plumbing` so the site works from that sub-folder; locally it runs from `/` as usual.

Design tokens, components and motion rules are documented in `DESIGN-SYSTEM.md`.

## Licence

Apache License 2.0. See `LICENSE`.
