import { it, expect } from "vitest";
import { combined, targets } from "../src/features/training/muscles";
import { nextWorkout } from "../src/features/training/progression";
import { anteriorData, posteriorData } from "../src/features/training/anatomy";
const exercise = (name: string) => ({ name, sets: [{ reps: 8, kg: 50 }] });
it("maps squats in both languages and both views", () => {
  const squat = targets(exercise("Knebøy"));
  expect(targets(exercise("Barbell back squats"))).toEqual(squat);
  expect(squat.primary).toEqual(["quads", "glutes"]);
  expect(anteriorData.some((p) => p.muscle === "quads")).toBe(true);
  expect(posteriorData.some((p) => p.muscle === "glutes")).toBe(true);
  expect(targets(exercise("Leg curl")).primary).toEqual(["hamstrings"]);
});
it("gives main groups priority and ignores unknown names", () => {
  const groups = combined([
    exercise("Knebøy"),
    exercise("Planke"),
    exercise("Knebøy"),
  ]);
  expect(groups.primary).toEqual(["quads", "glutes", "core"]);
  expect(groups.secondary).not.toContain("core");
  expect(targets(exercise("Custom"))).toEqual({ primary: [], secondary: [] });
});
it("persists manual muscle selections across repeats", () => {
  const muscles = targets(exercise("Tåhev"));
  const copy = nextWorkout([{ ...exercise("Custom"), muscles }], 2.5);
  expect(targets(copy[0])).toEqual(muscles);
  expect(copy[0].muscles).not.toBe(muscles);
});
