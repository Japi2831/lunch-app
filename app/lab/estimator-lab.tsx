"use client";

import { useMemo, useState } from "react";
import {
  estimate,
  nextQuestions,
  nutrientIds,
  nutrients,
  questionIds,
  questions,
  recipes,
} from "@/data/estimator";
import type { Answers, NutrientId, QuestionId, RecipeId } from "@/data/estimator";

const recipeIds = Object.keys(recipes) as RecipeId[];
const show = (id: NutrientId, value: number) =>
  `${value.toLocaleString("en-US")}${nutrients[id].unit}`;

export function EstimatorLab() {
  const [recipe, setRecipe] = useState<RecipeId>("chanaMasala");
  const [answers, setAnswers] = useState<Answers>({});
  const [focus, setFocus] = useState<NutrientId>("saturatedFat");

  const result = useMemo(() => estimate(recipe, answers), [recipe, answers]);
  // The widest range for this dish, so the bars visibly shrink as you answer.
  const widest = useMemo(() => estimate(recipe), [recipe]);
  const next = useMemo(
    () => nextQuestions(recipe, answers, focus)[0],
    [recipe, answers, focus],
  );

  const choose = (id: QuestionId, option?: string) =>
    setAnswers((now) => {
      const copy = { ...now };
      if (option) copy[id] = option;
      else delete copy[id];
      return copy;
    });

  return (
    <>
      <p className="lab-note">
        <strong>Experiment.</strong> These are estimates, not measurements. Don&apos;t
        use them for medical or allergy decisions. They cover the curry only, with
        no rice or bread.
      </p>

      <label className="lab-dish">
        Dish
        <select value={recipe} onChange={(e) => setRecipe(e.target.value as RecipeId)}>
          {recipeIds.map((id) => (
            <option key={id} value={id}>
              {recipes[id].name}
            </option>
          ))}
        </select>
      </label>

      <h2 className="section">Likely range</h2>
      <p className="lab-hint">
        The model aims for an 80% chance on each range, but hasn&apos;t passed its test
        yet. Tap a row to see what would narrow it.
      </p>
      <ul className="ranges">
        {nutrientIds.map((id) => {
          const { low, middle, high } = result[id];
          const top = Math.max(widest[id].high, high) * 1.1;
          const pct = (v: number) => `${(100 * v) / top}%`;
          return (
            <li key={id}>
              <button type="button" aria-pressed={focus === id} onClick={() => setFocus(id)}>
                <span className="range-name">
                  {nutrients[id].name}
                  {id === "fiber" && <em> (often too high in tests)</em>}
                </span>
                <span className="range-value">
                  {low.toLocaleString("en-US")} to {show(id, high)}
                </span>
                <span className="range-bar" aria-hidden="true">
                  <i style={{ left: pct(low), width: pct(high - low) }} />
                  <b style={{ left: pct(middle) }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="lab-next" aria-live="polite">
        {next && next.narrows >= 0.03 ? (
          <>
            <strong>To narrow {nutrients[focus].name.toLowerCase()}:</strong> answer
            &quot;{questions[next.id].ask}&quot; It would shrink the range by about{" "}
            {Math.round(next.narrows * 100)}% on average.
          </>
        ) : (
          <>
            None of the questions left would narrow{" "}
            {nutrients[focus].name.toLowerCase()} much.
          </>
        )}
      </p>

      {answers.fatType === "ghee" && (
        <p className="lab-warning" role="status">
          Butter and ghee are dairy. This version doesn&apos;t fit a dairy-free diet.
        </p>
      )}

      <h2 className="section">What do you know about it?</h2>
      {questionIds.map((id) => (
        <fieldset key={id} className="lab-question">
          <legend>{questions[id].ask}</legend>
          {questions[id].note && <p className="lab-hint">{questions[id].note}</p>}
          <div className="choices">
            <button type="button" aria-pressed={!answers[id]} onClick={() => choose(id)}>
              Not sure
            </button>
            {questions[id].options.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={answers[id] === o.id}
                onClick={() => choose(id, o.id)}
              >
                {o.name}
              </button>
            ))}
          </div>
        </fieldset>
      ))}

      <p className="footnote">
        How it works: the model makes 8,000 versions of the dish that fit your
        answers and keeps the middle 80%. The portion sizes, cooking levels and
        their chances are our own assumptions. We checked it on 8 packaged products of
        known weight. Without help from rounding, 38 of 56 label values (68%) fell
        inside the range. That misses our 75% pass mark, so real values will fall
        outside these ranges more often than the 80% suggests. It hasn&apos;t passed
        any test on restaurant dishes.
      </p>
    </>
  );
}
