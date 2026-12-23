// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { App } from "../src/App";
import { defaults } from "../src/config/modules";
import { date } from "../src/utils/dates";

const read = () => JSON.parse(localStorage.getItem("veyra2")!);
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-23T10:00:00"));
  vi.stubGlobal("scrollTo", vi.fn());
  localStorage.setItem(
    "veyra2",
    JSON.stringify({ rows: [], prefs: defaults, clock: 0 }),
  );
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("keeps an existing saved meal and preferences across remounts", () => {
  const snapshot = {
    rows: [
      {
        id: "1",
        m: 2,
        d: date(new Date()),
        t: "09:00",
        title: "Yoghurt",
        type: "Måltid",
        value: 240,
      },
    ],
    prefs: { ...defaults, name: "Alex" },
    clock: 0,
  };
  localStorage.setItem("veyra2", JSON.stringify(snapshot));
  render(<App />);
  expect(screen.getByText("Yoghurt")).toBeTruthy();
  click("Kosthold");
  expect(screen.getByText(/2\s?160 kcal igjen/, { exact: false })).toBeTruthy();
  cleanup();
  render(<App />);
  expect(read()).toEqual(snapshot);
});
it.each([
  ["Trening", "Varighet (min)", "45", 1],
  ["Kosthold", "Kalorier (kcal)", "500", 2],
  ["Arbeidstid", "", "480", 3],
  ["Økonomi", "Beløp (kr)", "1000", 4],
] as const)("saves a new record in %s", (page, field, value, m) => {
  render(<App />);
  click(page);
  click("Legg til");
  if (page === "Trening") {
    fill("Navn", "Overkropp");
    fill("Øvelse 1", "Benkpress");
  }
  if (field)
    fireEvent.change(screen.getByLabelText(field), { target: { value } });
  click("Lagre");
  expect(read().rows[0]).toMatchObject({
    m,
    value: Number(value),
    d: date(new Date()),
  });
  expect(screen.queryByRole("dialog")).toBeNull();
});
it("switches reports and persists a running shift", () => {
  render(<App />);
  click("Arbeidstid");
  click("Vis måned");
  expect(
    screen.getByRole("heading", { name: /Måneds\s*rapport/ }),
  ).toBeTruthy();
  click("Start arbeidsdag");
  expect(read().clock).toBeGreaterThan(0);
  cleanup();
  render(<App />);
  click("Arbeidstid");
  click("Avslutt dagen");
  expect(read().clock).toBe(0);
});
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
it("saves different sets, uses the setting and repeats from the latest actual weight", () => {
  render(<App />);
  click("Innstillinger");
  fireEvent.click(
    screen.getByRole("button", { name: "Trening", pressed: false }),
  );
  fill("Vektøkning per økt (kg)", "1.25");
  click("Lagre");
  expect(read().prefs.incrementKg).toBe(1.25);
  click("Trening");
  click("Legg til");
  fill("Navn", "Bein");
  fill("Varighet (min)", "45");
  fill("Øvelse 1", "Knebøy");
  fill("Øvelse 1 sett 1 kg", "60");
  click("Legg til sett");
  fill("Øvelse 1 sett 2 kg", "65");
  fill("Øvelse 1 sett 2 reps", "5");
  click("Legg til øvelse");
  fill("Øvelse 2", "Planke");
  click("Lagre");
  const first = read().rows[0];
  expect(first.exercises[0].sets).toEqual([
    { reps: 8, kg: 60 },
    { reps: 5, kg: 65 },
  ]);
  click("Legg til");
  fill("Gjenta økt", first.id);
  expect(
    (screen.getByLabelText("Øvelse 1 sett 2 kg") as HTMLInputElement).value,
  ).toBe("66.25");
  fill("Øvelse 1 sett 1 kg", "62");
  click("Lagre");
  const second = read().rows[1];
  expect(second.exercises[1].sets[0].kg).toBe(0);
  expect(read().rows[0]).toEqual(first);
  click("Legg til");
  fill("Gjenta økt", second.id);
  expect(
    (screen.getByLabelText("Øvelse 1 sett 1 kg") as HTMLInputElement).value,
  ).toBe("63.25");
}, 30000);
it("shows red Christmas holidays and prevents starting and manually logging a shift", () => {
  render(<App />);
  click("Arbeidstid");
  const christmas = screen.getByRole("button", { name: /Første juledag.*0 t/ });
  expect(christmas.classList.contains("holiday")).toBe(true);
  fireEvent.click(christmas);
  expect(
    (
      screen.getByRole("button", {
        name: "Start arbeidsdag",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  click("Legg til");
  expect(
    (screen.getByRole("button", { name: "Lagre" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  expect(read().rows).toHaveLength(0);
}, 15000);
it("computes energy while typing, persists macros and recalculates edits", () => {
  render(<App />);
  click("Kosthold");
  click("Legg til");
  fill("Navn", "Lunsj");
  fill("Protein (g)", "30");
  fill("Fett (g)", "10");
  fill("Karbohydrater (g)", "50");
  const kcal = screen.getByLabelText("Kalorier (kcal)") as HTMLInputElement;
  expect(kcal.value).toBe("410");
  expect(kcal.readOnly).toBe(true);
  click("Lagre");
  expect(read().rows[0]).toMatchObject({
    value: 410,
    macros: { protein: 30, fat: 10, carbs: 50 },
  });
  cleanup();
  render(<App />);
  click("Kosthold");
  fireEvent.click(screen.getByText("Lunsj"));
  fill("Fett (g)", "10.5");
  click("Lagre");
  expect(read().rows).toHaveLength(1);
  expect(read().rows[0].value).toBe(414.5);
}, 30000);
it("saves weight by day, calculates BMI and retains history through settings", () => {
  render(<App />);
  click("Kosthold");
  fill("Høyde (cm)", "180");
  fill("Kroppsvekt (kg)", "81");
  expect(screen.getByText("BMI 25")).toBeTruthy();
  click("Lagre måling");
  click("Neste");
  fill("Kroppsvekt (kg)", "80.5");
  click("Lagre måling");
  click("Innstillinger");
  click("Lagre");
  expect(read().prefs).toMatchObject({
    heightCm: 180,
    weights: { "2026-12-23": 81, "2026-12-24": 80.5 },
  });
  cleanup();
  render(<App />);
  click("Kosthold");
  expect(screen.getByText("BMI 25")).toBeTruthy();
}, 30000);
it("shows a custom muscle map after saving and reopening a workout", () => {
  render(<App />);
  click("Trening");
  expect(screen.getByText("Forside lår · Sete")).toBeTruthy();
  click("Legg til");
  fill("Navn", "Beindag");
  fill("Varighet (min)", "40");
  fill("Øvelse 1", "Squat");
  fill("Legger", "secondary");
  click("Lagre");
  expect(read().rows[0].exercises[0].muscles.secondary).toContain("calves");
  cleanup();
  render(<App />);
  click("Trening");
  expect(
    screen.getByText(/Innside lår · Mage · Korsrygg · Legger/),
  ).toBeTruthy();
}, 30000);
it("records stocks and funds across dates independently of monthly cash flow", () => {
  render(<App />);
  click("Økonomi");
  click("Legg til beholdning");
  fill("Verdidato", "2026-12-22");
  fill("Navn på beholdning", "Eksempel AS");
  fill("Total markedsverdi (kr)", "1000");
  click("Lagre beholdning");
  click("Ny beholdning");
  fill("Type", "Fond");
  fill("Verdidato", "2026-12-22");
  fill("Navn på beholdning", "Indeks");
  fill("Total markedsverdi (kr)", "2000");
  click("Lagre beholdning");
  click("Oppdater verdier");
  fireEvent.change(screen.getByLabelText(/Eksempel AS · Aksje/), {
    target: { value: "1125" },
  });
  click("Lagre verdier");
  expect(read().rows).toEqual([]);
  expect(read().holdings[0].values).toEqual({
    "2026-12-22": 1000,
    "2026-12-23": 1125,
  });
  cleanup();
  render(<App />);
  click("Økonomi");
  expect(screen.getByText(/\+125 kr \(/)).toBeTruthy();
  fill("Vis beholdning", "Fond");
  expect(screen.getByText(/Legg inn en verdi på en annen dato/)).toBeTruthy();
}, 30000);
