import { Entry } from "../../types/entry";
import { types } from "../../config/modules";
import { date, time } from "../../utils/dates";
export function splitShift(clock: number, end: Date): Entry[] {
  let cursor = new Date(clock),
    items: Entry[] = [];
  while (+cursor < +end) {
    let midnight = new Date(cursor);
    midnight.setHours(24, 0, 0, 0);
    let segmentEnd = +midnight <= +end ? midnight : end;
    items.push({
      m: 3,
      id: crypto.randomUUID(),
      type: types[3],
      title: "Arbeidsdag",
      d: date(cursor),
      t: time(cursor),
      end: segmentEnd === midnight ? "00:00" : time(end),
      value: Math.max(0, Math.round((+segmentEnd - +cursor) / 60000)),
    });
    cursor = midnight;
  }
  return items;
}
