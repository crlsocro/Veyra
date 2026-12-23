import type { Entry, Macros } from "../../types/entry";
export const nutrients = [
  { key: "protein", name: "Protein", factor: 4 },
  { key: "fat", name: "Fett", factor: 9 },
  { key: "carbs", name: "Karbohydrater", factor: 4 },
] as const;
export function calories(grams: Macros) {
  return (
    Math.round(
      nutrients.reduce(
        (total, { key, factor }) =>
          total + Math.round(grams[key] * 100) * factor,
        0,
      ),
    ) / 100
  );
}
export function dailyMacros(meals: Entry[]) {
  const grams: Macros = { protein: 0, fat: 0, carbs: 0 };
  let other = 0;
  for (const meal of meals) {
    if (!meal.macros) {
      other += meal.value;
      continue;
    }
    for (const { key } of nutrients) grams[key] += meal.macros[key];
  }
  return { grams, other };
}
export function bmi(kg: number, cm: number) {
  if (!(kg > 0 && cm > 0 && Number.isFinite(kg) && Number.isFinite(cm)))
    return null;
  return Math.round((10 * kg) / (cm / 100) ** 2) / 10;
}
