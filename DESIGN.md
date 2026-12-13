# WicoTreats — design contract

## Brand overview
WicoTreats (Wico Diervoeding V.O.F., Swalmen NL) makes slow-dried, single-ingredient dog snacks and sells them to the trade: pet shops, wholesalers and distributors, online retailers, private-label brands, dog schools, groomers, breeders and boarding. Behind every buyer stands a dog owner, so the site is as plain and honest as the label on the bag. Visitors should feel: warm, direct, sure of the facts.

## Design thesis
**The label, at web scale.** Every page behaves like the WicoTreats label system: cream paper, brown ink, one flat species colour as the accent, Anton for names, facts printed where they can be checked. Motion is a shelf being stocked: things slide in, settle, and stay.

## Colours (flat, never gradients, never reduced opacity)
| Name | Value | Token | Role |
| --- | --- | --- | --- |
| Brown | `#3B2416` | `--color-brown` | ink: text, buttons, footer, header text |
| Cream | `#F3E6CF` | `--color-cream` | paper: page background |
| Sand | `#E6D5B5` | `--color-sand` | solid surface for cards/inputs, product tiles |
| Line | `#D6C3A1` | `--color-line` | hairlines, rules, borders |
| Muted | `#6B4A38` | `--color-muted` | secondary text (solid, passes 4.5:1 on cream) |
| Species | brand book page 16 | `--species` | one per product/collection, set per element |

Species colours: Beef `#E0452C`, Chicken `#F0B43A`, Turkey `#D9824A`, Duck `#B5A58A`, Ostrich `#8C9EB5`, Lamb `#C4956A`, Goat `#A8A060`, Deer `#9DB88A`, Wild boar `#E8955A`, Pork `#DE8A86`, Horse `#A67C6D`, Rabbit `#C98BB0`, Camel `#D4B483`, Fish `#8FBCE6`, Yak milk `#C9A27E`, Supplement `#8FA67A`. Text on a species colour is always Brown. Calf follows Beef, seafood follows Fish, poultry follows Chicken, lamb & goat follow Lamb, deer & roe follow Deer, pork & wild boar follow Pork.

Proportion: Cream 50 / Brown 30 / Species 20. White product photos sit on Cream with `mix-blend-mode: multiply`, so the white ground disappears and the snack floats on paper.

## Typography
- **Anton** (display): headlines, product names, species names, big numbers. Always uppercase, Brown or Cream, line-height 0.95–1.05, letter-spacing 0.01em. Never in running text.
- **Schibsted Grotesk** (text, variable 400–900): body 400, emphasis 700. Body 16–17px, line-height 1.5; intro 20px, 1.4. Labels: 12px bold uppercase, tracking 0.12em.
- **Covered By Your Grace** (accent): one short lowercase line per piece, never for information.
- Fallbacks: Impact / Arial Narrow Bold for Anton; Helvetica / Arial for Schibsted; cursive for the accent.
- Scale (fluid): display-xl `clamp(3.25rem, 2rem + 6.5vw, 8rem)`, display-l `clamp(2.5rem, 1.6rem + 4vw, 5.25rem)`, display-m `clamp(1.9rem, 1.4rem + 2.2vw, 3.25rem)`, display-s `clamp(1.4rem, 1.2rem + 1vw, 2rem)`.

## Spacing and composition
- Page width 1360px, gutters 20px mobile / 40px desktop. Section padding `clamp(3.5rem, 8vw, 7.5rem)`.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Radius: 10px small (chips, inputs), 16px cards, 24px panels, 999px pills. No shadows: depth comes from flat colour blocks and hairlines, as in the brand book.
- Rules (1px Line) and thick rules (2px Brown) structure lists, like the brand book tables.
- Layouts are left-aligned ledgers and flat colour tiles; no tilted images, no decorative shapes except the label "arch" (a cream quarter-round on a species colour).

## Components
- **Primary button**: Brown fill, Cream text, pill, 48px tall, Schibsted 700 15px. Hover: Brown darkens to `#2A190F`. Active: scale .97.
- **Secondary button**: Cream fill, Brown 2px border. Inverse scheme flips.
- **Text link**: Brown, 2px underline, offset 4px.
- **Product card**: Sand tile 1:1 with multiplied image, species dot + species name + weight line, Anton title, protein/fat chips, price or trade-gate line, quick add.
- **Species tile**: flat species colour, Anton name, product count, arrow.
- **Label card** (hero / product gallery): species colour panel, Cream arch, brown tab with the Cream stacked logo.
- **Header**: Cream, 72px / 60px mobile, wordmark 160px / 128px, nav with dropdowns, pill CTA, cart bubble.
- **Footer**: Brown with Cream text and the stacked logo.
- **Inputs**: Sand fill, 1px Line border, 48px tall, focus ring 2px Brown.
- **Facts table**: label-style rows (Samenstelling, Analyse, Herkomst, Inhoud, Batch/THT).

## Dos and don'ts
- Do place the logo from the SVG files; never type it. Keep its clear space (half its height).
- Do keep species colours exact; no tints or shades.
- Do write like the person behind a pet-shop counter: short sentences, you and we, facts first.
- Don't use pure white or pure black, gradients, shadows, glows, or decorative badges.
- Don't put Cream text on a species colour.
- Don't crowd the logo or add effects to it.

## Motion philosophy
- Interruptible transitions, `--ease-ui: cubic-bezier(.16,1,.3,1)` for small UI, `--ease-drawer: cubic-bezier(.32,.72,0,1)` for drawers and the hero colour morph.
- Entrances 250–450ms, exits 150–200ms. Press feedback on every control (scale .97 / .93).
- Scroll reveals: 16px rise + fade, staggered 60ms, capped at 8 items.
- The hero morphs its species colour (600ms) while the label text re-stacks.
- Counters count up once; the traceability line draws once.
- Nothing animates for `prefers-reduced-motion: reduce`.
