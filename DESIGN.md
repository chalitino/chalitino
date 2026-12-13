# WicoTreats — design contract (v2, "het schap op wit")

## Brand overview
WicoTreats (Wico Diervoeding V.O.F., Swalmen NL) makes slow-dried, single-ingredient dog snacks and sells them to the trade: pet shops, wholesalers and distributors, online retailers, private-label brands, dog schools, groomers, breeders and boarding. Consumers also buy on wicotreats.com. The owner wants a sleek, white B2B platform that still looks unmistakably WicoTreats, is ready to scale to 500 SKUs and 15 countries, and feels as professional as Faire, Ankorstore or Amazon Business while staying a brand with its own character.

## Design thesis
**The shelf, on white.** The page is white paper; the product photos (on white) and the species chips are the colour; the brand speaks through two devices only: the Cream label arch that carries one crayon dog, and Anton set in uppercase for the few lines that matter. Everything else is quiet, fast and structured like a good wholesale catalogue. Personality budget per page: one dog, one handwritten line, one line of microcopy with warmth.

## Colours (flat, exact; no gradients, no transparent tints on colours)
| Token | Value | Role |
| --- | --- | --- |
| `--color-background` | `#FFFFFF` | page and card ground |
| `--color-text` / `--color-brown` | `#3B2416` | ink: text, primary buttons, announcement bar, 2px rules |
| `--color-muted` | `#6B4A38` | secondary text (4.5:1 on white) |
| `--color-line` | `#E6DCCB` | 1px hairlines, card borders, table rules |
| `--color-surface` / `--color-cream` | `#F3E6CF` | Cream: dog panels, notices, chips' quiet state, zebra rows |
| `--color-paper` | `#FAF5EC` | lighter cream for inputs, hover rows, skeletons |
| `--color-ok` / `--color-warn` / `--color-error` | `#2F6F43` / `#9A6410` / `#B3261E` | status dots and messages only |
| `--species-*` | brand book p.16 | one per product; chips, 6px keylines, dog-panel ground; never a section fill |
| scrim | `rgba(59,36,22,.45)` | the only translucent colour, behind drawers and dialogs |

Species: Beef `#E0452C`, Chicken `#F0B43A`, Turkey `#D9824A`, Duck `#B5A58A`, Ostrich `#8C9EB5`, Lamb `#C4956A`, Goat `#A8A060`, Deer `#9DB88A`, Wild boar `#E8955A`, Pork `#DE8A86`, Horse `#A67C6D`, Rabbit `#C98BB0`, Camel `#D4B483`, Fish `#8FBCE6`, Yak `#C9A27E`, Supplement `#8FA67A`. Text on a species colour is always Brown. Proportion on screen: White 70 / Cream 15 / Brown 10 / Species 5. Chicken yellow is never a generic brand yellow; generic accents (links, focus, progress, badges) are Brown.

Colour schemes (theme settings): `scheme-1` white (default), `scheme-2` brown (announcement bar, CTA band), `scheme-3` cream (notices, story), `scheme-4..6` species panels. Sections pick a scheme; the body is always scheme-1.

## Typography
- **Anton** (display): H1, H2, product and species names, big numbers, the price on the product page. Always uppercase, Brown (or Cream on Brown), line-height 0.95–1.05, letter-spacing .012em, at most three or four words per line. Never in running text, buttons or tables.
- **Schibsted Grotesk** (text, variable 400–900): body 400 at 16px/1.5 (17px on wide screens); nav and table text 500; labels, buttons, prices on cards 700. The "label" style = 700, uppercase, 11–12px, letter-spacing .08em, used for species names, column heads and meta lines (never as an eyebrow above every heading).
- **Covered By Your Grace** (accent): one lowercase line per page, never for information.
- Scale (fluid, tokens): `--display-xl` clamp(2.75rem, 1.6rem + 4.5vw, 5.5rem); `--display-l` clamp(2.1rem, 1.4rem + 2.6vw, 3.5rem); `--display-m` clamp(1.6rem, 1.25rem + 1.3vw, 2.25rem); `--display-s` clamp(1.25rem, 1.1rem + .6vw, 1.5rem); `--display-xs` 1.15rem; `--text-intro` clamp(1.1rem, 1rem + .4vw, 1.25rem); `--text-small` .875rem; `--text-label` .75rem.
- Numbers in tables and prices use `font-variant-numeric: tabular-nums`.

