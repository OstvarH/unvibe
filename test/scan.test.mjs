import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { scanText, scanPaths, parseColors, isChromatic, textSegments, stripComments, summarize, main, RULES, GROUPS } from "../skills/unvibe/scripts/scan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN = join(root, "skills/unvibe/scripts/scan.mjs");
const rules = (text, file = "x.html") => scanText(text, file).map((f) => f.rule);
const has = (text, rule, file) => assert.ok(rules(text, file).includes(rule), `expected ${rule} in: ${text}\n got ${rules(text, file)}`);
const hasNot = (text, rule, file) => assert.ok(!rules(text, file).includes(rule), `did not expect ${rule} in: ${text}`);

test("every rule belongs to a known group and has a fix", () => {
  for (const [id, r] of Object.entries(RULES)) {
    assert.ok(GROUPS[r.group], `${id} has unknown group ${r.group}`);
    assert.ok(r.sign && r.fix, `${id} needs sign and fix`);
  }
});

test("color parsing", () => {
  const [violet] = parseColors("#8b5cf6");
  assert.ok(isChromatic(violet));
  assert.ok(!isChromatic(parseColors("#232326")[0]), "graphite is neutral");
  assert.ok(!isChromatic(parseColors("rgba(139, 92, 246, 0.05)")[0]), "near-transparent tint is not a glow");
  assert.equal(parseColors("hsl(270 80% 60%)").length, 1);
  assert.equal(parseColors("rgb(0 0 0 / .45)").length, 1);
  assert.ok(isChromatic(parseColors("purple")[0]));
});

test("color: hue gradients, washes, gradient text, glows, blobs, neon borders", () => {
  has(`.a { background: linear-gradient(135deg, #a855f7 0%, #3b82f6 100%); }`, "hue-gradient", "a.css");
  hasNot(`.a { background: linear-gradient(#2a2a2c, #212123); }`, "hue-gradient", "a.css");
  hasNot(`.a { background: linear-gradient(to bottom, #2f9e6a, #1f7a50); }`, "hue-gradient", "a.css");
  has(`<div class="bg-gradient-to-r from-violet-600 to-blue-600"></div>`, "hue-gradient");
  hasNot(`<div class="bg-gradient-to-b from-zinc-900 to-zinc-950"></div>`, "hue-gradient");
  has(`.b { background: radial-gradient(circle, rgba(139,92,246,.45), transparent 50%); }`, "radial-wash", "a.css");
  has(`<h1 class="bg-clip-text text-transparent">Hi</h1>`, "gradient-text");
  const twice = scanText(`.g {\n -webkit-background-clip: text;\n background-clip: text;\n}`, "a.css").filter((f) => f.rule === "gradient-text");
  assert.equal(twice.length, 1, "prefixed + unprefixed clip counts once");
  has(`.c { box-shadow: 0 0 12px rgba(168, 85, 247, 0.55); }`, "glow", "a.css");
  hasNot(`.c { box-shadow: 0 1px 2px rgb(0 0 0 / .05); }`, "glow", "a.css");
  has(`<div class="shadow-[0_0_20px_rgba(217,70,239,0.7)]"></div>`, "glow");
  has(`<div class="shadow-violet-500/50"></div>`, "glow");
  has(`<div class="rounded-full bg-fuchsia-600/30 blur-3xl"></div>`, "blur-blob");
  hasNot(`<header class="backdrop-blur-xl"></header>`, "blur-blob");
  has(`.d { border: 1px solid rgba(192, 132, 252, 0.55); }`, "neon-border", "a.css");
  hasNot(`.d { border: 1px solid rgb(236 236 238 / .08); }`, "neon-border", "a.css");
  has(`<div class="border border-violet-500"></div>`, "neon-border");
});

test("type: weights, shouty labels, small negative tracking, italic", () => {
  has(`<h1 class="text-4xl font-black">x</h1>`, "heavy-weight");
  has(`h1 { font-weight: 800 }`, "heavy-weight", "a.css");
  hasNot(`<h1 class="text-4xl font-medium">x</h1>`, "heavy-weight");
  has(`<p class="uppercase tracking-widest">Menu</p>`, "upper-tracking");
  has(`.label { text-transform: uppercase; letter-spacing: 0.2em; }`, "upper-tracking", "a.css");
  has(`<p class="tracking-[0.14em] text-xs">💳 PLANS</p>`, "upper-tracking");
  has(`<p class="text-xs">PAID THIS MONTH</p>`, "upper-tracking");
  hasNot(`<p class="text-xs">API keys</p>`, "upper-tracking");
  has(`<span class="text-xs tracking-tight">meta</span>`, "small-negative-tracking");
  hasNot(`<h1 class="text-5xl tracking-tight">Big</h1>`, "small-negative-tracking");
  has(`.m { font-size: 12px; letter-spacing: -0.02em; }`, "small-negative-tracking", "a.css");
  has(`<p class="italic text-sm">note</p>`, "italic");
});

