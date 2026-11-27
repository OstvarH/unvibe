// Regression tests for bugs found in code review and in the end-to-end run of the skill.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { scanText, scanPaths } from "../skills/unvibe/scripts/scan.mjs";
import { toUrl, prepareHtml } from "../skills/unvibe/scripts/snapshot.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rules = (text, file = "x.html") => scanText(text, file).map((f) => f.rule);
const has = (text, rule, file) => assert.ok(rules(text, file).includes(rule), `expected ${rule} in: ${text}\n got ${rules(text, file)}`);
const hasNot = (text, rule, file) => assert.ok(!rules(text, file).includes(rule), `did not expect ${rule} in: ${text}`);

test("large brace-free files scan in linear time", () => {
  const css = Array.from({ length: 200 }, (_, i) => `.r${i}{color:#111}`).join("\n");
  const html = `<style>${css}</style>\n` + `<p class="a">Invoices and receipts</p>\n`.repeat(5000);
  let t = performance.now();
  scanText(html, "big.html");
  assert.ok(performance.now() - t < 3000, `took ${Math.round(performance.now() - t)}ms`);
  const many = ".a{box-shadow:0 0 20px #a855f7}\n".repeat(8000);
  t = performance.now();
  assert.equal(scanText(many, "many.css").length, 8000);
  assert.ok(performance.now() - t < 3000, `many findings took ${Math.round(performance.now() - t)}ms`);
});

test("a UTF-8 BOM is not read as RTL text", () => {
  assert.deepEqual(rules("﻿body{letter-spacing:.01em;color:#111}", "a.css"), []);
  assert.deepEqual(rules(`﻿<p className="tracking-wide">Hi there friend</p>`, "a.tsx").filter((r) => r.startsWith("rtl")), []);
});

test("TypeScript expressions are not UI text", () => {
  for (const code of [
    "const getName = (u: User) => u.profile!.name",
    `const first = items.length > 0 ? items[0]!.label : "None"`,
    "if (attempts > 3) unlock(account)",
    "const run = () => magic(items)",
  ]) assert.deepEqual(rules(code, "a.tsx"), [], code);
  has(`<p>Send it now!</p>`, "exclamation", "a.tsx");
});

test("focus rings and neutral rings are not glows", () => {
  hasNot(`.form-control:focus { box-shadow: 0 0 0 .25rem rgba(13,110,253,.25); }`, "glow", "a.css");
  hasNot(`<div class="shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"></div>`, "glow");
  has(`<div class="shadow-[0_0_24px_rgba(168,85,247,0.6)]"></div>`, "glow");
  has(`<span class="drop-shadow-[0_0_14px_rgba(168,85,247,0.8)]">x</span>`, "glow");
  has(`.c {\n  box-shadow:\n    inset 0 1px 0 rgba(255,255,255,.2),\n    0 14px 34px rgba(124,58,237,.42);\n}`, "glow", "a.css");
});

test("backdrop-blur is not a blob", () => {
  hasNot(`<header class="backdrop-blur-3xl"></header>`, "blur-blob");
  hasNot(`<header class="backdrop-blur-[40px]"></header>`, "blur-blob");
  has(`<div class="blur-[40px]"></div>`, "blur-blob");
});

test("CSS variable names are not colors", () => {
  hasNot(`.a { border-color: var(--color-red-500); }`, "neon-border", "a.css");
  hasNot(`.a { border: 1px solid var(--blue-gray-200); }`, "neon-border", "a.css");
});

test("shadow values stop at their declaration", () => {
  hasNot(".a\n  box-shadow: 0 1px 2px rgba(0,0,0,.1)\n.b\n  color: red", "glow", "a.sass");
  hasNot(`<div className="[box-shadow:0_1px_2px_rgba(0,0,0,.1)] text-red-500" />`, "glow", "a.tsx");
});

test("text-style symbols are not emoji", () => {
  for (const s of ["Docs ↗", "Play ▶", "Done ✔", "Settings ⚙", "Next ➡", "Info ℹ"]) hasNot(`<a>${s}</a>`, "emoji");
  has(`<a>Watch ▶️</a>`, "emoji");
  has(`<a>⚡ Fast</a>`, "emoji");
});

test("build logs and test files are not UI", () => {
  assert.deepEqual(rules(`console.log("✅ build finished");`, "build.mjs"), []);
  assert.deepEqual(rules(`it("shows welcome back banner", () => {});`, "Banner.test.tsx"), []);
});

