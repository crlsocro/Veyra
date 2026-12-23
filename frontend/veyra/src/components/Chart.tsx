import React from "react";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Entry } from "../types/entry";
import { shift, fmt, cap, num, duration } from "../utils/dates";
import { sum, unit } from "../utils/entries";
import { style } from "./theme";
const span = (selectedDate: string, days: number) =>
  Array.from({ length: days }, (_, i) => shift(selectedDate, i - days + 1));
export function Chart({
  rows,
  selectedDate,
  start,
}: {
  rows: Entry[];
  selectedDate: string;
  start: number;
}) {
  const [days, setDays] = useState(7),
    [metric, setMetric] = useState(start),
    [hover, setHover] = useState(-1);
  const dates = span(selectedDate, days),
    values = dates.map((x) =>
      sum(
        rows.filter((r) => r.m === metric && r.d === x),
        metric === 4 ? "Utgift" : undefined,
      ),
    );
  const step =
    Math.max(
      1,
      Math.ceil(
        Math.max(...values) /
          4 /
          (metric === 2 ? 250 : metric === 4 ? 500 : 10),
      ),
    ) * (metric === 2 ? 250 : metric === 4 ? 500 : 10);
  const x = (i: number) => (i * 600) / (days - 1),
    y = (i: number) => 200 - (values[i] * 50) / step;
  let path = "M0 " + y(0);
  for (let i = 1; i < days; i++) {
    let a = x(i - 1),
      b = x(i);
    path +=
      " C" +
      (a + (b - a) * 0.43) +
      " " +
      y(i - 1) +
      " " +
      (b - (b - a) * 0.43) +
      " " +
      y(i) +
      " " +
      b +
      " " +
      y(i);
  }
  let value = values.reduce((a, b) => a + b, 0);
  return (
    <section style={style(metric)} className="chart">
      <div className="line">
        <h2>Utvikling</h2>
        <div className="filters">
          <label className="select">
            <select
              aria-label="Måling"
              value={metric}
              onChange={(e) => setMetric(+e.target.value)}
            >
              {["", "Trening", "Kalorier", "Arbeidstid", "Utgifter"].map(
                (s, i) =>
                  i > 0 && (
                    <option key={i} value={i}>
                      {s}
                    </option>
                  ),
              )}
            </select>
            <ChevronDown />
          </label>
          <label className="select">
            <select
              aria-label="Periode"
              value={days}
              onChange={(e) => setDays(+e.target.value)}
            >
              {[7, 14, 30].map((k) => (
                <option key={k} value={k}>
                  {k} dager
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
        </div>
      </div>
      <div className="big">
        {metric === 3 ? duration(value) : num(value) + " " + unit[metric]}{" "}
        <small>{metric === 1 ? "trening totalt" : "totalt"}</small>
      </div>
      <div
        className="graph"
        onPointerMove={(e) => {
          let b = e.currentTarget.getBoundingClientRect();
          setHover(
            Math.max(
              0,
              Math.min(
                days - 1,
                Math.round(((e.clientX - b.left) / b.width) * (days - 1)),
              ),
            ),
          );
        }}
        onPointerLeave={() => setHover(-1)}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div className="gridline" key={i} style={{ top: i * 25 + "%" }}>
            <span>{num((4 - i) * step)}</span>
          </div>
        ))}
        <svg viewBox="0 0 600 200" preserveAspectRatio="none">
          <defs>
            <linearGradient id="fill" x2="0" y2="1">
              <stop stopColor="var(--c)" stopOpacity=".4" />
              <stop offset="1" stopColor="var(--c)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <path d={path + " L600 200 H0Z"} fill="url(#fill)" />
          <path
            d={path}
            fill="none"
            stroke="var(--c)"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {dates.map((k, i) => (
          <React.Fragment key={k}>
            {(days === 7 || hover === i) && (
              <b style={{ left: x(i) / 6 + "%", top: y(i) / 2 + "%" }} />
            )}
            {(days === 7 || i % Math.ceil(days / 7) === 0) && (
              <small style={{ left: x(i) / 6 + "%" }}>
                {days === 7
                  ? cap(fmt(k, { weekday: "short" }).replace(".", ""))
                  : k.slice(-2) + "." + k.slice(5, 7)}
              </small>
            )}
          </React.Fragment>
        ))}
        {hover >= 0 && hover < days && (
          <aside
            style={{
              left: Math.min(88, Math.max(12, x(hover) / 6)) + "%",
              top: y(hover) / 2 + "%",
            }}
          >
            {fmt(dates[hover])} · {num(values[hover])} {unit[metric]}
          </aside>
        )}
      </div>
    </section>
  );
}
