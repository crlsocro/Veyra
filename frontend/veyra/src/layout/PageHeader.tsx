import { Plus, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { names } from "../config/modules";
import { shift, fmt, cap } from "../utils/dates";
import { useApp } from "../context/AppContext";
export function PageHeader() {
  const { page, now, prefs, selectedDate, setSelectedDate, today, openDialog } =
    useApp();
  return (
    <div className="line intro">
      <div>
        <h1>
          {page
            ? names[page]
            : (now.getHours() < 10
                ? "God morgen"
                : now.getHours() < 17
                  ? "God dag"
                  : "God kveld") +
              ", " +
              prefs.name}
          {!page && <span>.</span>}
        </h1>
        <div className="date">
          <CalendarDays size={16} />
          {cap(
            fmt(selectedDate, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }),
          )}
        </div>
      </div>
      <div className="controls">
        <div className="switch">
          <button
            aria-label="Forrige"
            onClick={() => setSelectedDate(shift(selectedDate, -1, page === 4))}
          >
            <ChevronLeft />
          </button>
          <button onClick={() => setSelectedDate(today)}>
            {page === 4 ? cap(fmt(selectedDate, { month: "long" })) : "I dag"}
          </button>
          <button
            aria-label="Neste"
            onClick={() => setSelectedDate(shift(selectedDate, 1, page === 4))}
          >
            <ChevronRight />
          </button>
        </div>
        <button className="primary" onClick={() => openDialog(page || 5)}>
          <Plus />
          Legg til
        </button>
      </div>
    </div>
  );
}
