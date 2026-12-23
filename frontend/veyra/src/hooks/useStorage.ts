import { useState, useEffect } from "react";
import { loadSnapshot, persistSnapshot } from "../services/storage";
export function useStorage(today: string) {
  const [saved] = useState(() => loadSnapshot(today));
  const [rows, setRows] = useState(saved.rows);
  const [prefs, setPreferences] = useState(saved.prefs);
  const [clock, setClock] = useState(saved.clock);
  const [holdings, setHoldings] = useState(saved.holdings);
  useEffect(() => {
    try {
      persistSnapshot({ rows, prefs, clock, holdings });
    } catch {
      alert(
        "Lagring mislyktes. Frigjør plass i nettleseren før du lukker siden.",
      );
    }
  }, [rows, prefs, clock, holdings]);
  return {
    rows,
    setRows,
    prefs,
    setPreferences,
    clock,
    setClock,
    holdings,
    setHoldings,
  };
}
