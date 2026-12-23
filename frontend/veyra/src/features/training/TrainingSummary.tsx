import { num, duration } from "../../utils/dates";
import { sum } from "../../utils/entries";
import { useApp } from "../../context/AppContext";
export function TrainingSummary() {
  const { entries, openDialog } = useApp();
  return (
    <>
      <h2>Denne uken</h2>
      <p>
        {duration(sum(entries(1)))} totalt ·{" "}
        {num(entries(1).reduce((a, r) => a + (r.km || 0), 0))} km løpt
      </p>
      <button className="text" onClick={() => openDialog(1)}>
        Registrer styrke eller løping
      </button>
    </>
  );
}
