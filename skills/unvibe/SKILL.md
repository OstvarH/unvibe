---
name: unvibe
description: Turns vibecoded, AI-generated looking UI into a deliberately designed interface that belongs to its product. Audits the screen for the usual tells, sets a design direction from what the product is, then rebuilds it in ordered passes (rhythm, palette, icons, words, type, layout, details, imagery, motion). Use when the user asks to unvibe, de-slop, polish, clean up, humanize or redesign a screen so it stops looking AI-made, or when a UI shows signs like violet-to-blue gradients, glows, gradient headlines, emoji in labels, "New ✨" badges, glossy orbs, SHOUTY tracked labels, pulsing dots, hype copy or off-grid spacing. Works with React, Next.js, Vue, Svelte, Tailwind and plain HTML/CSS, on dashboards, apps and landing pages, including right-to-left (Persian, Arabic, Hebrew) screens and live sites given only a URL.
license: MIT
metadata:
  author: OstvarH
  repository: https://github.com/OstvarH/unvibe
---

# unvibe

AI-built screens all go wrong in the same handful of ways. Color is sprayed over the chrome, emoji stand in for icons, every number in the CSS is a guess, and the words try too hard. unvibe keeps the product (its features, content and section order) and replaces every guess with a decision.

Cleaning is not enough. A tidy screen that could belong to any startup is just a newer template. A finished unvibe run produces a screen that could only be this product's.

The core idea: **richness is a budget.** Generated UI spends it everywhere, on backgrounds, borders, buttons and badges, so nothing stands out. A designed screen spends almost nothing on the chrome and puts the whole budget into one or two pieces of content worth looking at: a carefully drawn chart, a real-looking object, an image from the product's world.

Work like a designer marking up a print-out: one layer at a time, across the entire screen, before moving to the next layer.

## The target

- **One hero element per screen.** A single piece carries the color and the craft. Everything else steps back so it reads at a glance.
- **Quiet chrome.** Navigation, controls and text come from one neutral ramp plus one accent. Nothing glows.
- **An idea you can say out loud.** In one sentence: what the main visual shows and why it belongs to this product.
- **Words on calm ground.** Headlines sit on space that was left free for them. They are short and specific, with one primary action, one optional secondary action, and nothing piled under them.
- **Believable material.** Previews look like the real product with plausible data. Objects have weight, light and shadow.

## Workflow

