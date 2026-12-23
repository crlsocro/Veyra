import React from "react";
import type { useAppState } from "../hooks/useAppState";
export const AppContext = React.createContext<ReturnType<
  typeof useAppState
> | null>(null);
export function useApp() {
  const context = React.useContext(AppContext);
  if (!context) throw new Error("Missing AppContext provider");
  return context;
}
