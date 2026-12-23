import { it, expect } from "vitest";
import {
  bmi,
  dailyMacros,
  calories,
} from "../src/features/nutrition/calculations";
it("keeps calorie-only meals separate from known macro totals", () => {
  const meal = {
    m: 2,
    d: "2026-12-23",
    id: "a",
    title: "A",
    t: "08:30",
    type: "Måltid",
    value: 125,
  };
  const macros = { protein: 10.1, carbs: 15.5, fat: 0 };
  const result = dailyMacros([
    meal,
    { ...meal, macros, value: 102.4 },
    { ...meal, macros, value: 102.4 },
  ]);
  expect(result.other).toBe(125);
  expect(calories(result.grams)).toBe(204.8);
});
it("converts cm to meters and handles empty measurements", () => {
  expect(bmi(75, 180)).toBe(23.1);
  expect(bmi(75, 0)).toBeNull();
  expect(bmi(0, 180)).toBeNull();
});
