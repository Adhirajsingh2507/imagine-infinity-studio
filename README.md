# Imagine Infinity Studio — website

The studio's new website, built from scratch from the owner's draft (`draft.odt`). It is a
dark, cinematic, visual-heavy site for a studio with four fixed pillars — **Marketing**,
**Website & CRM**, **Optimisation** and **AI** — with a spinning ray-marched 3D globe as the
home page's centrepiece and the previous site's intro sequence and music carried over.

> **Status (2026-11-03): in progress.** The project skeleton, media, copy and build pipeline are
> done; the pages and sections are being built by [Weave](https://github.com/Adhirajsingh2507/Weave)
> agents one at a time. Until a page's agent finishes, that page shows a placeholder heading.
> See [Build progress](#build-progress).

---

## The site at a glance

| | |
|---|---|
| Pages | Home, Services, Our Work, About, Contact (+ a shared nav and footer) |
| Look | Near-black ground, soft violet and peach-gold light blooms, thin serif display headings, image-led cards — `content/mockup.jpg` |
| Signature visual | A spinning, ray-marched HD planet in WebGL2 (home hero) |
| Opening | Loader → "Enter" gate (unlocks sound) → `intro.mp4` → site, on every home-page load |
| Sound | Intro track with the video, then a looped ambient bed that follows the visitor across pages |
| Contact | Enquiry form that opens WhatsApp or email pre-filled — no backend |
| Stack | Vite 8 + React 19, multi-page, plain CSS, WebGL2 via the vendored `engine-ecosystem` packages |
| Hosting | Vercel (static), strict security headers |

### Creative rule

Home creates **curiosity**, Services creates **understanding**, Work creates **trust**, Contact
creates **action**. The four pillars stay consistent everywhere, each with its own visual
identity:

| Pillar | Visual identity |
|---|---|
| 01 Marketing | cinematic footage and motion graphics |
| 02 Website & CRM | interactive 3D interfaces |
| 03 Optimisation | visualised networks of discovery |
| 04 AI | intelligent agents and connected workflows |

---

## Pages and sections

Copy for every section is in `content/site-copy.md` (from the draft, used verbatim).

### Home — `index.html`
| Section | What it is |
|---|---|
| `opening` | Loader ("AN IDEA TAKES SHAPE", gold progress bar, %), Enter gate (with / without sound), full-screen `intro.mp4` with Skip, then fade into the site |
| `home-hero` | "The next version of your business starts here." over the spinning **globe**; Marketing × Website & CRM × Optimisation × AI; *Explore What We Do* / *View Our Work* |
| `pillars` | "Four pillars. Infinite possibilities." — four interactive cards, each in its pillar's identity |
| `selected-work` | "Less talk. More creation." — portfolio wall, *View All Projects* |
| `difference` | "Not built to follow the curve. Built to move beyond it." |
| `home-cta` | "Your next big move starts with an idea." — *Start a Project* |

### Services — `services.html`
`services-hero` ("Four pillars. One connected studio.") → `svc-marketing` → `svc-website-crm`
→ `svc-optimisation` (SEO / GEO / AEO, with the no-ranking-guarantee note) → `svc-ai` (voice
agents, chatbots, custom agents) → `services-cta` ("Have a challenge in mind?").

### Our Work — `work.html`
`work-hero` ("Ideas are only the beginning.") → `projects`: Sajawat Jewellery, Nav Shristi,
Ornate.Aura, Selected Website Projects, AI & Automation Projects. Each case study uses
Challenge → Approach → Execution → Outcome; until the owner supplies the detail it shows
"Case study coming soon". **No results or metrics are invented.**

### About — `about.html`
`about-hero` ("A studio for businesses that refuse to stand still.") → `philosophy` (Curiosity
over convention · Execution over empty promises · Progress over complacency) → `founder` (a
note from Mohit Shaw, founder).

### Contact — `contact.html`
`contact-hero` ("Tell us what you're imagining.") → `enquiry`: name, business, work email, what
you need (Marketing / Website & CRM / Optimisation / AI / a combination), project details.
After validation the visitor chooses **Send on WhatsApp** (`wa.me/918910224894`) or **Send by
email** (`hello@imagineinfinity.studio`), both pre-filled. Direct contact: +91 89102 24894 ·
Kolkata, India.

### Shared
`nav` (logo, links, current page marked, *Start a Project*, mobile menu) · `footer` (tagline,
links, socials, © 2026) · `soundtrack` (floating sound toggle + the audio engine) · `globe`.

---

## How the signature pieces work

### The globe
A single full-screen WebGL2 pass whose fragment shader ray-casts an analytic sphere per pixel:
procedural continents (fbm noise), ocean specular glint, peach-gold night-side city lights, a
violet atmosphere rim from marching the atmosphere shell, a soft terminator, slow rotation and
slight pointer parallax. It renders into an HDR target and reuses the engine's post chain —
bright pass → separable blur ×2 → composite (bloom + ACES tone mapping + vignette) — from
`engine/render-webgl2`. Pixel ratio is capped at 2, the pass runs at reduced scale on small
screens, and the loop stops off-screen or when the tab is hidden. Reduced motion renders one
still frame; no WebGL2 falls back to a CSS gradient planet.

`engine-ecosystem` has no ray tracer of its own (its renderer is rasterised Cook-Torrance PBR;
WebGPU is still "planned"), so the ray marching lives in this site's shader while the engine
provides the GL plumbing, HDR targets and post-processing.

### Opening and sound
Ported from the previous Imagine Infinity site (`content/old-site-intro.txt`). Browsers block
sound until the visitor interacts, so the Enter button is the gesture that starts audio.
`animation_video.mp3` plays with the intro video, then crossfades into the looped
`Website.mp3` bed. The bed's position is saved every 500 ms, so on the next page it resumes
where it left off (fading in on the visitor's first tap or key press). Sound preference is
remembered. Reduced motion skips the video. Automated browsers (`navigator.webdriver`) skip the
whole sequence so screenshots and checks see the page itself.

### Brand overrides
The base style is Weave's **aurora** guide (`styles/tokens.css`, `styles/theme.css`, generated).
`styles/brand.css` applies the owner's decision that the mockup wins: peach-gold `#E8B98A`
replaces aurora's teal and rose, and h1/h2 use a thin serif (system serif stack — no webfonts
are bundled).

---

## Project layout

```
index.html services.html work.html about.html contact.html   page entries (metadata lives here)
src/entries/<page>.entry.jsx   mounts src/pages/<page>.jsx once it exists, else a placeholder
src/pages/<page>.jsx           a page: nav, <main>, its sections, footer       (built by agents)
src/sections/<id>.jsx|.css     one section/component each                      (built by agents)
src/lib/                       shared code (soundtrack, globe)                 (built by agents)
engine/                        vendored @engine/math and @engine/render-webgl2
styles/                        tokens.css + theme.css (Weave, aurora), base.css, brand.css
assets/                        intro.mp4, Logo.jpeg, audio/*.mp3 — served as-is
content/                       site copy, mockup, old-site intro excerpt (agent reference)
design/                        source media Weave acquires assets from
CLAUDE.md                      build rules and specs every agent follows
weave.brief                    the Weave brief: style, packs, pages, components, assets
scripts/                       check.mjs, postbuild.mjs, link-deps.mjs
film/                          Earth film: data fetch, Blender scene, render, encode (data/, render/ untracked)
assets/film/                   encoded stage clips + posters the home hero plays (final 1080p render)
thermal-sentry/                render watchdog — its own git repo, ignored here
```

## Earth film

The home hero's Earth fly-in is pre-rendered in Blender 5.2 (CPU Cycles) from `film/`:

| Step | Command (from the repo root) | Output |
|---|---|---|
| data | `film/data/.venv/bin/python film/fetch_osm.py`, `fetch_landsat.py`, `prep_textures.py` | `film/data/` |
| scene | `blender -b -P film/build_scene.py` | `film/data/earth_film.blend` |
| render | the `systemd-run` command in `thermal-sentry/README.md` (1920² square frames, 32 spp, skips frames already done) | `film/render/r1920/####.png` |
| encode | runs after the render in the same unit (`film/encode.py final …`) | `assets/film/<stage>-<16x9\|9x16>.{webm,mp4,jpg}` |

The full render is 696 frames, about 21 h on this laptop, so it runs under thermal-sentry and
can be stopped and resumed any time (only the frame in progress is lost). Check progress with
`ls film/render/r1920/*.png | wc -l` and `thermal-sentry/thermal_sentry.py status`. After the
log ends with `ENCODE DONE`, commit the clips in `assets/film/`.

## Commands

```bash
pnpm install
pnpm dev        # local dev server
pnpm build      # vite build → dist/, copies assets/, writes dist/vercel.json
pnpm check      # structural checks: page metadata, one h1, alt text, tokens present
pnpm preview    # serve dist/
```

## How it is built (Weave)

The owner's draft became `weave.brief` (style **aurora**, policy packs **a11y, web-security,
performance, seo**). Weave compiled it into a design document of 30 items (5 pages, 23
components, 2 assets), froze acceptance criteria before any code existed, and builds each item
with a sandboxed Claude Code agent in its own git worktree. Every piece must pass `pnpm build`
and `pnpm check` plus its own criteria; risky changes and policy failures stop at a gate for a
person to approve. The whole site is then rendered with Playwright, screenshotted, and checked
against the policy packs before a pre-release approval.

```bash
weave status                     # where the run is
weave gates                      # anything waiting for approval
weave approve <gate-id> --assets ./design --concurrency 1
weave report --html report.html  # the full traceable record of the run
tmux attach -t weave-infinity    # watch the agents
```

Pass `--assets ./design` on every approve — Weave does not remember the asset folder between
commands.

## Deployment

Vercel, static. `vercel.json` sets `cleanUrls` and the security headers (HSTS, nosniff,
DENY framing, strict referrer, permissions policy, and a CSP that allows only the site's own
files). Preview deployments are made during the build; production follows Weave's pre-release
gate.

## Build progress

| Item | State |
|---|---|
| Skeleton, pipeline, copy, media, brand overrides | done |
| Assets: intro video, logo | acquired and within budget |
| `about-hero` | built, approved |
| Remaining 22 components and 5 pages | being built by Weave, one at a time |
| Whole-site QA, policy packs, pre-release gate | pending |
| Production deploy | after the pre-release gate |

## Still needed from the owner

- Photos and video for the work wall, pillars and case studies, and a founder portrait (labelled
  placeholders stand in until then).
- Case-study details and verified outcomes.
- Instagram and LinkedIn URLs (shown as "coming soon").

## Credits

Copy and direction: Imagine Infinity Studio (`draft.odt`). Intro video, logo and music: from the
previous Imagine Infinity site. 3D plumbing: [engine-ecosystem](https://github.com/Adhirajsingh2507/engine-ecosystem).
Orchestration: [Weave](https://github.com/Adhirajsingh2507/Weave).
