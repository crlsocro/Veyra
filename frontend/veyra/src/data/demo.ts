import { isWorkday } from "../features/work/holidays";
import { Entry } from "../types/entry";
import { types } from "../config/modules";
import { pad, day, shift, mins } from "../utils/dates";
export function demo(today: string) {
  let rows: Entry[] = [];
  function add(
    m: number,
    i: number,
    t: string,
    title: string,
    value: number,
    type = types[m],
    km?: number,
  ) {
    let end = mins(t) + value;
    rows.push({
      id: "demo" + rows.length,
      d: shift(today, i),
      m,
      t,
      title,
      type,
      value,
      km,
      demo: true,
      end:
        m === 3
          ? pad(Math.floor(end / 60) % 24) + ":" + pad(end % 60)
          : undefined,
    });
  }
  for (let i = -29; i < 0; i++) {
    if (isWorkday(shift(today, i)))
      add(3, i, "08:00", "Arbeidsdag", 480 + (i % 4) * 8 + 20);
    add(2, i, "12:00", "Dagens måltider", 1850 + ((i * i * 37) % 650));
    if (i % 7 !== -3 && i % 7 !== -6)
      add(
        1,
        i,
        "17:30",
        i % 2 ? "Overkropp" : "Rolig løpetur",
        [45, 65, 30, 0, 52, 38, 0][-i % 7],
        i % 2 ? "Styrke" : "Løping",
        i % 2 ? undefined : 6,
      );
  }
  for (const item of rows)
    if (item.type === "Styrke")
      item.exercises = [
        {
          name: "Benkpress",
          sets: [
            { reps: 8, kg: 60 },
            { reps: 8, kg: 60 },
            { reps: 6, kg: 62.5 },
          ],
        },
        {
          name: "Roing",
          sets: [
            { reps: 10, kg: 40 },
            { reps: 10, kg: 40 },
          ],
        },
      ];
  add(1, 0, "06:30", "Morgenløp", 42, "Løping", 6.4);
  add(2, 0, "07:30", "Havregrøt med bær", 485);
  if (isWorkday(today)) add(3, 0, "08:00", "Arbeidsdag", 375);
  add(2, 0, "11:45", "Kyllingsalat med pasta", 635);
  add(2, 0, "14:30", "Smoothie med banan", 320);
  for (let j = 0; j < 6; j++) {
    let i = Math.round((+day(shift(today, -j, true)) - +day(today)) / 86400000);
    add(4, i, "09:00", "Lønn", 42500, "Lønn");
    add(4, i, "09:30", "Faste utgifter", 20800 + j * 150, "Utgift");
    add(4, i, "10:00", "Sparekonto", [6500, 4500, 7000, 5000, 3500, 5500][j]);
  }
  return rows;
}
