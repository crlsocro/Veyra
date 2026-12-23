import { useState } from "react";
import { defaults } from "../../config/modules";
import { exportSnapshot } from "../../services/storage";
import { useApp } from "../../context/AppContext";
export function SettingsForm() {
  const {
    prefs,
    setPreferences,
    setModal,
    setRows,
    rows,
    clock,
    today,
    hasDemo,
    holdings,
  } = useApp();
  const [training, setTraining] = useState(false);
  return (
    <form
      onInvalidCapture={(e) =>
        setTraining((e.target as HTMLInputElement).name === "incrementKg")
      }
      onSubmit={(e) => {
        e.preventDefault();
        let f = new FormData(e.currentTarget);
        setPreferences({
          ...prefs,
          ...Object.fromEntries(
            [...f].map(([k, v]) => [
              k,
              typeof prefs[k as keyof typeof defaults] === "number"
                ? Number(v)
                : String(v).trim(),
            ]),
          ),
        } as typeof prefs);
        setModal(0);
      }}
    >
      <div className="settingsTabs">
        <button
          type="button"
          aria-pressed={!training}
          onClick={() => setTraining(false)}
        >
          Generelt
        </button>
        <button
          type="button"
          aria-pressed={training}
          onClick={() => setTraining(true)}
        >
          Trening
        </button>
      </div>
      <div hidden={training} className="settingGroup">
        {Object.keys(defaults)
          .filter((k) => k !== "incrementKg")
          .map((k, i) => (
            <label key={k}>
              {
                [
                  "Navn",
                  "Timer per arbeidsdag",
                  "Kalorier per dag",
                  "Treningsøkter per uke",
                  "Sparemål (kr)",
                  "Navn på sparemål",
                  "Månedlig sparing (kr)",
                ][i]
              }
              <input
                name={k}
                required
                type={i === 0 || i === 5 ? "text" : "number"}
                min={i === 1 ? 0.25 : 1}
                max={i === 1 ? 24 : undefined}
                step={i === 1 ? 0.25 : 1}
                defaultValue={prefs[k as keyof typeof defaults]}
              />
            </label>
          ))}
      </div>
      <div hidden={!training} className="settingGroup">
        <label>
          Vektøkning per økt (kg)
          <input
            required
            name="incrementKg"
            type="number"
            min="0"
            step="0.01"
            defaultValue={prefs.incrementKg}
          />
        </label>
        <small>
          Ved gjentakelse får hvert sett forrige vekt pluss denne økningen. Sett
          0 for uendret vekt. Kroppsvekt (0 kg) endres ikke.
        </small>
      </div>
      <button className="primary">Lagre</button>
      {hasDemo && (
        <button
          type="button"
          className="danger"
          onClick={() => {
            if (
              confirm(
                "Fjern alle gjenværende eksempeldata? Egne registreringer beholdes.",
              )
            ) {
              setRows(rows.filter((r) => !r.demo));
              setModal(0);
            }
          }}
        >
          Fjern eksempeldata
        </button>
      )}
      <small>Data lagres i denne nettleseren.</small>
      <button
        type="button"
        className="text"
        onClick={() => {
          exportSnapshot({ rows, prefs, clock, holdings }, today);
        }}
      >
        Eksporter data (JSON)
      </button>
    </form>
  );
}
