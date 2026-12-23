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
  } = useApp();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        let f = new FormData(e.currentTarget);
        setPreferences(
          Object.fromEntries(
            [...f].map(([k, v]) => [
              k,
              typeof prefs[k as keyof typeof prefs] === "number"
                ? Number(v)
                : String(v).trim(),
            ]),
          ) as typeof prefs,
        );
        setModal(0);
      }}
    >
      {Object.keys(defaults).map((k, i) => (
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
            defaultValue={prefs[k as keyof typeof prefs]}
          />
        </label>
      ))}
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
          exportSnapshot({ rows, prefs, clock }, today);
        }}
      >
        Eksporter data (JSON)
      </button>
    </form>
  );
}