test("unquoted dir=rtl, not-italic, unclosed gradient, sass comments", () => {
  hasNot(`<html dir=rtl lang=fa><h1>سلام</h1></html>`, "rtl-missing-dir");
  has(`<html dir=rtl lang=fa><div class="ml-4">x</div></html>`, "rtl-physical");
  hasNot(`<p className="not-italic text-sm">x</p>`, "italic", "a.tsx");
  const g = scanText(`const prefix = "linear-gradient(";\n\n\nconst a = "#a855f7";\nconst b = "#3b82f6";`, "a.ts");
  assert.ok(!g.some((f) => f.rule === "hue-gradient"), "unclosed gradient must not swallow later lines");
  assert.deepEqual(rules("// box-shadow: 0 0 24px #ff00ff\n.a\n  color: #111", "a.sass"), []);
});

test("oklch gradients and rem hover lifts are caught, with the right excerpt", () => {
  has(`.a { background: linear-gradient(90deg, oklch(.7 .25 300), oklch(.7 .2 200)); }`, "hue-gradient", "a.css");
  hasNot(`.a { background: linear-gradient(oklch(.2 .01 260), oklch(.25 .01 260)); }`, "hue-gradient", "a.css");
  has(`.a:hover { transform: translateY(-0.25rem) }`, "hover-lift", "a.css");
  const ex = scanText(`.a:hover { transform: scale(1) translateY(-4px) }`, "a.css").find((f) => f.rule === "hover-lift");
  assert.match(ex.excerpt, /translateY\(-4px\)/);
  const ex2 = scanText(`.n:hover { transform: translateY(-6px) scale(1.02); }`, "a.css").find((f) => f.rule === "hover-lift");
  assert.match(ex2.excerpt, /scale\(1\.02\)/);
});

test("stock shadcn/ui patterns stay quiet", () => {
  hasNot(`<div className="animate-pulse rounded-md bg-muted" data-slot="skeleton" />`, "looping-motion", "skeleton.tsx");
  hasNot(`<Button>Send magic link</Button>`, "hype", "a.tsx");
  assert.deepEqual(rules(`<button className="inline-flex h-9 items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition-colors">Save</button>`, "a.tsx"), []);
});

test("new rules: tiny text, off-scale type, tinted text, fake data", () => {
  has(`<span class="text-[10px]">x</span>`, "tiny-text");
  has(`.a { font-size: 9px; }`, "tiny-text", "a.css");
  has(`<h1 class="text-[38px]">x</h1>`, "off-scale-type");
  hasNot(`<h1 class="text-[48px]">x</h1>`, "off-scale-type");
  has(`<p class="text-violet-300">x</p>`, "tinted-text");
  hasNot(`<p class="text-zinc-400 hover:text-violet-300">x</p>`, "tinted-text");
  has(`<p>123,456</p>`, "fake-data");
  has(`<p>Lorem ipsum dolor</p>`, "fake-data");
  hasNot(`<p>$48,210</p>`, "fake-data");
});

test("dangling links and link loops don't abort a directory scan", () => {
  const dir = mkdtempSync(join(tmpdir(), "unvibe-"));
  try {
    mkdirSync(join(dir, "src"));
    writeFileSync(join(dir, "src/a.html"), "<p>Hello!</p>");
    mkdirSync(join(dir, "gone"));
    try {
      symlinkSync(join(dir, "gone"), join(dir, "src/linked"), "junction");
      symlinkSync(dir, join(dir, "src/loop"), "junction");
    } catch { /* links not permitted here; the walk still has to work */ }
    rmSync(join(dir, "gone"), { recursive: true });
    const { findings, summary } = scanPaths([dir], dir);
    assert.equal(summary.files, 1);
    assert.equal(findings[0].rule, "exclamation");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("paths outside the working directory are printed absolute", () => {
  const { findings } = scanPaths([join(root, "examples/landing.html")], join(root, "test"));
  assert.ok(!findings[0].file.startsWith(".."), findings[0].file);
});

test("snapshot toUrl understands dev servers and ports", () => {
  assert.equal(toUrl("localhost:3000"), "http://localhost:3000");
  assert.equal(toUrl("localhost:5173/dashboard"), "http://localhost:5173/dashboard");
  assert.equal(toUrl("127.0.0.1:8080"), "http://127.0.0.1:8080");
  assert.equal(toUrl("example.com:8443/app"), "https://example.com:8443/app");
});

test("snapshot prepareHtml keeps the page's own base and survives $ in URLs", () => {
  const spa = prepareHtml(`<html><head><base href="/"><link rel="stylesheet" href="styles.css"></head></html>`, "https://app.example.com/dashboard/settings");
  assert.match(spa, /<base href="https:\/\/app\.example\.com\/">/);
  const dollar = prepareHtml(`<!doctype html><html><head></head></html>`, "https://shop.example.com/search?min=$&max=50");
  assert.match(dollar, /<base href="https:\/\/shop\.example\.com\/search\?min=\$&max=50">/);
  assert.ok(!/min=<head>/.test(dollar));
  assert.equal((dollar.match(/<!doctype/gi) ?? []).length, 1);
});
