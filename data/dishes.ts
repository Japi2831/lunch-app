// Real lunches near Penn Station and Bryant Park.
//
// Every number here is copied from the restaurant's own nutrition guide.
// Rules for adding a dish:
// - It must be vegetarian and contain no dairy, and `dietProof` must say how
//   the restaurant's own guide shows that. If you can't tell, leave it out.
// - List each published part in `parts`. The app adds them up.
// - Never fill in a missing number with a guess.
// Run `npm run check` after any change.

export type AreaId = "penn" | "bryant";

export const areas: { id: AreaId; name: string; startPoint: string }[] = [
  { id: "penn", name: "Penn Station", startPoint: "8th Ave and W 34th St" },
  { id: "bryant", name: "Bryant Park", startPoint: "6th Ave and W 42nd St" },
];

export type Nutrition = {
  calories: number;
  saturatedFat: number; // grams
  sodium: number; // milligrams
  fiber: number; // grams
  protein: number; // grams
};

export type Location = {
  address: string;
  walkMinutes: number; // our estimate, counted in blocks from the start point
};

export type Restaurant = {
  name: string;
  locations: Record<AreaId, Location>;
  source: { label: string; url: string; checkedOn: string };
};

export const restaurants = {
  chipotle: {
    name: "Chipotle",
    locations: {
      penn: { address: "304 W 34th St", walkMinutes: 1 },
      bryant: { address: "9 W 42nd St", walkMinutes: 3 },
    },
    source: {
      label: "Chipotle US Nutrition Facts, March 2025",
      url: "https://www.chipotle.com/content/dam/chipotle/menu/nutrition/US-Nutrition-Facts-Paper-Menu-3-2025.pdf",
      checkedOn: "2026-12-28",
    },
  },
  justSalad: {
    name: "Just Salad",
    locations: {
      penn: { address: "334 W 34th St", walkMinutes: 2 },
      bryant: { address: "1412 Broadway", walkMinutes: 5 },
    },
    source: {
      label: "Just Salad Nutrition Guide (no date given)",
      url: "https://justsalad.com/allergens",
      checkedOn: "2026-12-28",
    },
  },
  sweetgreen: {
    name: "sweetgreen",
    locations: {
      penn: { address: "7 Penn Plaza", walkMinutes: 7 },
      bryant: { address: "1114 6th Ave", walkMinutes: 1 },
    },
    source: {
      label: "sweetgreen nutrition by location",
      url: "https://www.sweetgreen.com/nutrition/penn-plaza",
      checkedOn: "2026-12-28",
    },
  },
  cava: {
    name: "CAVA",
    locations: {
      penn: { address: "1385 Broadway", walkMinutes: 9 },
      bryant: { address: "11 W 42nd St", walkMinutes: 3 },
    },
    source: {
      label: "CAVA Nutrition and Allergen Guide (0326)",
      url: "https://assets.ctfassets.net/kugm9fp9ib18/7KrOGNUFZjBddOWezWLWwm/a20b10d71b9b0496f96b8e38bd8e0211/CAVA-REC-GID-0326-AllergReg.pdf",
      checkedOn: "2026-12-28",
    },
  },
  dig: {
    name: "DIG",
    locations: {
      penn: { address: "1407 Broadway", walkMinutes: 10 },
      bryant: { address: "1407 Broadway", walkMinutes: 5 },
    },
    source: {
      label: "DIG Nutrition, updated Nov 26, 2026",
      url: "https://storyblok.pleinaircdn.com/f/274373/ca20df3fc4/dig-nutrition-fall-2026.pdf",
      checkedOn: "2026-12-28",
    },
  },
} satisfies Record<string, Restaurant>;

export type RestaurantId = keyof typeof restaurants;

export type Dish = {
  id: string;
  restaurant: RestaurantId;
  name: string;
  howToOrder: string;
  parts: { name: string; nutrition: Nutrition }[];
  // Allergens the guide lists. null means the guide doesn't list them by dish.
  allergens: string[] | null;
  dietProof: string;
};

