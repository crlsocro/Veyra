import React from "react";
import {
  LayoutGrid,
  Dumbbell,
  Utensils,
  BriefcaseBusiness,
  Wallet,
} from "lucide-react";
export const icons = [
  LayoutGrid,
  Dumbbell,
  Utensils,
  BriefcaseBusiness,
  Wallet,
];
export const colors = ["", "#609aff", "#ff9958", "#af8aff", "#42daba"];
export const style = (m: number) =>
  ({ "--c": colors[m] }) as React.CSSProperties;
