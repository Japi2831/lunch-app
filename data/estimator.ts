// Experimental. Estimates nutrition ranges for curries with no published numbers.
//
// Each unknown (size, oil, type of fat, salt, amount of the main ingredient) is
// a question the user can answer or leave as "Not sure". The model tries
// thousands of versions of the dish that fit the answers, then keeps the
// middle 80%. "Not sure" mixes every option, so fewer answers mean wider ranges.
//
// The levels and chances below are our own assumptions, not measurements.
// Same answers always give the same result, because the random start is fixed.

type Spread = readonly [low: number, likely: number, high: number];
type Food = { calories: number; protein: number; carbs: number; fat: number; saturatedFat: number; fiber: number };

// Per 100 g, cooked. USDA FoodData Central values, rounded.
const foods = {
  chickpeas: { calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6, saturatedFat: 0.27, fiber: 7.6 },
  kidneyBeans: { calories: 127, protein: 8.7, carbs: 22.8, fat: 0.5, saturatedFat: 0.07, fiber: 6.4 },
  lentils: { calories: 116, protein: 9.0, carbs: 20.1, fat: 0.4, saturatedFat: 0.05, fiber: 7.9 },
  // Tofu and gravy vary by recipe, so these two are our own typical values.
  firmTofu: { calories: 110, protein: 12.5, carbs: 2.5, fat: 6.5, saturatedFat: 0.9, fiber: 1.5 },
  spinach: { calories: 23, protein: 3.0, carbs: 3.8, fat: 0.3, saturatedFat: 0.04, fiber: 2.4 },
  gravy: { calories: 40, protein: 1.2, carbs: 8.5, fat: 0.3, saturatedFat: 0.03, fiber: 1.6 },
} satisfies Record<string, Food>;

type FoodId = keyof typeof foods;
type Option = { id: string; name: string; chance: number; spread: Spread };

export const questions = {
  size: {
    ask: "How big is the portion?",
    note: "Curry only, no rice or bread",
    options: [
      { id: "small", name: "Small (about 8 to 12 oz)", chance: 0.25, spread: [230, 285, 340] },
      { id: "medium", name: "Medium (about 12 to 16 oz)", chance: 0.5, spread: [340, 400, 455] },
      { id: "large", name: "Large (about 16 to 22 oz)", chance: 0.25, spread: [455, 530, 625] },
    ],
  },
  oil: {
    ask: "How oily is it?",
    note: "Oil pooling on top means a lot",
    options: [
      { id: "light", name: "Light", chance: 0.25, spread: [1, 2.5, 4] },
      { id: "usual", name: "Usual", chance: 0.5, spread: [3.5, 5, 7] },
      { id: "heavy", name: "Heavy", chance: 0.25, spread: [6.5, 8.5, 12] },
    ],
  },
  fatType: {
    ask: "What is it cooked in?",
    note: "Ask the restaurant",
    options: [
      { id: "oil", name: "Vegetable oil", chance: 0.7, spread: [0.07, 0.12, 0.18] },
      { id: "ghee", name: "Butter or ghee", chance: 0.3, spread: [0.48, 0.58, 0.64] },
    ],
  },
  salt: {
    ask: "How salty is it?",
    note: "",
    options: [
      { id: "light", name: "Mild", chance: 0.25, spread: [150, 220, 290] },
      { id: "usual", name: "Usual", chance: 0.5, spread: [260, 340, 430] },
      { id: "heavy", name: "Salty", chance: 0.25, spread: [400, 500, 650] },
    ],
  },
  main: {
    ask: "How much of the main ingredient?",
    note: "Beans, lentils or tofu compared with sauce",
    options: [
      { id: "little", name: "Mostly sauce", chance: 0.25, spread: [0.6, 0.75, 0.88] },
      { id: "usual", name: "Usual", chance: 0.5, spread: [0.85, 1, 1.15] },
      { id: "lots", name: "Packed", chance: 0.25, spread: [1.12, 1.25, 1.45] },
    ],
  },
} satisfies Record<string, { ask: string; note: string; options: Option[] }>;

export type QuestionId = keyof typeof questions;
export type Answers = Partial<Record<QuestionId, string>>; // missing = "Not sure"
export const questionIds = Object.keys(questions) as QuestionId[];

// Shares of the total weight. The rest is oil and onion-tomato gravy.
type Recipe = { name: string; main: FoodId; mainShare: number; other?: { food: FoodId; share: number } };
export const recipes = {
  chanaMasala: { name: "Chana masala", main: "chickpeas", mainShare: 0.45 },
  rajma: { name: "Rajma", main: "kidneyBeans", mainShare: 0.45 },
  daalTadka: { name: "Daal tadka", main: "lentils", mainShare: 0.55 },
  tofuSaag: { name: "Tofu saag", main: "firmTofu", mainShare: 0.3, other: { food: "spinach", share: 0.42 } },
  chanaSaag: { name: "Chana saag", main: "chickpeas", mainShare: 0.33, other: { food: "spinach", share: 0.38 } },
} satisfies Record<string, Recipe>;
export type RecipeId = keyof typeof recipes;

