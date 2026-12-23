import type { Entry } from "../../types/entry";
import { pad } from "../../utils/dates";
export function formatPace(minutes: number, km: number) {
  if (!(minutes > 0 && km > 0)) return "–";
  const seconds = Math.round((minutes * 60) / km);
  return Math.floor(seconds / 60) + ":" + pad(seconds % 60);
}
export function runningStats(entries: Entry[]) {
  let km = 0,
    minutes = 0,
    count = 0;
  for (const run of entries) {
    if (
      run.m !== 1 ||
      run.type !== "Løping" ||
      !run.km ||
      run.km <= 0 ||
      run.value <= 0
    )
      continue;
    km += run.km;
    minutes += run.value;
    count++;
  }
  return { count, km, minutes, pace: formatPace(minutes, km) };
}
