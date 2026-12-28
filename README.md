# Mustafa's portfolio

A portfolio you drive through. Scrolling takes a yellow auto-rickshaw across a miniature Hyderabad: under the Charminar, over the cable bridge, through HITEC City, past a billboard for every project, and up to the fort where the road leads to AI. The light and dark themes are day and night in the same world.

![The opening scene](public/og.jpg)

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the production build |
| `npm run resume` | Rebuilds `public/resume.pdf` from the site content (needs Google Chrome) |

The build is a static site with relative paths, so `dist/` works on any static host, including GitHub Pages.

## Change it

| To change | Edit |
| --- | --- |
| Any text, job, project or skill | `src/content.ts`, then run `npm run resume` |
| Where each section sits on the road | `stops` in `src/world/route.ts` |
| Camera angles | `shots` in `src/world/CameraRig.tsx` |
| Day, sunset and night colours | `keys` in `src/world/Atmosphere.tsx` |
| Buildings | `src/world/buildings.ts` |
| Billboard artwork | `src/world/paint.ts` (every project `id` needs a palette and an emblem) |

## How it works

- The road is one curve. Each page section has a stop on it, and scroll position is mapped to a point between stops.
- All 3D models are generated in code and merged into a few meshes per landmark. Nothing is downloaded.
- The text is ordinary HTML above the canvas, so it can be read, selected and indexed, and still works without WebGL.
- With reduced motion turned on, the camera cuts between stops instead of travelling.

Built with React, TypeScript, Three.js, React Three Fiber, Lenis and Vite.
