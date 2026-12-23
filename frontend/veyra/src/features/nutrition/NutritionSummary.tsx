import { Camera } from "lucide-react";
import { num } from "../../utils/dates";
import { useApp } from "../../context/AppContext";
export function NutritionSummary() {
  const { entries, openDialog, prefs, values } = useApp();
  return (
    <>
      <h2>
        {num(Math.abs(prefs.cal - values[2]))} kcal{" "}
        {values[2] > prefs.cal ? "over målet" : "igjen"}
      </h2>
      <p>{entries(2).length} måltider registrert</p>
      <button className="text" onClick={() => openDialog(2)}>
        <Camera /> Registrer med bilde
      </button>
    </>
  );
}