// Order: calories, saturated fat (g), sodium (mg), fiber (g), protein (g).
const n = (
  calories: number,
  saturatedFat: number,
  sodium: number,
  fiber: number,
  protein: number,
): Nutrition => ({ calories, saturatedFat, sodium, fiber, protein });

// Chipotle portions
const sofritas = { name: "Sofritas", nutrition: n(150, 1.5, 560, 3, 8) };
const blackBeans = { name: "Black beans", nutrition: n(130, 0, 210, 7, 8) };
const pintoBeans = { name: "Pinto beans", nutrition: n(130, 0, 210, 8, 8) };
const brownRice = { name: "Brown rice", nutrition: n(210, 0, 190, 2, 4) };
const fajitaVeg = { name: "Fajita vegetables", nutrition: n(20, 0, 150, 1, 1) };
const greenSalsa = { name: "Green-chili salsa", nutrition: n(15, 0, 260, 0, 0) };
const guacamole = { name: "Guacamole", nutrition: n(230, 3.5, 370, 6, 2) };
const romaine = { name: "Romaine lettuce", nutrition: n(5, 0, 0, 1, 0) };

// CAVA portions
const lentils = { name: "Black lentils", nutrition: n(270, 1, 520, 15, 18) };
const roastedVeg = { name: "Roasted vegetables", nutrition: n(100, 0.5, 600, 5, 3) };
const falafel = { name: "Falafel", nutrition: n(350, 2, 810, 5, 6) };
const hummus = { name: "Hummus", nutrition: n(50, 0, 90, 2, 2) };
const redPepperHummus = { name: "Red pepper hummus", nutrition: n(40, 0, 105, 2, 2) };
const tomatoCucumber = { name: "Tomato and cucumber", nutrition: n(5, 0, 0, 0, 0) };
const tahini = { name: "Lemon herb tahini", nutrition: n(70, 1, 140, 2, 2) };

// Just Salad dish numbers leave out the dressing, so it is added here.
const freshLime = { name: "Fresh lime", nutrition: n(5, 0, 0, 0, 0) };
const balsamicVinegar = { name: "Balsamic vinegar", nutrition: n(25, 0, 5, 0, 0) };

const chipotleProof =
  "Chipotle's allergen page lists these ingredients as vegan with no dairy.";
const cavaProof = "CAVA's guide marks every ingredient in this order vegan.";
const justSaladProof = "Just Salad's guide marks this dish and dressing vegan.";
const digProof = "DIG names this dish vegan.";

