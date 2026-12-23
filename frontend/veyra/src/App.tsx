import { Check } from "lucide-react";
import { useAppState } from "./hooks/useAppState";
import { AppContext } from "./context/AppContext";
import { Header } from "./layout/Header";
import { PageHeader } from "./layout/PageHeader";
import { Footer } from "./layout/Footer";
import { Dashboard } from "./features/dashboard/Dashboard";
import { ModulePage } from "./layout/ModulePage";
import { AppDialog } from "./components/AppDialog";
export function App() {
  const state = useAppState();
  const { page, modal, message } = state;
  return (
    <AppContext.Provider value={state}>
      <Header />
      <main>
        <PageHeader />
        {page === 0 ? <Dashboard /> : <ModulePage />}
        <Footer />
      </main>
      {modal > 0 && <AppDialog />}
      {message && (
        <div className="toast">
          <Check />
          {message}
        </div>
      )}
    </AppContext.Provider>
  );
}
