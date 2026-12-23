import { MuscleMap, MusclePicker } from "./MuscleMap";
import { exerciseNames } from "./muscles";
import { Plus, X } from "lucide-react";
import type { Exercise } from "../../types/entry";
import { num } from "../../utils/dates";
export const emptyExercise = (): Exercise => ({
  name: "",
  sets: [{ reps: 8, kg: 0 }],
});

export function StrengthEditor({
  exercises,
  onChange,
  previous,
}: {
  exercises: Exercise[];
  onChange: (v: Exercise[]) => void;
  previous?: Exercise[];
}) {
  function update(i: number, changes: Partial<Exercise>) {
    onChange(
      exercises.map((item, index) =>
        index === i ? { ...item, ...changes } : item,
      ),
    );
  }
  return (
    <div className="strength">
      <datalist id="exerciseNames">
        {exerciseNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {exercises.map(({ name, sets }, i) => (
        <fieldset key={i}>
          <legend>
            Øvelse {i + 1} · {sets.length} sett
          </legend>
          <div className="line">
            <input
              aria-label={"Øvelse " + (i + 1)}
              required
              pattern=".*\S.*"
              placeholder="F.eks. benkpress"
              list="exerciseNames"
              value={name}
              onChange={(e) =>
                update(i, { name: e.target.value, muscles: undefined })
              }
            />
            {exercises.length > 1 && (
              <button
                type="button"
                aria-label={"Fjern øvelse " + (i + 1)}
                onClick={() => onChange(exercises.filter((_, j) => i !== j))}
              >
                <X />
              </button>
            )}
          </div>
          {name.trim() && (
            <MusclePicker
              exercise={exercises[i]}
              change={(muscles) => update(i, { muscles })}
            />
          )}
          <div className="setRow">
            <span>Sett</span>
            <span>Reps</span>
            <span>Kg</span>
            <span>Sist</span>
          </div>
          {sets.map((set, j) => {
            const prior = previous?.find((ex) => ex.name === name)?.sets[j];
            return (
              <div className="setRow" key={j}>
                <b>{j + 1}</b>
                {(["reps", "kg"] as const).map((field) => (
                  <input
                    key={field}
                    aria-label={`Øvelse ${i + 1} sett ${j + 1} ${field}`}
                    required
                    type="number"
                    min={field === "kg" ? 0 : 1}
                    step={field === "kg" ? 0.01 : 1}
                    value={Number.isNaN(set[field]) ? "" : set[field]}
                    onChange={(e) =>
                      update(i, {
                        sets: sets.map((s, k) =>
                          j === k
                            ? { ...s, [field]: e.target.valueAsNumber }
                            : s,
                        ),
                      })
                    }
                  />
                ))}
                <small>{prior ? num(prior.kg) + " kg" : "–"}</small>
                {sets.length > 1 && (
                  <button
                    aria-label={`Fjern sett ${j + 1} fra øvelse ${i + 1}`}
                    type="button"
                    onClick={() =>
                      update(i, { sets: sets.filter((_, k) => k !== j) })
                    }
                  >
                    <X />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            className="text"
            onClick={() =>
              update(i, { sets: [...sets, { ...sets[sets.length - 1] }] })
            }
          >
            <Plus />
            Legg til sett
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        className="text"
        onClick={() => onChange([...exercises, emptyExercise()])}
      >
        <Plus />
        Legg til øvelse
      </button>
      <MuscleMap exercises={exercises} />
    </div>
  );
}
