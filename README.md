# Vidyashankar Yadav: portfolio

An interactive 3D portfolio with light and dark themes. One shared WebGL canvas runs behind the page. It holds a futuristic
technology campus that the camera travels through as the page scrolls, and in front of it every section and project has
its own 3D model: an engineering core, a working model per technology group, a six-layer
architecture stair, an agent processing line and one scene for each project.

| Part | Stack |
|---|---|
| `client/` | React, Vite, TypeScript, Tailwind CSS, Three.js (React Three Fiber), GSAP, Framer Motion, Lenis |
| `server/` | Node.js, Express, TypeScript, Zod, Nodemailer. Contact form, GitHub data and the chat assistant |
| Root | Dockerfile (two targets), Docker Compose, Nginx |

There is no database: nothing on the site needs to be stored.

## Before you publish

Missing facts are shown as dashed "To add" notes, never invented. Fill them in here:

| What | File |
|---|---|
| Email, LinkedIn, resume, availability | `client/src/data/site.ts` |
| Company, designation, dates, leadership | `client/src/data/experience.ts` |
| Degree, institution, years | `client/src/data/education.ts` |
| Live links, repositories, screenshots | `client/src/data/projects.ts` |
| Repository descriptions | `client/src/data/github.ts` |

Then set `showPlaceholders: false` in `site.ts`. Anything still empty is hidden.

- **Resume:** put the PDF in `client/public/resume/`, check `resume.path`, set `resume.available: true`.
  Until then the button reads "Request Resume" and opens the contact form.
- **Screenshots:** add a file to `client/public/images/` and set `thumbnail: "/images/name.webp"`.
  It appears in the case study, below the features.
- **Portrait:** shown only as the Vidya AI Agent icon (`client/public/images/agent-avatar.jpg`). `profile.webp` stays in `client/public/images/` and is only named in the structured data
  for search engines (`scripts/seo.ts`).

Other content: `about.ts`, `skills.ts`, `architecture.ts`, `ai.ts`, `process.ts`. A skill marked `exploring` is shown
as study, not as project experience. Run `npm test` in `client/` after editing: it catches broken project references
and missing files.

## Run locally

Requires Node.js 22 or later.

```bash
cp .env.example .env
cd server && npm install && npm run dev      # API on port 4000
cd client && npm install && npm run dev      # site on http://localhost:5173, in a second terminal
```

| Command | In | Does |
|---|---|---|
| `npm run typecheck` | both | TypeScript check |
| `npm test` | both | Content checks (client), API tests (server) |
| `npm run build` | both | Production build into `dist/` |

## Contact form

Set `SMTP_HOST`, `MAIL_FROM` and `MAIL_TO` (plus `SMTP_USER` and `SMTP_PASS` if your provider needs them).
Without them the form tells visitors that the message was not sent.
Messages are validated on both sides, limited to 5 per 15 minutes per address, and filtered with a hidden field and a timing check.

## Chat assistant

The photo button, "Vidya AI Agent", opens a 3D conference room where the agent answers from the site's content, by text or voice.

