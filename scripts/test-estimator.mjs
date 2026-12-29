// Tests the experimental Estimator against published labels.
// Run with: node scripts/test-estimator.mjs
//
// The model was committed (b085ee0) before these labels were looked up.
// The weight is known, and every cooking question is left at "Not sure".
// These are packaged products, not restaurant dishes, so this checks the
// cooking ranges only. It says nothing about restaurant portion sizes.
import { estimate, nutrientIds } from "../data/estimator.ts";

// calories, protein, carbs, fat, saturated fat, fiber, sodium
const labels = [
  ["chanaMasala", "Tasty Bite Channa Masala", 285, [350, 14, 48, 12, 1.5, 10, 770], "qualityfoods.com"],
  ["chanaMasala", "Trader Joe's Channa Masala", 142, [180, 6, 22, 9, 2, 7, 570], "openfoodfacts.org"],
  ["chanaMasala", "Truly Indian Bombay Chickpeas", 141.5, [110, 3, 12, 5, 0, 2, 550], "myfooddiary.com"],
  ["rajma", "Haldiram's Rajma Raseela", 150, [170, 6, 18, 8, 1, 2, 740], "amazon.com"],
  ["rajma", "Gits Rajma Masala", 100, [134, 4.7, 13, 6, 1.6, 4.7, 400], "bazaar-foods.co.uk"],
  ["rajma", "MTR Rajma Masala", 150, [143, 8, 21, 3, 1, 2, 748], "fatsecret.com"],
  ["daalTadka", "Trader Joe's Yellow Tadka Dal", 140, [130, 6, 17, 5, 2, 4, 400], "traderjoes.com"],
  ["daalTadka", "Kitchens of India Yellow Dal Tadka", 142, [180, 6, 17, 10, 2, 2, 660], "myfooddata.com"],
];

// The app rounds ranges outward, which makes them wider and easier to hit on
// these small packs. The strict score removes almost all of that rounding by
// estimating 1,000 times the weight and dividing back down.
const strictRange = (recipe, grams) => {
  const e = estimate(recipe, {}, grams * 1000);
  return Object.fromEntries(nutrientIds.map((k) => [k, { low: e[k].low / 1000, high: e[k].high / 1000 }]));
};

function run(title, rangeFor) {
  const score = Object.fromEntries(nutrientIds.map((k) => [k, { in: 0, above: 0, below: 0 }]));
  let inside = 0;
  console.log(`\n== ${title} ==`);
  for (const [recipe, name, grams, values, source] of labels) {
    const e = rangeFor(recipe, grams);
    const misses = [];
    nutrientIds.forEach((k, i) => {
      const v = values[i];
      if (v >= e[k].low && v <= e[k].high) {
        score[k].in++;
        inside++;
        return;
      }
      score[k][v < e[k].low ? "below" : "above"]++;
      misses.push(`${k} ${v}, predicted ${+e[k].low.toFixed(1)} to ${+e[k].high.toFixed(1)}`);
    });
    console.log(`${name} (${grams} g, ${source}): ${7 - misses.length} of 7`);
    if (misses.length) console.log("   missed " + misses.join("; "));
  }
  for (const k of nutrientIds)
    console.log(`  ${k}: ${score[k].in} of ${labels.length} inside, ${score[k].below} lower than predicted, ${score[k].above} higher`);
  const total = labels.length * nutrientIds.length;
  const share = inside / total;
  console.log(`${inside} of ${total} inside (${Math.round(100 * share)}%): ${share >= 0.75 ? "at or above" : "BELOW"} the 75% pass mark`);
}

run("As shown in the app (rounded)", (recipe, grams) => estimate(recipe, {}, grams));
run("Strict (no rounding help)", strictRange);
