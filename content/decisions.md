# Imagine Infinity Studio — decisions & build log

Every decision the owner has made, and what is being built from it. Agents: these decisions
override older guidance anywhere else in the repo (including the "aurora" look in CLAUDE.md
history). When something here is marked **PROPOSED**, it is waiting for the owner — do not build
it as final.

Last updated: 2026-12-07.

---

## 11. Mobile audit and visual-first phones (owner, 2026-12-07)

Owner: "open a mobile emulator and find all the gaps — overlapping text, missing text and more —
and fix it; keep it visual heavy, not text heavy." Audited every page in visitor mode on iPhone SE
(375 × 667), Pixel 7, Galaxy S9+ and iPhone 14 Pro Max (script: overlaps, clipped and invisible
text, small type, tap targets, sideways scroll; plus screenshots every half screen).

**Fixed:** headline word masks clipped descenders (g, p) on every heading; the phone chapter pill
covered buttons and headlines (it now steps away while scrolling down and returns on the way
up); the film's stage readout ran into "Skip film"; the About stage readout sat on the headline;
plate and model captions broke mid-label; the service model's two caption halves collided; view
buttons wrapped; text links were ~33 px tall (now 44 px).

**Visual-first on phones** (copy unchanged, nothing removed): the home globe gets its own stage
above the words (bigger, nothing on top of it); the About sequence carries only the headline and
its line — the two paragraphs follow on an ink band; the Services lists become a swipe row of
cards per pillar (every item still on its card, "Swipe →" cue, keyboard-scrollable), so each
pillar reads as model → cards rather than a wall of text; on short phones (≤ 760 px tall) the
model no longer pins.

## 10. Grain, light and magnetism (owner, 2026-12-07)

