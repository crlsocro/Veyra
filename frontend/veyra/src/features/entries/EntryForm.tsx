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
  const scanState = useMealScan(meals, entry?.img, setTitle, setValue);
  const { img, busy } = scanState;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        let formData = new FormData(e.currentTarget),
          get = (key: string) => String(formData.get(key) || "");
        let t = get("t"),
          end = get("end"),
          value =
            moduleId === 3
              ? (mins(end) - mins(t) + 1440) % 1440
              : Number(inputValue);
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
          end,
          img,
          km: type === "Løping" ? +get("km") : undefined,
          note: get("note"),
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
      {moduleId === 2 && (
        <MealPhoto scanState={scanState} setValue={setValue} />
      )}{" "}
      <label>
        Navn
        <input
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
            defaultValue={entry?.d || selectedDate}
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
            min={moduleId === 4 ? 0.01 : 1}
            step={moduleId === 4 ? 0.01 : 1}
            required
            value={inputValue}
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
      {moduleId === 1 && (
        <label>
          {type === "Styrke"
            ? "Øvelser, sett, repetisjoner og vekt"
            : "Notater"}
          <textarea
            name="note"
            defaultValue={entry?.note}
            placeholder={type === "Styrke" ? "Knebøy 3 × 8, 70 kg" : ""}
          />
        </label>
      )}
      <button disabled={busy} className="primary">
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
