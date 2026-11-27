#!/usr/bin/env node
// unvibe scan: finds the mechanical tells of a vibecoded UI in source files.
// Zero dependencies. Usage: node scan.mjs <file|dir>... [--json] [--strict]

import { readFileSync, statSync, lstatSync, readdirSync } from "node:fs";
import { join, extname, relative, resolve, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

export const EXTENSIONS = new Set([
  ".html", ".htm", ".css", ".scss", ".sass", ".less",
  ".jsx", ".tsx", ".js", ".ts", ".mjs", ".vue", ".svelte", ".astro",
]);
const MARKUP = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const STYLE = new Set([".css", ".scss", ".sass", ".less"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", ".nuxt", ".svelte-kit", "out", "coverage", "vendor", ".turbo", ".vercel", "unvibe-story"]);
const MAX_BYTES = 1024 * 1024;
// font sizes (px) that count as "on the scale"; matches references/tokens.md plus common neighbours
export const TYPE_SCALE = new Set([11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 30, 32, 36, 40, 44, 48, 56, 60, 64, 72, 80, 96]);

export const GROUPS = {
  color: "Color and surfaces",
  type: "Type",
  icons: "Icons",
  rhythm: "Rhythm",
  words: "Words",
  components: "Components",
  motion: "Motion",
  rtl: "Right-to-left",
};

export const RULES = {
  "hue-gradient": { group: "color", sign: "Hue-to-hue gradient", fix: "one neutral surface, accent only where it means something" },
  "radial-wash": { group: "color", sign: "Colored radial wash", fix: "remove; plain surface" },
  "gradient-text": { group: "color", sign: "Gradient text", fix: "solid primary text color" },
  "glow": { group: "color", sign: "Colored glow or shadow", fix: "remove; depth from surface steps and hairlines" },
  "blur-blob": { group: "color", sign: "Large blur (blob or wash)", fix: "remove the blob; plain background" },
  "neon-border": { group: "color", sign: "Saturated border", fix: "hairline at 6-10% of text color" },
  "tinted-text": { group: "color", sign: "Pastel-tinted text (lavender, pink)", fix: "three text roles from one neutral ramp" },
  "heavy-weight": { group: "type", sign: "Weight 800-900", fix: "400-500, hierarchy from size and color" },
  "upper-tracking": { group: "type", sign: "Uppercase (shouty) label", fix: "sentence case, normal tracking" },
  "small-negative-tracking": { group: "type", sign: "Negative tracking on small text", fix: "0 or slightly positive" },
  "tiny-text": { group: "type", sign: "Text below 11px", fix: "11px minimum, 12-13 for meta" },
  "off-scale-type": { group: "type", sign: "Font size off the type scale", fix: "a size from the scale in references/tokens.md" },
  "italic": { group: "type", sign: "Italic for emphasis", fix: "color or a step of weight" },
  "emoji": { group: "icons", sign: "Emoji in the interface", fix: "one line icon set (the project's, else lucide), or nothing" },
  "sparkle": { group: "icons", sign: "Sparkle ✨", fix: "remove, or a plain icon only where it explains something" },
  "off-grid": { group: "rhythm", sign: "Off-grid spacing value", fix: "a step on the 4px scale" },
  "exclamation": { group: "words", sign: "Exclamation mark", fix: "plain statement" },
  "greeting": { group: "words", sign: "Greeting headline", fix: "name the page or period instead" },
  "hype": { group: "words", sign: "Hype word", fix: "say what it actually does" },
  "wordy-placeholder": { group: "words", sign: "Wordy placeholder", fix: "short label, like `Search`" },
  "unverified-claim": { group: "words", sign: "Unverified claim", fix: "ask the user; make it quiet and specific, or remove" },
  "fake-data": { group: "words", sign: "Placeholder-looking data", fix: "plausible values consistent with the page" },
  "badge": { group: "components", sign: "New/Pro/Beta badge", fix: "remove, or one quiet text badge" },
  "looping-motion": { group: "motion", sign: "Looping animation", fix: "static unless the thing is actually live" },
  "transition-all": { group: "motion", sign: "transition: all", fix: "name the properties (colors, opacity, transform)" },
  "hover-lift": { group: "motion", sign: "Hover scale or lift", fix: "color or surface step on hover, tiny scale-down on press" },
  "decorative-keyframes": { group: "motion", sign: "Decorative keyframes", fix: "remove" },
  "rtl-missing-dir": { group: "rtl", sign: "RTL text without dir=\"rtl\"", fix: "set dir and lang on the root" },
  "rtl-tracking": { group: "rtl", sign: "Letter-spacing on Arabic-script text", fix: "letter-spacing 0" },
  "rtl-mixed-digits": { group: "rtl", sign: "Mixed digit systems", fix: "one digit system, formatted with Intl" },
  "rtl-physical": { group: "rtl", sign: "Physical left/right in an RTL file", fix: "logical properties (ms/me/ps/pe/start/end, inline-start)" },
};

// ---------- color helpers ----------

const NAMED = {
  purple: "#800080", violet: "#ee82ee", blueviolet: "#8a2be2", indigo: "#4b0082",
  magenta: "#ff00ff", fuchsia: "#ff00ff", cyan: "#00ffff", aqua: "#00ffff",
  pink: "#ffc0cb", hotpink: "#ff69b4", deeppink: "#ff1493", blue: "#0000ff",
  red: "#ff0000", orange: "#ffa500", gold: "#ffd700", lime: "#00ff00",
  teal: "#008080", green: "#008000", yellow: "#ffff00", orchid: "#da70d6",
  white: "#ffffff", black: "#000000",
};

function hexToRgb(hex) {
  let h = hex.slice(1);
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
}

function rgbToHsl({ r, g, b, a = 1 }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h, s, l, a };
}

/** Extract colors from a CSS value as HSL objects. */
export function parseColors(value) {
  const out = [];
  value = value.replace(/var\([^)]*\)/g, " ");
  const re = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\(([^)]*)\)|hsla?\(([^)]*)\)|(?<![\w-])([a-z]+)(?![\w(-])|oklch\(([^)]*)\)/gi;
  let m;
  while ((m = re.exec(value))) {
    if (m[4] !== undefined) {
      // oklch(L C H [/ a]): approximate as HSL, good enough to tell chromatic from neutral
      const p = m[4].split(/[\s,/]+/).filter(Boolean);
      if (p.length >= 3) {
        const L = p[0].endsWith("%") ? parseFloat(p[0]) / 100 : parseFloat(p[0]);
        const C = p[1].endsWith("%") ? (parseFloat(p[1]) / 100) * 0.4 : parseFloat(p[1]);
        const a = p.length > 3 ? (p[3].endsWith("%") ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1;
        out.push({ h: parseFloat(p[2]) || 0, s: Math.min(1, C / 0.15), l: L, a });
      }
      continue;
    }
    const tok = m[0];
    if (tok.startsWith("#")) out.push(rgbToHsl(hexToRgb(tok)));
    else if (m[1] !== undefined) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
      if (p.length >= 3) out.push(rgbToHsl({ r: p[0], g: p[1], b: p[2], a: p.length > 3 ? (p[3] > 1 ? p[3] / 100 : p[3]) : 1 }));
    } else if (m[2] !== undefined) {
      const p = m[2].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
      if (p.length >= 3) out.push({ h: p[0], s: p[1] / 100, l: p[2] / 100, a: p.length > 3 ? (p[3] > 1 ? p[3] / 100 : p[3]) : 1 });
    } else if (m[3] && NAMED[m[3].toLowerCase()]) {
      out.push(rgbToHsl(hexToRgb(NAMED[m[3].toLowerCase()])));
    }
  }
  return out;
}