From the owner's "cinema reel meets interactive story" spec — everything else in it was already
built (§7–§9). Added: a faint animated **film grain** over the whole page (#37; still under
reduced motion); a soft **gold light** behind the wireframe that drifts across the frame over
the length of the page, so the colour shifts from chapter to chapter (#16/#38, transform only);
**magnetic buttons** on laptops (#28 — `.btn` leans up to 8 px towards the mouse). No new
dependencies; touch and reduced motion unaffected except the still grain.

## 9. Mobile-first pass (owner, 2026-12-07)

From the owner's mobile blueprint (thumb-zone chrome, film-reel chapter scrubber, sticky
scrollytelling, view switcher, GPU-only motion). Built without new dependencies:

| Spec item | Built as |
|---|---|
| Thumb-zone chrome | Top bar 52 px on phones; the chapter readout becomes a pill above the bottom safe area. |
| Film-reel chapter scrubber | Tap the pill for the chapter list; drag across it to scrub chapter to chapter (touch). Hidden over the Earth film (own stage readout), while a form field has focus and at the footer. |
| Sticky scrollytelling | Services on phones: the pillar model stays pinned in the top of the screen while the spec copy scrolls beneath it, turning through its views. |
| Director's-cut view switcher | Front · Three-quarter · Profile · Plan buttons under every service model (phones and laptops); a tap picks the view until the scroll moves on. |
| Work / pillars carousels | Native swipe rows: the centred card full size, neighbours recede (CSS scroll-driven `view(inline)`); the home work row gains previous/next controls and a counter. |
| Section transitions | Sections with their own ground wipe in on an angle (CSS scroll-driven `view()`), clip-path only. |
| Not built (conflicts) | Services lists as accordions/tabs — the owner's rule is that all lists stay visible (§1d). Curtain-reveal footer — the sections are transparent over the wireframe space, so a footer underneath would show through. Weight-shifting headlines — letter-spacing/weight animate layout, not GPU-only. |

## 8. Cinematic motion pass (owner, 2026-12-07)

The owner passed on a redesign spec (Lando Norris for motion, Santioni Spirits for storytelling).
Built on `redesign/cinematic` without new dependencies (CLAUDE.md forbids GSAP, Lenis, Three.js):

| Spec item | Built as |
|---|---|
| Cinematic video hero | The Earth film (unchanged) gains a "Scroll to explore" cue on stage 1; the hero globe stage already scales with the scroll (§7). |
| Screen-wipe transitions | Native cross-document view transitions: the new page wipes up over the old (`@view-transition` in brand.css); no-op in browsers without them and under reduced motion. Mask reveals (`.mask`): plates, models, portrait and film-still heroes open from a smaller frame. |
| Sticky storytelling · horizontal gallery | Already in §7 (film, service sheets, work strip); the work strip gains a 01/05 counter and progress line. |
| Animated typography | Every display headline rises word by word out of masks (`lib/split.js`); an oversized outlined marquee of the four pillars slides with the scroll on Home. |
| Custom cursor | `sections/cursor.jsx`: gold ring; grows on links; "Explore" disc on cards, "Scroll" on the film; pinches on click. Mouse only — off on touch, reduced motion and automation; text fields keep their cursor. |
| Interactive project cards | Hover zoom, gold arrow slides in, "Explore" cursor; the case-study panel as before. |
| Chapter navigation | `sections/chapters.jsx`: bottom-left readout (number, chapter, page-progress line) opening into the list of chapters; laptops only; steps aside when the footer arrives. |
| Cinematic footer | Oversized "Contact ↗" action (not on the Contact page) and an outlined full-width "Imagine Infinity Studio" sign-off. |
| Avoid list | No forced rotation (the film's upright hint never blocks), no hover-only content, no new 3D beyond §7. |

## 7. Cinematic black & gold redesign (owner, 2026-12-07) — supersedes §1, §1b ornament, §1d look

Owner's brief: "revamp whole aesthetic website. keep the blender video, content and everything but
change aesthetic and make it look good with vibe; keep the golden and black aesthetic", with these
references: device-orientation prompt, immersive vertical drive, scroll-controlled cinematic
sequences, tap-to-lock, full-screen visual storytelling, motion-based transitions; full-screen 3D
environment, ice-sculpture hero, spatial navigation, wireframe backgrounds, scroll-driven camera,
minimalist typography; 3D product presentation, multiple product angles, editorial product
gallery, technical line drawings, minimalist product catalogue, scroll-triggered image sequences,
product specifications. Branch **`redesign/cinematic`** (from `main` b0367b4).

**Kept unchanged:** the Earth film (clips, stills, stage timing, behaviour), the opening sequence
(behaviour; restyled only), the intro video, the hero globe (component and shader untouched), all
copy word for word, five pages, the contact form hand-off, the case-study dialog, map credits,
labelled placeholders, no sound, no new dependencies. All 795 protected-asset checksums identical.

| Reference | How it is built |
|---|---|
| Wireframe backgrounds · full-screen 3D environment · vertical drive · scroll-driven camera | `sections/space.jsx`: a faceted gold wireframe valley with a road, behind every page; the scroll drives the camera down the road. |
| Ice-sculpture hero | Home hero: the globe held in a glass-like wireframe cage (shell + two orbits with satellites) that turns with the scroll. |
| Device-orientation prompt · tap-to-lock | Phones: the hero's "Tilt to look around" button grants motion access; the view follows the phone; tap to lock the angle, tap to follow again (`lib/look.js`). The film shows "Turn your phone upright" when a phone is held sideways. |
| 3D product presentation · multiple angles · product catalogue · specifications | Pillars as wireframe products (`lib/pillar-models.js`: lens, devices, network, agents). Home: a four-column catalogue (swipe row on phones). Services: product sheets — the model pinned and turning through four views (front, three-quarter, profile, plan) as the sheet scrolls, the schematic (pillar scene), the full spec list. |
| Technical line drawings | Mono figure captions, hairline axes, the pillar scenes as schematics, The Difference as a scroll-drawn chart (the curve, and the line beyond it). |
| Editorial product gallery | Home work strip pins and travels sideways with the scroll; Work page an editorial index and a 12-column plate grid. |
| Scroll-triggered image sequences | About hero pins while the film's five stills cross-fade from orbit to Kolkata. |
| Minimalist typography | Inter Tight 300 headlines, mono labels; Anton retired from the page (still self-hosted). |

**Open for the owner:** the globe keeps its emerald land and white clouds (owner's 2026-11-07 "keep
hero globe as is"); a black-and-gold re-tint of the globe is a colours-only change if wanted.

## 1. Visual theme — redesign (started 2026-11-04)

The first build (aurora: violet/peach blooms, thin serif) was rejected by the owner as "looking
very bad". The redesign:

| Topic | Decision |
|---|---|
| Theme | **Art Deco** (Weave design guide `art-deco`), blended evenly with the feel of **orbita.bar** (space, orbit lines, huge condensed poster type). |
| Palette | Art Deco: midnight `#0E1A24`, ink `#0A0F14`, gold `#C9A227`, champagne `#E8D8A6`, emerald `#0B5E51`, cream `#F3EDDF` — **plus violet `#7C4DFF` as a subtle accent only**. Gold is for line, type and ornament, never a large flat fill. |
| Display font | **Anton** (free, SIL Open Font License; a look-alike of orbita's Druk). Self-hosted. |
| Body font | **Inter Tight** (free, SIL OFL). Self-hosted. |
| Heading style | Big headlines: uppercase condensed, set **tight**. Wide letter-spacing only on small labels/eyebrows. |
| Layout | **Art Deco everywhere**: centred, mirrored, symmetrical; stepped frames, double rules, fan/chevron/sunburst ornament. |
| Full frame | **Use the whole 16:9 (laptop) and 9:16 (phone) frame — no unused pixels.** Compositions fill the screen edge to edge in both orientations. |
| Pillars | **One uniform Art Deco treatment for all four pillars first** (individual identities may come later). |
| Corners & depth | Square or stepped corners only, no soft shadows. |
| Copy | Unchanged — `content/site-copy.md` stays the source of truth. |
| Optimisation | Must be optimised for **both phones and laptops**. |

## 1b. Logo and ∞ symbol (owner, 2026-11-05)

| Topic | Decision |
|---|---|
| Source | `assets/Logo.jpeg` — the only logo file. A transparent cut-out is made from it (white artwork, the black background turned into transparency; ∞ ribbon kept in its original faint grey). |
| Colour | **Original** white/silver — not recoloured gold. |
| Where | 1) **Bigger and cleaner in the nav and footer** (the real logo, not the small boxed version). 2) **The ∞ ribbon as a recurring Art Deco ornament** — hero, section dividers and frames; the logo's four-point star as the diamond on rules. |
| When | **After** the Art Deco Weave run is approved, as a follow-up on `theme/art-deco`, with a preview link. |

## 1c. Nav (owner, 2026-11-07)

| Topic | Decision |
|---|---|
| "Start a Project ↗" | **Removed from the nav** — it went to the same page as the Contact link. Nav links: Home · Services · Work · About · Contact. (The home page's final CTA keeps its "Start a Project" button.) |

## 1d. Visual-first redesign (owner, 2026-12-03)

The owner's revised brief: **Art Deco × cinematic storytelling × visual-first interaction** —
make the approved brand more visual and sophisticated **without changing its identity**. Branch
**`redesign/visual-first`** (from `main` 0eb0fe5), built through Weave in three batches
(1 Home + shared, 2 Services, 3 Work · About · Contact), each with a preview link; merge only
after the owner approves.

**Unchanged (acceptance criteria):** palette, Anton + Inter Tight, Art Deco, centred/mirrored
layouts (no asymmetric or masonry layouts), the flat ∞ ribbon (no 3D/metallic ∞), the whole
opening sequence, the Earth film (no re-render, no copy change), the globe in the home hero
after the film, all copy in `site-copy.md` **word for word** (nothing shortened, renamed or
hidden), the four pillar names, The Difference section, five pages only, labelled placeholders
for missing media, the four case-study headings, map credits, no new dependencies,
reduced-motion support.

| Topic | Decision |
|---|---|
| Frames | **One stepped frame per section** — no frames nested two or three deep. Cards inside a section are plates (single gold rule or stepped top), not framed boxes in framed boxes. Below 600 px wide, inner plates lose their borders entirely (spacing and a single rule instead). |
| Ornament | **Restraint.** The sunburst/fan crowns at most one element per section (the section's own heading), never every card. Ornament draws in from the centre (stroke-dashoffset), slowly. |
| Visual stage | Every section has one large central **visual** (≥ half the section on laptops; a tall format on phones), flanked symmetrically by its text. Visuals are the pillar scenes, the project plates, the globe, film stills or Art Deco geometry — never stock photos. |
| Pillar scenes | Four animated gold line-art scenes in **one shared module `src/lib/pillar-scenes.js`** (same frame, stroke, timing and motion for all four — uniform treatment, §1): **Marketing** — a film strip advances and an aperture opens; **Website & CRM** — desktop, tablet and phone frames assemble, a CRM card moves along a pipeline; **Optimisation** — a search bar sends paths that connect a discovery network; **AI** — agent nodes pass a message along a workflow. Each carries a small caption saying it is an illustration (not a real system, no results or numbers). Start when visible (`IntersectionObserver`), pause off-screen, final frame only under reduced motion. Used by the home pillars and, larger, by the Services sections. |
| Project plates | Each project has its **own** placeholder plate (no two alike): a large Anton monogram (**SJ**, **NS**, **OA**, **WEB**, **AI**), a small category motif, the aspect ratio of its future image, and the existing "Image coming soon: …" label. Five projects stay (owner). |
| Text sizes | Body text **16–18 px**, card/plate text **15 px**, small labels ≥ 12 px; body in **cream** (`--fg`), weight 400. Tokens `--text-body`, `--text-card`, `--text-label` in `styles/brand.css`. |
| Headlines | **Cream headline with the key words in gold** (the pattern the phone hero already uses) instead of all-gold gradient fills — the revised brief forbids soft colour gradients. Words are unchanged; only their colour. |
| Phones | Home pillars and the work wall become **horizontal swipe rows** (native `scroll-snap`, visible next/previous controls, no hover-only interaction). |
| Services | **All lists stay visible** (owner). A **pinned pillar bar** (Marketing · Website & CRM · Optimisation · AI) under the nav while scrolling the four sections, with the current one marked. |
| Film stills | The Earth film's own stills (`assets/film/*.jpg`) are approved as imagery **with credits**: Services hero → `2-earth`, About hero → `4-bengal`, Contact → `5-kolkata` (16:9 on landscape, 9:16 on portrait, behind a flat ink tint that keeps text ≥ 4.5:1). Not on Home (the film is already there). |
| Credits | The footer's map credits (NASA Blue Marble & Black Marble, USGS Landsat, © OpenStreetMap contributors, DataMeet CC BY 4.0) show **on every page**, in one compact line. |
| Sound toggle | A clear speaker icon plus a visible "Sound" label (on/off state announced), instead of the small box of dots. |
| Violet | The large violet glow behind the nav is removed; violet stays a small accent only (§1). |
| Contact | The four option plates on the Contact hero become buttons that pre-fill the form's existing "What do you need help with?" field and scroll to the form. No new fields. |

**Protected assets — never touch (owner, 2026-12-03; non-negotiable):** the Blender project and
its sources (`film/`), the final Earth film — all 20 clips and 10 stills in `assets/film/` — the
intro video (`assets/intro.mp4`, `design/intro.mp4`), the music (`assets/audio/`), the five-stage
sequence and its timing, the gold geographical highlights, and the film's quality, resolution and
grade. No re-render, recolour, trim, re-encode, replacement or edit of any of them; `earth-film`,
`opening` and `src/lib/soundtrack.js` keep their behaviour. The bigger home globe is the separate
WebGL globe (`globe`), independent of the film. Checksums of every protected file are compared
before and after each batch (`~/website/infinity-protected-assets.sha256`); any difference fails
the batch.

**Batch approvals:** batch 1 approved by the owner (2026-12-03) for these seven sections only:
home-hero (bigger globe), pillars (four illustrations), selected-work (five distinct plates),
difference, home-cta, footer (credits), soundtrack (toggle UI only — playback unchanged).
Services, Work, About and Contact each need their own review.

**Batch 2 — Services (owner started it, 2026-12-04):** services-hero, svc-marketing,
svc-website-crm, svc-optimisation, svc-ai, services-cta. Same protected-asset rules and checks.

| Section | Spec |
|---|---|
| services-hero | The film still `assets/film/2-earth-16x9.jpg` (landscape) / `2-earth-9x16.jpg` (portrait) as the hero image behind a flat ink tint (text ≥ 4.5:1), `alt=""` (decorative; the credits are in the footer). Copy unchanged. It also **owns the pinned pillar bar**: a `position: fixed` bar under the nav — MARKETING · WEBSITE & CRM · OPTIMISATION · AI, plain anchors to `#svc-marketing`, `#svc-website-crm`, `#svc-optimisation`, `#svc-ai` — shown only while one of those four sections is on screen, the current one marked (`aria-current="true"`), found with `IntersectionObserver` on those ids. Keyboard reachable; on phones it scrolls sideways if it does not fit. |
| svc-* (all four) | One uniform layout for all four: the section heading and intro centred at the top; the pillar's scene, **large**, as the centrepiece (`import PillarScene from "../lib/pillar-scenes.js"`, `<PillarScene pillar="marketing" />` etc. — never a copy of the drawing); below it the deliverable plates in a mirrored row (every list item visible, word for word); then the closing line and CTA, as now. A small "next pillar" link at the foot (the next pillar's name only). The old static diagram is replaced by the scene. One stepped frame per section, sunburst on the heading only, `--text-body` / `--text-card` sizes. |
| services-cta | Same treatment as the home CTA (stepped doorway, rays drawing in), copy and button unchanged. |

**Batch 3 — Work · About · Contact (owner started it, 2026-12-04):** work-hero, projects,
about-hero, philosophy, founder, contact-hero, enquiry. Same protected-asset rules and checks.
**No `pnpm install`/`npx` and no `node_modules` changes** (CLAUDE.md).

| Section | Spec |
|---|---|
| work-hero | No film still (Work shows projects). One stepped frame, cream headline with gold key words, copy unchanged. |
| projects | The five projects as plates with the **same identity as the home work wall** (`selected-work`: monogram SJ / NS / OA / WEB / AI, its motif, "Image coming soon: …" label), in a symmetric gallery; the category filters and the "Every case study shows" header stay. Choosing a plate opens an **in-page panel** (native `<dialog>`, no new pages): project name, category, the four headings The Challenge · Our Approach · The Execution · The Outcome, and "Case study coming soon" — no invented detail. Esc and a Close button close it; focus returns to the plate. |
| about-hero | The film still `4-bengal-16x9.jpg` / `4-bengal-9x16.jpg` (portrait) behind a flat ink tint (text ≥ 4.5:1), `alt=""`. Copy unchanged, in full. |
| philosophy | Three uniform plates (Curiosity · Execution · Progress), each with a small line emblem that draws in from the centre. Copy unchanged. |
| founder | The portrait frame larger and centred, still a labelled placeholder ("Mohit Shaw — photo coming soon"); the founder's note and vision statement in full. |
| contact-hero | The film still `5-kolkata-16x9.jpg` / `5-kolkata-9x16.jpg` behind a flat ink tint, `alt=""`. The four invitations become **buttons**: A brand to build → Marketing, A digital experience to create → Website & CRM, A process to optimise → Optimisation, An idea for AI → AI. A click dispatches `window.dispatchEvent(new CustomEvent("enquiry:prefill", { detail: "<option>" }))` and scrolls to `#enquiry`. Copy unchanged. |
| enquiry | Listens for `enquiry:prefill` and sets "What do you need help with?" to that existing option (then focuses the next empty field). Calmer single frame, gold `:focus-visible` states, `--text-body` fields (16 px inputs). Validation, `aria-live` errors and the WhatsApp / email hand-off unchanged. No new fields. |

**No sound (owner, 2026-12-04):** the website plays no audio. The sound toggle and the audio
engine (`src/lib/soundtrack.js`, `src/sections/soundtrack.*`) are removed from all pages and from
`weave.brief`; the opening's gate keeps one **Enter** button and the line "An idea takes shape."
("— best experienced with sound." and "Enter without sound" removed with the sound). The audio
files in `assets/audio/` are not deleted or changed (protected), only unused. The Earth film and
the intro video are unchanged (both already silent).

**Proposed by a design review, declined (conflict with the rules above):** split left/right
layouts; removing placeholder projects from Work; new film lines or ending the film on the hero;
cutting Services closing paragraphs and second CTAs. Open for the owner: the film's stage-1 line
and the hero h1 are the same sentence, as are stage 5 and the home CTA (approved copy, §4).

## 2. Home hero — the Earth film

| Topic | Decision |
|---|---|
| Format | **Pre-rendered film**, rendered in **Blender (Cycles, true ray tracing)** on the owner's laptop. |
| Look | **Realistic** Earth (no halftone). Real lighting: sun, atmosphere scattering, ocean reflection, terrain, clouds with shadows. |
| Sequence | 1) Wide shot: the sun shining on the spinning Earth → 2) the sun leaves frame; whole Earth up front, spinning, closer → 3) zoom: all of India → 4) zoom: West Bengal → 5) zoom: Kolkata (final). |
| Playback | **Stage clips** (one short clip per stage, played when the visitor scrolls to that stage) on **both phones and laptops**. |
| Renders | Two versions: **16:9 for laptops, 9:16 for phones**; each device downloads only its own. AV1 + H.264, and a still frame for reduced motion / slow connections. |
| Size budget | Phones **4–8 MB**, laptops **10–20 MB**. |
| Opening | The existing opening (loader → enter gate → intro video with music) **still plays first**, then the site with the film. |
| Text | **One line per stage**, taken from the draft's copy (see §4, approved). |
| Globe (until the film) | **Re-tinted gold** to the Art Deco palette — no violet; colours only. |
| Globe (with the film) | **Kept** in the home hero as it is, after the film (owner, 2026-11-07). |
| Hero order | **The film comes first**; the hero heading and buttons appear after it, not on top of stage 1. |
| Highlight | **India, West Bengal and Kolkata** are marked and **glow** with a **translucent orange-yellowish tint**; **roads in black, highlighted**. |
| Boundary | India's **official boundary (Survey of India)**, including all of Jammu & Kashmir, Ladakh and Arunachal Pradesh. |
| Ashoka Chakra | **Black**, at **India's centre**, with **text floating around it** (from the draft's copy — §4, approved). |
| Roads by zoom | India: national highways · West Bengal: state highways · Kolkata: main city roads. Source: OpenStreetMap — needs the credit "© OpenStreetMap contributors" (owner agreed; footer). Credits line in the home page footer: NASA Blue/Black Marble, USGS Landsat, © OpenStreetMap contributors, DataMeet (CC BY 4.0). |
| Final frame | **The whole city with Howrah, about 30 km across.** |
| Imagery | **Landsat** (public domain) for the West Bengal / Kolkata zooms; NASA Blue Marble / Black Marble (public domain) for the Earth. |
| Rendering | Blender 5.2.3 installed in `~/apps` (no system install). **Long renders run only when the owner says so** — not now. Remind the owner when the scene is ready to render. |

