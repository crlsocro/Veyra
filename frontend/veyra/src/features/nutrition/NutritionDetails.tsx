import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { fmt, num } from "../../utils/dates";
import { bmi, calories, dailyMacros, nutrients } from "./calculations";
export function NutritionDetails() {
  const { entries, selectedDate } = useApp();
  const { grams, other } = dailyMacros(entries(2)),
    total = calories(grams);
  return (
    <div className="nutritionDetails">
      <section>
        <div className="line">
          <h2>Dagens makroer</h2>
          <b>{num(total)} kcal</b>
        </div>
        <div className="macroGrid">
          {nutrients.map(({ key, name, factor }) => (
            <div key={key}>
              <small>{name}</small>
              <b>{num(grams[key])} g</b>
              <small>{num(grams[key] * factor)} kcal</small>
            </div>
          ))}
        </div>
        <div className="macroBar">
          {nutrients.map(({ key, factor }) => (
            <span key={key} style={{ flexGrow: grams[key] * factor }} />
          ))}
        </div>
        <small>
          {other > 0
            ? num(other) +
              " kcal uten makroer er inkludert i dagens kaloritotal."
            : "Protein og karbohydrater gir 4 kcal/g. Fett gir 9 kcal/g."}
        </small>
      </section>
      <BodyMeasurements key={selectedDate} />
    </div>
  );
}
function BodyMeasurements() {
  const { prefs, setPreferences, selectedDate } = useApp();
  const log = prefs.weights ?? {};
  const dates = Object.keys(log).sort().reverse();
  const recent = dates.find((d) => d <= selectedDate);
  const [height, H] = useState(String(prefs.heightCm ?? ""));
  const [weight, W] = useState(recent ? String(log[recent]) : "");
  const [saved, S] = useState(false);
  const value = bmi(+weight, +height);
  return (
    <section>
      <div className="line">
        <h2>Kroppsmål</h2>
        <output className="bmi" aria-live="polite">
          BMI {value === null ? "–" : num(value)}
        </output>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value === null) return;
          setPreferences({
            ...prefs,
            heightCm: +height,
            weights: { ...log, [selectedDate]: +weight },
          });
          S(true);
        }}
      >
        <div className="pair">
          <label>
            Høyde (cm)
            <input
              required
              type="number"
              min="1"
              step="0.01"
              inputMode="decimal"
              value={height}
              onChange={(e) => {
                S(false);
                H(e.target.value);
              }}
            />
          </label>
          <label>
            Kroppsvekt (kg)
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={weight}
              onChange={(e) => {
                S(false);
                W(e.target.value);
              }}
            />
          </label>
        </div>
        <div className="line">
          <small role="status">
            {saved
              ? "Lagret"
              : recent && recent !== selectedDate
                ? "Sist målt " + fmt(recent)
                : "Måling"}{" "}
            ·{" "}
            {fmt(selectedDate, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </small>
          <button className="text" disabled={value === null}>
            Lagre måling
          </button>
        </div>
      </form>
      {dates.length > 0 && (
        <details>
          <summary>Vekthistorikk</summary>
          {dates.map((d) => (
            <div key={d} className="line">
              <small>
                {fmt(d, { day: "numeric", month: "long", year: "numeric" })}
              </small>
              {num(log[d])} kg
              <button
                className="text"
                onClick={() => {
                  if (!confirm("Slette målingen?")) return;
                  const next = { ...log };
                  delete next[d];
                  setPreferences({ ...prefs, weights: next });
                  if (recent === d) {
                    W("");
                    S(false);
                  }
                }}
              >
                Slett
              </button>
            </div>
          ))}
        </details>
      )}
    </section>
  );
}
