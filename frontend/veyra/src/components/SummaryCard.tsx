import { names } from "../config/modules";
import { num, duration } from "../utils/dates";
import { icons, style } from "./theme";
import { Meter } from "./Meter";
import { useApp } from "../context/AppContext";
export function SummaryCard({ m }: { m: number }) {
  const { prefs, values, max, openDialog, page, navigate } = useApp();
  const sub = [
    "",
    "av " + prefs.training + " økter denne uken",
    "av " + num(prefs.cal) + " kcal i dag",
    max[3] ? "av " + num(prefs.work) + " timer" : "Fri · 0 timer forventet",
    "av " + num(prefs.monthly) + " kr spart",
  ];
  const Icon = icons[m];

  return (
    <button
      style={style(m)}
      className="card"
      key={m}
      onClick={() => (page ? openDialog(m) : navigate(m))}
    >
      <div className="cardName">
        <Icon size={19} />
        {m === 4 ? "Sparing" : names[m]}
      </div>
      <div className={"art art" + m} />
      <strong>
        {m === 3 ? duration(values[m]) : num(values[m])}{" "}
        <em>{["", values[m] === 1 ? "økt" : "økter", "kcal", "", "kr"][m]}</em>
      </strong>
      <small>{sub[m]}</small>
      <Meter v={values[m]} max={max[m]} />
    </button>
  );
}