export const isChromatic = (c) => c.s >= 0.25 && c.l >= 0.12 && c.l <= 0.92 && c.a >= 0.15;
const hueDiff = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

const NEUTRAL_TW = new Set(["slate", "gray", "zinc", "neutral", "stone", "black", "white", "transparent", "current", "inherit"]);
const TW_COLOR = "(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)";

// ---------- text helpers ----------

const RTL_CHAR = /[֐-׿؀-ۿݐ-ݿיִ-﷿ﹰ-ﻼ]/;
const ARABIC_SCRIPT = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-ﻼ]/;
/** Emoji that render as pictures: Emoji_Presentation, or a pictograph followed by the emoji selector U+FE0F. */
export function findEmoji(line) {
  const chars = [...line];
  return chars.filter((ch, i) => /\p{Emoji_Presentation}/u.test(ch) || (/\p{Extended_Pictographic}/u.test(ch) && chars[i + 1] === "️"));
}
const NON_UI_LINE = /\b(?:console\.\w+|throw\b|new Error|import\b|require\(|describe\(|it\(|test\(|expect\()/;

/** Blank out comments while keeping offsets and newlines intact. */
export function stripComments(text, ext) {
  const blank = (s) => s.replace(/[^\n]/g, " ");
  let t = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (MARKUP.has(ext)) t = t.replace(/<!--[\s\S]*?-->/g, blank);
  if (!STYLE.has(ext) || ext !== ".css") {
    t = t.replace(/^([ \t]*)\/\/.*$/gm, (s, ws) => ws + blank(s.slice(ws.length)));
  }
  return t;
}

/** Human-readable text on a line: text nodes and quoted strings that contain a space. */
export function textSegments(line, ext) {
  const segs = [];
  if (MARKUP.has(ext)) {
    // text between a real tag and the next "<" (a bare ">" from "=>" or a comparison doesn't count)
    for (const m of line.matchAll(/<\/?[a-zA-Z][\w.:-]*(?:\s[^<>]*)?>([^<>]+)(?=<)/g)) segs.push(m[1]);
    const trimmed = line.trim();
    if (trimmed && !/[<>{}=;()]/.test(trimmed) && /[\p{L}]/u.test(trimmed)) segs.push(trimmed);
    // text that starts a line and runs into a closing tag, or follows an opening tag to end of line
    const lead = line.match(/^\s*([^<>{}=;]+)<\//);
    if (lead && /[\p{L}]/u.test(lead[1])) segs.push(lead[1]);
    const tail = line.match(/<[a-zA-Z][\w.:-]*(?:\s[^<>]*)?>([^<>{}=;]+)\s*$/);
    if (tail && /[\p{L}]/u.test(tail[1])) segs.push(tail[1]);
  }
  if (!STYLE.has(ext) && !NON_UI_LINE.test(line)) {
    for (const m of line.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)) {
      if (/\s/.test(m[2]) && /[\p{L}]/u.test(m[2])) segs.push(m[2]);
    }
  }
  return [...new Set(segs)]
    .map((s) => s.replace(/\$\{[^}]*\}/g, " ").replace(/\{[^{}]*\}/g, " "))
    // drop anything that reads like code: braces, logic, arrow functions, calls, non-null assertions, ternaries
    .filter((s) => !/[{}]|&&|\|\||=>|\w\(|!\.|\]!|\?\s*[\w"'[]+\s*:/.test(s) && s.trim());
}

/** Returns a function mapping a string offset to its 1-based line number, in O(log n). */
function lineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
  return (index) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= index) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };
}

/** Arguments of a CSS function call, bounded so an unclosed "(" can't swallow the file. */
function balancedArgs(text, start, max = 800) {
  let depth = 1, i = start;
  const end = Math.min(text.length, start + max);
  while (i < end && depth > 0) {
    const c = text[i++];
    if (c === "(") depth++;
    else if (c === ")") depth--;
    else if (c === ";" || c === "}") return text.slice(start, i - 1);
  }
  return text.slice(start, depth === 0 ? i - 1 : i);
}

/** True when a box/text/drop shadow has a blurred layer in a saturated color. Spread-only rings (blur 0) are focus rings, not glows. */
export function isGlowShadow(value) {
  const layers = [];
  let depth = 0, cur = "";
  for (const ch of value.replace(/_/g, " ")) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { layers.push(cur); cur = ""; } else cur += ch;
  }
  layers.push(cur);
  return layers.some((l) => {
    if (!parseColors(l).some(isChromatic)) return false;
    const lengths = l.replace(/[a-z]+\([^)]*\)|#[0-9a-f]+/gi, " ").match(/-?\d*\.?\d+(?:px|rem|em)?/g) ?? [];
    return lengths.length >= 3 && parseFloat(lengths[2]) > 0;
  });
}

const pxValues = (value, unitless) => {
  const out = [];
  for (const m of value.matchAll(/(-?\d*\.?\d+)(px|rem|em|%|vh|vw|ch|fr|s|ms|deg)?(?![\w.])/g)) {
    const n = parseFloat(m[1]);
    if (m[2] === "px" || (!m[2] && unitless)) out.push({ n: Math.abs(n), raw: m[0] });
    else if (m[2] === "rem") out.push({ n: Math.abs(n) * 16, raw: m[0] });
  }
  return out;
};
const offGrid = (n) => n > 2 && Math.abs(n - Math.round(n / 4) * 4) > 0.01;

// ---------- the scanner ----------

/**
 * Scan one file's text. Returns [{ file, line, rule, group, sign, fix, excerpt }].
 */
export function scanText(text, file = "input.html") {
  const ext = extname(file).toLowerCase() || ".html";
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1); // BOM
  const clean = stripComments(text, ext);
  const lineAt = lineIndex(clean);
  const lines = clean.split(/\r?\n/);
  const raw = text.split(/\r?\n/);
  const found = [];
  const add = (rule, line, excerpt) => {
    const r = RULES[rule];
    found.push({ file, line, rule, group: r.group, sign: r.sign, fix: r.fix, excerpt: String(excerpt).trim().slice(0, 120) });
  };
  const checkFontSize = (px, line, excerpt) => {
    if (px < 11) add("tiny-text", line, excerpt);
    else if (!TYPE_SCALE.has(px)) add("off-scale-type", line, excerpt);
  };

  const isRtlFile = /\bdir\s*=\s*\{?\s*["']?rtl\b|\bdir\s*:\s*["']rtl["']|direction\s*:\s*rtl|\[dir=["']?rtl/.test(clean);

  // --- whole-text rules: gradients, shadows, CSS blocks ---
  for (const m of clean.matchAll(/(?:repeating-)?(linear|radial|conic)-gradient\(/g)) {
    const args = balancedArgs(clean, m.index + m[0].length);
    const colors = parseColors(args).filter(isChromatic);
    const line = lineAt(m.index);
    const spread = colors.length >= 2 && colors.some((a) => colors.some((b) => hueDiff(a.h, b.h) > 25));
    if (spread) add("hue-gradient", line, `${m[0]}${args.slice(0, 60)}`);
    else if (m[1] === "radial" && colors.length >= 1) add("radial-wash", line, `${m[0]}${args.slice(0, 60)}`);
  }

  // a declaration value ends at ; } or a quote/bracket; in indented Sass also at the end of the line
  const valueEnd = ext === ".sass" ? `[^;}\\n"'\`\\]]+` : `[^;}"'\`\\]]+`;
  const shadowRe = new RegExp(`(box-shadow|text-shadow)\\s*:\\s*(${valueEnd})|boxShadow\\s*:\\s*["'\`]([^"'\`]+)|drop-shadow\\(((?:[^()]|\\([^()]*\\))*)\\)`, "g");
  for (const m of clean.matchAll(shadowRe)) {
    const value = m[2] ?? m[3] ?? m[4] ?? "";
    if (isGlowShadow(value)) add("glow", lineAt(m.index), m[0]);
  }

  // match blocks only from a brace boundary, so long brace-free text stays linear
  const blocks = [...clean.matchAll(/(?<![^{}])([^{}]*)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1], body: m[2], index: m.index + m[1].length }));
  for (const m of clean.matchAll(/style\s*=\s*"([^"]*)"/g)) blocks.push({ selector: "", body: m[1], index: m.index });
  for (const b of blocks) {
    const body = b.body;
    const ls = body.match(/letter-spacing\s*:\s*(-?\d*\.?\d+)\s*(em|px|rem)?/);
    const lsVal = ls ? parseFloat(ls[1]) : 0;
    const where = (re) => { const i = body.search(re); return lineAt(b.index + 1 + Math.max(i, 0)); };
    if (/text-transform\s*:\s*uppercase/.test(body) && lsVal > 0) add("upper-tracking", where(/text-transform/), "text-transform: uppercase; " + ls[0]);
    const fs = body.match(/font-size\s*:\s*(\d*\.?\d+)\s*(px|rem)/);
    if (fs && lsVal < 0) {
      const px = fs[2] === "rem" ? parseFloat(fs[1]) * 16 : parseFloat(fs[1]);
      if (px <= 14) add("small-negative-tracking", where(/letter-spacing/), `${fs[0]}; ${ls[0]}`);
    }
    if (/:hover/.test(b.selector)) {
      const sc = body.match(/scale\(\s*(\d*\.?\d+)\s*\)/);
      const ty = body.match(/translateY\(\s*-(\d*\.?\d+)(px|rem|em)\s*\)/);
      const lift = ty ? parseFloat(ty[1]) * (ty[2] === "px" ? 1 : 16) : 0;
      const fired = sc && parseFloat(sc[1]) > 1.001 ? sc[0] : lift >= 3 ? ty[0] : null;
      if (fired) add("hover-lift", where(/transform/), `${b.selector.trim()} { transform: ${fired} }`);
    }
    for (const d of body.matchAll(/(?:^|;|\s)(border(?:-[a-z]+)?(?:-color)?)\s*:\s*([^;]+)/g)) {
      if (parseColors(d[2]).some((c) => isChromatic(c) && c.s > 0.6 && c.l >= 0.4 && c.l <= 0.78 && c.a >= 0.35)) {
        add("neon-border", lineAt(b.index + 1 + body.indexOf(d[0])), d[0]);
      }
    }
    const size = body.match(/font-size\s*:\s*(\d*\.?\d+)px/);
    if (size) checkFontSize(parseFloat(size[1]), lineAt(b.index + 1 + body.indexOf(size[0])), size[0]);
  }

  for (const m of clean.matchAll(/@keyframes\s+([\w-]*(?:float|glow|shimmer|breath|pulse|bob|levitat|wiggle|sparkle|shine)[\w-]*)/gi)) {
    add("decorative-keyframes", lineAt(m.index), m[0]);
  }

  // --- line rules ---
  let firstRtlLine = 0;
  lines.forEach((line, i) => {
    const n = i + 1;
    const rawLine = raw[i] ?? line;
    if (!line.trim()) return;

    // color
    if (/\b(?:bg-gradient-to-|bg-linear-to-|bg-linear-\d|bg-radial|bg-conic)/.test(line)) {
      const fams = new Set([...line.matchAll(/\b(?:from|via|to)-([a-z]+)-\d{2,3}\b/g)].map((x) => x[1]).filter((f) => !NEUTRAL_TW.has(f)));
      if (fams.size >= 2) add("hue-gradient", n, line);
    }
    if (/\bbg-clip-text\b|(?:-webkit-)?background-clip\s*:\s*text|WebkitBackgroundClip\s*:\s*["']text/.test(line)) add("gradient-text", n, line);
    const glowUtil = new RegExp(`(?<![\\w-])shadow-${TW_COLOR}-\\d{3}\\b`).test(line);
    const arbShadows = [...line.matchAll(/(?<![\w-])(?:drop-)?shadow-\[([^\]]*)\]|\[(?:box|text)-shadow:([^\]]*)\]/g)].map((x) => x[1] ?? x[2]);
    if (glowUtil || arbShadows.some(isGlowShadow)) add("glow", n, line);
    for (const b of line.matchAll(/(?<![\w-])blur-(2xl|3xl)\b|(?<![\w-])blur-\[(\d+)px\]|(?<![\w-])filter\s*:\s*blur\((\d+)px\)/g)) {
      const px = b[1] ? 40 : parseInt(b[2] ?? b[3], 10);
      if (px >= 24) { add("blur-blob", n, line); break; }
    }
    if (new RegExp(`\\bborder(?:-[trblxy])?-(?:purple|violet|fuchsia|pink|cyan|indigo|lime)-[345]00\\b`).test(line)) add("neon-border", n, line);
    if (/(?<![\w:-])text-(?:violet|purple|fuchsia|indigo|pink)-(?:50|100|200|300)\b/.test(line)) add("tinted-text", n, line);

    // type
    if (/\bfont-(?:extrabold|black)\b|font-weight\s*:\s*["']?(?:800|900)\b|fontWeight\s*:\s*["']?(?:800|900)\b/.test(line)) add("heavy-weight", n, line);
    if (/\buppercase\b/.test(line) && /\btracking-(?:wide|wider|widest|\[(?:0?\.\d+em|\d+px)\])/.test(line)) add("upper-tracking", n, line);
    if (/\btext-(?:xs|sm|\[1[0-4]px\])\b/.test(line) && /\btracking-(?:tight|tighter|\[-)/.test(line)) add("small-negative-tracking", n, line);
    if (/class(?:Name)?\s*=\s*["'{`][^"'`]*(?<![\w-])italic\b|font-style\s*:\s*italic|fontStyle\s*:\s*["']italic/.test(line)) add("italic", n, line);
    const twSize = line.match(/(?<![\w-])text-\[(\d*\.?\d+)px\]/);
    if (twSize) checkFontSize(parseFloat(twSize[1]), n, twSize[0]);

    // icons: one finding per line, sparkle wins (comments are already blanked in `line`)
    const emojis = NON_UI_LINE.test(line) ? [] : findEmoji(line);
    if (emojis.includes("✨")) add("sparkle", n, rawLine);
    else if (emojis.length) add("emoji", n, rawLine);

    // rhythm (Tailwind's own half steps like py-2.5 are left alone; arbitrary values must sit on the grid)
    const offs = [];
    for (const t of line.matchAll(/(?:^|[\s"'`:])-?((?:m|p)[trblxyse]?|gap(?:-[xy])?|space-[xy]|h|w|min-h|min-w|max-h|max-w|size|top|left|right|bottom|start|end|inset(?:-[xy])?)-\[(\d*\.?\d+)px\](?=[\s"'`]|$)/g)) {
      const px = parseFloat(t[2]);
      const sizing = /^(h|w|min-h|min-w|max-h|max-w|size)$/.test(t[1]);
      if (offGrid(px) && !(sizing && px <= 24)) offs.push(t[0].trim().replace(/^["'`:]/, ""));
    }
    for (const d of line.matchAll(/(?:^|[;{\s"'])((?:margin|padding)(?:-[a-z-]+)?|gap|row-gap|column-gap)\s*:\s*["'`]?([^;}"'`]+)/g)) {
      for (const v of pxValues(d[2], false)) if (offGrid(v.n)) offs.push(`${d[1]}: ${v.raw}`);
    }
    for (const d of line.matchAll(/\b((?:margin|padding)(?:Top|Bottom|Left|Right|Inline|Block|InlineStart|InlineEnd|BlockStart|BlockEnd|X|Y)?|gap|rowGap|columnGap)\s*:\s*(-?\d*\.?\d+)\s*[,}]/g)) {
      if (offGrid(Math.abs(parseFloat(d[2])))) offs.push(`${d[1]}: ${d[2]}`);
    }
    if (offs.length) add("off-grid", n, offs.join(", "));

    const positiveTracking = /\btracking-(?:wide|wider|widest|\[(?:0?\.\d+em|\d+px)\])|letter-spacing\s*:\s*0?\.\d*[1-9]/.test(line);
    // words (on human-readable text only)
    for (const seg of textSegments(line, ext)) {
      if (/[\p{L}\p{N})\]]!+(?=[\s"'`<.]|$)/u.test(seg) || /!!/.test(seg)) add("exclamation", n, seg);
      if (/\b(?:welcome back|good (?:morning|afternoon|evening)|hey there|hi there|hello there)\b/i.test(seg) || /👋/.test(seg) || /خوش\s*(?:آمدی|آمدید|برگشتی|اومدی)|صبح\s*بخیر|صباح\s*الخير|مساء\s*الخير|أهلاً|أهلا\s*بك|مرحباً\s*بعودتك/.test(seg)) add("greeting", n, seg);
      const hype = seg.match(/\b(?:supercharg\w*|seamless(?:ly)?|unlock(?:s|ing)?|magic(?:al|ally)?(?!\s+link)|revolutioni[sz]\w*|game[- ]?chang\w*|next[- ]gen(?:eration)?|cutting[- ]edge|effortless(?:ly)?|unleash\w*|elevates?|blazing(?:ly)?[- ]fast|ai[- ]powered|10x)\b|انقلابی|جادویی|فوق[‌ ]?العاده/i);
      if (hype) add("hype", n, seg);
      if (/\b(?:trusted|loved|used|chosen)\s+by\s+(?:over\s+|more than\s+)?[\d,.]+\s*[kKmM]?\+?|\b\d+(?:\.\d+)?x\s+(?:faster|better|more|cheaper|productive)|\b\d{1,3}(?:,\d{3})+\+|\b[\d.]+[kKmM]\+\s+(?:users|teams|customers|developers|companies)/i.test(seg)) add("unverified-claim", n, seg);
      if (/^\s*(?:new|beta|pro|hot)\s*[✨🚀🔥⚡]|[✨🚀🔥⚡]\s*(?:new|beta|pro|introducing)\b/iu.test(seg) || /^\s*(?:NEW|PRO|BETA|HOT)\s*$/.test(seg)) add("badge", n, seg);
      if (/(?<![\d,.])\$?123,?456(?:\.\d+)?(?![\d,])|(?<![\d,.])\$?1,234(?:\.\d+)?(?![\d,])|\[(?:X|N|Name|Number)\]|lorem ipsum|\b(?:John|Jane) Doe\b|\bUser Name\b|\bexample@example\.com\b/i.test(seg)) add("fake-data", n, seg);
      if (/[0-9]/.test(seg) && /[۰-۹٠-٩]/.test(seg)) add("rtl-mixed-digits", n, seg);
      const latin = seg.replace(/[^A-Za-z]/g, "");
      if (latin.length >= 4 && latin === latin.toUpperCase() &&
          (positiveTracking || (seg.match(/\b[A-Z]{2,}\b/g) ?? []).length >= 2)) add("upper-tracking", n, seg);
      if (!firstRtlLine && RTL_CHAR.test(seg)) firstRtlLine = n;
    }
    const ph = line.match(/placeholder\s*=\s*\{?\s*["'`]([^"'`]*)["'`]/i);
    if (ph && /\banything\b|\.\.\.|…|everything/i.test(ph[1])) add("wordy-placeholder", n, ph[0]);

    // motion
    // loading skeletons may pulse; that's feedback, not decoration
    if (/\banimate-(?:pulse|ping|bounce)\b|animation\s*:\s*[^;]*\b(?:pulse|ping|bounce|float|glow|shimmer|breath\w*)\b/.test(line) && !/skeleton/i.test(line)) add("looping-motion", n, line);
    if (/\btransition-all\b|transition(?:-property)?\s*:\s*all\b|transition\s*:\s*["']all\b/.test(line)) add("transition-all", n, line);
    if (/\b(?:group-)?hover:(?:-?scale-(?:1\d{2}|\[1\.\d+\])|-translate-y-(?:[1-9]|\[))/.test(line)) add("hover-lift", n, line);

    // rtl
    if (ARABIC_SCRIPT.test(line) && /\btracking-(?!normal\b|0\b)|letter-spacing\s*:\s*(?!0(?:[^.\d]|$)|normal)/.test(line)) add("rtl-tracking", n, line);
    if (isRtlFile && /\b(?:-?m[lr]|p[lr]|left|right)-(?:\d|\[|auto|px|full)|\btext-(?:left|right)\b|\brounded-(?:[lr]|tl|tr|bl|br)(?:-|\b)|(?:margin|padding)-(?:left|right)\s*:|text-align\s*:\s*(?:left|right)\b/.test(line)) add("rtl-physical", n, line);
  });

  if (firstRtlLine && (ext === ".html" || ext === ".htm") && !isRtlFile) add("rtl-missing-dir", firstRtlLine, raw[firstRtlLine - 1]);

  // dedupe: one finding per rule per line; gradient-text within 3 lines counts once
  const seen = new Set();
  const out = [];
  for (const f of found.sort((a, b) => a.line - b.line)) {
    const key = `${f.rule}:${f.line}`;
    if (seen.has(key)) continue;
    if (f.rule === "gradient-text" && out.some((o) => o.rule === f.rule && f.line - o.line <= 3)) continue;
    seen.add(key);
    out.push(f);
  }
  return out;
}

const NOT_UI_FILE = /\.(?:test|spec|stories|story|d)\.\w+$|\.min\.\w+$/;

export function collectFiles(paths) {
  const files = [];
  // Walking a directory never follows links (no loops) and skips entries it can't read.
  const walk = (p) => {
    let st;
    try { st = lstatSync(p); } catch { return; }
    if (st.isSymbolicLink()) return;
    if (st.isDirectory()) {
      let names = [];
      try { names = readdirSync(p).sort(); } catch { return; }
      for (const name of names) {
        if (SKIP_DIRS.has(name) || name.startsWith(".") || name === "__tests__") continue;
        walk(join(p, name));
      }
    } else if (st.isFile() && EXTENSIONS.has(extname(p).toLowerCase()) && !NOT_UI_FILE.test(p) && st.size <= MAX_BYTES) {
      files.push(p);
    }
  };
  for (const p of paths) {
    const st = statSync(p); // a path the user named explicitly must exist
    if (st.isFile()) files.push(p); // and is scanned even if it's a test file
    else walk(p);
  }
  return files;
}

export function summarize(findings, fileCount) {
  const byGroup = {};
  for (const f of findings) byGroup[f.group] = (byGroup[f.group] ?? 0) + 1;
  const groups = Object.keys(byGroup).length;
  const level = findings.length === 0 ? "clean" : groups >= 4 || findings.length >= 15 ? "heavy" : "light";
  return { files: fileCount, total: findings.length, groups, byGroup, level };
}

export function scanPaths(paths, cwd = process.cwd()) {
  const files = collectFiles(paths);
  const findings = [];
  for (const f of files) {
    const abs = resolve(f);
    const rel = relative(cwd, abs);
    const shown = (!rel || rel.startsWith("..") || isAbsolute(rel) ? abs : rel).replace(/\\/g, "/");
    findings.push(...scanText(readFileSync(f, "utf8"), shown));
  }
  return { findings, summary: summarize(findings, files.length) };
}

const ADVICE = {
  heavy: "Heavy: before a redesign, run the full process (direction, then all nine passes). After one, a lot is left, so go back through the passes.",
  light: "Light: before a redesign, polish mode (fix what's listed, keep brand, palette, type and layout). After one, fix each remaining finding or note why you kept it.",
  clean: "Clean: no mechanical tells. Still look at the render for hierarchy and template look.",
};

export function formatText({ findings, summary }) {
  const out = [];
  out.push(`unvibe scan: ${summary.files} file(s), ${summary.total} finding(s) in ${summary.groups} group(s) → ${summary.level}`);
  for (const [g, label] of Object.entries(GROUPS)) {
    const items = findings.filter((f) => f.group === g);
    if (!items.length) continue;
    out.push("", `${label} (${items.length})`);
    for (const f of items) out.push(`  ${f.file}:${f.line}  ${f.sign}: ${f.excerpt}\n      → ${f.fix}`);
  }
  out.push("", ADVICE[summary.level]);
  out.push("The scanner only catches patterns. Check composition, hierarchy and copy against references/signs.md by eye.");
  return out.join("\n");
}

export function main(argv = process.argv.slice(2), io = { log: console.log, error: console.error }) {
  const flags = new Set(argv.filter((a) => a.startsWith("-")));
  const paths = argv.filter((a) => !a.startsWith("-"));
  if (flags.has("-h") || flags.has("--help") || paths.length === 0) {
    io.log("Usage: node scan.mjs <file|dir>... [--json] [--strict]\n  --json    machine-readable output\n  --strict  exit 1 when anything is found (for CI)");
    return paths.length === 0 && !flags.has("-h") && !flags.has("--help") ? 2 : 0;
  }
  let result;
  try {
    result = scanPaths(paths);
  } catch (e) {
    io.error(`unvibe scan: ${e.code === "ENOENT" ? `no such file or directory: ${e.path}` : e.message}`);
    return 2;
  }
  io.log(flags.has("--json") ? JSON.stringify(result, null, 2) : formatText(result));
  return flags.has("--strict") && result.summary.total > 0 ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