export const nutrients = {
  calories: { name: "Calories", unit: "", step: 10 },
  protein: { name: "Protein", unit: " g", step: 1 },
  carbs: { name: "Carbs", unit: " g", step: 1 },
  fat: { name: "Fat", unit: " g", step: 1 },
  saturatedFat: { name: "Saturated fat", unit: " g", step: 0.5 },
  fiber: { name: "Fiber", unit: " g", step: 1 },
  sodium: { name: "Sodium", unit: " mg", step: 50 },
} as const;
export type NutrientId = keyof typeof nutrients;
export const nutrientIds = Object.keys(nutrients) as NutrientId[];

export type Range = { low: number; middle: number; high: number };
export type Estimate = Record<NutrientId, Range>;

function randomFrom(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function draw([low, likely, high]: Spread, u: number) {
  const cut = (likely - low) / (high - low);
  return u < cut
    ? low + Math.sqrt(u * (high - low) * (likely - low))
    : high - Math.sqrt((1 - u) * (high - low) * (high - likely));
}

function answer(id: QuestionId, answers: Answers, u1: number, u2: number) {
  const options: Option[] = questions[id].options;
  let chosen = options.find((o) => o.id === answers[id]);
  if (!chosen) {
    let left = u1;
    chosen = options.find((o) => (left -= o.chance) < 0) ?? options[options.length - 1];
  }
  return draw(chosen.spread, u2);
}

// `grams` replaces the size question when the food has been weighed.
function simulate(recipeId: RecipeId, answers: Answers, runs: number, grams?: number) {
  const recipe: Recipe = recipes[recipeId];
  const random = randomFrom(1);
  const out = Object.fromEntries(
    nutrientIds.map((k) => [k, new Float64Array(runs)]),
  ) as Record<NutrientId, Float64Array>;
  for (let i = 0; i < runs; i++) {
    const v = {} as Record<QuestionId, number>;
    for (const id of questionIds) v[id] = answer(id, answers, random(), random());
    const total = grams ?? v.size;
    const oil = (v.oil * total) / 100;
    const main = recipe.mainShare * v.main * total;
    const other = (recipe.other?.share ?? 0) * total;
    const gravy = Math.max(0, total - oil - main - other);
    const sum = (key: keyof Food) =>
      (foods[recipe.main][key] * main +
        (recipe.other ? foods[recipe.other.food][key] * other : 0) +
        foods.gravy[key] * gravy) / 100;
    out.calories[i] = sum("calories") + oil * 8.84;
    out.protein[i] = sum("protein");
    out.carbs[i] = sum("carbs");
    out.fat[i] = sum("fat") + oil;
    out.saturatedFat[i] = sum("saturatedFat") + oil * v.fatType;
    out.fiber[i] = sum("fiber");
    out.sodium[i] = (v.salt * total) / 100;
  }
  for (const k of nutrientIds) out[k].sort();
  return out;
}

export function estimate(recipe: RecipeId, answers: Answers = {}, grams?: number, runs = 8000): Estimate {
  const out = simulate(recipe, answers, runs, grams);
  return Object.fromEntries(
    nutrientIds.map((k) => {
      const { step } = nutrients[k];
      const at = (p: number) => out[k][Math.floor(runs * p)];
      // Round outward, so rounding never makes us look more certain.
      return [k, {
        low: Math.floor(at(0.1) / step) * step,
        middle: Math.round(at(0.5) / step) * step,
        high: Math.ceil(at(0.9) / step) * step,
      }];
    }),
  ) as Estimate;
}

// How much each unanswered question would narrow one nutrient's range, on
// average, if it were answered. Biggest first.
export function nextQuestions(recipe: RecipeId, answers: Answers, nutrient: NutrientId, runs = 2500) {
  const width = (a: Answers) => {
    const v = simulate(recipe, a, runs)[nutrient];
    return v[Math.floor(runs * 0.9)] - v[Math.floor(runs * 0.1)];
  };
  const now = width(answers);
  return questionIds
    .filter((id) => !answers[id])
    .map((id) => {
      const options: Option[] = questions[id].options;
      const after = options.reduce((s, o) => s + o.chance * width({ ...answers, [id]: o.id }), 0);
      return { id, narrows: Math.max(0, 1 - after / now) };
    })
    .sort((a, b) => b.narrows - a.narrows);
}
