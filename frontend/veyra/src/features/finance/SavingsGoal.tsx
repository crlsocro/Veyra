import { num } from "../../utils/dates";
import { sum } from "../../utils/entries";
import { Meter } from "../../components/Meter";
import { useApp } from "../../context/AppContext";
export function SavingsGoal() {
  const { prefs, setModal, rows } = useApp();
  const all = sum(rows, "Sparing");
  return (
    <>
      <div className="line">
        <h2>{prefs.goalName}</h2>
        <button className="text" onClick={() => setModal(6)}>
          Endre mål
        </button>
      </div>
      <p>
        {num(all)} av {num(prefs.goal)} kr ·{" "}
        {Math.floor((100 * all) / prefs.goal)} %
      </p>
      <Meter v={all} max={prefs.goal} />
    </>
  );
}
