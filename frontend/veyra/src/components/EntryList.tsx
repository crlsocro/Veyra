import { Entry } from "../types/entry";
import { fmt } from "../utils/dates";
import { label } from "../utils/entries";
import { Badge } from "./Badge";
import { useApp } from "../context/AppContext";
export function EntryList({
  items,
  limit,
}: {
  items: Entry[];
  limit?: number;
}) {
  const { today, openDialog } = useApp();
  return items
    .slice()
    .sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t))
    .slice(0, limit)
    .map((r) => (
      <button key={r.id} className="row" onClick={() => openDialog(r.m, r)}>
        {r.img ? <img src={r.img} /> : <Badge m={r.m} run={!!r.km} />}
        <div>
          <b>{r.title}</b>
          <small>
            {r.d === today ? "I dag" : fmt(r.d)} · {r.t}
            {r.end ? " – " + r.end : ""}
            {r.m === 4 ? " · " + r.type : ""}
          </small>
        </div>
        <span>{label(r)}</span>
      </button>
    ));
}
