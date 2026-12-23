import { Footprints } from "lucide-react";
import { icons, style } from "./theme";
export function Badge({ m, run = false }: { m: number; run?: boolean }) {
  let Icon = run ? Footprints : icons[m];
  return (
    <i style={style(m)}>
      <Icon size={20} />
    </i>
  );
}
