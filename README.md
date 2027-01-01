# Mustafa's portfolio

A portfolio you drive through. Scrolling takes a yellow auto-rickshaw across a miniature Hyderabad: under the Charminar, over the cable bridge, through HITEC City, past a billboard for every project, and up to the fort where the road leads to AI. The light and dark themes are day and night in the same world.

**[Take the drive](https://mustafa-alkaf.github.io/mustafa-portfolio/)**

![The opening scene](public/og.jpg)

## Things to try

- **Play the drive** runs the whole route like a film.
- **Narrate** reads out one line about each stop. The same lines always show as captions.
- **Drive** hands you the auto: arrow keys, WASD or touch pads, H for the horn. The eight skill coins sit in both lanes, and traffic moves over for you.
- **Skills** shows each core skill next to the projects it was used in. Click a project to see it up close.
- **Click a billboard** for a close-up of the project.
- **Collect all eight coins** and there are fireworks at the fort.
- **Rain** and **Sound** switch on the monsoon and the engine. These sounds are synthesised in the browser.
- **AI**, near the end, has a small neural network that trains in the browser. Tap it to add dots it doesn't expect.
- **Ask driver** answers questions, takes you to the right place and follows orders: try "make it rain" or "make it night".
- **Quick view** is the whole portfolio as a one-page website, illustrated with pictures taken in the 3D city.

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the production build |
| `npm run typecheck` | Type-checks the site and the server |
| `npm run driver` | Runs the optional AI server for "Ask driver" |
| `npm run resume` | Rebuilds `public/resume.pdf` from the site content (needs Google Chrome) |

Every push to `main` builds the site and publishes it to GitHub Pages ([deploy.yml](.github/workflows/deploy.yml)). The build uses relative paths, so `dist/` works on any other static host too; if the address changes, update `og:url` and `og:image` in `index.html`.

## Change it

| To change | Edit |
| --- | --- |
| Any text, job, project or skill | `src/content.ts`, then run `npm run resume` |
| A project close-up | `studies` in `src/content.ts` |
| The narration | `say` in `src/content.ts`, one line per stop, then record it (below) |
| Which skills get a spot on the road signs | `skillStops` in `src/content.ts` |
| The driver's built-in answers | `src/driver.ts` |
| Where each section sits on the road | `stops` in `src/world/route.ts` |
| Camera angles | `shots` in `src/world/CameraRig.tsx` |
| Day, sunset and night colours | `keys` in `src/world/Atmosphere.tsx` |
| Buildings | `src/world/buildings.ts` |
| Billboard artwork | `src/world/paint.ts` (every project `id` needs a palette and an emblem) |

### Record the narration

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), which runs on your own computer. This needs macOS and downloads about 330 MB the first time:

```bash
npm install --no-save kokoro-js
npm run narrate                # records the lines that changed
npm run narrate -- am_fenrir   # records everything again in another voice
npm run scenes                 # retakes the city pictures used in Quick view
```

To use your own voice instead, replace the files in `public/voice/`; each is named after its stop. A line whose text has changed since it was recorded stays silent, so for your own recordings copy the new text into `src/voice.json` too.

### Add screenshots or a demo clip to a close-up

Put the file in `public/projects/` and add it to that project's entry in `studies`:

```ts
media: [{ type: 'video', src: 'smartvision.mp4', alt: 'SmartVision labelling cars in a street video' }],
numbers: [['41', 'diseases']],
```

Both are optional. Only add client screens the client has agreed to share.

## AI answers (optional)

"Ask driver" works without any setup, using answers looked up in `src/content.ts`. To have Claude write the answers instead:

1. Copy `.env.example` to `.env`.
2. Sign in: `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`. If you use the sign-in, delete the empty `ANTHROPIC_API_KEY=` line from `.env`.
3. Run `npm run driver` in one terminal and `npm run dev` in another.

Each question is billed to your Claude account. The server allows 6 questions a minute per visitor and 200 a day in total (`DRIVER_DAILY_LIMIT`; the count restarts with the server), so set a spending limit in the Claude Console as well. If the server is off, over its limit or fails, the site uses its built-in answers.

To put it online, `server/driver.ts` needs a host that runs Node 22.18 or later. Set `ANTHROPIC_API_KEY` and `ALLOWED_ORIGINS` there, and `VITE_DRIVER_URL` when building the site. A static host such as GitHub Pages can serve the site but not this server.

## How it works

- The road is one curve. Each page section has a stop on it, and scroll position is mapped to a point between stops.
- All 3D models are generated in code and merged into a few meshes per landmark. Nothing is downloaded.
- The text is ordinary HTML above the canvas, so it can be read, selected and indexed, and still works without WebGL.
- With reduced motion turned on, the camera cuts between stops instead of travelling.

Built with React, TypeScript, Three.js, React Three Fiber, Lenis and Vite.
