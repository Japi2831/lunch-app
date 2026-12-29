// Safety checks for the lunch data. Run with: npm run check
import assert from "node:assert/strict";
import { test } from "node:test";
import { areas, dishes, restaurants } from "../data/dishes.ts";
import { rank, sorts, totals } from "../data/picks.ts";

test("every dish has a unique id, an order and proof of its diet", () => {
  assert.equal(new Set(dishes.map((d) => d.id)).size, dishes.length);
  for (const d of dishes) {
    assert.ok(d.howToOrder.trim(), d.id);
    assert.ok(d.dietProof.trim(), d.id);
    assert.ok(d.parts.length > 0, d.id);
  }
});

test("no dish lists dairy, eggs, fish or shellfish", () => {
  for (const d of dishes)
    for (const a of d.allergens ?? [])
      assert.doesNotMatch(a, /milk|dairy|egg|fish/i, d.id);
});

test("no wording claims a dish is allergen-free", () => {
  assert.doesNotMatch(JSON.stringify(dishes), /(allergen|allergy)[- ]free/i);
});

test("every number is filled in and plausible", () => {
  for (const d of dishes) {
    for (const p of d.parts)
      for (const [key, value] of Object.entries(p.nutrition))
        assert.ok(Number.isFinite(value) && value >= 0, `${d.id} ${p.name} ${key}`);
    const t = totals(d);
    assert.ok(t.calories >= 250 && t.calories <= 1200, `${d.id} calories ${t.calories}`);
    assert.ok(t.protein * 4 + t.saturatedFat * 9 < t.calories, `${d.id} doesn't add up`);
  }
});

test("every restaurant has a source, a check date and a walk of 10 minutes or less", () => {
  for (const [id, r] of Object.entries(restaurants)) {
    assert.match(r.source.url, /^https:\/\//, id);
    assert.match(r.source.checkedOn, /^\d{4}-\d{2}-\d{2}$/, id);
    for (const a of areas) {
      const { walkMinutes } = r.locations[a.id];
      assert.ok(walkMinutes >= 1 && walkMinutes <= 10, `${id} ${a.id}`);
    }
  }
});

test("the top three picks come from three different restaurants", () => {
  for (const a of areas)
    for (const s of sorts) {
      const { top, more } = rank(a.id, s.id);
      assert.equal(new Set(top.map((d) => d.restaurant)).size, 3);
      assert.equal(top.length + more.length, dishes.length);
    }
});

test("known totals, worked out by hand from the guides", () => {
  const get = (id) => totals(dishes.find((d) => d.id === id));
  assert.deepEqual(get("cava-lentil-vegetable"), { calories: 535, saturatedFat: 2.5, sodium: 1455, fiber: 26, protein: 27 });
  assert.deepEqual(get("chipotle-sofritas-double-beans"), { calories: 450, saturatedFat: 1.5, sodium: 1390, fiber: 20, protein: 25 });
  assert.deepEqual(get("just-salad-vegan-chipotle-wrap"), { calories: 605, saturatedFat: 5, sodium: 1110, fiber: 42, protein: 28 });
});

test("estimator: ranges are valid, repeatable and move the right way", async () => {
  const { estimate, nextQuestions, nutrientIds, recipes } = await import("../data/estimator.ts");
  for (const r of Object.keys(recipes)) {
    const e = estimate(r);
    assert.deepEqual(e, estimate(r), `${r} should repeat exactly`);
    for (const k of nutrientIds)
      assert.ok(e[k].low >= 0 && e[k].low < e[k].high && e[k].middle >= e[k].low && e[k].middle <= e[k].high, `${r} ${k}`);
    assert.ok(estimate(r, { size: "large" }).protein.low > estimate(r, { size: "small" }).protein.high * 0.9, r);
    assert.ok(estimate(r, { fatType: "ghee" }).saturatedFat.middle > 2 * estimate(r, { fatType: "oil" }).saturatedFat.middle, r);
    assert.ok(estimate(r, { salt: "heavy" }).sodium.middle > estimate(r, { salt: "light" }).sodium.middle, r);
    assert.equal(nextQuestions(r, {}, "saturatedFat")[0].id, "fatType", r);
    assert.equal(nextQuestions(r, {}, "protein")[0].id, "size", r);
  }
});

test("no estimated dish is in the live lunch list", () => {
  assert.doesNotMatch(JSON.stringify([dishes, restaurants]), /estimat/i);
});
