import { MacroFields, useMacros } from "../nutrition/MacroFields";
import { StrengthEditor, emptyExercise } from "../training/StrengthEditor";
import { routines, nextWorkout } from "../training/progression";
import { holiday } from "../work/holidays";
import { useApp } from "../../context/AppContext";
import { num, fmt, shift } from "../../utils/dates";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Entry } from "../../types/entry";
import { types } from "../../config/modules";
import { time, mins } from "../../utils/dates";
import { useMealScan } from "../nutrition/useMealScan";
import { MealPhoto } from "../nutrition/MealPhoto";
export function EntryForm({
  moduleId,
  selectedDate,
  current: entry,
  save,
  meals,
}: {
  meals: Entry[];
  moduleId: number;
  selectedDate: string;
  current?: Entry;
  save: (entry?: Entry) => void;
}) {
  const [type, setType] = useState(entry?.type || types[moduleId]),
    [title, setTitle] = useState(entry?.title || ""),
    [inputValue, setValue] = useState(entry?.value.toString() || "");
  const { rows, prefs, today } = useApp();
  const [date, setDate] = useState(entry?.d || selectedDate);
  const [source, setSource] = useState<Entry>();
  const [exercises, setExercises] = useState(
    entry?.exercises ?? (entry ? [] : [emptyExercise()]),
  );
  const options = routines(rows, date < today ? date : today);
  const blocked = moduleId === 3 && date && holiday(date);
  function repeat(id: string) {
    const prior = options.find((item) => item.id === id);
    setSource(prior);
    setTitle(prior?.title ?? "");
    setValue(prior ? String(prior.value) : "");
    setExercises(
      prior?.exercises
        ? nextWorkout(prior.exercises, prefs.incrementKg)
        : [emptyExercise()],
    );
  }
  const macros = useMacros(entry?.macros);
  const calculated = moduleId === 2 ? macros.kcal : undefined;
  const scanState = useMealScan(meals, entry?.img, setTitle, setValue);
  const { img, busy } = scanState;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (blocked) return;
        let formData = new FormData(e.currentTarget),
          get = (key: string) => String(formData.get(key) || "");
        let t = get("t"),
          end = get("end"),
          value =
            moduleId === 3
              ? (mins(end) - mins(t) + 1440) % 1440
              : (calculated ?? Number(inputValue));
        if (
          moduleId === 3 &&
          end < t &&
          end !== "00:00" &&
          holiday(shift(date, 1))
        ) {
          alert("Neste dag er en helligdag. Sett sluttid senest til midnatt.");
          return;
        }
        if (moduleId === 3 && !value && entry?.value !== 0) {
          alert("Velg ulike start- og sluttider.");
          return;
        }
        save({
          m: moduleId,
          id: entry?.id || crypto.randomUUID(),
          d: get("d"),
          title: title.trim() || (moduleId === 3 ? "Arbeidsdag" : type),
          type,
          t,
          value,
          macros: moduleId === 2 ? macros.grams : undefined,
          end,
          img,
          km: type === "Løping" ? +get("km") : undefined,
          note: get("note"),
          exercises:
            type === "Styrke" && exercises.length
              ? exercises.map((ex) => ({ ...ex, name: ex.name.trim() }))
              : undefined,
        });
      }}
    >
      {moduleId === 1 || moduleId === 4 ? (
        <label>
          Type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {(moduleId === 1
              ? ["Styrke", "Løping"]
              : ["Sparing", "Lønn", "Utgift"]
            ).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      ) : null}
      {type === "Styrke" && !entry && options.length > 0 && (
        <>
          <label>
            Gjenta økt
            <select
              value={source?.id ?? ""}
              onChange={(e) => repeat(e.target.value)}
            >
              <option value="">Ny økt</option>
              {options.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.title} · {fmt(item.d)} · {item.t}
                </option>
              ))}
            </select>
          </label>
          {source && (
            <small>
              Forslag fra sist + {num(prefs.incrementKg)} kg per sett med vekt.
              Juster før du lagrer.
            </small>
          )}
        </>
      )}
      {moduleId === 2 && (
        <MealPhoto scanState={scanState} setValue={setValue} />
      )}{" "}
      <label>
        Navn
        <input
          required={type === "Styrke"}
          pattern={type === "Styrke" ? ".*\\S.*" : undefined}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={moduleId === 3 ? "Arbeidsdag" : type}
        />
      </label>
      <div className="pair">
        <label>
          Dato
          <input
            type="date"
            name="d"
            required
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (source && e.target.value < source.d) repeat("");
            }}
          />
        </label>
        <label>
          {moduleId === 3 ? "Start" : "Klokkeslett"}
          <input
            type="time"
            name="t"
            required
            defaultValue={
              entry?.t || (moduleId === 3 ? "08:00" : time(new Date()))
            }
          />
        </label>
      </div>
      {moduleId === 2 && <MacroFields state={macros} />}
      {moduleId === 3 ? (
        <>
          <label>
            Slutt (inkludert lunsj)
            <input
              type="time"
              name="end"
              required
              defaultValue={entry?.end || "16:00"}
            />
          </label>
          {blocked && (
            <small role="alert" className="holidayName">
              {blocked} · Velg en annen arbeidsdag.
            </small>
          )}
          <small>Tidligere sluttid regnes som neste dag.</small>
        </>
      ) : (
        <label>
          {
            ["", "Varighet (min)", "Kalorier (kcal)", "", "Beløp (kr)"][
              moduleId
            ]
          }
          <input
            type="number"
            min={moduleId === 2 ? 0 : moduleId === 4 ? 0.01 : 1}
            step={moduleId === 4 || moduleId === 2 ? 0.01 : 1}
            required
            readOnly={calculated !== undefined}
            value={calculated ?? inputValue}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
      )}
      {type === "Løping" && (
        <label>
          Distanse (km)
          <input
            type="number"
            min=".01"
            step=".01"
            required
            name="km"
            defaultValue={entry?.km}
          />
        </label>
      )}
      {type === "Styrke" && (
        <StrengthEditor
          exercises={exercises}
          onChange={setExercises}
          previous={source?.exercises}
        />
      )}
      {moduleId === 1 && (
        <label>
          Notater
          <textarea
            name="note"
            defaultValue={entry?.note}
            placeholder="Valgfritt"
          />
        </label>
      )}
      <button disabled={busy || Boolean(blocked)} className="primary">
        Lagre
      </button>
      {entry && (
        <button
          type="button"
          className="danger"
          onClick={() => confirm("Slette registreringen?") && save()}
        >
          <Trash2 />
          Slett
        </button>
      )}
    </form>
  );
}
