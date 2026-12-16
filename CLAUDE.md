## Design Context

### Users
Potential freelance clients — businesses, founders, and product teams evaluating whether to hire Nils for a project. They arrive with a job to be done: assess capability and fit quickly. First impressions are high-stakes. The portfolio must project confidence and quality within seconds, then sustain that through the work itself.

### Brand Personality
**Bold. Precise. Memorable.**

Nils is a freelance designer/developer whose portfolio is itself a demonstration of craft. The voice is direct and confident — no filler, no hedging. The tone is professional but not corporate; personal but not casual. The interface should feel like it was made by someone who knows exactly what they're doing.

### Aesthetic Direction — "Horizon" (since 16 Dec 2026)
- DESIGN.md is the visual authority. `hero/index.html` is the prototype the direction grew from. "Signal" (the lamalama.com translation) and "Concrete Monograph" are anti-references.
- One night ground `#06070a` for the whole site, fog ink `#eef0f3`, one warm accent (`--dawn`: the horizon line, the primary button under the pointer, live and focus states) and cool threads (`--glacier`, shader only). No section themes, no theme toggle.
- Mixed-case Schibsted Grotesk at weight 400–500; Martian Mono only for small readouts (client, status, viewport, clock). No display caps, no brackets, no arrows appended to links.
- 6px radius on controls and media tiles, 8px on panels, pills for chips. Flat: no glow, no decorative shadow.
- Motion stack: Lenis + GSAP (`src/lib/motion.ts`). The hero is the one WebGL surface (`src/lib/horizon.ts`, plain WebGL2, with a particle word swap and a pause control); below it headlines and ledes settle in once through `Reveal`. Two 2D canvases join it: a fixed night sky behind every section (`src/lib/stars.ts`) and the name in points of light in the footer (`src/lib/wordmark.ts`); one pause switch in `motion.ts` stops all three. Everything degrades under `prefers-reduced-motion`.

### Design Principles
1. **Confidence over safety** — every design decision should feel intentional and committed. No hedge-designs or timid defaults.
2. **The work is the hero** — layout and chrome exist to frame projects, not compete with them.
3. **First impression is a promise** — the above-the-fold experience must immediately communicate quality and capability.
4. **Earn every motion** — animations should improve comprehension or delight, never distract or slow the user.
5. **One night, one warm line** — the whole site sits on the same dark ground; the horizon is the single bold element and dawn marks only what is primary or live.

## Content

`src/data/content.json` is de bron (ADR-0002 — het vroegere CMS/Supabase-paneel is verwijderd); het TypeScript-schema ernaast is `src/lib/content.ts`. Content bijwerken = commit + deploy. Alle tekstvelden zijn `{nl,en}`-paren met Nederlands als brontaal (ADR-0003); chrome-copy (labels, knoppen, aria) leeft in `src/lib/i18n.tsx` — componenten bevatten geen copy. Vocabulaire (werkstuk, herkomst, status, groep, bovenlaag, onderlaag, artefact, trace): `CONTEXT.md`.

Werkstukken staan in drie benoemde groepen in vaste volgorde (automatisering → maatwerk → sites-merk, ADR-0006); de array in content.json is voorgesorteerd op groep. Positionering en klanttaal: `.agents/product-marketing.md`. `scripts/gen-images.mjs` genereert de 640/1280/1920-WebP-ladder uit `public/projects/*.{png,jpg}` bij elke build. Availability heeft drie states (available / limited / unavailable) plus optionele "weer ruimte in [maand]"-datum; copy in het i18n-woordenboek via `src/lib/availability.ts`. `hero.headline` is de vaste eerste kopregel en `hero.woorden` de lijst wisselwoorden voor de tweede regel (beide `{nl,en}`); `oplossingen.items` koppelen een klantprobleem aan een bewijs-werkstuk (`bewijs.slug`); `werkwijze.items` zijn de garanties; `contact.bookingUrl` vervangt de mail-fallback van de kennismaking zodra er een agenda-link is. Beeldstroken komen uit `image` + `gallery` (mobiele opnames eindigen op `-m-NN.png` en worden staand getoond); een werkstuk met `diagram` toont een getypografeerde pijplijn in plaats van beeld. Optioneel `kop` (harde kop in plaats van de titel) en `context` (klanten en probleem vóór de merkplaat); de bovenlaag vertelt dan alleen de uitkomst.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues (`softwaresolutionsnv-droid/portfolio`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Canonical triage roles map 1:1 to their default label strings. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout — one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
