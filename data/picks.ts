import { dishes, restaurants } from "./dishes.ts";
import type { AreaId, Dish, Nutrition } from "./dishes.ts";

export function totals(dish: Dish): Nutrition {
  return dish.parts.reduce<Nutrition>(
    (sum, { nutrition }) => ({
      calories: sum.calories + nutrition.calories,
      saturatedFat: sum.saturatedFat + nutrition.saturatedFat,
      sodium: sum.sodium + nutrition.sodium,
      fiber: sum.fiber + nutrition.fiber,
      protein: sum.protein + nutrition.protein,
    }),
    { calories: 0, saturatedFat: 0, sodium: 0, fiber: 0, protein: 0 },
  );
}

export type SortId = "protein" | "saturatedFat" | "calories";

export const sorts: { id: SortId; name: string }[] = [
  { id: "protein", name: "Most protein" },
  { id: "saturatedFat", name: "Least saturated fat" },
  { id: "calories", name: "Fewest calories" },
];

export function rank(area: AreaId, sort: SortId): { top: Dish[]; more: Dish[] } {
  const walk = (d: Dish) => restaurants[d.restaurant].locations[area].walkMinutes;
  const ranked = [...dishes].sort((a, b) => {
    const x = totals(a);
    const y = totals(b);
    const main = sort === "protein" ? y.protein - x.protein : x[sort] - y[sort];
    // Ties: less saturated fat, then more protein, then the shorter walk.
    return (
      main ||
      x.saturatedFat - y.saturatedFat ||
      y.protein - x.protein ||
      walk(a) - walk(b)
    );
  });

  // The top three always come from three different restaurants.
  const top: Dish[] = [];
  for (const dish of ranked) {
    if (top.length === 3) break;
    if (!top.some((d) => d.restaurant === dish.restaurant)) top.push(dish);
  }
  return { top, more: ranked.filter((d) => !top.includes(d)) };
}
