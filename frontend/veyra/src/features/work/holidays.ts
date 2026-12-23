import { day, pad, shift } from "../../utils/dates";

// Gregorian Easter Sunday, Meeus/Jones/Butcher algorithm.
function easter(year: number) {
  const floor = Math.floor;
  const a = year % 19,
    b = floor(year / 100),
    c = year % 100,
    d = floor(b / 4),
    e = b % 4,
    f = floor((b + 8) / 25),
    g = floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = floor((a + 11 * h + 22 * l) / 451);
  const offset = h + l - 7 * m + 114;
  return year + "-" + pad(floor(offset / 31)) + "-" + pad((offset % 31) + 1);
}
const years = new Map<number, Map<string, string>>();
export function holiday(date: string) {
  const year = Number(date.slice(0, 4));
  if (!years.has(year)) {
    const days = new Map([
      ["01-01", "Første nyttårsdag"],
      ["05-01", "Arbeidernes dag"],
      ["05-17", "Grunnlovsdagen"],
      ["12-25", "Første juledag"],
      ["12-26", "Andre juledag"],
    ]);
    const sunday = easter(year);
    const movable: [number, string][] = [
      [-3, "Skjærtorsdag"],
      [-2, "Langfredag"],
      [0, "Første påskedag"],
      [1, "Andre påskedag"],
      [39, "Kristi himmelfartsdag"],
      [49, "Første pinsedag"],
      [50, "Andre pinsedag"],
    ];
    for (const [offset, name] of movable) {
      const key = shift(sunday, offset).slice(5);
      days.set(key, [days.get(key), name].filter(Boolean).join(" · "));
    }
    years.set(year, days);
  }
  return years.get(year)?.get(date.slice(5));
}
export function isWorkday(date: string) {
  return Boolean(day(date).getDay() % 6) && !holiday(date);
}
