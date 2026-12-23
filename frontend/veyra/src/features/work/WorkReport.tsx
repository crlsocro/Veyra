import { WorkCalendar } from "./WorkCalendar";
import { shift, month, monday, fmt, duration } from "../../utils/dates";
import { totals } from "./reports";
import { useApp } from "../../context/AppContext";
export function WorkReport() {
  const {
    period,
    setPeriod,
    selectedDate,
    setSelectedDate,
    rows,
    today,
    prefs,
  } = useApp();
  const start =
      period === "Uke" ? monday(selectedDate) : month(selectedDate) + "-01",
    end = period === "Uke" ? shift(start, 6) : shift(shift(start, 1, true), -1);
  const lastWeek = shift(monday(today), -7),
    lastMonth = shift(today, -1, true);
  const report = totals(rows, start, end < today ? end : today, prefs.work);

  return (
    <section>
      <div className="line">
        <h2>{period}rapport</h2>
        <button
          className="text"
          onClick={() => setPeriod(period === "Uke" ? "Måneds" : "Uke")}
        >
          Vis {period === "Uke" ? "måned" : "uke"}
        </button>
      </div>
      <p>
        {fmt(start)} – {fmt(end)} · {end < today ? "Avsluttet" : "Hittil"} ·
        Helligdager er fridager
      </p>
      <WorkCalendar />
      <div className="stats">
        {[report.actual, report.target, report.diff].map((v, i) => (
          <div key={i}>
            <small>{["Registrert", "Forventet", "Saldo"][i]}</small>
            {duration(v)}
          </div>
        ))}
      </div>
      <div className="line">
        <button
          className="text"
          onClick={() => setSelectedDate(shift(start, -1))}
        >
          Forrige periode
        </button>
        <button className="text" onClick={() => setSelectedDate(shift(end, 1))}>
          Neste periode
        </button>
      </div>
      <details style={{ marginTop: 20 }}>
        <summary>Siste avsluttede rapporter</summary>
        {[lastWeek, lastMonth].map((from, i) => {
          const to = shift(i ? month(today) + "-01" : monday(today), -1);
          const result = totals(rows, from, to, prefs.work);
          return (
            <button
              className="row"
              key={i}
              onClick={() => {
                setSelectedDate(from);
                setPeriod(i ? "Måneds" : "Uke");
              }}
            >
              {i ? "Måned" : "Uke"} · {fmt(from)} – {fmt(to)} ·{" "}
              {duration(result.actual)} · Saldo {duration(result.diff)}
            </button>
          );
        })}
      </details>
    </section>
  );
}