- It runs on Groq. Set `GROQ_API_KEY` in `.env` (from https://console.groq.com/keys). Without it the assistant says it is not connected.
- Its knowledge is generated from `client/src/data` by `server/scripts/knowledge.ts`, before dev, build and test. After editing content,
  restart the API. Each question is sent with a short summary of the site plus the sections that match it
  (`server/src/services/retrieval.ts`), because Groq limits tokens per minute. A few sentences written directly in section components are repeated in that script.
- `CHAT_MODEL` picks the model and `CHAT_DAILY_LIMIT` caps answers per day. Each visitor address gets 20 questions per 10 minutes.
- Voice uses the browser's own speech recognition and speech synthesis (English and Hindi). Recognition works in Chrome, Edge and Safari,
  needs HTTPS or localhost, and the browser may send the audio to its own speech service. Where it is missing, the mic button is hidden.

## Deploy with Docker

```bash
cp .env.example .env     # set VITE_SITE_URL, the SMTP values and TRUST_PROXY=1
docker compose up -d --build
```

The site is on `http://localhost:8080` (`WEB_PORT`). Nginx serves the client and forwards `/api` to the API container,
which is not exposed itself.

## Deploy with Dokploy

1. Push this repository to your Git host.
2. In Dokploy create a **Compose** service from the repository, with compose path `docker-compose.yml`.
3. Under **Environment** add the values from `.env.example`. Set `VITE_SITE_URL=https://your-domain` and `TRUST_PROXY=2`
   (3 if Cloudflare proxies the domain).
4. Under **Domains** add your domain for service `web`, container port `80`, with HTTPS on.
   Pick a free `WEB_PORT`, or remove the `ports` block, since Dokploy routes to the container directly.
5. Deploy, then check `/`, `/work/hisaab`, `/api/health` and `/sitemap.xml`.

`VITE_` values are baked in at build time, so redeploy after changing them.

To run two Dokploy **Application** services instead, build the same Dockerfile twice with targets `web` and `api`, and set
`API_UPSTREAM=<api-service-name>:4000` on the web service.

## Themes

Light is the default for every first visit. The switch in the header saves the choice in `localStorage`.
To follow the visitor's device instead, set `data-theme-default="system"` on `<html>` in `client/index.html`.
`client/public/theme.js` applies the theme before first paint. It is a separate file because the content security policy
forbids inline scripts. Page colours are the variables at the top of `src/styles/index.css`; 3D colours are in
`src/components/3d/materials.ts`.

## The campus

All paths are under `client/src/components/background3d/`.

- `path.ts` is the camera route. A waypoint with `section: "id"` is where the camera stands when that page section is in view,
  so reordering or resizing sections needs no other change. `shift` moves the view beside the text, `calm` veils it.
- `life.ts` draws the people and their desks: one shared figure for walkers and one for seated workers, animated in the shader.
  `layout.ts` says where each one sits or walks.
- `layout.ts` places every structure, as plain data. `npm test` fails if the camera route runs into one.
- `scene.ts` builds it (instanced, one draw call per shape and material) and animates traffic, data streams, the neural network
  and lifts. `materials.ts` holds the day and night looks and the façade, ground and sky shaders.
- `background.ts` drives it from scroll position and theme. `hooks/useCampusScroll.ts` measures the sections with ScrollTrigger.

Everything is generated in code: no model or texture files. Phones get fewer details and no shadows, slow GPUs lose shadows
and particles, reduced motion cuts between section viewpoints, and without WebGL a drawn skyline (`public/images/campus-*.svg`) is shown.

## How the 3D models work

All paths are under `client/src/components/3d/`.

- `Stage.tsx` is a window in the page: `<Stage scene="hero" />`. It loads no Three.js. Children with `data-node="id"` are
  ordinary page elements that follow the matching `<Anchor id>` in the scene.
- `World.tsx` owns the single renderer. It draws the campus, then each stage that is on screen, in its own rectangle.
- `scenes/` holds the scenes, registered by name in `scenes/index.ts`. `projects.tsx` has one scene per project, keyed by slug.
  The labels of its parts, and the architecture layer each belongs to, are in `src/data/projectParts.ts` (checked by `npm test`).
- `Diagram.tsx` turns a list of components and cables into a scene: placement, callouts, selection and moving signals.
- `build.ts` is the modelling kit. A model is a function that adds bevelled parts to a `Builder`, which merges them by material.
  `parts.ts`, `scenes/props.ts` and `scenes/systems.ts` are the models. All are made in code, so there are no asset licences to track.
- `materials.ts` has every material twice, for the light studio and the dark one. `screens.ts` draws the displays and
  `atlas.ts` the printed text and logos. The displays are illustrations, not screenshots.

The 3D code loads after the page has painted, and a scene is built only when it comes near the screen. Resolution drops
automatically on slow GPUs. With reduced motion, scenes are still and drawn only when something changes. Without WebGL 2 the
page shows stills from `public/images/scenes/` and lists instead. After changing a model, retake them with
`scripts/stills.mjs` (instructions are in the file).
