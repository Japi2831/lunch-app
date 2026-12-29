// Estimates nutrition ranges for dishes with no published numbers.
//
// How it works: describe the dish as portions that vary from kitchen to
// kitchen, try thousands of combinations, and keep the middle 80%.
// The result is a range, never a single number.
// It uses a fixed starting point, so the same recipe always gives the same range.

export type Spread = [low: number, likely: number, high: number];

type Food = { calories: number; protein: number; saturatedFat: number; fiber: number };

// Per 100 g, cooked. Standard USDA FoodData Central values, rounded.
const foods = {
  chickpeas: { calories: 164, protein: 8.9, saturatedFat: 0.27, fiber: 7.6 },
  kidneyBeans: { calories: 127, protein: 8.7, saturatedFat: 0.07, fiber: 6.4 },
  lentils: { calories: 116, protein: 9.0, saturatedFat: 0.05, fiber: 7.9 },
  firmTofu: { calories: 110, protein: 12.5, saturatedFat: 0.9, fiber: 1.5 },
  spinach: { calories: 23, protein: 3.0, saturatedFat: 0.04, fiber: 2.4 },
  onionTomatoGravy: { calories: 40, protein: 1.2, saturatedFat: 0.03, fiber: 1.6 },
} satisfies Record<string, Food>;

export type FoodId = keyof typeof foods;

export type Recipe = {
  totalGrams: Spread; // the whole entree, without rice or bread
  shares: { food: FoodId; share: Spread }[]; // share of the total weight
  filler: FoodId; // whatever weight is left over
  oilGrams: Spread;
  oilSaturatedShare: Spread; // depends on the type of oil
  sodiumPer100g: Spread; // milligrams
};

export type Range = { low: number; high: number };
export type EstimateKey = "calories" | "protein" | "saturatedFat" | "fiber" | "sodium";
export type Estimate = Record<EstimateKey, Range>;

function randomFrom(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick([low, likely, high]: Spread, random: () => number) {
  const u = random();
  const cut = (likely - low) / (high - low);
  return u < cut
    ? low + Math.sqrt(u * (high - low) * (likely - low))
    : high - Math.sqrt((1 - u) * (high - low) * (high - likely));
}

// Round outward, so rounding never makes a range look more certain.
const steps: Record<EstimateKey, number> = {
  calories: 10,
  protein: 1,
  saturatedFat: 0.5,
  fiber: 1,
  sodium: 50,
};

export function estimate(recipe: Recipe, runs = 20000): Estimate {
  const random = randomFrom(1);
  const results: Record<EstimateKey, number[]> = {
    calories: [], protein: [], saturatedFat: [], fiber: [], sodium: [],
  };
  for (let i = 0; i < runs; i++) {
    const total = pick(recipe.totalGrams, random);
    const oil = pick(recipe.oilGrams, random);
    const amounts = recipe.shares.map(({ food, share }) => ({
      food: foods[food],
      grams: pick(share, random) * total,
    }));
    const used = oil + amounts.reduce((sum, a) => sum + a.grams, 0);
    amounts.push({ food: foods[recipe.filler], grams: Math.max(0, total - used) });
    const sum = (key: keyof Food) =>
      amounts.reduce((s, a) => s + (a.food[key] * a.grams) / 100, 0);
    results.calories.push(sum("calories") + oil * 8.84);
    results.protein.push(sum("protein"));
    results.saturatedFat.push(sum("saturatedFat") + oil * pick(recipe.oilSaturatedShare, random));
    results.fiber.push(sum("fiber"));
    results.sodium.push((pick(recipe.sodiumPer100g, random) * total) / 100);
  }
  const range = (key: EstimateKey): Range => {
    const sorted = results[key].sort((a, b) => a - b);
    const step = steps[key];
    return {
      low: Math.floor(sorted[Math.floor(runs * 0.1)] / step) * step,
      high: Math.ceil(sorted[Math.floor(runs * 0.9)] / step) * step,
    };
  };
  return {
    calories: range("calories"),
    protein: range("protein"),
    saturatedFat: range("saturatedFat"),
    fiber: range("fiber"),
    sodium: range("sodium"),
  };
}

// What a restaurant curry entree usually looks like.
const entree = {
  totalGrams: [320, 410, 500] as Spread,
  oilGrams: [10, 22, 42] as Spread,
  oilSaturatedShare: [0.07, 0.12, 0.25] as Spread,
  sodiumPer100g: [230, 350, 520] as Spread,
};

export const recipes = {
  chanaMasala: {
    ...entree,
    shares: [{ food: "chickpeas", share: [0.35, 0.48, 0.6] }],
    filler: "onionTomatoGravy",
  },
  rajma: {
    ...entree,
    shares: [{ food: "kidneyBeans", share: [0.35, 0.48, 0.6] }],
    filler: "onionTomatoGravy",
  },
  daalTadka: {
    ...entree,
    oilGrams: [6, 16, 34],
    shares: [{ food: "lentils", share: [0.4, 0.58, 0.75] }],
    filler: "onionTomatoGravy",
  },
  tofuSaag: {
    ...entree,
    shares: [
      { food: "firmTofu", share: [0.2, 0.3, 0.42] },
      { food: "spinach", share: [0.3, 0.42, 0.52] },
    ],
    filler: "onionTomatoGravy",
  },
  chanaSaag: {
    ...entree,
    shares: [
      { food: "chickpeas", share: [0.22, 0.32, 0.45] },
      { food: "spinach", share: [0.25, 0.38, 0.5] },
    ],
    filler: "onionTomatoGravy",
  },
} satisfies Record<string, Recipe>;

export type RecipeId = keyof typeof recipes;
