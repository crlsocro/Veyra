import { useApp } from "../../context/AppContext";
import {
  fmt,
  monday,
  shift,
  month,
  day,
  duration,
  cap,
} from "../../utils/dates";
import { holiday, isWorkday } from "./holidays";
import { sum } from "../../utils/entries";
export function WorkCalendar() {
  const { selectedDate, setSelectedDate, rows, period, prefs, today } =
    useApp();
  const weekly = period === "Uke";
  const first = weekly ? monday(selectedDate) : month(selectedDate) + "-01";
  const count = weekly ? 7 : day(shift(shift(first, 1, true), -1)).getDate();
  const dates = Array.from({ length: count }, (_, i) => shift(first, i));
  return (
    <div className="calendar">
      <div className="week">
        {["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"].map((name) => (
          <small key={name}>{name}</small>
        ))}
        {dates.map((d, i) => {
          const red = holiday(d);
          const worked = sum(rows.filter((r) => r.m === 3 && r.d === d));
          return (
            <button
              key={d}
              className={red ? "holiday" : isWorkday(d) ? "" : "weekend"}
              aria-pressed={d === selectedDate}
              aria-current={today === d ? "date" : undefined}
              style={
                i === 0 ? { gridColumnStart: day(d).getDay() || 7 } : undefined
              }
              onClick={() => setSelectedDate(d)}
              aria-label={[fmt(d), red, duration(worked)]
                .filter(Boolean)
                .join(" · ")}
            >
              <b>{day(d).getDate()}</b>
              <small>
                {worked
                  ? duration(worked).replace(" min", "").replace(" t ", ":")
                  : isWorkday(d)
                    ? "–"
                    : "Fri"}
              </small>
            </button>
          );
        })}
      </div>
      {dates.filter(holiday).map((d) => (
        <button
          key={d}
          className="holidayName"
          onClick={() => setSelectedDate(d)}
        >
          {fmt(d)} · {holiday(d)}
        </button>
      ))}
      <small>
        {cap(
          fmt(selectedDate, { weekday: "long", day: "numeric", month: "long" }),
        )}{" "}
        ·{" "}
        {isWorkday(selectedDate)
          ? duration(Math.round(prefs.work * 60)) + " forventet"
          : "Fri · 0 timer forventet"}
      </small>
    </div>
  );
}