## 3. Process

| Topic | Decision |
|---|---|
| Theme restyle | Through **Weave** (new run with the `art-deco` style; design gate for owner approval). Weave's record of what is already built is reset first (backup kept: `.agent/state.db.before-art-deco`), so its agents rebuild every section and page in Art Deco. |
| Branch | All redesign work on **`theme/art-deco`**, with Vercel preview links. `main` (which auto-deploys production) is untouched until the owner approves. |
| Questions | Always ask the owner on edge cases or preferences — never assume. |

## 4. Copy for the film — APPROVED by the owner (2026-11-04)

The draft has no copy written for the Earth stages, so these lines are taken from the draft's
existing copy:

| Stage | Line |
|---|---|
| 1 · Sun and spinning Earth | The next version of your business starts here. |
| 2 · Whole Earth, up front | Not built to follow the curve. Built to move beyond it. |
| 3 · India + Ashoka Chakra | Four pillars. Infinite possibilities. |
| 4 · West Bengal | Everything starts somewhere. |
| 5 · Kolkata | Your next big move starts with an idea. — Kolkata, India |

Text floating around the Ashoka Chakra: **MARKETING · WEBSITE & CRM · OPTIMISATION · AI**.

## 5. Reminders

- [ ] Remind the owner to start the long Blender render when the scene and the low-quality
      preview are approved.
