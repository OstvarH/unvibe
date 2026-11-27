# Signs of a vibecoded screen

Walk every group and note each sign with where it lives. Each line pairs the tell with its fix. `scan.mjs` finds the ones marked ⚙ automatically. The rest need your eyes.

## Color and surfaces

- ⚙ Hue-to-hue gradients (violet→blue, pink→purple) on backgrounds, cards, buttons or the active nav item → one neutral surface, accent only where it means something
- ⚙ Gradient text in headlines, figures or the logo → solid primary text color
- ⚙ Colored glows (`shadow-[0_0_24px_rgba(139,92,246,.5)]`, colored `drop-shadow`, glowing pills) → remove, depth from surface steps and hairlines
- ⚙ Radial washes or big blurred blobs behind content → remove
- ⚙ Neon or saturated borders → hairline at 6–10% opacity
- ⚙ Many near-identical tints of one hue used for text (`text-violet-200`, `text-violet-300`) → three text roles from one ramp
- Everything highlighted, so nothing stands out → one accent, used once or twice per screen
- Glass cards with a white inner highlight and a colored shadow → plain raised surface with a hairline

## Type

- ⚙ Headings at weight 700–900 (the scanner flags 800–900) → 400–500, hierarchy from size
- ⚙ Uppercase labels with wide tracking (`OVERVIEW`, `TOTAL REVENUE`) → sentence case, normal tracking
- ⚙ Negative letter-spacing on small text → zero or slightly positive
- ⚙ Italic as emphasis → color or a step of weight
- ⚙ Off-scale or tiny sizes (`text-[21px]`, `text-[10px]`) → sizes from the scale, nothing below 11px
- Too many sizes and weights on one screen → a few sizes, weights 400 and 500
- Mixed number formats (`$48,210` beside `$124,860.40`, `07`) → one format, tabular figures

## Icons

- ⚙ Emoji as nav icons, label decoration or status (🏠 📊 🚀 💰 🔥 ⚡) → one line icon set, or nothing
- ⚙ Sparkle ✨ on anything AI → remove, or a plain icon only where it explains something
- Emoji inside counts or pills (`12 👤`) → the plain number
- Icons in many sizes and colors → one size, one stroke, text-role color
- Icons nudged off their column → same icon box width in every row

## Rhythm

- ⚙ Arbitrary off-grid values (`mt-[13px]`, `padding: 11px`, `h-[31px]`) → steps on the 4px scale
- Rows in one list with different heights or gaps → one height, one gap
- Groups closer to their neighbours than to their own items → tighter inside, looser between
- Sibling cards with different padding → one padding
- Big gap above a section, cramped below → balanced rhythm

## Words

- ⚙ Greeting headlines (`Welcome back, Sara! 👋`) → the page or period as the title
- ⚙ Exclamation marks → plain statement
- ⚙ Hype words (supercharge, seamless, unlock, magic, revolutionize, game-changing, next-gen, effortless, unleash, elevate) → what it actually does
- ⚙ Wordy placeholders (`Search anything...`) → `Search`
- ⚙ Unsourced social proof or speed claims (`Trusted by 10,000+ teams`, `10x faster`) → ask, then make quiet and specific, or remove
- Changes with no baseline (`+12%!!`) → `+12% vs last month`
- Trailing periods on labels and buttons → none
- ⚙ Fake-looking data (`$123,456`, `[X]`, `Lorem ipsum`, `John Doe`) → plausible values

## Components

- ⚙ `New ✨`, `PRO`, `Beta 🚀` badges → remove, or one quiet text badge
- Glowing pills for counts, plans, shortcuts or status → quiet mono text or a keycap
- Everything a full pill (search, buttons, cards) → radius by size, nested radius math
- Rainbow, glowing or pill-shaped bars, uppercase day labels → one or two series, muted grid, mono labels, one highlight
- Every chart in shades of the accent, so nothing leads → neutral steps, accent only on what matters
- Sparklines and mini bars glued onto every stat card → label, figure, change
- A row of identical equal-width cards → one main chart, compact stats, varied widths
- Logo as a gradient tile with a sparkle, or a glossy orb → product name as text plus a flat mark

## Landing pages

- Pill badge above the headline (`✨ Introducing X 2.0`) → remove, or a quiet text link if it's real news
- Headline that fits any product (`Supercharge your workflow with AI`) → what this product does for whom
- Shimmer or gradient on the headline → solid text
- Floating blobs, orbs, grids or glowing lines behind the hero → plain ground or one real product visual
- Everything stacked and centered → asymmetric split or text above a large product view
- Three or more buttons, or avatar chips stacked under the buttons → one primary, at most one secondary
- Rows of avatar dots or five stars with no source → ask, then quiet and specific, or remove
- Feature grid where every card has an emoji, a bold title and a vague line → fewer features, concrete copy, line icons or none

## Imagery

- Glossy 3D blobs, liquid chrome, a purple nebula as the hero → the product itself, or one concrete image from its world
- Robots, glowing brains, circuits or holograms for anything AI → remove, or show what the AI actually produces
- Text, fake buttons or a fake logo baked into an image → real text in the page, clean image
- An image with a hard edge and a different black than the page → matched background and a soft mask
- A visual on every section → one, usually in the hero

## Motion

- ⚙ `animate-pulse`, `animate-ping`, `animate-bounce` or breathing glows on things that aren't live → static
- ⚙ `transition-all` / `transition: all` → name the properties
- ⚙ `hover:scale-*` and hover lifts on cards → color or surface step on hover, tiny scale-down on press
- ⚙ Keyframes named float, glow, shimmer, breathe → remove
- Bouncy springs and overshoot → one ease-out curve
- Everything flying in from different sides → one short fade-and-rise with a small stagger
- Animating width, height, top or left → transform and opacity

## Right-to-left

Fixes are in [rtl.md](rtl.md).

- ⚙ Persian/Arabic/Hebrew text on a page without `dir="rtl"` → set `dir` and `lang` on the root
- ⚙ Letter-spacing or `tracking-*` on Arabic-script text → 0
- ⚙ Latin and Persian/Arabic digits mixed in one string → one digit system
- ⚙ Physical direction utilities (`ml-*`, `pr-*`, `left-*`, `text-left`) in an RTL file → logical `ms-*`, `pe-*`, `start-*`, `text-start`
- The layout not mirrored (sidebar, back arrow and logo still on the left) → logical properties, mirrored layout
- Directional icons pointing the LTR way → flip only directional icons
- Latin punctuation in Persian (`,` `?` `;`) → `،` `؟` `؛`
- Tight Latin line-height clipping dots → 1.7–1.9 body, 1.3–1.4 headings

## Template look

Not a tell exactly, but it's what a cleaned-up screen falls back to when nobody decided anything. Check for it after the passes.

- Pure `#111` page, Inter, white text, old brand color on one button, on a product whose world is warm → a ramp tinted toward the world and an accent from it
- A headline that still fits if you swap in a competitor's name → this product's own nouns
- A hero visual that's an empty box or a generic stock picture → a coded product preview or an image from the world
- Every product getting the same layout, type and palette → let the direction decide
