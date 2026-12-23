import { X } from "lucide-react";
import { names } from "../config/modules";
import { label } from "../utils/entries";
import { Badge } from "./Badge";
import { useApp } from "../context/AppContext";
import { EntryList } from "./EntryList";
import { SettingsForm } from "../features/settings/SettingsForm";
import { EntryForm } from "../features/entries/EntryForm";
export function AppDialog() {
  const {
    modal,
    editingEntry,
    setModal,
    openDialog,
    rows,
    selectedDate,
    setRows,
    setMessage,
    setSelectedDate,
  } = useApp();
  return (
    <div
      className="veil"
      onMouseDown={(e) => e.target === e.currentTarget && setModal(0)}
    >
      <section role="dialog" aria-modal="true">
        <div className="line">
          <h2>
            {modal === 5
              ? "Legg til"
              : modal === 6
                ? "Innstillinger"
                : modal === 7
                  ? "Aktivitet"
                  : (editingEntry ? "Rediger · " : "Ny registrering · ") +
                    names[modal]}
          </h2>
          <button aria-label="Lukk" onClick={() => setModal(0)}>
            <X />
          </button>
        </div>
        {modal === 5 ? (
          [1, 2, 3, 4].map((m) => (
            <button key={m} className="row" onClick={() => openDialog(m)}>
              <Badge m={m} />
              {names[m]}
            </button>
          ))
        ) : modal === 7 ? (
          <EntryList items={rows} />
        ) : modal === 6 ? (
          <SettingsForm />
        ) : (
          <EntryForm
            moduleId={modal}
            meals={rows.filter((x) => x.img)}
            current={editingEntry}
            selectedDate={selectedDate}
            save={(r) => {
              setRows([
                ...rows.filter((a) => a.id !== editingEntry?.id),
                ...(r ? [r] : []),
              ]);
              if (r) {
                setSelectedDate(r.d);
                setMessage("Lagret · " + label(r));
              }
              setModal(0);
            }}
          />
        )}
      </section>
    </div>
  );
}
