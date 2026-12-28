export type Lunch = {
  dish: string;
  restaurant: string;
  walkMinutes: number;
};

// Made-up placeholder data. These are not real restaurants.
export const sampleLunches: Lunch[] = [
  { dish: "Chicken rice bowl", restaurant: "Sample Kitchen", walkMinutes: 4 },
  { dish: "Tomato soup and grilled cheese", restaurant: "Example Café", walkMinutes: 7 },
  { dish: "Falafel wrap", restaurant: "Placeholder Deli", walkMinutes: 11 },
];