1. **See it.** Find the files that render the screen. If you can run it or open it in a browser and screenshot it, do that, so you judge what people actually see.
   - *Only a URL?* Run `node <skill dir>/scripts/snapshot.mjs <url> unvibe/original.html` (add `--dark` or `--light` to match the user's theme). It scrolls the page so lazy content loads, saves a static copy of the page and writes `original.live.png` next to it. Work on a copy of the saved HTML. Canvas or WebGL backgrounds won't survive the snapshot, so describe them from the screenshot.
   - *Only a screenshot?* Rebuild it as one static HTML file as faithfully as you can and treat that as the original.
   - In both cases the deliverable is a redesigned page in code that the user can hand to whoever owns the real site. Say so in the report.
   - *No way to render at all?* Work from the code, and say in the report which checklist items you couldn't verify visually.
2. **Scan.** Run `node <skill dir>/scripts/scan.mjs <files or folders>` for a fast mechanical list of tells with file and line. It catches what can be caught with patterns, not everything, so then read [references/signs.md](references/signs.md) and look at the render to add what the scanner can't see (composition, hierarchy, template look). If the screen is, or should be, in Persian, Arabic, Urdu or Hebrew, read [references/rtl.md](references/rtl.md) first. Its rules override the passes where they disagree.
3. **Grade the damage honestly.**
   - **Heavy** means tells in most groups (color, type, icons, copy). Run the full process.
   - **Light** means a mostly designed screen with a few leftovers (the scanner's verdict is a hint, your eyes decide). Polish only: fix what the audit found and keep the existing brand, palette, type, layout and imagery. Put bigger ideas in the report as suggestions.
   - **Clean** means none found. Say so, offer at most three small refinements with exact values, and apply them only if the user agrees. Never redesign a good screen for the sake of change.
4. **Write the direction and pause.** Write the five lines below. Show the audit and the direction to the user and wait for a reply before editing, because a changed direction means redoing every pass. Use your question tool if you have one, otherwise ask in plain text and stop. Skip the pause only if the user already said "just do it".
5. **Run the nine passes in order.** Finish each pass across the whole screen before starting the next. If almost every line will change, plan all passes first, then write the new screen in one go. The order matters: rhythm first because everything reads differently once spacing is right; words before type and layout because headline length decides its size and position; imagery and motion last because they must fit a screen that already works without them.
6. **Verify.** Re-run `scan.mjs` on the result, render it again, walk the checklist at the bottom, and compare against the audit. Every remaining finding gets fixed, or kept on purpose with a one-line reason in the report.
7. **Report.** Give the direction, a few lines per pass on what changed, unverified claims you removed or need confirmed, and any image prompt you wrote.

Keep runs tight: render to check at most three times. If you generate an image, start it as soon as the direction is approved and keep working on the early passes while it runs.

Concrete values for every pass are in [references/tokens.md](references/tokens.md).

## Direction

Before editing, write five short lines derived from what the page says the product does and who it serves, never from what's fashionable.

- **Product:** what it does, for whom, in one plain sentence.
- **Character:** two or three concrete adjectives, like `patient, precise, slightly dry` or `quick, mechanical, cheeky`. Banned: clean, modern, sleek, minimal, premium, elegant. They describe every template.
- **World:** the place or material the product naturally lives in. A budgeting app lives near ledgers and receipts, a fleet tracker near dashboards at dawn and road maps, a recipe app near cutting boards and steam. The world tints the neutrals and chooses the accent and the imagery.
- **Moments:** the one or two spots that get rich color, material and detail, chosen from what the product actually shows. For example a rendered object inside the preview, a chart whose colors each mean a series, or an object from the world beside the content.
- **Signature:** one small detail only this product would have, used consistently. For example a heartbeat dot for an uptime tool, receipt-style dotted dividers for an expense app, or stamped dates for a logistics tool. One, not five.

These examples show the shape of an answer. Derive your own from the product in front of you.

Keep the screen's theme (dark or light) unless the user asks to change it.

If the product already has a real brand (a logo file, a color or a typeface that isn't itself a tell), keep it and build around it. A violet-to-blue gradient, sparkles or a glow are tells even inside a logo, and don't count as brand unless the user says they do.

## Pass 1: Rhythm (spacing)

- Use a 4px grid. Margins, paddings, gaps and fixed heights are multiples of 4. A 2px nudge inside a small control is fine, and so is an odd value that exactly centers something.
- Equal things get equal sizes: one row height and gap per list, one padding per row of cards.
- Proximity shows grouping. Space inside a group is smaller than space between groups.
- Things share lines. Icons in one column, labels on one start line, numbers right-aligned in one column. No stray translates or one-off margins.
- Density sets padding: about 16 in compact panels and sidebars, 20–24 in cards, 24–32 at page edges.
- Hairlines on active or selected rows are inset (`box-shadow: inset 0 0 0 1px …` or `ring-inset`), so a 1px border never pushes content off its column.
- Navigation is the densest part of an app: rows 32–36 tall with 2–4 between them, and a section label closer to its own items than to the previous section (about 24 above, 8 below). Measure the sidebar after this pass, because it's where rhythm breaks most.
- Replace arbitrary values like `mt-[13px]` or `py-[11px]` with steps from the scale.

## Pass 2: Palette (color)

- One neutral ramp tinted toward the world, for background, surfaces, borders and text. Take one from the tokens or tint your own with very low saturation.
- In apps and dashboards, surfaces stay essentially grey, because people stare at them for hours and the content must carry the color. If the background reads as blue, brown or green, you went too far. Landing pages may tint further.
- Three text roles: primary, secondary, muted. Not eight lavenders.
- One accent in the chrome, used sparingly: the primary action, the selection, the one figure that matters.
- The moments are the exception: rich, multi-hue color is fine inside them, as long as it stays in the world and every color means something.
- A real brand color becomes the accent and leaves the surfaces. With no brand color, take the accent from the world.
- Text on the accent reaches 4.5:1 contrast. Accent used as text on a light surface needs the same, so use a darker shade.
- On dark themes, try an off-white primary button with dark text and keep the accent for the selection or a key figure. It often reads as more deliberate.
- Semantic colors (success, warning, error) carry meaning only, and are toned to sit inside the palette.
- Remove hue-to-hue gradients on surfaces, gradient text, colored glows and shadows, radial washes, blurred blobs and neon borders.
- Borders are hairlines: primary text color at 6–10% opacity.
- Depth on dark themes comes from surface steps and hairlines. On light themes shadows are neutral, soft and small. A floating object over an image may keep a soft neutral shadow.
- The only allowed color gradient is a small tonal shift within one neutral, like `#2a2a2c → #212123` on an active row. Single-color patterns built with gradients (hatching, rules, a mask fade) are fine.

## Pass 3: Icons

- Every emoji used as an icon or as label decoration becomes a line icon from one set: the one the project already uses, else lucide.
- One size and one stroke everywhere: 16 or 18px, 1.5 stroke.
- Icons inherit their text role color (usually secondary or muted). They never get their own colors.
- Fixed icon box width and a fixed gap to the label (8, or 12 next to larger icons), so labels align.
- Drop icons that add nothing, like the emoji on every card title. Categories that need color get a small status dot.

## Pass 4: Words (copy)

- On landing pages, headlines say what the product does and for whom, using facts already on the page, so they couldn't fit another product. In apps and dashboards the title names the context instead (see below). Don't invent facts.
- No exclamation marks in interface text.
- No greeting headlines like `Welcome back, Sara! 👋`. The title names the context: the page or the period, like `November 2026`.
- Short labels: `Search`, not `Search anything...`.
- Every change states its baseline: `+12% vs last month`, `4 fewer than last week`. If the page doesn't say what it compares to, use the period the page already shows, and list the assumed baseline in the report for the user to confirm.
- Headlines, labels, buttons and captions have no trailing period. Multi-sentence paragraphs keep theirs.
- No hype: supercharge, seamless, unlock, magic, revolutionize, game-changing, next-gen, effortless, unleash, elevate. No "AI-powered" stamped on everything.
- Unverifiable claims (`Loved by 10,000+ teams`, `10x faster`) become quiet and specific if the user confirms them, and are removed otherwise. Ask, and list them in the report.
- Mock data looks real: plausible figures and names, never `[X]` or `123,456`. Replacing obvious placeholders is fine, as long as the new values stay consistent with the rest of the page. List every value you changed in the report. Real data from the product is never changed.
- `PRO`, `New ✨` and `Beta 🚀` badges go, unless they carry real information (for example a feature that's locked on the user's plan). Then they're quiet text like `Pro plan`.

## Pass 5: Type

- Choose type for the character, from the families in the tokens. Load fonts the way the project already does. A standalone HTML file may use a Google Fonts link. Keep the project's font if it's part of a real brand. A default nobody chose (like Inter everywhere) may be swapped when another family fits better. One interface family plus at most one partner, a mono for figures and meta or a display face for big headlines.
- A few sizes from the scale and two weights, 400 and 500, with 600 at most for rare emphasis. No 700–900 headings.
- Hierarchy comes from size and color, not weight.
- Sentence case. `NAVIGATION` and `TOTAL REVENUE` with wide tracking become `Navigation` and `Total revenue`.
- Never negative letter-spacing on small text. Tight tracking is for large display sizes only.
- Figures use `font-variant-numeric: tabular-nums` and one format across the screen. If one is `$48,210`, the next isn't `$124,860.40`.
- No italics for emphasis.

## Pass 6: Layout

- Keep sections and their order. Inside a section, alignment and proportions may change to make it clearer.
- Apps keep real app proportions. The shell fills the viewport: a 240–280 sidebar and fluid content capped around 1440–1600, and the page is as long as its content. Never squeeze an app into a narrow centered column. If the original is drawn as a window on a backdrop, keep it a window, with desktop proportions inside.
- The strongest landing hero is a **scene**. One image fills the hero edge to edge, its subject on one side and the headline on the image's calm area, with the product view rising from the bottom edge.
- Without a scene, use an **asymmetric split** (text on one side, the visual taking at least half the width) or text above a large product view. Everything stacked and centered is the template default. Keep it only for a short hero with no visual.
- In a scene hero, the text block sits at the optical center of the space between the nav and the top of the product view, a little above true middle. In a split, center text vertically against the visual. If the visual is much taller, shorten it.
- Long headlines align left. Center only one or two short lines.
- One primary action and at most one secondary. Everything else leaves the hero.
- Quiet navigation: logo, the existing links, one button. "Log in" is a quiet text link, not a second button. On small screens the links collapse into one menu button.
- Compose the first viewport as a whole, with no dead band. If content is short, center it or let the product view start low and run past the fold.
- In apps on small screens, the sidebar collapses into a top bar with a menu button that opens it as a drawer.
- On mobile everything stacks in reading order, the headline drops to the mobile size and the visual follows the actions. Dense previews get simpler (fewer rows and columns), not zoomed out. No text below 11px.

## Pass 7: Details

- Nested radius: inner = outer − padding between them, minimum 4. Controls 8–10, cards 12–16, panels 14–20. Not everything is a pill.
- Counts and meta are quiet text (often mono and muted), not glowing pills.
- Keyboard shortcuts are small keycaps.
- Charts sit on a muted grid with muted mono labels. No rainbow bars within one series, no glowing bars, no uppercase day labels. If the chart is placeholder noise, replace it with data that says something.
- Charts have hierarchy like text: one main chart is clearly the largest thing, drawn with care. If nothing sits beside it in the original, let it take the full width rather than adding a block. Other data is smaller and different in kind, like a ranked list with thin bars or a short table, never a second same-size chart.
- One accent per chart, on the thing that matters. Everything else uses neutral steps. Multiple hues only when series truly must be told apart, and even then one leads.
- Stat cards are numbers: label, figure, and change with its baseline. No decorative sparklines, mini bars or icons. A card may hold a real-looking object only when it's the very thing being counted.
- Vary sizes. One row of compact stat cards may share a width, but a screen built only from identical equal-width cards (stats, charts and lists all the same box) reads as a template. Give the grid rhythm, like three or four compact stats above one wide chart, or a wide chart beside a narrow list.
- Pick the chart for the data: trend → line, comparison → bars, share → one stacked bar or a list with bars, single goal → progress bar.
- Active state is a small surface step with a hairline, not a gradient with a glow.
- Hover and focus states exist and stay in the palette, including a visible focus ring for keyboards.
- The logo is the product name in the main family plus a simple flat mark if one exists. No gradient wordmark, no sparkle tile.
- The signature detail appears where it belongs and nowhere else.

## Pass 8: Imagery

- Decorative filler goes: glossy blobs, orbs, nebulas, floating cubes, glowing grids, holographic brains, robots.
- A landing hero gets a visual that shows something true.
- Dashboards and app screens rarely need generated images. Their moments come from the product: a well-drawn chart, beautifully set figures, real content, a status that feels alive. A physical thing the product deals with (a card, a ticket, a parcel label) is usually better built in code.
- Generate images for apps only for empty states, onboarding, marketing moments, or when asked.
- With an image tool, the first choice for a landing hero is a scene from the world, wide enough to sit behind the whole hero, with calm space for the text.
- Below the scene, or instead of it, show the product: a coded preview of what the page already promises, with plausible data. That's not inventing a feature. In a scene hero it rises from the bottom edge.
- The product view carries a moment, not just a plain card.
- If there is no image tool, build what you can in code, write prompts for the rest, and leave correctly sized slots.
- How to choose the subject, write the prompt and place the image is in [references/imagery.md](references/imagery.md). Read it before this pass. Always show the prompt and ask before any paid generation.

## Pass 9: Motion

- Remove motion that loops for no reason: `animate-pulse` or `animate-ping` on things that aren't live (a status that is actually streaming, like a recording or a deploy in progress, is live, while "online" is not), shimmer on headings, breathing glows, floating elements, parallax.
- Remove `transition-all`, bouncy springs, `hover:scale` on cards and anything that moves more than a few pixels on hover.
- Keep motion that explains: a quick color or surface change on hover, a tiny scale-down on press, a menu fading and rising a few pixels from its origin, a number tweening when it changes.
- Transition named properties (color, background, border, opacity, transform). In Tailwind use `transition-colors` or `transition-[transform,opacity]`. Never animate width, height, top, left, margins or large blurs.
- One easing curve and a few durations from the tokens: short for feedback, a bit longer for entrances.
- At most one entrance on load: a short fade-and-rise of the main content with a small stagger.

## Never

- Never rename the product, even if the name contains "AI". Keep a real logo. If the logo itself is a tell (emoji, sparkle in a gradient tile), redraw it flat: the wordmark in the new type, or one simple glyph from the product's idea in one solid color.
- Never change what the product is. Keep features, content and section order unless asked. Meaningless placeholder content may be replaced with meaningful content.
- Never replace removed decoration with new decoration, or swap one trend for another (glassmorphism, grain, neon, bento grids).
- Never invent features, claims or data.
- Never give every product the same look. The direction picks the tint, type and imagery, not habit.

## Checklist

- [ ] Direction written, and every pass follows it
- [ ] `scan.mjs` on the result reports no findings, or only ones you deliberately kept and justified in the report
- [ ] Every spacing value on the 4px grid, equal things equal
- [ ] Icons, labels and numbers each in one aligned column
- [ ] One tinted neutral ramp, three text roles, one accent with enough contrast
- [ ] No hue gradients, gradient text, glows, colored shadows or blobs
- [ ] No emoji in the interface, one icon set at one size and stroke
- [ ] Type chosen for the character, weights 400–600, no uppercase tracked labels, no italic emphasis, no negative tracking on small text
- [ ] RTL screens follow [references/rtl.md](references/rtl.md)
- [ ] No exclamation marks, no trailing periods on short strings, no greeting headline, no unverified claims
- [ ] Numbers in one format with tabular figures
- [ ] Nested radii add up, and buttons share the control radius
- [ ] Landing heroes have a real visual or a product preview with a moment. Dashboards have their moment in the main chart or content. Never filler or a labeled placeholder
- [ ] First viewport composed as a whole, no dead band
- [ ] No looping or bouncy motion, one easing curve, no animated layout properties
- [ ] **Swap test:** put a competitor's name on the screen. If it still fits, push the direction harder in the copy, the imagery and the signature detail
