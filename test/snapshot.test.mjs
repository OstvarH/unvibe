import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { parseArgs, toUrl, screenshotPath, prepareHtml } from "../skills/unvibe/scripts/snapshot.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SNAP = join(root, "skills/unvibe/scripts/snapshot.mjs");

test("parseArgs reads source, output and options", () => {
  assert.deepEqual(parseArgs(["https://a.com", "out/original.html", "--dark", "--width", "1280"]), {
    source: "https://a.com", out: "out/original.html", scheme: "dark", width: 1280, height: 900,
  });
  assert.equal(parseArgs(["a.html", "b.html", "--light"]).scheme, "light");
  assert.throws(() => parseArgs(["https://a.com"]), /need a source/);
  assert.throws(() => parseArgs(["a", "b", "--width", "abc"]), /--width/);
  assert.throws(() => parseArgs(["a", "b", "--nope"]), /unknown option/);
  assert.throws(() => parseArgs(["a", "b", "c"]), /unexpected/);
  assert.equal(parseArgs(["--help"]).help, true);
});

test("toUrl handles URLs, bare domains and local files", () => {
  assert.equal(toUrl("https://example.com/x"), "https://example.com/x");
  assert.equal(toUrl("example.com"), "https://example.com");
  assert.equal(toUrl("examples/landing.html", root), pathToFileURL(resolve(root, "examples/landing.html")).href);
});

test("screenshot sits next to the html", () => {
  assert.equal(screenshotPath("unvibe/original.html"), "unvibe/original.live.png");
  assert.equal(screenshotPath("page.htm"), "page.live.png");
});

test("prepareHtml strips scripts, adds a base and a stamp", () => {
  const html = `<!DOCTYPE html><html><head><base href="/old/"><script src="a.js"></script><link rel="preload" href="x.js"></head><body><script>alert(1)</script><p>Hi</p></body></html>`;
  const out = prepareHtml(html, "https://example.com/pricing", "dark");
  assert.ok(!/<script/i.test(out), "no scripts left");
  assert.ok(!/preload/.test(out));
  assert.equal((out.match(/<base/g) ?? []).length, 1, "one base");
  assert.match(out, /<head><base href="https:\/\/example\.com\/old\/">/, "the page's own base is kept, made absolute");
  assert.match(prepareHtml("<head></head>", "https://example.com/pricing"), /<base href="https:\/\/example\.com\/pricing">/);
  assert.match(out, /^<!DOCTYPE html>\n<!-- unvibe snapshot of https:\/\/example\.com\/pricing on \d{4}-\d{2}-\d{2}, dark scheme -->/);
  assert.match(out, /<p>Hi<\/p>/);
  const local = prepareHtml("<p>x</p>", "file:///C:/a.html");
  assert.ok(!local.includes("<base"), "no base for local files");
  assert.match(local, /^<!doctype html>/);
});

test("CLI reports bad arguments with exit code 2", () => {
  const r = spawnSync(process.execPath, [SNAP], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Usage/);
});

test("CLI explains how to install Playwright when it is missing", { skip: hasPlaywright() ? "playwright is installed" : false }, () => {
  const r = spawnSync(process.execPath, [SNAP, "examples/landing.html", join(root, ".tmp-snap/o.html")], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 3);
  assert.match(r.stderr, /npm i -D playwright/);
});

function hasPlaywright() {
  const r = spawnSync(process.execPath, ["-e", "require.resolve('playwright')"], { cwd: root });
  return r.status === 0;
}
