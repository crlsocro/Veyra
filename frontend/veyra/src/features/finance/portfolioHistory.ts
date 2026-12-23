import { shift } from "../../utils/dates";

export type Holding = {
  id: string;
  name: string;
  kind: "Aksje" | "Fond";
  values: Record<string, number>;
};
export type Point = { date: string; value: number };
export function latest(holding: Holding, until: string): Point | undefined {
  const date = Object.keys(holding.values)
    .filter((d) => d <= until)
    .sort()
    .pop();
  return date ? { date, value: holding.values[date] } : undefined;
}

// A missing quote carries forward, while an explicit zero closes the position.
export function history(
  items: Holding[],
  until: string,
  days: number,
): Point[] {
  const changes = new Map<string, number>();
  for (const item of items) {
    let previous = 0;
    for (const date of Object.keys(item.values)
      .filter((d) => d <= until)
      .sort()) {
      const current = Math.round(item.values[date] * 100);
      changes.set(date, (changes.get(date) ?? 0) + current - previous);
      previous = current;
    }
  }
  let total = 0;
  const points = [...changes.keys()]
    .sort()
    .map((date) => ({ date, value: (total += changes.get(date)!) / 100 }));
  if (!days) return points;
  const start = shift(until, 1 - days);
  const before = points.filter((p) => p.date < start).pop();
  const range = points.filter((p) => p.date >= start);
  if (!range.length && before) return [before];
  if (before && range[0]?.date !== start)
    range.unshift({ date: start, value: before.value });
  return range;
}
export function updateDay(
  items: Holding[],
  date: string,
  updates: Record<string, number>,
) {
  return items.map((item) =>
    updates[item.id] === undefined
      ? item
      : { ...item, values: { ...item.values, [date]: updates[item.id] } },
  );
}
