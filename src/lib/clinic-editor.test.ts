import assert from "node:assert/strict";
import test from "node:test";
import { applyCopy, validCopy } from "./site-copy";
import { deviceFor, facadeHeight, frameAt, frameStyles, ratioFor, validFrames } from "./photo-frame";
import { matchesSlug, oldPaths, slugHistory, slugsFor, validSlug } from "./localized-slugs";

test("clinic signs stay within the source width even on tall and narrow screens", () => {
  for (const [w, h] of [
    [320, 800],
    [390, 844],
    [768, 1024],
    [1024, 1440],
    [1854, 948],
    [3840, 720],
  ]) {
    assert.ok(ratioFor("facade", w, h) >= 4 / 3);
    assert.ok(facadeHeight(w, h) >= 0.25 * w);
  }
  assert.equal(facadeHeight(1854, 948), 701.52);
  assert.deepEqual([767, 768, 1023, 1024].map(deviceFor), ["mobile", "tablet", "tablet", "desktop"]);
});

test("desktop crop leaves the mobile frame intact and rejects malformed values", () => {
  const f = { desktop: { x: 20, y: 90, zoom: 1.25 } };
  assert.equal(validFrames(f), true);
  assert.equal(validFrames({ desktop: { ...f.desktop, zoom: 0 } }), false);
  assert.equal(validFrames({ desktop: { ...f.desktop, x: 101 } }), false);
  assert.equal(validFrames({ small: f.desktop }), false);
  assert.deepEqual(frameAt(f, "mobile", { y: 36 }), { x: 50, y: 36, zoom: 1 });
  const css = frameStyles(f, { y: 36 }) as Record<string, unknown>;
  assert.equal(css["--zoom-desktop"], 1.25);
  assert.equal(css["--crop-mobile"], "50% 36%");
  assert.equal(css["--crop-desktop"], "20% 90%");
});

test("locale-specific section copy leaves the source text and other fields unchanged", () => {
  const text = { hero: { titleTop: "Original", teamCta: "Meet us" } };
  assert.equal(validCopy({ "hero.titleTop": "Hi" }), true);
  assert.equal(validCopy({ "__proto__.bad": "Hi" }), false);
  assert.equal(validCopy({ "hero.titleTop": "<script>" }), false);
  assert.equal(validCopy({ "hero.titleTop": "x".repeat(5001) }), false);
  assert.deepEqual(applyCopy(text, { "hero.titleTop": "Hi", "hero.teamCta": " " }), {
    hero: { titleTop: "Hi", teamCta: "Meet us" },
  });
  assert.equal(text.hero.titleTop, "Original");
});

test("translated addresses retain legacy links per language, including URL-encoded links", () => {
  const original = { slug: "campaign", slugKa: "აქცია", slugRu: "акция" };
  assert.deepEqual(slugsFor(original), { ka: "აქცია", en: "campaign", ru: "акция" });
  assert.equal(matchesSlug(original, "ru", encodeURIComponent("акция")), true);
  const edit = { ...original, slug: "sale", slugKa: "ახალი" };
  const updated = { ...edit, slugHistory: slugHistory(original, edit) };
  assert.equal(matchesSlug(updated, "ka", encodeURIComponent("აქცია")), true);
  assert.equal(matchesSlug(updated, "ka", "campaign"), true);
  assert.equal(matchesSlug(updated, "ru", "აქცია"), false);
  assert.equal(matchesSlug(updated, "ka", "%E0"), false);
  const back = { ...original, slugHistory: slugHistory(updated, original) };
  assert.equal(oldPaths(back, "ka").includes("აქცია"), false);
  assert.equal(matchesSlug(back, "ka", "ახალი"), true);
});
test("campaign aliases cannot claim route names, redirects or invalid paths", () => {
  for (const slug of ["services", "cases", "admin", "a/b", "x?test", "bad--slug", "../", "TeSt", ""]) {
    assert.equal(validSlug(slug, true), false, slug);
  }
  for (const slug of ["აქცია-2026", "offer", "акция-1"]) assert.equal(validSlug(slug, true), true);
  assert.equal(validSlug("services", false), true);
});
