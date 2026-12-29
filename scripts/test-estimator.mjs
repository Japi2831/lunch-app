// Compares the Estimator with published numbers it was not built from.
// Run with: node scripts/test-estimator.mjs
// Predictions were committed before these numbers were looked up.
import { estimate, recipes } from "../data/estimator.ts";

const published = [
  {
    recipe: "chanaMasala",
    what: "Channa masala entree, rice not included (portion weight not given)",
    source: "https://www.myfooddiary.com/foods/7351764/channa-masala",
    values: { calories: 720, protein: 24, saturatedFat: 8, fiber: 24, sodium: 1840 },
  },
  {
    recipe: "chanaSaag",
    what: "Chana saag, 490 g, rice not included",
    source: "https://www.myfooddiary.com/foods/7521480/chana-saag",
    values: { calories: 402, protein: 18.8, saturatedFat: 2.6, fiber: 16.2, sodium: 1156 },
  },
];

let inside = 0;
let total = 0;
for (const p of published) {
  const e = estimate(recipes[p.recipe]);
  console.log(`\n${p.what}`);
  for (const [key, value] of Object.entries(p.values)) {
    const ok = value >= e[key].low && value <= e[key].high;
    inside += ok;
    total++;
    console.log(`  ${ok ? "inside " : "OUTSIDE"} ${key}: published ${value}, predicted ${e[key].low} to ${e[key].high}`);
  }
}
console.log(`\n${inside} of ${total} inside the range. The pass mark is 75%, on many more dishes than this.`);
