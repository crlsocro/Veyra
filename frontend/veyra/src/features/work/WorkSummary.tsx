import { holiday } from "./holidays";
import { Play, Square } from "lucide-react";
import { duration } from "../../utils/dates";
import { useApp } from "../../context/AppContext";
export function WorkSummary() {
  const {
    clock,
    elapsed,
    values,
    max,
    stopShift,
    setClock,
    setSelectedDate,
    today,
    selectedDate,
  } = useApp();
  const red = holiday(selectedDate) || holiday(today);
  return (
    <>
      <h2>
        {clock ? "På jobb · " + duration(Math.max(0, elapsed)) : "Arbeidsdag"}
      </h2>
      {red && <small className="holidayName">{red} · Fri</small>}
      <p>Lunsj er inkludert · {duration(values[3] - max[3])} mot dagsmålet</p>
      <button
        disabled={!clock && !!red}
        className="primary"
        onClick={() =>
          clock ? stopShift() : (setClock(Date.now()), setSelectedDate(today))
        }
      >
        {clock ? (
          <>
            <Square />
            Avslutt dagen
          </>
        ) : (
          <>
            <Play />
            Start arbeidsdag
          </>
        )}
      </button>
    </>
  );
}
