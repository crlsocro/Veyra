import { month, fmt, cap, num } from "../../utils/dates";
import { sum } from "../../utils/entries";
import { useApp } from "../../context/AppContext";
export function FinanceOverview() {
  const { entries, rows, selectedDate, setSelectedDate } = useApp();
  const cash = entries(4),
    income = sum(cash, "Lønn"),
    spent = sum(cash, "Utgift"),
    saving = sum(cash, "Sparing");
  return (
    <section>
      <h2>{cap(fmt(selectedDate, { month: "long", year: "numeric" }))}</h2>
      <div className="stats">
        {[income, spent, saving, income - spent - saving].map((v, i) => (
          <div key={i}>
            <small>{["Lønn", "Utgifter", "Spart", "Til overs"][i]}</small>
            {num(v)} kr
          </div>
        ))}
      </div>
      <details>
        <summary>Alle måneder</summary>
        {Array.from(
          new Set(rows.filter((r) => r.m === 4).map((r) => month(r.d))),
        )
          .sort()
          .reverse()
          .map((k) => {
            let a = rows.filter((r) => r.m === 4 && month(r.d) === k);
            return (
              <button
                className="row"
                key={k}
                onClick={() => setSelectedDate(k + "-01")}
              >
                {k} · Lønn {num(sum(a, "Lønn"))} · Utgifter{" "}
                {num(sum(a, "Utgift"))} · Spart {num(sum(a, "Sparing"))} kr
              </button>
            );
          })}
      </details>
    </section>
  );
}
