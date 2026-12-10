# ADISS — Design System

The visual language of the maison. All editorial pages (Home, Shop, Journal,
Our Story, Collections, Product) share these foundations.

## Palette

| Token | Value | Use |
|---|---|---|
| Ivory | `#F7F5F0` | Primary background, light sections |
| Sand | `#EFEEE9` | Secondary background, bands, filters |
| Ink | `#292824` | Primary text, buttons, rules |
| Muted | `#77746D` | Secondary text, labels, meta |
| Line | `#DEDCD5` | Dividers, borders, hairlines |
| Night | `#242320` | Dark cinematic sections, Journal, footer CTA |
| Cream | `#F5F3ED` | Text on dark |
| Parchment | `#EFE5D1` / `#E9DFCC` | Journal paper, craft section |

No gold, metallic gradients, bright colour accents or decorative gradients.
Photography is graded warm and restrained (`saturate(.85–.9)`, a trace of sepia).

## Typography

- **Cormorant Garamond** — editorial headings, collection and product names,
  journal titles and body, pull quotes.
- **Inter** — navigation, labels, body copy, prices, buttons, forms, meta.

Rules:
- Display type is large but never shouty; use italic for emphasis.
- Labels are small, lightly tracked, sentence case or restrained uppercase.
- Avoid excessive bold. Body copy max width 58–62ch.

## Grid & spacing

- Content max width: `1440px`; editorial text max width `1250px`.
- Horizontal padding: `clamp(20px, 5vw, 72px)`.
- Generous vertical rhythm: `clamp(60px, 10vw, 140px)` between major sections.
- Hairline dividers instead of cards, shadows or rounded containers.
- Full-bleed photography is balanced by wide ivory margins.

## Navigation

- Fixed header, `78px` (dark variant on Journal and Our Story hero).
- Left: menu icon. Centre: ADISS wordmark. Right: Search, Account, Bag.
- Shared drawer with numbered links and one campaign image (desktop).
- Shared footer: brand statement, Explore, Client Care, The House, House letter,
  social links, legal and city line.

## Motion

- Fade and rise reveals (`1s`, `cubic-bezier(.22,1,.36,1)`), subtle image scale.
- Hero cross-fade every 7.6s; pauses on hover/focus.
- Respect `prefers-reduced-motion`: all transitions collapse and reveals show.
- No parallax beyond the Journal background; no cursor effects.

## Components

- `.m-btn` / `.m-btn--solid` / `.m-btn--light` — rectangular, 50px high.
- `.m-textlink` — tracked link with rule and moving arrow.
- `.m-kicker` — small tracked label with a hairline.
- `.m-product` — 3:4 image, name, note, price, availability, bag link.
- `.m-band` — alternating editorial collection band.
- Journal: `.j-archive` + `.j-read` independent scroll panes; parchment scroll
  with wooden rods; archive items with +/− state.
- PDP: gallery with crop tabs, size selection required before Add to Bag,
  accordions for size guide, fit, materials, care and delivery.

## Image policy

Only the supplied ADISS campaign reference photography, existing approved
project assets (fabric texture, archive coat studies, founder portrait) and
the existing house film may be used.

The campaign crops in `images/campaign/` are taken from the supplied
six-panel reference image. No external photography is used. The original
reference mock-ups are kept outside the deployed site in `.references/`.

**Assets still required from the owner:** high-resolution originals of the
campaign photographs and the Journal figure, plus any additional product
photography, should replace the current 1:1 web crops for print-grade use.

## Content status

- Products, prices and categories come from the existing ADISS catalogue.
- Shipping, returns, privacy and terms come from existing legal pages.
- Founder-voice journal entries and the Our Story letter are editorial drafts
  for the founder's approval; no biographical facts are asserted.
- Membership is presented as the existing client account + House letter.
  Tier names or benefits not present in the current site are not invented.
- Coming Soon styling and filtering are implemented, but the current catalogue
  has no coming-soon pieces, so the state is unpopulated.
