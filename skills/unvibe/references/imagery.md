# Imagery

How to replace decorative filler with a visual that belongs to the product, and how to generate one when an image tool is connected.

## Decide

1. **Does the screen need an image?** Dashboards, settings and most app screens don't. Landing heroes, empty states and onboarding often do.
2. **Is an image tool available?** Look for an image generation MCP server or tool (fal, Replicate, OpenAI Images, Stability, Gemini, Higgsfield and so on). If none is connected and the screen needs one, offer to connect one, and meanwhile build the coded preview and leave a correctly sized slot.
3. **Always show the product.** Under a scene, or alone when there's no tool, build a coded preview of the one moment that proves the headline. A scheduling tool shows one week with a booked slot, an invoicing tool shows one paid invoice, a habit app shows one streak. Use the project's own components if it has them, with plausible data and real-looking names.
4. **Say the scene in one sentence** before generating anything, from the world and character in the direction. If you can't, the idea isn't clear yet.

Shape of a good sentence (derive your own, don't reuse these):

- Backup service → a stone lighthouse on a dark headland, its beam cutting through low fog
- Sleep app → an unmade bed by an open window, curtains lifting in pre-dawn blue light
- Freight API → a single container ship from directly above on flat grey water
- Persian cooking app → a copper pot of saffron rice steaming on a tiled kitchen counter in morning light

Avoid AI defaults unless the product is literally about them: glossy blobs, orbs, nebulas, liquid chrome, floating cubes, neon circuits, holograms, glowing brains, robots, rockets, crystal shards.

## Styles

Pick one that fits the character and use it for the whole page.

- **Painted landscape:** one subject under a big calm sky, soft light, crisp clouds. For warm, hopeful, human products.
- **Cinematic still life:** one real object in dramatic simple light on a plain field. For serious, trustworthy products.
- **Matte stylized 3D:** a small scene with soft materials and gentle light. For friendly or playful products.
- **Product object render:** a real object from the product (a card, a phone, a parcel) with studio light and true materials, used as a moment inside the UI.
- **Light and optics:** one physical phenomenon on a dark field, like a prism splitting light or a lens flare on glass. For technical and data products.
- **Engraving or print:** one ink on a tinted paper tone, with type and palette from the same world. For heritage, craft or editorial voices.
- **Miniature or Persian-painting-inspired flat illustration:** flat color, fine line, ornamental border used sparingly. Only when the product's world truly is cultural or heritage.

## Prompt recipe

Write the prompt in this order, in plain sentences:

1. **Subject and action**, the one sentence from above.
2. **Composition:** "subject on the right third, open calm [sky/wall/field] across the left two thirds for text, wide 21:9 framing, horizon low". For RTL pages, put the text space on the right and the subject on the left.
3. **Light and palette:** the time of day and two or three colors that match the accent and ramp.
4. **Style:** one style from the list, with its material words.
5. **Exclusions:** "no text, no logos, no UI, no people's faces unless specified, no glow, no lens flare".

Generate wide (about 2400×1000 for a hero) so it can sit behind the whole hero. Show the prompt and the estimated cost to the user and ask before every paid generation.

## Placing it

- The image fills the hero edge to edge as a background (`object-fit: cover`), and its calm area sits behind the headline.
- Match the page background to the image's darkest or lightest edge, and fade the bottom into the page with a mask (`mask-image: linear-gradient(to bottom, #000 70%, transparent)`), so there's no hard edge.
- Check text contrast over the image. If it falls below 4.5:1, move the text or regenerate with more calm space, rather than adding a dark overlay.
- The product preview rises from the bottom edge and runs past it.
- Export as WebP or AVIF, give it width and height attributes, and `fetchpriority="high"` for a hero.
- Write descriptive `alt` text, or `alt=""` if it's purely atmospheric.

## Without an image tool

- Build the moment in code: a chart drawn with care, a card or receipt with real materials made with CSS, an SVG object.
- Leave a slot of the final size with a neutral fill, and put the prompt you'd use in the report, so the user can generate it later.
- Never ship a labeled placeholder ("Image here") or a random stock photo.
