import type { Entry, Exercise } from "../../types/entry";

export function nextWorkout(exercises: Exercise[], step: number): Exercise[] {
  return exercises.map(({ name, sets, muscles }) => ({
    muscles: muscles ? structuredClone(muscles) : undefined,
    name,
    sets: sets.map(({ kg, reps }) => ({
      reps,
      kg: kg === 0 ? 0 : Math.round((kg + step) * 100) / 100,
    })),
  }));
}

// Select the newest completed session per workout name. In a tie the last save wins.
export function routines(rows: Entry[], through: string) {
  const latest = new Map<string, Entry>();
  for (const row of rows) {
    if (
      row.m !== 1 ||
      row.type !== "Styrke" ||
      row.d > through ||
      !row.exercises?.length
    )
      continue;
    const key = row.title.trim().toLocaleLowerCase("nb-NO");
    const prev = latest.get(key);
    if (!prev || row.d + row.t >= prev.d + prev.t) latest.set(key, row);
  }
  return [...latest.values()].sort((a, b) =>
    (b.d + b.t).localeCompare(a.d + a.t),
  );
}
