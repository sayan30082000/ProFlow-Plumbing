# ProFlow 03 · Night Shift: design system

"Burst pipe at 2am? We pick up." A calm night dispatch room: deep navy, one cyan glow, one royal-blue button.
All tokens live in `src/index.css` (`@theme static`). All business facts live in `src/content/business.ts` as `[tokens]`.

## Palette
| Token | HEX | Role |
|---|---|---|
| `night` | #050B1E | page background |
| `panel` | #0A1430 | top bar, cards, footer, console |
| `panel-2` | #0E1B3D | raised panel (highlighted plan, console bar) |
| `white` | #FFFFFF | text, headings |
| `soft` | #B4C0DA | secondary text (9.9:1 on night) |
| `cyan` | #02DBF2 | the glow: status lights, rules, labels, focus ring. Never under white text |
| `cyan-ink` | #CFF6FB | text inside placeholder tokens |
| `royal` / `royal-hi` | #0441CF / #1A55E6 | Book a Plumber button only (white on royal 7.6:1) |
| `error` | #FF9DB0 | form errors (9.6:1 on night) |
| `gunmetal` | #3B4558 | the 3D valve |
| `line` / `line-2` | soft @ 16% / 30% | hairlines, borders |

## Type
Barlow Condensed 600/700, uppercase, for headings, labels, prices, clocks. Barlow 400/500/600 for body.
Scale: xs 13 · sm 15 · md 17 (body) · lg 20 · xl 26 · 2xl clamp(36–56) · hero clamp(48–96) · footer time clamp(60–96).
Numbers that tick or compare (clocks, prices) use `tabular-nums`.

## Spacing, grid, breakpoints
Spacing 2 · 4 · 8 · 12 · 16 · 24 · 32 · 48 · 80 · 120. Gutter clamp(16–56px), max width 1320px, 12-column grid with
asymmetric splits (7 + 4, 4 + 7, 3 + 8). Tap targets ≥ 44px (48 for the main controls).
Breakpoints: 1180 (header call link hides), 1024 (menu button, 2-col trust), 767 (single column, dispatch map becomes a vertical line), 480 (full-width buttons).

## Components (`src/components`)
`Ph` (the only way a fact is shown; `after=","` keeps trailing punctuation on the same line as the token) · `BookButton` (the one button, always "Book a Plumber" → /contact) · `CallLink` (text link; `/contact` until a real number exists, then `tel:`) ·
`Header` + `MobileMenu` (focus trap, Esc, scroll lock) · `Footer` (clock) · `StatusPanel` · `SectionHeading` · `PricingCard`/`PricingCards` (subgrid-aligned) ·
`ReviewSlot` (empty slots) · `Faq` (native details) · `Field` (aria-invalid / aria-describedby) · `Photo` (with "Placeholder photo" tag) · `Led` · `Seo` · `ValveHero` · `ValvePoster` · `DispatchMap` · `ClosingCta`.

## Motion rules
- One authored moment per page load: the valve's cyan glow comes up over 1.6s (ease-out cubic). Headline and copy are static.
- UI: 160ms press scale(0.97), 200ms colour/border, ease-out `cubic-bezier(0.23,1,0.32,1)`. Hover effects only under `(hover:hover) and (pointer:fine)`.
- Route change: Motion fade + 8px rise, 220ms in; exit 4px, then scroll to top.
- Scroll: GSAP ScrollTrigger only. The hero wheel turns a quarter as the hero leaves; the dispatch pulse is scrubbed through the "How a call-out works" section.
- Clock hands snap each second like a quartz movement (no sweep to reduce).
- `prefers-reduced-motion: reduce`: still valve (one frame), no torch, no scroll-driven motion, dispatch route shown complete, LED pulse off, transitions ~0.

## 3D rules
- `ValveCanvas` is `React.lazy` + `Suspense`, mounted only after a WebGL check; the SVG `ValvePoster` shows until the first frame and stays if WebGL is missing or the chunk fails (error boundary).
- `dpr={[1, mobile ? 1.25 : 1.75]}`; `frameloop="never"` when the hero is off-screen or the tab is hidden; `"demand"` under reduced motion.
- Geometry is built in code (lobed torus rim, swept tube spokes, hub, hex nut, stem, bonnet, pipe). Reflections from `RoomEnvironment` + PMREM. Mobile: fewer segments, 70 embers instead of 220, no pointer tilt, slower turn.
- All geometries, materials, textures and the PMREM target are disposed on unmount.
- The canvas is decorative (`aria-hidden`); nothing in it is interactive, so it needs no keyboard equivalent. The dispatch map's real content is the ordered list beneath it.

## Accessibility notes
Skip link, one h1 per page, landmarks (header, nav, main, aside, footer). Cyan focus ring everywhere (`:focus-visible`), including stretched card links (`:has()`) and radio "switches".
Form: inline errors with `aria-invalid` + `aria-describedby`, summary alert, focus moves to the first error; success state focuses its heading.
Focus moves to `<main>` after in-app navigation. Placeholder tokens have a dashed border and a `title` so they never read as real facts.

## Moodboard → where it's used
| Moodboard capture | Used for |
|---|---|
| Ironflow glowing block (`ealing-list_madegood-wireframe-room_ironflow-glow.jpg`, right) | Hero: gunmetal valve wheel with cyan fresnel edge, inner glow ring, halo and rising embers |
| Cursor-lit navigation bar (`buttons_liquid-glass_cursor-lit-nav_menus.jpg`) | Torch beam + cyan glint along the header; torch-lit hero photo and a point light in the 3D that follow the mouse |
| Exponential force-directed graph (`smoke-cursor_orbit-ring-product-viewer_force-graph.jpg`, right) | "How a call-out works": abstract night dispatch network with a pulse Your call → Plumber on the way → Fixed |
| Clock footer (`stay-wet-footer_amici-footer_clock-footer.jpg`, right) | Footer: analogue dial + large digital local time + "Emergency line: [Hours]" |
