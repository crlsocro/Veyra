import { isWorkday } from "./holidays";
import { Entry } from "../../types/entry";
import { shift } from "../../utils/dates";
import { sum } from "../../utils/entries";
export function totals(
  rows: Entry[],
  start: string,
  end: string,
  hours: number,
) {
  let target = 0;
  for (let d = start; d <= end; d = shift(d, 1))
    if (isWorkday(d)) target += Math.round(hours * 60);
  const actual = sum(
    rows.filter((r) => r.m === 3 && r.d >= start && r.d <= end),
  );
  return { actual, target, diff: actual - target };
}