## Spacing and composition
- 12-column grid, page width 1360px, gutters 20px / 32px (≥750) / 40px (≥990). Section padding `--section-space` clamp(3rem, 6vw, 6rem); content blocks inside sections use the 8px scale `--space-1..10` (4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- Radius: 4px for cards, tables and panels (`--radius-s`), 8px for inputs (`--radius-m`), 999px for buttons, chips and badges (`--radius-pill`). The Cream arch is the only large curve.
- Depth: none. Hairlines (1px `--color-line`) and 2px Brown rules structure the page. Drawers and dialogs sit on the scrim; no drop shadows.
- Left-aligned ledgers and tables; headings left; centred text only in empty states and the CTA band.
- No tilted elements, stickers, pattern fills, decorative badges, numbered markers unless the content is a sequence, no eyebrow label on every heading, no arrows glued to links.

## Components
- **Announcement bar**: Brown, 36px (40px ≥750), Cream text in the label style; up to 3 blocks crossfade every 6 s (CSS only, pauses under reduced motion and on hover/focus); a cut-off clock block ("Bestel voor 15:00, vandaag verzonden") seeded with server time; visitors see the trade CTA, approved customers see their company name.
- **Header**: white, sticky, hides on scroll down; utility row (≥990) 36px with the cut-off line left and Verkooppunten · Zakelijk account · language right; main row 64px (56px phones): wordmark 150px (120px phones), nav centre (Assortiment and Per diersoort as mega menus with one promo tile, Bulk, Private label, Zakelijk, Contact), right cluster search · favourites (count) · account · cart (count) and one pill: "Account aanvragen" for visitors, "Snel bestellen" for approved customers. Hairline below.
- **Buttons**: primary Brown fill, Cream text, pill, 48px (44px small), Schibsted 700 15px, hover `#2A190F`, active scale .97. Secondary: white fill, 1.5px Brown border. Tertiary: underlined text link (2px underline, 4px offset). Icon buttons 44px. Loading state swaps the label for a Brown spinner; "added" state shows a check for 1.6 s.
- **Inputs**: white fill, 1px `--color-line`, 48px, radius 8px, label above in 700 14px, focus 2px Brown ring, errors in `--color-error` under the field.
- **Species chip**: pill, Cream ground, 10px species dot, name in the label style; active state fills with the species colour (Brown text). **Species keyline**: 6px top bar in the species colour on collection headers, PDP title block and cart lines.
- **Product card**: white, 1px hairline, radius 4px, hover raises the hairline to Brown; image 1:1 on white with 6% padding, second image crossfades on hover (150 ms); heart button top-right (44px target); species chip; name in Anton 1.25rem uppercase (korte_naam when set); meta line `inhoud per zak · art.nr` small muted tabular; price row by state (visitor: lock line "Log in voor prijzen"; approved: `€ 2,40 / zak` 700 + `€ 28,80 / karton (12)` small); for approved customers a compact carton stepper + add button; stock chip (Op voorraad / Laatste kartons / Op bestelling).
- **Price block** (PDP): Anton price excl. btw, small incl. btw line, RRP and margin line ("Adviesprijs € 4,99 · marge 52%"), staffel ladder (3 rows) when configured, MOQ and levertijd lines.
- **Carton stepper**: minus / input / plus with a "per zak | per karton" toggle; steps in `zakjes_per_karton`; typed values round up on blur with an inline note.
- **Facts table**: 2-column rows, 1px rules, label in 700 14px, value 400; EAN and article numbers tabular.
- **Dog panel** (snippet `promo-tile`): species-colour rectangle, radius 4px, Cream quarter-circle arch bottom-right, one dog inside the arch (brand book p.21), Anton line (2 words per line), handwritten line, optional link. Used in: hero, mega menu, collection header (species only), empty cart, favourites empty state, 404.
- **Drawer**: 440px (full width on phones), white, 64px head with Anton title and close, scrolling body, sticky foot; opens 320 ms `--ease-drawer` from the right, closes 200 ms; scrim fades 200 ms.
- **Toast**: Brown pill, Cream text, bottom centre, 4 s, with an optional action ("Ongedaan maken").
- **Tables (B2B list, cart page, quick order)**: 1px rules, 48px rows, zebra `--color-paper`, sticky head, tabular numbers, actions right-aligned; stack to cards under 750px.
- **Notice**: Cream panel, radius 4px, Brown text, optional dog; used for approval pending, minimum order, VAT notes.

## Illustration (the ten crayon dogs)
- Files `assets/dog-1.webp … dog-10.webp` (the brand's Funny-Dog set, transparent). Render only through `{% render 'dog' %}`.
- A dog stands only on Cream or on a flat species colour (the dog panel). Never on Brown, on white photos, on text or on private-label pages. One dog per region, at most two per page. Mirror only so the dog faces the text. Never recolour, crop, outline or shadow.
- Sizes: hero 220–280px, mega menu 140px, empty states 180px, 404 240px, cart drawer 96px.
- Light dogs (2, 7, 9) stay on Cream. Category mapping (theme setting `dog_map`, "handle:n" per line) decides which dog belongs to which Assortiment category so the same dog recurs on that category's tile, collection header and cart upsell.
- Motion on a dog is a transform on the whole image only: `dog--idle` breath scale 1→1.015 over 6 s, 3 cycles then still; `dog--peek` one 500 ms rise of 10px with a −3° tilt (cart add, drawer open); `dog--nod` one 400 ms tilt; `dog--trot` 8px horizontal sway, 3 cycles. All off under `prefers-reduced-motion`.

## Photography
- Pure white (#FFFFFF) ground, 1:1 canvas, product fills about 85% of the long side, 6–8% inner padding, soft natural contact shadow only, daylight white balance, no props; a second image shows scale (hand or bag). Orange or coloured grounds are not used in v2. The theme frames photos on white with 6% padding and keeps `mix-blend-mode: multiply` available so near-white JPEG corners never show.

## Motion philosophy
- `--ease-ui: cubic-bezier(.2,.7,.2,1)` 150 ms for hover, focus, chips, buttons; `--ease-drawer: cubic-bezier(.32,.72,0,1)` 320 ms open / 200 ms close; `--ease-out: cubic-bezier(.16,1,.3,1)` 450–600 ms for the hero and dog entrances.
- No per-section fade-ups. Reveals are reserved for: the hero choreography on load (headline, then dog panel, then photos, 80 ms stagger, 600 ms), dog panels entering the viewport (12px rise), and skeletons resolving into rows.
- Signature moment: when a line is added to the cart the header cart badge bumps (scale 1→1.25→1, 320 ms), the drawer opens, and the small dog in the drawer head does one `dog--peek`. On the empty cart the dog breathes three times, then rests.
- Interruptible transitions, transforms and opacity only; nothing animates under `prefers-reduced-motion: reduce` except opacity.

## Dos and don'ts
- Do keep prices and ordering gated by `trade-access`; visitors always see the lock line and the apply CTA, approved customers always see excl. btw prices, carton maths and the quick tools.
- Do write like the person behind a pet-shop counter: short sentences, "je", facts first, sentence case, no exclamation marks.
- Do use the logo SVG files (wordmark in header, stacked in footer, monogram on favicon and badges) with clear space of half their height.
- Don't use pure black, grey tints, gradients, shadows, glows, eyebrow labels everywhere, three identical cards, "01/02/03" markers on non-sequences, arrows glued to link text, or middle-dot meta strings longer than two items.
- Don't put Cream text on a species colour, a dog on Brown or on a photo, or two species colours in one view.
