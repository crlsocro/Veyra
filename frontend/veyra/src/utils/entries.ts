import { Entry } from "../types/entry";
import { month, monday, num, duration } from "./dates";
export const sum = (a: Entry[], type?: string) =>
  a.reduce((s, r) => s + (!type || type === r.type ? r.value : 0), 0);
export const unit = ["", "min", "kcal", "min", "kr"];
export const label = (r: Entry) =>
  r.m === 3
    ? duration(r.value)
    : (r.km ? num(r.km) + " km · " : "") + num(r.value) + " " + unit[r.m];

export function entriesForPeriod(
  rows: Entry[],
  selectedDate: string,
  moduleId: number,
) {
  return rows.filter((row) => {
    if (row.m !== moduleId) return false;
    if (moduleId === 1) return monday(row.d) === monday(selectedDate);
    if (moduleId === 4) return month(row.d) === month(selectedDate);
    return row.d === selectedDate;
  });
}
