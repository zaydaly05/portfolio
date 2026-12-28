const test = require("node:test");
const assert = require("node:assert/strict");
const migrations = require("../lib/migrations");
const defaults = require("../data/defaults");

const migration = migrations.find((m) => m.id === "2026-12-gulf-limousine-downloads");

test("the Gulf Limousine project gets its install and demo links, other projects are untouched", () => {
  const next = migration.apply([
    { name: "Gulf Limousine Booking App", description: "edited by the owner" },
    { name: "Essmat Plastic" }
  ]);
  assert.match(next[0].apkUrl, /gulfLimousineApp\/releases\/latest\/download\/gulf-limousine\.apk$/);
  assert.match(next[0].demoUrl, /^https:\/\//);
  assert.equal(next[0].description, "edited by the owner");
  assert.deepEqual(next[1], { name: "Essmat Plastic" });
});

test("links the owner set are kept, and nothing changes without the project", () => {
  const own = { name: "Gulf Limousine", apkUrl: "https://example.com/a.apk" };
  assert.equal(migration.apply([own])[0].apkUrl, "https://example.com/a.apk");
  assert.equal(migration.apply([{ name: "Other" }]), null);
  assert.equal(migration.apply(null), null);
});

test("the built-in content has the same links as the database patch", () => {
  const patched = migration.apply([{ name: "Gulf Limousine" }])[0];
  const builtIn = (defaults.projects || defaults.portfolioDefaults.projects).find((p) => /Gulf Limousine/.test(p.name));
  assert.equal(builtIn.apkUrl, patched.apkUrl);
  assert.equal(builtIn.demoUrl, patched.demoUrl);
});

test("the old repository link is replaced, and the showcase record exists under the new name", () => {
  const repo = migrations.find((m) => m.id === "2026-12-gulf-limousine-repo");
  const next = repo.apply([{ name: "Gulf Limousine", github: "https://github.com/zaydaly05/Gulf_Limousine_App", tag: "Mobile App" }]);
  assert.deepEqual(next, [{ name: "Gulf Limousine", github: "https://github.com/zaydaly05/gulfLimousineApp", tag: "Mobile App" }]);
  assert.equal(repo.apply([{ name: "Gulf Limousine", github: "https://github.com/zaydaly05/other" }]), null);
  const manifest = require("../scripts/showcase/showcase-manifest.json");
  assert.equal(manifest.projects.gulfLimousineApp.screenshots.length, 10);
});
