# Right-to-left screens

For screens in Persian (Farsi), Arabic, Urdu or Hebrew. These rules win over the passes where they disagree.

## Direction and language

- Set `dir="rtl"` and the right `lang` (`fa`, `ar`, `ur`, `he`) on `<html>`, or on the root of the RTL region if the page is mixed.
- Text aligns to the **start**, which is the right in RTL. Never hard-code `text-align: left` or `right`.
- Use logical properties everywhere: `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `border-start-start-radius`, `text-align: start`.
- Tailwind: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `rounded-s-*`, `rounded-e-*`. Avoid `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right` in RTL code. Use `rtl:` and `ltr:` variants only where something truly differs.

## Mirroring

- Mirror the layout: sidebar, logo, back button and breadcrumbs start on the right.
- Mirror directional icons only: back/forward arrows, chevrons, "reply", undo/redo, list indent. Use `rtl:-scale-x-100` or `transform: scaleX(-1)` under `[dir=rtl]`.
- Don't mirror media controls (play, fast-forward), clocks, checkmarks, logos, or objects with a real-world handedness.
- Progress bars and sliders fill from the right.
- Charts: the time axis may stay left-to-right (common in Persian finance UIs) or flip, but pick one and keep it across the product.

## Type

- Use a family drawn for Arabic script with real weights: **Vazirmatn** (the default choice for Persian UI), Estedad, IBM Plex Sans Arabic, Noto Sans Arabic, or for Hebrew Rubik or Heebo. Never let a Latin font fall back to the system Arabic face, and never synthesize bold or italic.
- Pair with a Latin family of similar x-height for embedded English, through the font stack: `font-family: "Vazirmatn", "Inter", sans-serif`.
- Letter-spacing is always `0` on Arabic-script text, because tracking breaks the joins. Remove `tracking-*` and uppercase-label styles entirely. Uppercase doesn't exist in these scripts, so labels get hierarchy from size and color.
- Line-height 1.7–1.9 for body, 1.3–1.4 for headings, so dots and marks aren't clipped.
- Sizes run about 1–2px larger than the Latin equivalent for the same visual weight.
- No italic, because the scripts have no italic tradition. Use weight or color.

## Digits

- Pick one digit system per screen. Persian UIs usually use Persian digits (۰۱۲۳۴۵۶۷۸۹), Arabic UIs either Arabic-Indic (٠١٢٣٤٥٦٧٨٩) or Western. Don't mix them in one string or one table.
- Format with `Intl.NumberFormat('fa-IR')` or `toLocaleString('fa-IR')` instead of hand-replacing characters.
- Keep tabular figures: Vazirmatn supports `font-variant-numeric: tabular-nums`. Check it in your chosen font.
- Dates: in Persian products use the Solar Hijri calendar via `Intl.DateTimeFormat('fa-IR-u-ca-persian')` unless the product clearly uses Gregorian.

## Bidi

- Wrap embedded LTR runs (English names, code, URLs, signed numbers) in `<bdi>` or set `unicode-bidi: isolate`, so punctuation doesn't jump.
- Signed numbers and percentages: `<bdi dir="ltr">+12%</bdi>`, so `+12%` doesn't render as `12%+`.
- Phone numbers, IBANs and card numbers stay LTR inside `<bdi dir="ltr">`.
- Inputs for email, URL, code or numbers get `dir="ltr"`. Free-text inputs get `dir="auto"`.

## Punctuation and copy

- Use Persian/Arabic punctuation: comma `،`, question mark `؟`, semicolon `؛`, and `«guillemets»` for quotes in Persian.
- Use ZWNJ (نیم‌فاصله, U+200C) correctly in Persian: `می‌شود`, `کتاب‌ها`, not `میشود` or `کتاب ها`.
- Use Persian `ی` and `ک`, not Arabic `ي` and `ك`, in Persian text.
- The same copy rules apply: no greeting headlines (`خوش برگشتی! 👋`), no hype (`انقلابی`, `فوق‌العاده`, `جادویی`), no exclamation marks, and say what the product does.

## Checklist

- [ ] `dir` and `lang` set
- [ ] Logical properties only, layout mirrored
- [ ] Only directional icons flipped
- [ ] An Arabic-script family with real weights, 0 letter-spacing, generous line-height
- [ ] One digit system, formatted with `Intl`
- [ ] LTR runs isolated with `<bdi>`
- [ ] Native punctuation, correct ZWNJ, Persian ی/ک
