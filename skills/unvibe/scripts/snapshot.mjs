#!/usr/bin/env node
// unvibe snapshot: save a live page (or a local HTML file) as a static, editable HTML copy plus a screenshot.
// Usage: node snapshot.mjs <url|file> <out.html> [--dark|--light] [--width 1440] [--height 900]
// Needs Playwright in the current project: npm i -D playwright && npx playwright install chromium

import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

export function parseArgs(argv) {
  const opts = { source: null, out: null, scheme: null, width: 1440, height: 900 };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dark") opts.scheme = "dark";
    else if (a === "--light") opts.scheme = "light";
    else if (a === "--width" || a === "--height") {
      const v = parseInt(argv[++i], 10);
      if (!Number.isFinite(v) || v < 200 || v > 4000) throw new Error(`${a} needs a number between 200 and 4000`);
      opts[a.slice(2)] = v;
    } else if (a === "-h" || a === "--help") opts.help = true;
    else if (a.startsWith("-")) throw new Error(`unknown option ${a}`);
    else rest.push(a);
  }
  [opts.source, opts.out] = rest;
  if (!opts.help && (!opts.source || !opts.out)) throw new Error("need a source (URL or file) and an output .html path");
  if (rest.length > 2) throw new Error(`unexpected argument ${rest[2]}`);
  return opts;
}

/** Turn a source argument into a URL Playwright can open. */
export function toUrl(source, cwd = process.cwd()) {
  if (/^https?:\/\//i.test(source) || /^file:\/\//i.test(source)) return source;
  const host = source.match(/^(localhost|\d{1,3}(?:\.\d{1,3}){3}|[\w-]+(?:\.[\w-]+)+)(:\d+)?(?:[/?#]|$)/i);
  if (host && (host[2] || !existsSync(resolve(cwd, source)))) {
    const local = /^(localhost|\d{1,3}(?:\.\d{1,3}){3})$/i.test(host[1]);
    return `${local ? "http" : "https"}://${source}`;
  }
  return pathToFileURL(resolve(cwd, source)).href;
}

/** The screenshot lives next to the HTML: page.html -> page.live.png */
export function screenshotPath(out) {
  return out.replace(/\.html?$/i, "") + ".live.png";
}

/**
 * Make captured HTML static and portable: drop scripts, keep a <base> so relative assets still load,
 * and record where it came from.
 */
export function prepareHtml(html, pageUrl, scheme = null) {
  // keep the page's own <base> (resolved against the page URL) so relative assets resolve as they did live
  const origBase = html.match(/<base\b[^>]*\bhref\s*=\s*["']?([^"'\s>]+)/i)?.[1];
  let baseHref = pageUrl;
  if (origBase) { try { baseHref = new URL(origBase, pageUrl).href; } catch { /* keep page URL */ } }
  let out = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<script\b[^>]*\/>/gi, "")
    .replace(/<link\b[^>]*rel=["']?(?:preload|modulepreload|prefetch)["']?[^>]*>/gi, "")
    .replace(/<base\b[^>]*>/gi, "");
  const stamp = `<!-- unvibe snapshot of ${pageUrl.replace(/--/g, "")} on ${new Date().toISOString().slice(0, 10)}${scheme ? `, ${scheme} scheme` : ""} -->`;
  const base = /^https?:/i.test(baseHref) ? `<base href="${baseHref.replace(/"/g, "&quot;")}">` : "";
  // replacer functions, so "$" in a URL is never treated as a replacement pattern
  if (/<head[^>]*>/i.test(out)) out = out.replace(/<head([^>]*)>/i, (_, attrs) => `<head${attrs}>${base}`);
  else out = `<head>${base}</head>` + out;
  out = /^\s*<!doctype/i.test(out) ? out.replace(/^(\s*<!doctype[^>]*>)/i, (d) => `${d}\n${stamp}`) : `<!doctype html>\n${stamp}\n${out}`;
  return out;
}

async function loadPlaywright() {
  const tries = [
    () => createRequire(join(process.cwd(), "noop.js")).resolve("playwright"),
    () => createRequire(import.meta.url).resolve("playwright"),
  ];
  for (const t of tries) {
    try { return await import(pathToFileURL(t()).href); } catch { /* next */ }
  }
  return null;
}

export async function snapshot(opts, log = console.log) {
  const pw = await loadPlaywright();
  if (!pw) {
    const err = new Error("Playwright is not installed here. Run:\n  npm i -D playwright && npx playwright install chromium");
    err.code = "NO_PLAYWRIGHT";
    throw err;
  }
  const chromium = pw.chromium ?? pw.default?.chromium;
  const url = toUrl(opts.source);
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: opts.width, height: opts.height },
      deviceScaleFactor: 1,
      ...(opts.scheme ? { colorScheme: opts.scheme } : {}),
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "load", timeout: 60_000 });
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    // scroll through so lazy sections and images load, then go back to the top.
    // Bounded, so infinite-scroll pages can't keep it going forever.
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      const deadline = Date.now() + 20_000;
      for (let y = 0, i = 0; y < document.documentElement.scrollHeight && i < 60 && Date.now() < deadline; y += step, i++) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
      document.querySelectorAll("img[loading=lazy]").forEach((img) => img.removeAttribute("loading"));
    });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    const out = resolve(opts.out);
    mkdirSync(dirname(out), { recursive: true });
    const png = screenshotPath(out);
    await page.screenshot({ path: png, fullPage: true });
    writeFileSync(out, prepareHtml(await page.content(), page.url(), opts.scheme), "utf8");
    log(`Saved ${out}\nSaved ${png}\nRender the saved copy and compare it with the screenshot before you start. Canvas/WebGL backgrounds are not preserved.`);
    return { html: out, png };
  } finally {
    await browser.close();
  }
}

async function main(argv = process.argv.slice(2)) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(`unvibe snapshot: ${e.message}\nUsage: node snapshot.mjs <url|file> <out.html> [--dark|--light] [--width 1440] [--height 900]`);
    return 2;
  }
  if (opts.help) {
    console.log("Usage: node snapshot.mjs <url|file> <out.html> [--dark|--light] [--width 1440] [--height 900]");
    return 0;
  }
  try {
    await snapshot(opts);
    return 0;
  } catch (e) {
    console.error(`unvibe snapshot: ${e.message}`);
    return e.code === "NO_PLAYWRIGHT" ? 3 : 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then((code) => { process.exitCode = code; });
}
