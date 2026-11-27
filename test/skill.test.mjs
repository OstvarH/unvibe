import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = join(root, "skills/unvibe");
const read = (p) => readFileSync(join(root, p), "utf8");

function frontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(m, "SKILL.md must start with YAML frontmatter");
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-z_-]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2];
  }
  return out;
}

test("SKILL.md frontmatter is valid", () => {
  const fm = frontmatter(read("skills/unvibe/SKILL.md"));
  assert.equal(fm.name, "unvibe");
  assert.match(fm.name, /^[a-z0-9-]{1,64}$/);
  assert.ok(fm.description.length > 100 && fm.description.length <= 1024, `description is ${fm.description.length} chars`);
  assert.ok(!/[<>]/.test(fm.description), "no angle brackets in description");
  assert.match(fm.description, /Use when/);
  assert.equal(fm.license, "MIT");
});

test("SKILL.md stays a reasonable size", () => {
  const lines = read("skills/unvibe/SKILL.md").split("\n").length;
  assert.ok(lines < 500, `SKILL.md has ${lines} lines`);
});

test("every relative markdown link resolves", () => {
  const mdFiles = ["README.md", "skills/unvibe/SKILL.md", ...readdirSync(join(skillDir, "references")).map((f) => `skills/unvibe/references/${f}`)];
  for (const f of mdFiles) {
    for (const m of read(f).matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^(https?:|mailto:)/.test(target)) continue;
      assert.ok(existsSync(resolve(dirname(join(root, f)), target)), `${f} links to missing ${target}`);
    }
  }
});

test("scripts named in SKILL.md exist", () => {
  const md = read("skills/unvibe/SKILL.md");
  for (const m of md.matchAll(/scripts\/([\w.-]+\.mjs)/g)) assert.ok(existsSync(join(skillDir, "scripts", m[1])), m[1]);
});

test("plugin and marketplace manifests agree", () => {
  const plugin = JSON.parse(read(".claude-plugin/plugin.json"));
  const market = JSON.parse(read(".claude-plugin/marketplace.json"));
  assert.equal(plugin.name, "unvibe");
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/);
  assert.equal(market.plugins.length, 1);
  assert.equal(market.plugins[0].name, plugin.name);
  assert.equal(market.plugins[0].source, "./");
  assert.match(market.name, /^[a-z0-9-]+$/);
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.version, plugin.version, "package.json and plugin.json versions match");
});

test("no leftover attribution to anyone but the owner", () => {
  const files = ["README.md", "LICENSE", ".claude-plugin/plugin.json", ".claude-plugin/marketplace.json", "skills/unvibe/SKILL.md"];
  for (const f of files) assert.ok(!/heydamir|Damir|Co-Authored-By/i.test(read(f)), `${f} mentions someone else`);
});
