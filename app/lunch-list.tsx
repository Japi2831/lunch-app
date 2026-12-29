"use client";

import { useEffect, useState } from "react";
import { areas, restaurants } from "@/data/dishes";
import type { AreaId, Dish } from "@/data/dishes";
import { rank, sorts, totals } from "@/data/picks";
import type { SortId } from "@/data/picks";

// Remembers the last choice on this phone only. Nothing is sent anywhere.
function useRemembered<T extends string>(key: string, allowed: T[], first: T) {
  const [value, setValue] = useState<T>(first);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key) as T | null;
      if (saved && allowed.includes(saved)) setValue(saved);
    } catch {}
    // Only read once, when the page opens.
  }, []);
  const choose = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, next);
    } catch {}
  };
  return [value, choose] as const;
}

function Choices<T extends string>(props: {
  label: string;
  options: { id: T; name: string }[];
  value: T;
  onChoose: (id: T) => void;
}) {
  return (
    <div className="choices" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === props.value}
          onClick={() => props.onChoose(o.id)}
        >
          {o.name}
        </button>
      ))}
    </div>
  );
}

function allergenText(allergens: string[] | null) {
  if (allergens === null) return "Allergens aren't listed for this dish. Ask the restaurant.";
  if (allergens.length === 0)
    return "The guide lists no allergens for these ingredients, but they can still be present.";
  return `Contains ${allergens.join(", ")}.`;
}

function Card({ dish, area }: { dish: Dish; area: AreaId }) {
  const restaurant = restaurants[dish.restaurant];
  const place = restaurant.locations[area];
  const t = totals(dish);
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${restaurant.name} ${place.address}, New York, NY`,
  )}`;
  return (
    <li className="card">
      <h3 className="dish">{dish.name}</h3>
      <p className="restaurant">
        {restaurant.name}, <a href={map}>{place.address}</a>
      </p>
      <p className="walk">About {place.walkMinutes} min walk</p>
      <dl className="facts">
        <div>
          <dt>Protein</dt>
          <dd>{t.protein} g</dd>
        </div>
        <div>
          <dt>Sat. fat</dt>
          <dd>{t.saturatedFat} g</dd>
        </div>
        <div>
          <dt>Calories</dt>
          <dd>{t.calories}</dd>
        </div>
      </dl>
      <p className="order">
        <strong>How to order:</strong> {dish.howToOrder}
      </p>
      <details>
        <summary>Allergens and source</summary>
        <p>{allergenText(dish.allergens)} Always confirm allergies with the restaurant.</p>
        <p>
          Fiber {t.fiber} g, sodium {t.sodium.toLocaleString("en-US")} mg.
        </p>
        <p>{dish.dietProof}</p>
        <p>
          {dish.parts.length > 1
            ? "Total added up from the published portions in "
            : "Numbers from "}
          <a href={restaurant.source.url}>{restaurant.source.label}</a>, checked{" "}
          {restaurant.source.checkedOn}.
        </p>
      </details>
    </li>
  );
}

export function LunchList() {
  const [area, setArea] = useRemembered<AreaId>("area", areas.map((a) => a.id), "penn");
  const [sort, setSort] = useRemembered<SortId>("sort", sorts.map((s) => s.id), "protein");
  const { top, more } = rank(area, sort);
  const start = areas.find((a) => a.id === area)!.startPoint;

  return (
    <>
      <Choices label="Where are you?" options={areas} value={area} onChoose={setArea} />
      <Choices label="What matters most?" options={sorts} value={sort} onChoose={setSort} />

      <h2 className="section">Top 3 picks</h2>
      <ul className="cards">
        {top.map((d) => (
          <Card key={d.id} dish={d} area={area} />
        ))}
      </ul>

      <h2 className="section">More nearby</h2>
      <ul className="cards">
        {more.map((d) => (
          <Card key={d.id} dish={d} area={area} />
        ))}
      </ul>

      <p className="footnote">
        All dishes are vegetarian with no dairy ingredients, according to each
        restaurant. Kitchens share equipment and portions vary, so always
        confirm allergies with the restaurant. Walk times are estimates from{" "}
        {start}. This is a lunch guide, not medical advice.
      </p>
    </>
  );
}
