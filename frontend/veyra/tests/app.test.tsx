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
  vi.stubGlobal("scrollTo", vi.fn());
  localStorage.setItem(
    "veyra2",
    JSON.stringify({ rows: [], prefs: defaults, clock: 0 }),
  );
});
afterEach(() => {
  cleanup();
  localStorage.clear();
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
  expect(screen.getByRole("heading", { name: /Måneds\s*rapport/ })).toBeTruthy();
  click("Start arbeidsdag");
  expect(read().clock).toBeGreaterThan(0);
  cleanup();
  render(<App />);
  click("Arbeidstid");
  click("Avslutt dagen");
  expect(read().clock).toBe(0);
});
