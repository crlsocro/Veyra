import { useState } from "react";
import type { Macros } from "../../types/entry";
import { num } from "../../utils/dates";
import { calories, nutrients } from "./calculations";

export function useMacros(saved?: Macros) {
  const [fields, setFields] = useState({
    protein: saved?.protein.toString() ?? "",
    fat: saved?.fat.toString() ?? "",
    carbs: saved?.carbs.toString() ?? "",
  });
  const active = Object.values(fields).some((x) => x !== "");
  const grams = active
    ? { protein: +fields.protein, fat: +fields.fat, carbs: +fields.carbs }
    : undefined;
  return {
    fields,
    setFields,
    grams,
    kcal: grams ? calories(grams) : undefined,
  };
}
export function MacroFields({
  state,
}: {
  state: ReturnType<typeof useMacros>;
}) {
  const { fields, setFields, kcal } = state;
  return (
    <div className="macroEditor">
      <div className="line">
        <b>Makroer per porsjon</b>
        <output aria-live="polite">
          {kcal === undefined ? "" : num(kcal) + " kcal"}
        </output>
      </div>
      <div className="macroGrid">
        {nutrients.map(({ key, name }) => (
          <label key={key}>
            {name} (g)
            <input
              type="number"
              inputMode="decimal"
              placeholder="0"
              min="0"
              step="0.01"
              value={fields[key]}
              onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <small>
        {kcal === undefined
          ? "Oppgi gram for å beregne kalorier, eller fyll inn bare kalorier nedenfor."
          : "Beregnet fra makroer. Tomme felt teller som 0 g."}
      </small>
      {kcal !== undefined && (
        <button
          type="button"
          className="text"
          onClick={() => setFields({ protein: "", fat: "", carbs: "" })}
        >
          Bruk kun kalorier
        </button>
      )}
    </div>
  );
}
