import { formatPace } from "../features/training/running";
import { Entry } from "../types/entry";
import { fmt, num } from "../utils/dates";
import { label } from "../utils/entries";
import { Badge } from "./Badge";
import { useApp } from "../context/AppContext";
export function EntryList({
  items,
  limit,
}: {
  items: Entry[];
  limit?: number;
}) {
  const { today, openDialog } = useApp();
  return items
    .slice()
    .sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t))
    .slice(0, limit)
    .map((r) => (
      <button key={r.id} className="row" onClick={() => openDialog(r.m, r)}>
        {r.img ? <img src={r.img} /> : <Badge m={r.m} run={!!r.km} />}
        <div>
          <b>{r.title}</b>
          <small>
            {r.d === today ? "I dag" : fmt(r.d)} · {r.t}
            {r.end ? " – " + r.end : ""}
            {r.type === "Løping" && r.km
              ? " · " + formatPace(r.value, r.km) + " min/km"
              : ""}
            {r.exercises?.length
              ? " · " +
                r.exercises.reduce(
                  (count, exercise) => count + exercise.sets.length,
                  0,
                ) +
                " sett"
              : ""}
            {r.m === 4 ? " · " + r.type : ""}
          </small>
          {r.macros && (
            <small>
              {num(r.macros.protein)} g protein · {num(r.macros.fat)} g fett ·{" "}
              {num(r.macros.carbs)} g karb.
            </small>
          )}
        </div>
        <span>{label(r)}</span>
      </button>
    ));
}
