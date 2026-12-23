export const pad = (n: number) => String(n).padStart(2, "0");
export const date = (x: Date) =>
  [x.getFullYear(), pad(x.getMonth() + 1), pad(x.getDate())].join("-");
export const day = (d: string) => new Date(d + "T12:00");
export function shift(d: string, n: number, months = false) {
  let x = day(d);
  if (months) x.setMonth(x.getMonth() + n, 1);
  else x.setDate(x.getDate() + n);
  return date(x);
}
export const month = (d: string) => d.slice(0, 7);
export const monday = (d: string) => shift(d, -((day(d).getDay() + 6) % 7));
export const fmt = (
  d: string,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) => day(d).toLocaleDateString("nb-NO", opts);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const num = (n: number) =>
  n.toLocaleString("nb-NO", { maximumFractionDigits: 2 });
export const duration = (n: number) =>
  (n < 0 ? "−" : "") +
  Math.floor(Math.abs(n) / 60) +
  " t " +
  pad(Math.abs(n) % 60) +
  " min";
export const time = (x: Date) => pad(x.getHours()) + ":" + pad(x.getMinutes());
export const mins = (t: string) =>
  Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
