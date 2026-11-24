import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, CalendarDays, ChevronDown, Clock3,
  Dumbbell, Footprints, Gauge, Plus, Search, Timer, TrendingUp,
  Waves, X, Zap
} from "lucide-react";
import { trainingApi } from "./api";
import type { Exercise, RunningSession, TrainingOverview, Workout } from "./types";

type Tab = "overview" | "workouts" | "running" | "exercises";

const fallbackOverview: TrainingOverview = {
  workoutsThisWeek: 0, runningDistanceThisWeekKm: 0,
  totalWorkoutMinutesThisWeek: 0, exerciseCount: 0, totalWorkouts: 0
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric"
  });
}

function pace(seconds: number) {
  if (!seconds) return "–";
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs} /km`;
}

function App() {
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState(fallbackOverview);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [runs, setRuns] = useState<RunningSession[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<"workout" | "run" | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [o, w, r, e] = await Promise.all([
        trainingApi.overview(), trainingApi.workouts(),
        trainingApi.runs(), trainingApi.exercises()
      ]);
      setOverview(o); setWorkouts(w); setRuns(r); setExercises(e);
    } catch {
      setError("Couldn't reach the Veyra API. Start PostgreSQL and the .NET backend, then refresh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const recentWorkouts = useMemo(() => workouts.slice(0, 4), [workouts]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Activity size={22} /></div>
          <span>veyra</span>
          <span className="brand-beta">PERSONAL</span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          <button className={`nav-item ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")}><Waves size={18}/> Overview</button>
          <button className={`nav-item ${tab === "workouts" ? "active" : ""}`} onClick={() => setTab("workouts")}><Dumbbell size={18}/> Strength training</button>
          <button className={`nav-item ${tab === "running" ? "active" : ""}`} onClick={() => setTab("running")}><Footprints size={18}/> Running</button>
          <button className={`nav-item ${tab === "exercises" ? "active" : ""}`} onClick={() => setTab("exercises")}><Zap size={18}/> Exercise library</button>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">V</div>
            <div><strong>Personal workspace</strong><small>Local development</small></div>
            <ChevronDown size={15}/>
          </div>
          <div className="api-status"><span className={`status-dot ${error ? "offline" : ""}`}/>{error ? "API disconnected" : loading ? "Connecting…" : "API connected"}</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">Veyra <span>/</span> Training</div>
          <div className="top-actions">
            <span className="today-label"><CalendarDays size={15}/>{new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</span>
            <div className="avatar small">V</div>
          </div>
        </header>

        <div className="content">
          {error && <div className="error-banner">{error} <button onClick={() => void load()}>Retry</button></div>}
          {tab === "overview" && (
            <>
              <section className="page-heading">
                <div><div className="eyebrow">YOUR PERFORMANCE</div><h1>Training overview</h1><p>A clear picture of your training progress.</p></div>
                <button className="primary-button" onClick={() => setModal("workout")}><Plus size={17}/> Log workout</button>
              </section>

              <section className="hero-card">
                <div className="hero-glow"/>
                <div className="hero-copy"><span className="hero-tag"><Activity size={14}/> YOUR TRAINING, YOUR PACE</span><h2>Small steps.<br/><em>Stronger every day.</em></h2><p>Consistency is what turns effort into progress. Keep showing up.</p><button className="hero-button" onClick={() => setModal("workout")}>Start a workout <ArrowUpRight size={16}/></button></div>
                <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-icon"><Dumbbell size={54}/></div><div className="floating-chip"><TrendingUp size={15}/> Progress starts here</div></div>
              </section>

              <div className="section-heading"><div><h2>This week</h2><p>Your training at a glance</p></div><span className="muted-label">LIVE FROM YOUR API</span></div>
              <section className="stats-grid">
                <StatCard icon={<Dumbbell/>} label="Strength sessions" value={String(overview.workoutsThisWeek)} detail={`${overview.totalWorkouts} total workouts`} tone="blue"/>
                <StatCard icon={<Footprints/>} label="Running distance" value={`${Number(overview.runningDistanceThisWeekKm).toFixed(1)} km`} detail={`${runs.length} recorded runs`} tone="violet"/>
                <StatCard icon={<Clock3/>} label="Strength duration" value={`${Math.floor(overview.totalWorkoutMinutesThisWeek / 60)}h ${overview.totalWorkoutMinutesThisWeek % 60}m`} detail="This week" tone="cyan"/>
                <StatCard icon={<Zap/>} label="Exercise library" value={String(overview.exerciseCount)} detail="Available exercises" tone="indigo"/>
              </section>

              <div className="two-column">
                <section className="panel">
                  <div className="panel-heading"><div><h3>Recent workouts</h3><p>Your latest strength sessions</p></div><button className="text-button" onClick={() => setTab("workouts")}>View all <ArrowUpRight size={14}/></button></div>
                  {recentWorkouts.length === 0 ? <EmptyState text="Your strength sessions will appear here."/> : recentWorkouts.map(w => <WorkoutRow key={w.id} workout={w}/>)}
                </section>
                <section className="panel">
                  <div className="panel-heading"><div><h3>Recent runs</h3><p>Your latest running sessions</p></div><button className="text-button" onClick={() => setTab("running")}>View all <ArrowUpRight size={14}/></button></div>
                  {runs.length === 0 ? <EmptyState text="Your running sessions will appear here."/> : runs.slice(0, 4).map(r => <RunRow key={r.id} run={r}/>)}
                </section>
              </div>
            </>
          )}

          {tab === "workouts" && <section className="page-section"><div className="page-heading"><div><div className="eyebrow">STRENGTH</div><h1>Workouts</h1><p>Track your sets, reps and progressive overload.</p></div><button className="primary-button" onClick={() => setModal("workout")}><Plus size={17}/> Log workout</button></div><div className="panel">{workouts.length ? workouts.map(w => <WorkoutRow key={w.id} workout={w}/>) : <EmptyState text="No workouts yet. Log your first strength session."/ >}</div></section>}

          {tab === "running" && <section className="page-section"><div className="page-heading"><div><div className="eyebrow">ENDURANCE</div><h1>Running</h1><p>Distance, pace and running history.</p></div><button className="primary-button" onClick={() => setModal("run")}><Plus size={17}/> Log run</button></div><div className="panel">{runs.length ? runs.map(r => <RunRow key={r.id} run={r}/>) : <EmptyState text="No runs yet. Log your first running session."/ >}</div></section>}

          {tab === "exercises" && <section className="page-section"><div className="page-heading"><div><div className="eyebrow">LIBRARY</div><h1>Exercise library</h1><p>Exercises available for your strength sessions.</p></div><span className="count-pill">{exercises.length} exercises</span></div><div className="exercise-grid">{exercises.map(e => <div className="exercise-card" key={e.id}><div className="exercise-icon"><Dumbbell size={19}/></div><div><strong>{e.name}</strong><span>{e.muscleGroup} · {e.equipment}</span></div></div>)}</div></section>}
        </div>
      </main>

      {modal && <TrainingModal type={modal} exercises={exercises} onClose={() => setModal(null)} onSaved={async () => { setModal(null); await load(); }}/>}
    </div>
  );
}