test("icons: emoji and sparkle, but not © ® ™", () => {
  has(`<a>🏠 Home</a>`, "emoji");
  has(`<span>New ✨</span>`, "sparkle");
  assert.deepEqual(rules(`<p>© 2026 Acme® Widgets™</p>`), []);
  has(`const label = "Launch 🚀 now";`, "emoji", "a.ts");
});

test("rhythm: off-grid values in Tailwind, CSS and JSX styles", () => {
  has(`<div class="mt-[13px]"></div>`, "off-grid");
  hasNot(`<div class="py-2.5 px-1.5"></div>`, "off-grid"); // Tailwind's own half steps are allowed
  hasNot(`<div class="py-0.5 px-4 mt-[24px] gap-2"></div>`, "off-grid");
  hasNot(`<svg class="h-[18px] w-[18px]"></svg>`, "off-grid");
  has(`<div class="h-[46px]"></div>`, "off-grid");
  has(`.x { padding: 11px 16px; }`, "off-grid", "a.css");
  has(`.x { margin-top: 0.8125rem; }`, "off-grid", "a.css");
  hasNot(`.x { padding: 0 12px; margin: 1px 2px; gap: 1.5rem; }`, "off-grid", "a.css");
  has(`<div style={{ padding: 13 }} />`, "off-grid", "a.tsx");
  hasNot(`<div style={{ padding: 16, gap: 8 }} />`, "off-grid", "a.tsx");
  hasNot(`.x { border-radius: 10px; font-size: 13px; }`, "off-grid", "a.css");
});

test("words: exclamation, greeting, hype, placeholder, claims", () => {
  has(`<p>Great job!</p>`, "exclamation");
  has(`<p>+12%!!</p>`, "exclamation");
  hasNot(`<p>Saved</p>`, "exclamation");
  hasNot(`if (!open) return;`, "exclamation", "a.ts");
  hasNot(`.a { color: red !important; }`, "exclamation", "a.css");
  hasNot(`<div>{!open && <Menu />}</div>`, "exclamation", "a.tsx");
  hasNot(`console.log("Loaded!");`, "exclamation", "a.js");
  has(`<h1>Welcome back, Sara 👋</h1>`, "greeting");
  has(`<h1>خوش برگشتی سارا</h1>`, "greeting");
  has(`<h1>Supercharge your workflow</h1>`, "hype");
  has(`<p>A seamless experience</p>`, "hype");
  hasNot(`function unlockDoor() {}`, "hype", "a.ts");
  has(`<p>رشد انقلابی</p>`, "hype");
  has(`<input placeholder="Search anything..." />`, "wordy-placeholder");
  hasNot(`<input placeholder="Search" />`, "wordy-placeholder");
  has(`<p>Trusted by 10,000+ teams</p>`, "unverified-claim");
  has(`<p>Ship 10x faster</p>`, "unverified-claim");
});

test("text spanning lines inside an element is still checked", () => {
  has(`<p class="x">\n  The magical workspace that unlocks your brain. Write faster!\n</p>`, "hype");
  has(`<p class="x">\n  Write faster!\n</p>`, "exclamation");
});

test("components: badges", () => {
  has(`<span>✨ Introducing Nova 2.0</span>`, "badge");
  has(`<span class="ml-auto text-xs">PRO</span>`, "badge");
  hasNot(`<span>Pro plan</span>`, "badge");
});

test("motion: loops, transition-all, hover lifts, decorative keyframes", () => {
  has(`<span class="animate-ping"></span>`, "looping-motion");
  hasNot(`<svg class="animate-spin"></svg>`, "looping-motion");
  has(`<a class="transition-all"></a>`, "transition-all");
  has(`.a { transition: all .3s ease; }`, "transition-all", "a.css");
  hasNot(`.a { transition: background-color 120ms ease; }`, "transition-all", "a.css");
  has(`<div class="hover:scale-105"></div>`, "hover-lift");
  has(`<div class="hover:-translate-y-2"></div>`, "hover-lift");
  has(`.card:hover { transform: translateY(-6px); }`, "hover-lift", "a.css");
  hasNot(`.btn:active { transform: scale(.98); }`, "hover-lift", "a.css");
  has(`@keyframes floaty { 50% { transform: translateY(-20px) } }`, "decorative-keyframes", "a.css");
});