export const dishes: Dish[] = [
  {
    id: "chipotle-sofritas-double-beans",
    restaurant: "chipotle",
    name: "Sofritas bowl with double beans",
    howToOrder:
      "Bowl, no rice. Sofritas, a full scoop each of black and pinto beans, fajita vegetables, green-chili salsa, lettuce. No cheese, sour cream, queso or vinaigrette.",
    parts: [sofritas, blackBeans, pintoBeans, fajitaVeg, greenSalsa, romaine],
    allergens: ["soy", "sulphites"],
    dietProof: chipotleProof,
  },
  {
    id: "chipotle-sofritas-rice",
    restaurant: "chipotle",
    name: "Sofritas bowl with brown rice",
    howToOrder:
      "Bowl with brown rice, sofritas, black beans, fajita vegetables, green-chili salsa, lettuce. No cheese, sour cream, queso or vinaigrette.",
    parts: [sofritas, brownRice, blackBeans, fajitaVeg, greenSalsa, romaine],
    allergens: ["soy", "sulphites"],
    dietProof: chipotleProof,
  },
  {
    id: "chipotle-veggie-guacamole",
    restaurant: "chipotle",
    name: "Veggie bowl with guacamole",
    howToOrder:
      "Bowl with brown rice, black beans, fajita vegetables, guacamole, green-chili salsa, lettuce. No cheese, sour cream, queso or vinaigrette.",
    parts: [brownRice, blackBeans, fajitaVeg, guacamole, greenSalsa, romaine],
    allergens: [],
    dietProof: chipotleProof,
  },
  {
    id: "just-salad-vegan-chipotle-wrap",
    restaurant: "justSalad",
    name: "Vegan Chipotle wrap",
    howToOrder: "Ask for fresh lime in place of the usual dressing.",
    parts: [{ name: "Wrap", nutrition: n(600, 5, 1110, 42, 28) }, freshLime],
    allergens: ["wheat", "soy"],
    dietProof: justSaladProof,
  },
  {
    id: "just-salad-southwest-crunch",
    restaurant: "justSalad",
    name: "Southwest Crunch salad",
    howToOrder: "Ask for fresh lime in place of the usual dressing.",
    parts: [{ name: "Salad", nutrition: n(500, 4, 570, 13, 22) }, freshLime],
    allergens: ["wheat", "soy"],
    dietProof: justSaladProof,
  },
  {
    id: "just-salad-edamame-crunch",
    restaurant: "justSalad",
    name: "Edamame Crunch warm bowl",
    howToOrder: "Ask for fresh lime in place of the usual dressing.",
    parts: [{ name: "Bowl", nutrition: n(510, 3, 740, 11, 21) }, freshLime],
    allergens: ["wheat", "soy", "sesame"],
    dietProof: justSaladProof,
  },
  {
    id: "just-salad-tokyo-supergreens-tofu",
    restaurant: "justSalad",
    name: "Tokyo Supergreens salad with tofu",
    howToOrder:
      "Choose tofu, not chicken. Ask for balsamic vinegar in place of the usual dressing.",
    parts: [{ name: "Salad", nutrition: n(320, 2, 340, 13, 18) }, balsamicVinegar],
    allergens: ["soy", "sesame"],
    dietProof: justSaladProof,
  },
  {
    id: "sweetgreen-shroomami",
    restaurant: "sweetgreen",
    name: "Shroomami bowl",
    howToOrder: "Order it as it comes, with roasted tofu.",
    parts: [{ name: "Bowl", nutrition: n(665, 5, 1250, 11, 20) }],
    allergens: ["tree nuts", "soy", "sesame"],
    dietProof:
      "sweetgreen's ingredient list has no meat or fish, and its allergen list has no dairy or eggs.",
  },
  {
    id: "cava-lentil-vegetable",
    restaurant: "cava",
    name: "Lentil and roasted vegetable bowl",
    howToOrder:
      "All black lentils as the base. Roasted vegetables, hummus, red pepper hummus, tomato and cucumber, lemon herb tahini. No feta or tzatziki.",
    parts: [lentils, roastedVeg, hummus, redPepperHummus, tomatoCucumber, tahini],
    allergens: ["sesame"],
    dietProof: cavaProof,
  },
  {
    id: "cava-lentil-falafel",
    restaurant: "cava",
    name: "Lentil and falafel bowl",
    howToOrder:
      "All black lentils as the base. Falafel, hummus, tomato and cucumber, lemon herb tahini. No feta or tzatziki.",
    parts: [lentils, falafel, hummus, tomatoCucumber, tahini],
    allergens: ["wheat", "sesame"],
    dietProof: cavaProof,
  },
  {
    id: "dig-vegan-favorites",
    restaurant: "dig",
    name: "Vegan Favorites Plate",
    howToOrder: "Order it as it comes.",
    parts: [{ name: "Plate", nutrition: n(570, 3, 1670, 11, 23) }],
    allergens: null,
    dietProof: digProof,
  },
  {
    id: "dig-vegan-classic",
    restaurant: "dig",
    name: "Vegan Dig Classic",
    howToOrder: "Order it as it comes.",
    parts: [{ name: "Bowl", nutrition: n(860, 5, 1980, 16, 23) }],
    allergens: null,
    dietProof: digProof,
  },
];
