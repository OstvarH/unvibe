# unvibe

**unvibe** is an agent skill for Claude Code, Codex and Google Antigravity that turns vibecoded, AI-looking UI into an interface someone clearly designed.

| Before: vibecoded (198 tells found) | After: one `/unvibe` run (0 tells) |
| --- | --- |
| ![A vibecoded dashboard: purple glow blobs, gradient headline, emoji everywhere, rainbow glowing bar chart](assets/before.png) | ![The same dashboard after unvibe: quiet graphite surfaces, one green accent, a stacked revenue chart, line icons and real-looking data](assets/after.png) |

The "after" is unedited output of the skill on the "before" screen. Same sections, same order, same features.

It finds the tells first: violet-to-blue gradients, glows, gradient headlines, emoji labels, `New ✨` badges, SHOUTY tracked labels, hype copy, off-grid spacing. Then it sets a direction from your product and rebuilds the screen pass by pass, the way a designer marks up a print-out. It works with Next.js, React, Vue, Svelte, Tailwind or plain HTML/CSS, on dashboards, apps and landing pages. It also handles right-to-left screens in Persian, Arabic and Hebrew, and live sites when all you have is a URL.

## Install

### Claude Code (plugin)

```bash
claude plugin marketplace add OstvarH/unvibe
claude plugin install unvibe@ostvarh
```

Then start a new session, or run `/reload-plugins` in an open one.

- For one project only, run the install from that project's root and add `--scope local`.
- For your whole team, add `--scope project` and commit `.claude/settings.json`.
- To update, run `claude plugin update unvibe@ostvarh`.

If you copied unvibe into `~/.claude/skills/` before, delete that copy, or `/unvibe` will keep running the old one.

### Claude Code (plain skill, no plugin)

```bash
git clone https://github.com/OstvarH/unvibe
mkdir -p ~/.claude/skills && cp -r unvibe/skills/unvibe ~/.claude/skills/
```

### Codex

```
$skill-installer install https://github.com/OstvarH/unvibe/tree/main/skills/unvibe
```

Or copy by hand:

```bash
git clone https://github.com/OstvarH/unvibe
mkdir -p ~/.agents/skills && cp -r unvibe/skills/unvibe ~/.agents/skills/
```

### Google Antigravity

```bash
git clone https://github.com/OstvarH/unvibe
mkdir -p ~/.gemini/config/skills && cp -r unvibe/skills/unvibe ~/.gemini/config/skills/
```

### Optional: snapshot live sites

To work from a URL instead of code, install Playwright in the project where you run the skill:

```bash
npm install -D playwright
npx playwright install chromium
```

## Use

In Claude Code, type `/unvibe` followed by what you want, or `/unvibe:unvibe` if another skill already has that name. In Codex, type `$unvibe`. You can also just ask in your own words and the agent picks the skill up.

```
/unvibe this dashboard
/unvibe the hero of https://example.com
/unvibe src/app/page.tsx, just do it
```

Before it edits anything, it shows you an audit and a proposed direction, so you can steer early. If the screen is already good, it says so and suggests a few small refinements instead of redesigning it.

## What it does

1. **See.** Renders the screen, or snapshots a live URL.
2. **Scan.** A zero-dependency scanner lists every mechanical tell with file and line.
3. **Grade.** Heavy means full redesign. Light means polish only. Clean means hands off.
4. **Direction.** Product, character, world, the one or two moments that carry the color, and a signature detail, all taken from your product. It waits for your OK here.
5. **Nine passes, in order:** rhythm, palette, icons, words, type, layout, details, imagery, motion.
6. **Verify.** Re-scans, re-renders and walks a checklist, including a swap test: put a competitor's name on the screen, and if it still fits, the direction isn't strong enough.

## The scanner

You can use the scanner on its own, for example in CI:

```bash
node skills/unvibe/scripts/scan.mjs src/            # readable report
node skills/unvibe/scripts/scan.mjs src/ --json     # machine-readable
node skills/unvibe/scripts/scan.mjs src/ --strict   # exit 1 if anything is found
```

```
unvibe scan: 1 file(s), 103 finding(s) in 7 group(s) → heavy

Color and surfaces (23)
  examples/dashboard.html:11  Hue-to-hue gradient: linear-gradient(90deg, #c084fc, #60a5fa
      → one neutral surface, accent only where it means something
...
```

It checks 31 rules across color, type, icons, rhythm, words, components, motion and right-to-left. It reads `.html`, `.css/.scss/.less`, `.jsx/.tsx/.js/.ts`, `.vue`, `.svelte` and `.astro`, and skips `node_modules`, build output, comments, test and story files, and doesn't follow symlinks.

Try it on the vibecoded screens in [examples](examples): an English dashboard, a landing page, and a Persian shop panel.

## Development

```bash
npm test
```

The tests cover every scanner rule (positive and negative cases), clean fixtures that must produce zero findings, the snapshot helpers, and the skill's structure (frontmatter, links, manifests).

## فارسی

**unvibe** یک اسکیل برای Claude Code، Codex و Antigravity است که رابط‌های کاربری «وایب‌کد» شده و شبیه خروجی هوش مصنوعی را به یک طراحی واقعی و حساب‌شده تبدیل می‌کند. اول نشانه‌ها را پیدا می‌کند: گرادیان بنفش و آبی، درخشش، ایموجی به جای آیکون، نشان‌های «جدید ✨»، متن‌های اغراق‌آمیز و فاصله‌گذاری نامنظم. بعد از روی خود محصول یک جهت طراحی تعیین می‌کند و صفحه را مرحله به مرحله بازسازی می‌کند. صفحه‌های راست‌به‌چپ هم پشتیبانی می‌شوند، با قواعد ویژه برای فارسی: `dir="rtl"`، فونت وزیرمتن، فاصله‌ی حروف صفر، یک سیستم ارقام، نیم‌فاصله و «ی» و «ک» فارسی.

نصب در Claude Code:

```bash
claude plugin marketplace add OstvarH/unvibe
claude plugin install unvibe@ostvarh
```

استفاده: `/unvibe این داشبورد`

## License

[MIT](LICENSE) © OstvarH
