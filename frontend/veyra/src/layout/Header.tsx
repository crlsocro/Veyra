import { Settings } from "lucide-react";
import { names } from "../config/modules";
import { icons } from "../components/theme";
import { useApp } from "../context/AppContext";
export function Header() {
  const { prefs, page, navigate, setModal } = useApp();
  return (
    <header>
      <nav>
        <button className="logo" onClick={() => navigate(0)}>
          <svg viewBox="0 0 42 38" width="38">
            <defs>
              <linearGradient id="v" x2=".8" y2="1">
                <stop stopColor="#80ccff" />
                <stop offset="1" stopColor="#5263ff" />
              </linearGradient>
            </defs>
            <path
              fill="url(#v)"
              d="M0 4Q0 2 2 2H10Q13 2 14 5L22 22 30 5Q31 2 34 2H40Q42 2 41 5L27 34Q26 36 23 36H18Q15 36 14 34Z"
            />
            <path fill="#9ee1ff" d="M17 3H25L21 12Z" />
          </svg>
          Veyra
        </button>
        <div className="tabs">
          {names.map((s, i) => {
            let Icon = icons[i];
            return (
              <button
                key={s}
                className={page === i ? "active" : ""}
                onClick={() => navigate(i)}
              >
                <Icon size={18} />
                {s}
              </button>
            );
          })}
        </div>
        <button
          className="gear"
          aria-label="Innstillinger"
          onClick={() => setModal(6)}
        >
          <Settings size={21} />
        </button>
        <button className="avatar" onClick={() => setModal(6)}>
          {prefs.name === "Christian"
            ? "CL"
            : prefs.name.slice(0, 2).toUpperCase()}
        </button>
      </nav>
    </header>
  );
}