- [x] Owner approved the §4 copy.

## 6. Build log

- 2026-11-03 → 04 — First build (aurora theme) through Weave run `run-1793704845605`; merged to
  `main` (93c9da8) and live at https://imagine-infinity-studio.vercel.app. Owner rejected the look.
- 2026-11-04 — Redesign decisions above recorded. Branch `theme/art-deco` created. Blender 5.2.3 LTS
  installed to `~/apps` (checksum verified). Anton + Inter Tight added to `styles/fonts/` (OFL
  licences alongside). CLAUDE.md and `weave.brief` switched to the Art Deco rules.
- 2026-11-04 — Art Deco Weave run `run-1793778608973` started (design gate approved). 8 steps merged (about-hero, contact-hero, difference, enquiry, contact page, footer, founder, globe gold re-tint). Paused at `low-confidence:1`: Claude subscription usage limit reached during `home-cta`. Resume after reset with `bash <scratchpad>/autoapprove4.sh run-1793778608973:low-confidence:1` (approve re-runs unfinished nodes). Weave DB backup: `.agent/state.db.before-art-deco`.
- 2026-11-06 — Art Deco run `run-1793778608973` approved (h1 policy gate waived as a client-render false positive; pre-release approved by the owner) and fast-forwarded into `theme/art-deco`. Logo pass 1 (§1b): `assets/logo.webp` (800 px transparent cut-out of the original) in the nav and at poster scale in the footer; `src/lib/ornament.js` gives the ∞ ribbon and four-point star — the ribbon replaces the hero's orbit ellipse and, with the star at its crossing, the diamonds on the About and Difference dividers; the star replaces the nav pediment's diamond. Pass 2 (same day, owner: "all of them"): every ornamental diamond — frame keystones and corner jewels, rule ends, separators, SVG jewels and lit cores, the hero stud ring, the opening rule gem — is now the four-point star (`--deco-star` clip in `styles/brand.css` for CSS jewels, `starPath` for SVG). Kept as they were: the 1–3 px star-field dots, the arrowhead chevrons, the large diamond plates of the AI and Optimisation diagrams, and the pin/automation icons.
- 2026-11-06 — **Earth film started** (§2). Pipeline in `film/` (scripts tracked; `film/data/`, `film/render/` ignored):
  `fetch_osm.py` (Overpass: India NH, West Bengal SH+NH, Kolkata main roads, Kolkata Municipal Corporation outline),
  `fetch_landsat.py` (Landsat 8/9 Collection 2 L2 via Microsoft Planetary Computer, dry season Nov 2024–Feb 2025: Kolkata 30 m, West Bengal ~150 m),
  `prep_textures.py` (NASA Blue Marble Dec 2004 day map + 2 km India inset, Black Marble 2016 city lights, GEBCO relief, Natural Earth water mask, clouds from two NASA VIIRS passes of 2025-12-10 via GIBS, highlight masks),
  `build_scene.py` (Blender 5.2 → `film/data/earth_film.blend`), `render.py`, `encode.py`.
  India outline: DataMeet `india-composite` (follows the Survey of India boundary incl. all of J&K, Ladakh, Arunachal) and DataMeet state boundaries — **CC BY 4.0, needs a credit** alongside "© OpenStreetMap contributors". OSM has no Howrah city outline: only Kolkata is highlighted; Howrah is in the final frame.
  One square 1920² render per frame, cut to 16:9 and 9:16 (subjects stay in the centre 1080²). 24 fps, 5 clips, 696 frames.
  Atmosphere is an analytic shell shader (a Cycles volume was 30× slower and banded). Ring text is set in Anton.
