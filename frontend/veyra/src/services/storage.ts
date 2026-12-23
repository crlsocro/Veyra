import type { Holding } from "../features/finance/portfolioHistory";
import { Entry } from "../types/entry";
import { defaults, Preferences } from "../config/modules";
import { demo } from "../data/demo";

export type Snapshot = {
  rows: Entry[];
  prefs: Preferences;
  clock: number;
  holdings?: Holding[];
};
const STORAGE_KEY = "veyra2";
export function loadSnapshot(today: string): Snapshot {
  const saved: Partial<Snapshot> | null = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "null",
  );
  return {
    rows: saved?.rows ?? demo(today),
    prefs: { ...defaults, ...saved?.prefs },
    clock: saved?.clock ?? 0,
    holdings: saved?.holdings,
  };
}
export function persistSnapshot(snapshot: Snapshot) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}
export function exportSnapshot(snapshot: Snapshot, today: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" }),
  );
  link.download = "veyra-" + today + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
