import { useMemo, useState } from "react";
import { ChartNoAxesCombined, Plus, X, Pencil } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { num, shift } from "../../utils/dates";
import { history, latest, updateDay, type Holding } from "./portfolioHistory";
import { ValueChart, fullDate } from "./ValueChart";

const periods = [
  [7, "7 d"],
  [30, "30 d"],
  [90, "90 d"],
  [365, "1 år"],
  [0, "Alt"],
] as const;
const empty: Holding[] = [];
export function Portfolio() {
  const { holdings = empty, setHoldings, today, setMessage } = useApp();
  const [filter, setFilter] = useState("all");
  const [days, setDays] = useState(0);
  const [mode, setMode] = useState<"add" | "update" | Holding>();
  const [date, setDate] = useState(today);
  const selected = useMemo(
    () =>
      holdings.filter(
        (h) => filter === "all" || filter === h.kind || filter === h.id,
      ),
    [filter, holdings],
  );
  const points = useMemo(
    () => history(selected, today, days),
    [selected, today, days],
  );
  const close = () => setMode(undefined);
  function finish(items: Holding[], message: string) {
    setHoldings(items);
    setMessage(message);
    close();
  }
  function start(action: typeof mode) {
    setDate(today);
    setMode(action);
  }
  const editing = typeof mode === "object" ? mode : undefined;
  return (
    <section className="portfolio">
      <div className="line portfolioHeader">
        <h2>
          <ChartNoAxesCombined />
          Aksjer og fond
        </h2>
        <div>
          {holdings.length > 0 && (
            <button className="text" onClick={() => start("add")}>
              <Plus />
              Ny beholdning
            </button>
          )}
          <button
            className="primary"
            onClick={() => start(holdings.length ? "update" : "add")}
          >
            {holdings.length ? "Oppdater verdier" : "Legg til beholdning"}
          </button>
        </div>
      </div>
      {!holdings.length && !mode && (
        <p>
          Registrer verdien av en aksje eller et fond i kroner. Følg utviklingen
          for hver beholdning og hele porteføljen.
        </p>
      )}
      {mode && (
        <form
          className="holdingForm"
          key={editing?.id ?? String(mode)}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            if (mode === "update") {
              const updates: Record<string, number> = {};
              for (const h of holdings) {
                const raw = data.get(h.id);
                if (typeof raw === "string" && raw !== "")
                  updates[h.id] = Number(raw);
              }
              if (!Object.keys(updates).length) {
                setMessage("Fyll inn minst én verdi");
                return;
              }
              finish(
                updateDay(holdings, date, updates),
                "Verdier lagret · " + fullDate(date),
              );
              return;
            }
            const name = String(data.get("name")).trim(),
              kind = data.get("kind") as Holding["kind"];
            if (
              holdings.some(
                (h) =>
                  h.id !== editing?.id &&
                  h.kind === kind &&
                  h.name.toLowerCase() === name.toLowerCase(),
              )
            ) {
              setMessage(
                "Beholdningen finnes allerede. Bruk Oppdater verdier.",
              );
              return;
            }
            if (editing) {
              finish(
                holdings.map((h) =>
                  h.id === editing.id ? { ...h, name, kind } : h,
                ),
                "Beholdning endret",
              );
            } else {
              const holding = {
                name,
                kind,
                id: crypto.randomUUID(),
                values: { [date]: Number(data.get("value")) },
              };
              setFilter("all");
              setDays(0);
              finish([...holdings, holding], "Beholdning lagt til");
            }
          }}
        >
          <div className="line">
            <b>
              {editing
                ? "Rediger beholdning"
                : mode === "add"
                  ? "Ny beholdning"
                  : "Oppdater verdier"}
            </b>
            <button type="button" aria-label="Lukk skjema" onClick={close}>
              <X />
            </button>
          </div>
          {!editing && (
            <label>
              Verdidato
              <input
                type="date"
                required
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          )}
          {mode === "update" ? (
            <>
              <small>
                Oppgi total markedsverdi i NOK per beholdning. Tomme felt
                beholder forrige verdi. Bruk 0 ved fullstendig salg.
              </small>
              <div key={date} className="quoteGrid">
                {holdings.map((h) => {
                  const prior = latest(h, date);
                  return (
                    <label key={h.id}>
                      {h.name} · {h.kind}
                      <input
                        name={h.id}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step=".01"
                        defaultValue={h.values[date] ?? ""}
                        placeholder={
                          prior ? num(prior.value) + " kr" : "Verdi i kr"
                        }
                      />
                      <small>
                        {h.values[date] !== undefined
                          ? "Registrert denne dagen · kan endres"
                          : prior
                            ? "Sist målt " + fullDate(prior.date)
                            : "Ingen tidligere verdi"}
                      </small>
                    </label>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="quoteGrid">
                <label>
                  Type
                  <select name="kind" defaultValue={editing?.kind ?? "Aksje"}>
                    <option>Aksje</option>
                    <option>Fond</option>
                  </select>
                </label>
                <label>
                  Navn på beholdning
                  <input
                    name="name"
                    required
                    pattern=".*\S.*"
                    defaultValue={editing?.name}
                    placeholder="Navn eller ticker"
                  />
                </label>
                {!editing && (
                  <label>
                    Total markedsverdi (kr)
                    <input
                      type="number"
                      name="value"
                      inputMode="decimal"
                      min="0"
                      step=".01"
                      required
                    />
                  </label>
                )}
              </div>
            </>
          )}
          <div className="line">
            <button className="primary">
              {mode === "update" ? "Lagre verdier" : "Lagre beholdning"}
            </button>
            {editing && (
              <button
                type="button"
                className="danger"
                onClick={() => {
                  if (
                    confirm(
                      "Slette " + editing.name + " og hele verdihistorikken?",
                    )
                  ) {
                    setFilter("all");
                    finish(
                      holdings.filter((h) => h.id !== editing.id),
                      "Beholdning slettet",
                    );
                  }
                }}
              >
                Slett beholdning
              </button>
            )}
          </div>
          {editing && (
            <details>
              <summary>Registreringer · {editing.name}</summary>
              {Object.keys(editing.values)
                .sort()
                .reverse()
                .map((d) => (
                  <div className="line" key={d}>
                    <button
                      type="button"
                      className="text"
                      onClick={() => {
                        setDate(d);
                        setMode("update");
                      }}
                    >
                      {fullDate(d)} · {num(editing.values[d])} kr
                    </button>
                    {Object.keys(editing.values).length > 1 && (
                      <button
                        type="button"
                        className="danger"
                        onClick={() => {
                          if (
                            confirm("Slette verdien for " + fullDate(d) + "?")
                          ) {
                            const values = { ...editing.values };
                            delete values[d];
                            finish(
                              holdings.map((h) =>
                                h.id === editing.id ? { ...h, values } : h,
                              ),
                              "Registrering slettet",
                            );
                          }
                        }}
                      >
                        Slett
                      </button>
                    )}
                  </div>
                ))}
            </details>
          )}
        </form>
      )}
      {holdings.length > 0 && (
        <div className="portfolioGrid">
          <div>
            <div className="line portfolioControls">
              <select
                aria-label="Vis beholdning"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">Hele porteføljen</option>
                <option value="Aksje">Alle aksjer</option>
                <option value="Fond">Alle fond</option>
                {holdings.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} · {h.kind}
                  </option>
                ))}
              </select>
              <div>
                {periods.map(([n, title]) => (
                  <button
                    key={n}
                    aria-pressed={days === n}
                    onClick={() => setDays(n)}
                  >
                    {title}
                  </button>
                ))}
              </div>
            </div>
            <ValueChart key={filter + days} points={points} />
          </div>
          <div className="holdings">
            <div className="line">
              <b>Beholdninger</b>
              <small>
                {holdings.filter((h) => h.values[today] !== undefined).length}{" "}
                av {holdings.length} oppdatert i dag
              </small>
            </div>
            {holdings.map((h) => {
              const point = latest(h, today);
              const previous = point
                ? latest(h, shift(point.date, -1))
                : undefined;
              const delta =
                previous && point
                  ? Math.round((point.value - previous.value) * 100) / 100
                  : null;
              return (
                <div className="holding" key={h.id}>
                  <button
                    aria-pressed={filter === h.id}
                    onClick={() => setFilter(filter === h.id ? "all" : h.id)}
                  >
                    <div>
                      {h.name}
                      <small>
                        {h.kind} · {point ? fullDate(point.date) : "–"}
                      </small>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <b>{point ? num(point.value) + " kr" : "–"}</b>
                      {delta !== null && (
                        <small className={delta < 0 ? "loss" : "gain"}>
                          {delta > 0 ? "+" : ""}
                          {num(delta)} kr siden sist
                        </small>
                      )}
                    </div>
                  </button>
                  <button
                    aria-label={"Rediger " + h.name}
                    onClick={() => start(h)}
                  >
                    <Pencil />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
