import { useState } from "react";
import { anteriorData, posteriorData } from "./anatomy";
import {
  combined,
  labels,
  targets,
  type MuscleGroup,
  type Targets,
} from "./muscles";
import type { Exercise } from "../../types/entry";
import { useApp } from "../../context/AppContext";
import { fmt } from "../../utils/dates";

export function MuscleMap({ exercises }: { exercises: Exercise[] }) {
  const [focus, setFocus] = useState(-1);
  const named = exercises.filter((e) => e.name.trim());
  if (!named.length) return null;
  const selected = named[focus];
  const active = selected ? [selected] : named;
  const groups = combined(active);
  const unmatched = active.filter((ex) => {
    const g = targets(ex);
    return !g.primary.length && !g.secondary.length;
  });
  return (
    <div className="muscleMap">
      <div className="figures">
        {[anteriorData, posteriorData].map((data, index) => {
          const side = index ? "Bakside" : "Forside";
          return (
            <figure key={side}>
              <svg viewBox="0 0 100 200" role="img" aria-label={side}>
                {data.map(({ muscle, svgPoints }, i) => {
                  const level =
                    muscle === "neutral"
                      ? ""
                      : groups.primary.includes(muscle)
                        ? "primaryMuscle"
                        : groups.secondary.includes(muscle)
                          ? "supportMuscle"
                          : "";
                  return (
                    <g
                      key={i}
                      className={level}
                      transform={index ? "scale(1 0.89)" : undefined}
                    >
                      {muscle !== "neutral" && <title>{labels[muscle]}</title>}
                      {svgPoints.map((points, j) => (
                        <polygon key={j} points={points} />
                      ))}
                    </g>
                  );
                })}
              </svg>
              <figcaption>{side}</figcaption>
            </figure>
          );
        })}
      </div>
      <div className="mapInfo">
        {named.length > 1 && (
          <div className="mapOptions">
            {["Hele økten", ...named.map((e) => e.name)].map((title, i) => (
              <button
                type="button"
                key={i}
                aria-pressed={(selected ? focus : -1) === i - 1}
                onClick={() => setFocus(i - 1)}
              >
                {title}
              </button>
            ))}
          </div>
        )}
        {(["primary", "secondary"] as const).map((key) => (
          <div
            key={key}
            className={key === "primary" ? "mainKey" : "supportKey"}
          >
            <b>{key === "primary" ? "Hovedmuskler" : "Støttemuskler"}</b>
            <div>{groups[key].map((m) => labels[m]).join(" · ") || "–"}</div>
          </div>
        ))}
        {unmatched.length > 0 && (
          <small>
            Ingen muskelgrupper valgt for{" "}
            {unmatched.map((e) => e.name).join(", ")}. Velg dem under øvelsen.
          </small>
        )}
        <small>
          Veiledende kart. Teknikk og variant påvirker hvilke muskler du bruker.
        </small>
      </div>
    </div>
  );
}

export function MusclePicker({
  exercise,
  change,
}: {
  exercise: Exercise;
  change: (value?: Targets) => void;
}) {
  const groups = targets(exercise);
  function assign(m: MuscleGroup, level: string) {
    const next = {
      primary: groups.primary.filter((k) => k !== m),
      secondary: groups.secondary.filter((k) => k !== m),
    };
    if (level === "primary" || level === "secondary") next[level].push(m);
    change(next);
  }
  return (
    <details className="musclePicker">
      <summary>Tilpass muskelgrupper</summary>
      <small>Velg hovedmuskel eller støttemuskel for hver gruppe.</small>
      {(Object.keys(labels) as MuscleGroup[]).map((m) => (
        <label key={m}>
          {labels[m]}
          <select
            value={
              groups.primary.includes(m)
                ? "primary"
                : groups.secondary.includes(m)
                  ? "secondary"
                  : ""
            }
            onChange={(e) => assign(m, e.target.value)}
          >
            <option value="">Ingen</option>
            <option value="primary">Hoved</option>
            <option value="secondary">Støtte</option>
          </select>
        </label>
      ))}
      <button type="button" className="text" onClick={() => change()}>
        Bruk automatisk forslag
      </button>
    </details>
  );
}

const example: Exercise[] = [{ name: "Knebøy", sets: [] }];
export function WorkoutMap() {
  const { rows, selectedDate, openDialog } = useApp();
  const workouts = rows
    .filter(
      (row) =>
        row.type === "Styrke" && row.exercises?.length && row.d <= selectedDate,
    )
    .reverse()
    .sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t));
  const [choice, choose] = useState("");
  const current =
    choice === "example"
      ? undefined
      : (workouts.find((r) => r.id === choice) ??
        workouts.find((r) => !r.demo));
  return (
    <section className="workoutMap">
      <div className="line">
        <h2>Muskelkart</h2>
        <select
          aria-label="Velg styrkeøkt"
          value={current?.id ?? "example"}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="example">Eksempel · Knebøy</option>
          {workouts.map((row) => (
            <option key={row.id} value={row.id}>
              {row.title} ·{" "}
              {fmt(row.d, { day: "numeric", month: "short", year: "numeric" })}{" "}
              · {row.t}
              {row.demo ? " · Eksempel" : ""}
            </option>
          ))}
        </select>
      </div>
      <MuscleMap
        key={current?.id ?? "example"}
        exercises={current?.exercises ?? example}
      />
      <button className="text" onClick={() => openDialog(1, current)}>
        {current ? "Rediger styrkeøkt" : "Registrer styrkeøkt"}
      </button>
    </section>
  );
}