test("rtl: missing dir, tracking, mixed digits, physical properties", () => {
  has(`<html lang="en"><body><h1>سفارش‌ها</h1></body></html>`, "rtl-missing-dir");
  hasNot(`<html lang="fa" dir="rtl"><body><h1>سفارش‌ها</h1></body></html>`, "rtl-missing-dir");
  has(`<p class="tracking-widest">درآمد</p>`, "rtl-tracking");
  hasNot(`<p class="tracking-normal">درآمد</p>`, "rtl-tracking");
  has(`<p>۴۸,210 تومان</p>`, "rtl-mixed-digits");
  hasNot(`<p>۴۸٬۲۱۰ تومان</p>`, "rtl-mixed-digits");
  has(`<html dir="rtl"><div class="ml-4 text-left">x</div></html>`, "rtl-physical");
  hasNot(`<html dir="rtl"><div class="ms-4 text-start">x</div></html>`, "rtl-physical");
  hasNot(`<html lang="en"><div class="ml-4 text-left">x</div></html>`, "rtl-physical");
});

test("comments are ignored", () => {
  assert.deepEqual(rules(`<!-- 🚀 Supercharge! -->\n<p>Invoices</p>`), []);
  assert.deepEqual(rules(`/* box-shadow: 0 0 20px violet; */\n.a { color: #111 }`, "a.css"), []);
  assert.deepEqual(rules(`// Welcome back! 🚀\nconst a = 1;`, "a.ts"), []);
  assert.equal(stripComments("a/*b\nc*/d", ".css"), "a   \n   d");
});

test("text segments come from text nodes and spaced strings only", () => {
  assert.deepEqual(textSegments(`<p class="x">Hello world</p>`, ".html"), ["Hello world"]);
  assert.deepEqual(textSegments(`import x from "y";`, ".ts"), []);
  assert.deepEqual(textSegments(`.a { content: "a b" }`, ".css"), []);
});

test("line numbers point at the right place", () => {
  const f = scanText(`<html>\n<body>\n<p class="font-black">x</p>\n</body>\n</html>`, "a.html");
  assert.equal(f.find((x) => x.rule === "heavy-weight").line, 3);
});

test("clean fixtures produce no findings", () => {
  const { findings, summary } = scanPaths([join(root, "test/fixtures")], root);
  assert.deepEqual(findings.map((f) => `${f.file}:${f.line} ${f.rule} ${f.excerpt}`), []);
  assert.equal(summary.files, 3);
  assert.equal(summary.level, "clean");
});

test("every example is graded heavy and hits most groups", () => {
  for (const name of ["dashboard.html", "landing.html", "shop-fa.html"]) {
    const { summary } = scanPaths([join(root, "examples", name)], root);
    assert.equal(summary.level, "heavy", name);
    assert.ok(summary.groups >= 6, `${name} only hit ${summary.groups} groups`);
  }
  const fa = scanPaths([join(root, "examples/shop-fa.html")], root).findings.map((f) => f.rule);
  for (const r of ["rtl-missing-dir", "rtl-tracking", "rtl-mixed-digits", "greeting", "hype"]) assert.ok(fa.includes(r), `shop-fa should hit ${r}`);
});

test("summary levels", () => {
  assert.equal(summarize([], 1).level, "clean");
  assert.equal(summarize([{ group: "color" }, { group: "type" }], 1).level, "light");
  assert.equal(summarize(["color", "type", "icons", "words"].map((group) => ({ group })), 1).level, "heavy");
});

test("main(): exit codes and output modes", () => {
  const logs = [];
  const io = { log: (s) => logs.push(s), error: (s) => logs.push(s) };
  assert.equal(main([join(root, "test/fixtures")], io), 0);
  assert.equal(main([join(root, "examples"), "--strict"], io), 1);
  assert.equal(main([join(root, "nope-does-not-exist")], io), 2);
  assert.match(logs.at(-1), /no such file/);
  assert.equal(main([], io), 2);
  assert.equal(main(["--help"], io), 0);
  logs.length = 0;
  main([join(root, "examples/landing.html"), "--json"], io);
  const parsed = JSON.parse(logs[0]);
  assert.ok(parsed.findings.length > 0 && parsed.summary.level === "heavy");
});

test("CLI runs as a script", () => {
  const r = spawnSync(process.execPath, [SCAN, "examples/dashboard.html"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /unvibe scan: 1 file\(s\), \d+ finding\(s\) in \d group\(s\) → heavy/);
  assert.match(r.stdout, /examples\/dashboard\.html:\d+/);
  const strict = spawnSync(process.execPath, [SCAN, "examples", "--strict"], { cwd: root, encoding: "utf8" });
  assert.equal(strict.status, 1);
});