function StatCard({ icon, label, value, detail, tone }: { icon: React.ReactNode; label: string; value: string; detail: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="empty-state"><div className="empty-icon"><Activity size={21}/></div><p>{text}</p></div>;
}

function WorkoutRow({ workout }: { workout: Workout }) {
  return <div className="history-row"><div className="row-icon blue"><Dumbbell size={18}/></div><div className="row-main"><strong>{workout.name}</strong><span>{formatDate(workout.performedAtUtc)} · {workout.exercises.length} exercises · {workout.totalSets} sets</span></div><div className="row-trailing"><strong>{workout.durationMinutes} min</strong><span>Duration</span></div></div>;
}

function RunRow({ run }: { run: RunningSession }) {
  return <div className="history-row"><div className="row-icon violet"><Footprints size={18}/></div><div className="row-main"><strong>{Number(run.distanceKm).toFixed(2)} km run</strong><span>{formatDate(run.performedAtUtc)} · {Math.round(run.durationSeconds / 60)} min</span></div><div className="row-trailing"><strong>{pace(Number(run.paceSecondsPerKm))}</strong><span>Average pace</span></div></div>;
}

function TrainingModal({ type, exercises, onClose, onSaved }: { type: "workout" | "run"; exercises: Exercise[]; onClose: () => void; onSaved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("Strength workout");
  const [duration, setDuration] = useState(60);
  const [exerciseId, setExerciseId] = useState(exercises[0]?.id ?? "");
  const [reps, setReps] = useState(8);
  const [weight, setWeight] = useState(40);
  const [distance, setDistance] = useState(5);
  const [minutes, setMinutes] = useState(30);
  const [heartRate, setHeartRate] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      if (type === "workout") {
        await trainingApi.createWorkout({
          name, performedAtUtc: new Date().toISOString(), durationMinutes: duration,
          exercises: [{ exerciseId, sets: [{ reps, weightKg: weight }, { reps, weightKg: weight }] }]
        });
      } else {
        await trainingApi.createRun({
          performedAtUtc: new Date().toISOString(), distanceKm: distance,
          durationSeconds: minutes * 60, averageHeartRate: heartRate ? Number(heartRate) : null
        });
      }
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save entry.");
    } finally { setBusy(false); }
  }

  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><form className="modal" onSubmit={submit}>
    <div className="modal-head"><div><div className="eyebrow">TRAINING LOG</div><h2>{type === "workout" ? "Log a workout" : "Log a run"}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={19}/></button></div>
    {type === "workout" ? <>
      <label>Workout name<input value={name} onChange={e => setName(e.target.value)} required/></label>
      <label>Exercise<select value={exerciseId} onChange={e => setExerciseId(e.target.value)} required>{exercises.map(x => <option value={x.id} key={x.id}>{x.name} · {x.muscleGroup}</option>)}</select></label>
      <div className="form-grid"><label>Reps per set<input type="number" min="1" value={reps} onChange={e => setReps(Number(e.target.value))}/></label><label>Weight (kg)<input type="number" min="0" step="0.5" value={weight} onChange={e => setWeight(Number(e.target.value))}/></label></div>
      <label>Duration (minutes)<input type="number" min="0" value={duration} onChange={e => setDuration(Number(e.target.value))}/></label>
    </> : <>
      <div className="form-grid"><label>Distance (km)<input type="number" min="0.1" step="0.01" value={distance} onChange={e => setDistance(Number(e.target.value))}/></label><label>Duration (minutes)<input type="number" min="1" value={minutes} onChange={e => setMinutes(Number(e.target.value))}/></label></div>
      <label>Average heart rate (optional)<input type="number" min="1" value={heartRate} onChange={e => setHeartRate(e.target.value)} placeholder="e.g. 145"/></label>
    </>}
    {error && <div className="form-error">{error}</div>}
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save session"}</button></div>
  </form></div>;
}

export default App;
