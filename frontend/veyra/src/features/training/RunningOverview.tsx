import { Footprints } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { num, month, fmt, shift, monday, cap } from "../../utils/dates";
import { runningStats } from "./running";
export function RunningOverview() {
  const { entries, selectedDate, rows } = useApp();
  const start = monday(selectedDate);
  const periods = [
    {
      label: fmt(start) + " – " + fmt(shift(start, 6)),
      stats: runningStats(entries(1)),
    },
    {
      label: cap(fmt(selectedDate, { month: "long", year: "numeric" })),
      stats: runningStats(
        rows.filter((row) => month(row.d) === month(selectedDate)),
      ),
    },
    { label: "Totalt", stats: runningStats(rows) },
  ];
  return (
    <section className="runningOverview">
      <h2>
        <Footprints /> Løping
      </h2>
      <div className="runGrid">
        {periods.map(({ label, stats }) => (
          <div key={label}>
            <small>
              {label} · {stats.count} {stats.count === 1 ? "tur" : "turer"}
            </small>
            <b>{num(stats.km)} km</b>
            <small>
              Snittfart{" "}
              <span>{stats.count ? stats.pace + " min/km" : "–"}</span>
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}
