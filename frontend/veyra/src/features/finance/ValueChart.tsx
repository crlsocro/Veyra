import { useState } from "react";
import { fmt, num } from "../../utils/dates";
import type { Point } from "./portfolioHistory";
export const fullDate = (date: string) =>
  fmt(date, { day: "numeric", month: "short", year: "numeric" });

export function ValueChart({ points }: { points: Point[] }) {
  const [hover, setHover] = useState<number>();
  if (!points.length) return <p>Ingen verdier i perioden.</p>;
  const first = points[0],
    last = points[points.length - 1],
    diff = Math.round((last.value - first.value) * 100) / 100;
  const change = first.value > 0 ? (100 * diff) / first.value : null;
  const max = Math.max(...points.map((p) => p.value)),
    min = Math.min(...points.map((p) => p.value));
  const x = (p: Point) =>
    (100 * (Date.parse(p.date) - Date.parse(first.date))) /
    (Date.parse(last.date) - Date.parse(first.date) || 1);
  const y = (p: Point) =>
    max === min ? 50 : 92 - (84 * (p.value - min)) / (max - min);
  const line = points.map((p) => x(p) * 6 + "," + y(p)).join(" ");
  const focus = hover === undefined ? undefined : points[hover];
  return (
    <div className="valuation">
      <div className="line">
        <strong>{num(last.value)} kr</strong>
        {points.length > 1 && (
          <b className={diff < 0 ? "loss" : "gain"}>
            {diff > 0 ? "+" : ""}
            {num(diff)} kr {change !== null && "(" + num(change) + " %)"}
          </b>
        )}
      </div>
      <small>Siste oppdatering · {fullDate(last.date)}</small>
      {points.length < 2 ? (
        <p>
          Legg inn en verdi på en annen dato eller velg en lengre periode for å
          se utviklingen.
        </p>
      ) : (
        <>
          <div
            className="valuePlot"
            onPointerLeave={() => setHover(undefined)}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const cursor = (100 * (e.clientX - rect.left)) / rect.width;
              setHover(
                points.reduce(
                  (nearest, p, i) =>
                    Math.abs(x(p) - cursor) <
                    Math.abs(x(points[nearest]) - cursor)
                      ? i
                      : nearest,
                  0,
                ),
              );
            }}
          >
            <svg
              viewBox="0 0 600 100"
              preserveAspectRatio="none"
              role="img"
              aria-label={
                "Verdi fra " +
                num(first.value) +
                " til " +
                num(last.value) +
                " kroner"
              }
            >
              <defs>
                <linearGradient id="valueFill" x2="0" y2="1">
                  <stop stopColor="#42daba" stopOpacity=".32" />
                  <stop offset="1" stopColor="#42daba" stopOpacity=".01" />
                </linearGradient>
              </defs>
              <polygon
                points={"0,100 " + line + " 600,100"}
                fill="url(#valueFill)"
              />
              <polyline
                points={line}
                fill="none"
                stroke="#42daba"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            </svg>
            {points.map(
              (p, i) =>
                (points.length <= 35 ||
                  !i ||
                  i === points.length - 1 ||
                  i === hover) && (
                  <span
                    key={p.date}
                    style={{ left: x(p) + "%", top: y(p) + "%" }}
                  />
                ),
            )}
            {focus && (
              <output
                style={{ left: Math.max(24, Math.min(76, x(focus))) + "%" }}
              >
                {fullDate(focus.date)} · {num(focus.value)} kr
              </output>
            )}
          </div>
          <div className="line">
            <small>{fullDate(first.date)}</small>
            <small>{fullDate(last.date)}</small>
          </div>
          <small>
            Verdiendring inkluderer kjøp og salg. Sist registrerte verdi brukes
            frem til neste oppdatering.
          </small>
        </>
      )}
      <details>
        <summary>Verdihistorikk</summary>
        {points
          .slice()
          .reverse()
          .map((p) => (
            <div className="line" key={p.date}>
              <small>{fullDate(p.date)}</small>
              {num(p.value)} kr
            </div>
          ))}
      </details>
    </div>
  );
}