- 2026-11-06 — **Chakra fixes** (owner). The chakra and ring text cast a shadow on the ground (a dark doubled wheel beside the real one): they are now overlays that cast no shadow. Position: locked to the **centre of the frame** (owner's choice) — each frame it sits where the camera's centre ray meets a shell 15 km up (just above the clouds), so it no longer drifts across the screen as the camera moves; it was pinned 70 km above an arbitrary inside-India point. Timing at 1920 px / 32 spp: ≈ 21 h for all 696 frames. **Resolution: on hold** — owner to discuss (options: keep 1080p ≈ 21 h, 1440p ≈ 37 h, 4K ≈ 84 h).
- 2026-11-07 — **Landsat seam fixed.** Scenes of different dates met in a visible diagonal tone step (north-west of Kolkata). `fetch_landsat.py` now also saves which scene each pixel came from (`landsat_<name>_ids.png`); `prep_textures.py match` averages each scene over its own pixels only and pulls it to the same smooth Blue Marble value, so the step cancels (blue had also been clipped by the old gain limits). The chakra is now switched off entirely once faded (it follows the frame centre, and a transparent wheel left a dark ring in the Kolkata shots). **Resolution: 1080p (owner)** — 1920² square cut to 1920×1080 and 1080×1920. Full render started on the owner's go: 1920 px, 32 spp, `film/render/r1920/`.
- 2026-11-07 — **Stage-clip player** (`src/sections/earth-film.{jsx,css}`), first on the home page before the hero: the screen is pinned below the nav for five scroll steps; each step plays its stage clip once (holding its last frame; scrolling back shows that stage's last frame); the §4 line per stage as HTML text; 9:16 for portrait viewports, 16:9 otherwise; AV1 with H.264 fallback; only the current and next clip are fetched; stills for reduced motion, Save-Data/2G and automated renderers; waits for the opening; "Skip film" link to the hero. Nav "Start a Project" button removed (§1c).
- 2026-12-03 — **Earth film final**: 696 frames at 1920 px / 32 spp, encoded (AV1 + H.264, 16:9 + 9:16, stills) and merged to `main` with the Art Deco site (0eb0fe5, owner's go). **Visual-first redesign approved** (§1d): branch `redesign/visual-first`; Weave DB backup `.agent/state.db.before-visual-first`; batch 1 (Home + nav/footer/sound) started by clearing the realized edges of its sections only.
- 2026-12-04 — **Batch 1 built** (Weave run `run-1796298457357`, done; owner approved every gate): home-hero, pillars (+ `src/lib/pillar-scenes.{js,css}`), selected-work, difference, home-cta, footer, soundtrack. Policy waivers: one-h1 (static-HTML false positive; each rendered page has one h1), focus-visible (decorative jewels outside the batch), image-budget (protected film stills). All 795 protected-asset checksums identical. Fast-forwarded into `redesign/visual-first` (a70f672). Awaiting the owner's preview review; Services, Work, About, Contact are later batches.
- 2026-12-04 — **Batch 2 built** (Weave run `run-1796325982136`, done; owner approved each gate): services-hero (Earth still + pinned pillar bar), svc-marketing, svc-website-crm, svc-optimisation, svc-ai (shared PillarScene, all lists visible), services-cta. services-hero's first agent ran `pnpm install` (network closed), leaving an empty `node_modules` that made `link-deps` skip and every build fail; fixed with an agent rule in CLAUDE.md (9a213c7) — after it, no egress gates and no build failures. Same three policy waivers as batch 1. All 795 protected-asset checksums identical. Fast-forwarded into `redesign/visual-first`.
- 2026-12-04 — **Batch 3 built** (Weave run `run-1796361858145`, done; owner approved each gate; one pause on the subscription usage limit, resumed): work-hero, projects (in-page case-study dialog), about-hero (West Bengal still), philosophy, founder, contact-hero (Kolkata still; the four invitations pre-fill the enquiry service via `enquiry:prefill`), enquiry. Tested: dialog open/Esc/focus return, all four pre-fills, validation errors, WhatsApp/email hand-off, credits on every page. Same three policy waivers. All 795 protected-asset checksums identical. **The whole visual-first redesign (§1d) is now on `redesign/visual-first`, awaiting the owner's review before any merge to `main`.**
- 2026-12-04 — **Sound removed** (owner): toggle and audio engine deleted, opening gate reduced to one Enter (§1d "No sound"); audio files untouched. **Mobile check** (390 × 844 and 360 × 740, touch, plus 844 × 390 landscape, with the real opening and film): no sideways scroll on any page; opening, muted intro, Skip and the five 9:16 film stages work; menu, swipe rows, case-study dialog, filters, contact pre-fill and footer reach all work. Fixed: the Services pillar bar did not keep the current pillar in view on phones (`offsetLeft` was relative to its `<li>`). Known small items left: "Skip film" and the film's place label are 11.5 px (the protected `earth-film`); the contact-detail links are 27 px tall.
- 2026-12-07 — **Cinematic black & gold redesign** (§7) on `redesign/cinematic`, built directly (no
  Weave run): shared wireframe space, pillar models, product sheets, editorial work, scroll
  sequences; all five pages restyled. Checked: build + check pass; one h1 per page; no sideways
  scroll at 360 × 740 or 844 × 390; no text under 12 px; opening, intro, film stages, scroll views
  and the About sequence verified in a real-visitor run; 795 protected checksums identical.
- 2026-12-07 — **Motion pass** (§8): page wipes, word-by-word headlines, mask reveals, custom
  cursor, chapter readout, marquee, cinematic footer, film scroll cue, gallery progress. Build +
  check pass; no sideways scroll at 360 × 740 / 844 × 390; visitor-mode run with no errors.
- 2026-12-07 — **Mobile-first pass** (§9): phone chapter pill with scrub, pinned service models
  with view switcher, swipe-row focus, angled section wipes, work-row controls, 52 px phone bar.
  Build + check pass; no sideways scroll at 360 × 740 / 844 × 390; tested on an emulated Pixel 7.
- 2026-12-07 — **Grain, light, magnetism** (§10). Build + check pass; no sideways scroll at
  360 × 740 / 844 × 390; protected checksums identical.

## Enquiries are copied to a Google Sheet (owner, 2026-12-14)

Replaces "no backend": every submitted form (home and contact) is also sent to the studio's
Sheet through a Google Apps Script web app (`apps-script/enquiries.gs`, `src/lib/sheet.js`).
The WhatsApp / email hand-off stays as it was.
