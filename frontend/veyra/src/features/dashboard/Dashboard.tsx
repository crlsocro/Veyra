import { Chart } from "../../components/Chart";
import { useApp } from "../../context/AppContext";
import { SummaryCard } from "../../components/SummaryCard";
import { EntryList } from "../../components/EntryList";
export function Dashboard() {
  const { rows, selectedDate, setModal } = useApp();
  const recent = rows.filter((r) => r.d <= selectedDate);

  return (
    <>
      <div className="cards">
        {[1, 2, 3, 4].map((m) => (
          <SummaryCard key={m} m={m} />
        ))}
      </div>
      <div className="columns">
        <Chart rows={rows} selectedDate={selectedDate} start={1} />
        <section>
          <div className="line">
            <h2>Siste aktivitet</h2>
            <button className="text" onClick={() => setModal(7)}>
              Vis alle
            </button>
          </div>
          <EntryList items={recent} limit={5} />
          {!recent.length && <p>Ingen aktivitet ennå.</p>}
        </section>
      </div>
    </>
  );
}
