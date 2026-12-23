import { Clock3 } from "lucide-react";
import { duration } from "../utils/dates";
import { useApp } from "../context/AppContext";
export function Footer() {
  const { hasDemo, setModal, clock, navigate, elapsed } = useApp();
  return (
    <footer>
      {hasDemo && (
        <button onClick={() => setModal(6)}>Eksempeldata · Administrer</button>
      )}
      {!!clock && (
        <button className="text" onClick={() => navigate(3)}>
          <Clock3 />
          På jobb · {duration(Math.max(0, elapsed))}
        </button>
      )}
    </footer>
  );
}
