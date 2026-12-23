import { Portfolio } from "../features/finance/Portfolio";
import { WorkoutMap } from "../features/training/MuscleMap";
import { RunningOverview } from "../features/training/RunningOverview";
import { style } from "../components/theme";
import { Chart } from "../components/Chart";
import { useApp } from "../context/AppContext";
import { SummaryCard } from "../components/SummaryCard";
import { EntryList } from "../components/EntryList";
import { Dashboard } from "../features/dashboard/Dashboard";
import { TrainingSummary } from "../features/training/TrainingSummary";
import { NutritionDetails } from "../features/nutrition/NutritionDetails";
import { NutritionSummary } from "../features/nutrition/NutritionSummary";
import { WorkSummary } from "../features/work/WorkSummary";
import { SavingsGoal } from "../features/finance/SavingsGoal";
import { FinanceOverview } from "../features/finance/FinanceOverview";
import { WorkReport } from "../features/work/WorkReport";
export function ModulePage() {
  const { page, rows, selectedDate, entries } = useApp();
  const Summary = [
    Dashboard,
    TrainingSummary,
    NutritionSummary,
    WorkSummary,
    SavingsGoal,
  ][page];
  return (
    <>
      <div className="summary" style={style(page)}>
        <SummaryCard m={page} />
        <section>
          <Summary />
        </section>
      </div>
      {page === 1 && <WorkoutMap key={selectedDate} />}
      {page === 1 && <RunningOverview />}
      {page === 2 && <NutritionDetails />}
      {page === 4 && <Portfolio />}
      {page === 4 && <FinanceOverview />}
      {page === 3 && <WorkReport />}
      <div className="columns">
        <Chart
          key={page}
          rows={rows}
          selectedDate={selectedDate}
          start={page}
        />
        <section>
          <h2>
            {
              [
                "",
                "Ukens økter",
                "Dagens måltider",
                "Dagens arbeidstid",
                "Transaksjoner",
              ][page]
            }
          </h2>
          <EntryList items={entries(page)} />
          {!entries(page).length && <p>Ingen registreringer i perioden.</p>}
        </section>
      </div>
    </>
  );
}
