---
name: Nils Vogelaar — Portfolio
description: Solo freelance proof-site on one night ground — a warm horizon line, cool threads, mixed-case grotesk, mono for small readouts.
colors:
  night: "#06070a"
  rise: "#0d0f14"
  fog: "#eef0f3"
  haze: "rgb(238 240 243 / 0.6)"
  hair: "rgb(238 240 243 / 0.11)"
  dawn: "#ffe2b8"
  glacier: "#b7c8ff"
typography:
  hero:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(2.375rem, 1.1rem + 4.6vw, 5rem)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-0.032em"
  display:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(2.125rem, 1.2rem + 3.2vw, 4rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.032em"
  h2:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  h3:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(1.5rem, 1.15rem + 1.2vw, 2.125rem)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  h4:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(1.25rem, 1.05rem + 0.7vw, 1.625rem)"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  h6:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(1.0625rem, 1rem + 0.25vw, 1.25rem)"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.012em"
  body-lg:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.45vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body-md:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "clamp(1rem, 0.95rem + 0.3vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0"
  body:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0"
  body-sm:
    fontFamily: "\"Schibsted Grotesk Variable\", \"Schibsted Grotesk Fallback\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0"
  readout:
    fontFamily: "\"Martian Mono Variable\", ui-monospace, \"SF Mono\", Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 300
    lineHeight: 1.6
    letterSpacing: "0.01em"
  hud:
    fontFamily: "\"Martian Mono Variable\", ui-monospace, \"SF Mono\", Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 300
    lineHeight: 1.7
    letterSpacing: "0.06em"
    textTransform: "uppercase"
rounded:
  control: "6px"
  panel: "8px"
  tile: "6px"
  pill: "999px"
spacing:
  margin: "clamp(16px, 4.2vw, 64px)"
  gap: "max(0.625rem, calc(24 / 1440 * 100vw))"
  sec-sm: "max(2.5rem, calc(80 / 1440 * 100vw))"
  sec-md: "max(3.75rem, calc(120 / 1440 * 100vw))"
  sec-lg: "max(5rem, calc(160 / 1440 * 100vw))"
  sec-xl: "max(6.25rem, calc(200 / 1440 * 100vw))"
components:
  button-solid:
    backgroundColor: "{colors.fog}"
    textColor: "{colors.night}"
    rounded: "{rounded.control}"
    height: "40px"
    padding: "0 16px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.fog}"
    rounded: "{rounded.control}"
    height: "40px"
    padding: "0 16px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.haze}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  surface:
    backgroundColor: "{colors.rise}"
    textColor: "{colors.fog}"
    rounded: "{rounded.panel}"
  tile:
    backgroundColor: "{colors.rise}"
    rounded: "{rounded.tile}"
  navbar:
    backgroundColor: "rgb(6 7 10 / 0.74)"
    textColor: "{colors.fog}"
    height: "64px"
---

# Design System: Nils Vogelaar — Portfolio

## Overview

**Creative North Star: "Horizon"**

The site is one night. A single warm line sits at eye level in the hero, cool threads run away from it in perspective, and everything the visitor reads is set in calm mixed-case type on the same dark ground. The owner chose this direction on 16 Dec 2026 to replace "Signal" (the lamalama.com translation: Geist caps, bracketed mono, section-owned themes, a dither field). `hero/index.html` is the prototype it grew from. "Signal" and the older "Concrete Monograph" are anti-references now, not fallbacks.

The page runs hero → oplossingen → work → werkwijze → about → contact on one ground. Sections are separated by space and hairlines; nothing changes colour as you scroll. The boldness is spent in one place, the horizon, and the page answers it once at the end: Contact is centred like the hero and closes on the same warm line.

**Key characteristics:**
- One ground (`night`), one ink (`fog`), one warm accent (`dawn`), one cool accent that lives only in the shader (`glacier`)
- Mixed-case Schibsted Grotesk at 400–500; size and tight tracking carry hierarchy, never capitals or bold
- Martian Mono for small readouts only: client, status, viewport, clock, labels beside a value
- 6px on controls and media tiles, 8px on panels, full pills for chips
- One WebGL surface, the hero; one load sequence; text below it settles in once as it enters
- A night sky of faint stars behind every section, and the name as points of light in the footer; both are 2D canvases
- Every motion effect stops under `prefers-reduced-motion`; one pause switch, in the hero and again in the footer, stops every loop

## Colors

All tokens live in `:root` in `src/index.css`.

### Ground
- **night** `#06070a`: the page. `--bg`, and `--bg-rgb` for alpha steps.
- **rise** `#0d0f14`: raised surfaces only (`.surface`, `.tile`, `.proof`). `--bg2`.

### Ink
- **fog** `#eef0f3`: text and icons. `--ink`, `--ink-rgb`.
- **haze** fog at 60%: secondary text (`.muted`). 6.4:1 on night.
- **hair** fog at 11%: rules and borders. `--ink-20` (fog at 20%) is kept for the edge of an artefact capture and the pipeline diagram's rule, where 11% disappears.

### Accent
- **dawn** `#ffe2b8`: the horizon line, the primary button under the pointer, the availability dot, the live dot on a status chip, focus rings, the case page's reading-progress line, the brand mark.
- **glacier** `#b7c8ff`: the threads in the hero shader. It is not used in CSS.

### Named Rules
**The One Warm Thing Rule.** Dawn marks the horizon and whatever is live right now. At rest the horizon is the only warm thing in view: the primary button is fog and turns dawn only under the pointer. It is never a text colour, a border colour on ordinary elements, or a section background.

**The Hex Rule.** `--night`, `--glacier` and `--dawn` stay hex: `src/lib/horizon.ts` parses them for the shader.

## Typography

Two families, self-hosted through fontsource as variable files (`src/main.tsx`): **Schibsted Grotesk** for everything a person reads, **Martian Mono** for readouts. Root is 16px, line-height 1.5, letter-spacing 0. Until Schibsted Grotesk has loaded, text sets in "Schibsted Grotesk Fallback": Arial resized to the same width and vertical metrics (`src/index.css`), so lines break in the same places and nothing jumps at the swap. The build preloads the Latin file from the HTML (`vite.config.ts`). A measure is written as `calc(n * var(--ch))`, never in `ch`: `--ch` is the width of Schibsted Grotesk's "0" as a fixed number, so a column is the same width under either face.

### Hierarchy
| Class | Use |
|---|---|
| `.hz-title` | The hero headline only |
| `.t-display` | Section titles (Oplossingen, Werk, Werkwijze, Contact) and the case-page title |
| `.t-h2` | Reserved for a second-level title inside a section |
| `.t-h3` | A problem in Oplossingen, the About lede, the Work panel |
| `.t-h4` | Section intro beside a title, the case-page lede |
| `.t-h6` | Names: a proof werkstuk, a diagram step |
| `.t-body-lg` `.t-body-md` `.t-body` `.t-body-sm` | Running text, large to small |
| `.t-mono` | Readouts, 12px, sentence case |
| `.hz-hud` | The hero's corner readouts, 11px capitals |

### Named Rules
**The No-Caps Rule.** Headlines and buttons are mixed case at weight 400–500. Capitals appear only in the hero's corner readouts, the motion button and the NL/EN switch.

**The Readout Rule.** Mono carries a fact beside the thing it describes (client under a title, status in a chip, viewport under a capture). It is never a headline, a button label or a paragraph, and never smaller than 11px.

**No brackets.** `[ label ]` and `( + )` belonged to Signal. Labels are plain words.

## Layout

A 12-column grid (`.grid-12`, gap `var(--gap)`) inside a full-bleed container (`.container`) on the `--margin` gutter, `clamp(16px, 4.2vw, 64px)`. The top bar uses the same gutter, so the brand lines up with every section's left edge. Section padding comes from `--sec-sm` to `--sec-xl`, fluid against a 1440px reference.

The hero and Contact are centred; every section between them is left-aligned on the grid. That contrast is the page's shape: open centred, work through the left-aligned evidence, close centred.

## Elevation & Depth

Flat. There is no `box-shadow` for depth and no glow. A raised thing is one step lighter (`rise`) with a hairline edge. Blur appears on floating chrome only: the top bar once it leaves the hero and the case page's floating buttons. Light drawn on a canvas is the one exception to "no glow": the horizon blooms, and the larger points of the footer wordmark carry a soft edge.

## Shapes

6px on anything you press and on media tiles, 8px on panels, a full pill on chips. Sections, rows and the grid are unrounded.

## Components

### Buttons
`.btn` is the quiet button: 40px high (44px on touch), 6px radius, 15px type at weight 500, an outline at 18% fog on a clear ground. Hover fills it with fog at 8%. `.btn--solid` is the primary: fog on night, and dawn under the pointer. `.btn--icon` is the 40px square (close, previous). Press scales to 0.97. Labels say what happens; no arrow glyphs are appended.

`.hz-link` is the text link that sits beside a button. It carries the wordmark's dash in front of the label instead of an underline. Under the pointer or on keyboard focus the dash draws out to twice its length and the label steps aside for it.

The availability readout (`.hz-avail`) is a dawn dot and one mono line under the actions. It has no border and no ground; it reads like the hero's corner readouts.

### Chips
`.chip` is a hairline pill in mono for groep, herkomst and status. `.chip--groep` takes full ink so the groep reads as a different kind of fact. `.chip--live` adds the dawn dot when a werkstuk's status is live.

### Surfaces and tiles
`.surface` is the raised panel (the About facts, the diagram). `.tile` holds media in Work and on the case page; `.tile--spec` is the fact tile on the case page; `.tile--artefact` shows an uitsnede whole with an inset edge (ADR-0005). `.proof` is the werkstuk that backs an oplossing: a link variant whose edge and title rule brighten on hover, and a static variant listing systems.

### Top bar
`Nav.tsx`. Fixed, 64px, clear over the hero and frosted night once the hero's stage has passed. Brand (a dawn dash and the name), four section links, the language switch (NL / EN in mono: the current language in full ink, the other at 50%, no toggle), a small CTA (32px). Over the hero the CTA is an outline, because the hero's own primary sits right under it. Once the bar is frosted the hero has gone and the CTA becomes the fog primary. Under 1024px the links and CTA move into a menu that opens downward; Esc and an outside click close it.

### Hero
`Hero.tsx` + `src/lib/horizon.ts`. A 175svh scroll track around a sticky 100svh stage. The shader draws the horizon at 75% height; `hero.headline` is the fixed first line and `hero.woorden` swap in the second line through a particle canvas (the full sentence is in an `sr-only` span). Scrolling dives through the line: the copy blurs, skews and fades. Corner readouts are decorative and hidden from assistive tech. The motion button pauses shader and word swap (WCAG 2.2.2); under reduced motion it starts paused. Without WebGL2 the horizon is a CSS line. When frames run long the shader steps its resolution down to 75% and then 50% (`src/lib/quality.ts`); a step that buys no speed is taken back.

### Oplossingen
A `.t-display` title with the intro beside it, then one ruled row per problem: the visitor's sentence (`.t-h3`), the approach in haze, and the proof tile.

### Work
A `.t-display` sentence, then one plate per werkstuk, in the fixed groep order (ADR-0006). The pattern follows the "Our work" section of koto.com (chosen by the owner, 16 Dec 2026).

From 1024px the plates (16:10, `.wk-plate`) run down the right eight columns while a panel (`.wk-panel`) stays in view on the left four. The panel reads "Werk" with the name of the werkstuk under it; the name swaps through a mask, out over the top and in from below, the same move as the hero's second line. At the foot of the panel: the lede, client and year, the groep, herkomst and status chips, and "Bekijk". The plate that crosses the middle of the viewport is the one the panel describes (an IntersectionObserver in `Work.tsx`); the plates above and below it sit at 30% and lift to 70% on hover or focus.

Under 1024px there is no panel: each plate carries its title, lede, client and chips underneath. That text is always in the DOM, visually hidden on desktop, so the panel is `aria-hidden`.

A plate is the merkplaat (ADR-0009). A werkstuk with no capture gets a fact plate (`.wk-plate--facts`): its four scope-facts in a two-by-two grid, one per line on a phone. The whole item is one link to `/work/:slug`.

### Werkwijze
A sticky `.t-display` title left, a ruled list right: mono label, the promise in `.t-body-lg`, the explanation in haze.

### About
The lede and body left with a LinkedIn button, the facts right in a `.surface`. The h2 is `sr-only`.

### Contact
Centred: title, pitch, the primary booking button with "Mail me" and LinkedIn as text links, the availability readout, then the dawn line drawing out from its centre.

### Footer
`Footer.tsx` + `src/lib/wordmark.ts`, after the footer of akai.run (chosen by the owner, 16 Dec 2026). Left the brand line with a one-line tagline; right two link columns, "Op deze pagina" (the section links) and "Contact" (booking, mail, LinkedIn), stacked under 480px. Below them the name "nils vogelaar" spans the grid as points of light on the outline of its letters: a 2D canvas samples the stroked text in the page's own typeface, keeps one point every 5px, and a mask lets the letters sink into the ground. The points rise into place when the footer enters, shimmer, and step aside for the pointer; a click or tap on the name sends one ring outward through them. Under 640px the name stacks on two lines. The wordmark is decorative and hidden from assistive tech. The last line holds the year, the typefaces and a second pause button.

### Night sky
`src/lib/stars.ts`: one fixed 2D canvas behind the page (`.sky`, z-index -1; `body` has no ground of its own so the canvas shows through). About one star per 4200px², most of them barely visible, twinkling slowly and sliding a few percent against the scroll. Anything with its own ground covers it: the hero's shader (which draws its own stars), tiles, panels, the solid top bar and the case page. Do not raise its density or brightness; it must never compete with text.

### Case page
`CaseStudy.tsx`, a full-screen dialog on the same ground. Floating chrome: "Terug naar werk" left; the booking button and close right (the booking button hides under 480px, where the page's own CTA carries it). Title in `.t-display`, chips, context, merkplaat, intro with credits, the artefact or diagram, the onderlaag, specifications, the gallery, then previous/next. A dawn line at the top shows reading progress.

### Text motion
`Reveal` (`src/components/Reveal.tsx`): a headline or lede settles in once when it enters, out of an 8px blur and up 14px, the same move as the hero's load sequence; the lines of a title follow each other. The Work panel swaps its name and details as plates pass. Apart from the sky's slow slide, nothing else animates on scroll.

## Do's and Don'ts

### Do:
- **Do** keep the whole site on `night`; separate sections with space and `hair` rules.
- **Do** keep dawn for the horizon, the one primary action in view, and live or focus states.
- **Do** set headlines and buttons in mixed-case Schibsted Grotesk at 400–500.
- **Do** use `.muted` for secondary text rather than an inline opacity.
- **Do** give every new motion a reduced-motion path, and tie it to something the visitor did or to a first entrance.

### Don't:
- **Don't** bring back section themes, a light ground or a theme toggle.
- **Don't** add a second WebGL surface, a glow on interface elements, or a decorative `box-shadow`.
- **Don't** use capitals, brackets or mono for headings, buttons or running text.
- **Don't** append arrows to links and buttons; the label and the hover state are the affordance.
- **Don't** reintroduce Signal's vocabulary (Geist caps, Sometype Mono, black chips and cards, the dither field, the cursor trail and cursor label) or Concrete Monograph's.

## Open

- `public/favicon.svg`, `public/icons/*` and `public/og.png` still show the Signal N-mark with its red bar. The brand mark on the site is now the dawn dash; the icon set has not been redrawn.
- `src/components/Dither.tsx` and the `ogl` dependency are unused leftovers from Signal.
