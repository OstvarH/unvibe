# Tokens

Starting values for each pass. If the project already has a sound system, keep its values and fix only how they're used. These are a starting point, not a house style, so let the direction move them.

## Spacing

Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128 (any multiple of 4 is fine).

| Use | Value |
| --- | --- |
| Inside a control | 4–12 |
| Between related items (list rows) | 2–8 |
| Between groups (label → list, card → card) | 12–24 |
| Between sections | 32–64 in apps, 80–128 on landing pages |
| Row height | 32 compact, 36 default, 40–44 touch |
| Nav → hero headline (stacked hero) | 96–128 desktop, 48–64 mobile |

## App shell

- Sidebar 240–280 wide. Content fluid with 24–32 page padding, capped at 1440–1600.
- Top bar 56–64 tall.
- Nav rows 32–36, gap 2–4. Section label 24 above, 8 below.
- Stat cards: 3–4 per row on desktop, one shared height, numbers only.
- Main chart: at least two thirds of the content width, 280–360 tall. The block beside it is a list or table, not another chart.

## Neutral ramps

Apps and dashboards use **graphite** or something equally grey for all surfaces. Landing pages pick the ramp whose tint matches the world: **sand** for paper, food, craft and people, **slate** for night, water, sky and technical things, **moss** for nature, health and outdoors. To tint your own, keep saturation below about 8% on surfaces.

### Dark

| Role | Graphite | Sand | Slate | Moss |
| --- | --- | --- | --- | --- |
| Deepest (sidebar) | `#0e0e0f` | `#121110` | `#090b10` | `#0c0f0d` |
| Page | `#131314` | `#171614` | `#0d1016` | `#111412` |
| Card | `#1a1a1c` | `#1d1c19` | `#131720` | `#171b18` |
| Raised (input, active row) | `#232326` | `#272522` | `#1b2029` | `#1f2420` |
| Hairline | text @ 8% | text @ 8% | text @ 8% | text @ 8% |
| Text primary | `#ececee` | `#eee9e0` | `#e9edf4` | `#e8ede9` |
| Text secondary | `#a3a3a8` | `#aba497` | `#a0a8b8` | `#a1aca4` |
| Text muted / icons | `#86868c` | `#8b8479` | `#7b8497` | `#7f8a82` |

Dark muted text passes 4.5:1 on the deepest, page and card surfaces. On the raised surface it sits just under, so use secondary text there for anything people must read.

### Light

| Role | Graphite | Sand | Slate | Moss |
| --- | --- | --- | --- | --- |
| Page | `#f7f7f8` | `#f8f5ef` | `#f4f6f9` | `#f4f6f3` |
| Card | `#ffffff` | `#fffdf8` | `#ffffff` | `#fbfcfa` |
| Sunken (input, sidebar) | `#efeff1` | `#f0ebe2` | `#eaeef3` | `#eaeee8` |
| Hairline | text @ 8% | text @ 10% | text @ 8% | text @ 8% |
| Text primary | `#18181b` | `#26221c` | `#141a24` | `#17201a` |
| Text secondary | `#55555c` | `#665e52` | `#4f5a6b` | `#4f5d53` |
| Text muted / icons | `#66666e` | `#70685c` | `#606a7c` | `#5f6d64` |

Every muted text value above passes 4.5:1 on its page, card and sunken surface. Re-check if you tint your own.

## Accents

Pick one, from the world. Each pair is a shade for fills and a darker one for text on light surfaces.

| Feels like | Fill | Text on light |
| --- | --- | --- |
| Signal orange (tools, logistics) | `#e8642c` | `#b84716` |
| Ledger green (money, growth) | `#2f9e6a` | `#1f7a50` |
| Ink blue (docs, trust, data) | `#3567d6` | `#2a50a8` |
| Clay red (food, craft) | `#c8553d` | `#a0402c` |
| Saffron (warm, Persian, hospitality) | `#e0a526` | `#94690c` |
| Teal (health, calm) | `#1d9a92` | `#137870` |
| Plum (only if the world is truly plum) | `#8a4f8f` | `#6f3b73` |

Semantic colors (text-safe at 4.5:1 on their theme's card):

| Role | Light theme | Dark theme |
| --- | --- | --- |
| Success | `#2a7a4f` | `#5cbf86` |
| Warning | `#94690c` | `#e0b04f` |
| Danger | `#b8402c` | `#ec7d6a` |

## Type

One interface family, plus at most one partner.

| Character | Interface | Partner |
| --- | --- | --- |
| Precise, technical | Geist, IBM Plex Sans | Geist Mono, IBM Plex Mono |
| Warm, human | Figtree, Nunito Sans | Fraunces (display) |
| Editorial, serious | Source Serif 4, Newsreader | Inter Tight |
| Friendly, playful | DM Sans, Outfit | Space Mono |
| Neutral but chosen | Inter, Manrope | JetBrains Mono |
| Persian / Arabic | Vazirmatn, Estedad, IBM Plex Sans Arabic | Shabnam, Sahel (alternates) |

Scale (px): 12, 13, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72.

- Nothing below 11px. App body 14, meta 12–13, page title 20–24, stat figures 24–30.
- Landing body 16–18, hero headline 48–72 desktop, 32–40 mobile.
- Weights 400 and 500, 600 at most.
- Line-height: body 1.5, headings 1.15–1.25, display 1.05–1.1. Persian/Arabic body 1.8.
- Tracking: 0 for text, −0.01em to −0.02em only at 36px and above, +0.01em allowed at 12px.

## Radius

| Element | Radius |
| --- | --- |
| Small control (chip, checkbox) | 4–6 |
| Button, input | 8–10 |
| Card | 12–16 |
| Panel, modal | 14–20 |
| Avatar, status dot | full |

Inner radius = outer radius − padding, never below 4.

## Shadow

- Light theme, raised card: `0 1px 2px rgb(0 0 0 / .05), 0 1px 1px rgb(0 0 0 / .03)`
- Light theme, popover: `0 8px 24px rgb(0 0 0 / .08), 0 2px 6px rgb(0 0 0 / .05)`
- Dark theme: no shadows on cards. A popover may use `0 12px 32px rgb(0 0 0 / .45)` plus a hairline.

## Motion

- Easing: `cubic-bezier(.2, .7, .2, 1)` for everything.
- Durations: 120ms for hover and press, 180ms for menus and popovers, 240ms for entrances, 400ms max for number tweens.
- Press: `scale(.98)`. Menu: fade plus 4px rise. Entrance: fade plus 8px rise, 40ms stagger, once.
- Respect `prefers-reduced-motion: reduce` by dropping transforms and keeping fades.
