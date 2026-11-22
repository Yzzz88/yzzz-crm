const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync, existsSync } = require("node:fs");
const path = require("node:path");
const manifest = require("../artifact-manifest.json");
const root = path.resolve(__dirname, "..");

for (const [file, expected] of Object.entries(manifest.sha256)) {
  const bytes = readFileSync(path.join(root, file));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), expected, file);
}

for (const name of ["index", "mobile", "about", "module-tour"]) {
  const html = readFileSync(path.join(root, "dist", name + ".html"), "utf8");
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(url)) continue;
    const target = url.split(/[?#]/)[0];
    assert.ok(existsSync(path.join(root, "dist", target)), name + ": " + url);
  }
}
console.log("Verified crmview assets and all four HTML entry points.");
