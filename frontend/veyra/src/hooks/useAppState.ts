import { holiday, isWorkday } from "../features/work/holidays";
import React from "react";
import { useState, useEffect } from "react";
import { Entry } from "../types/entry";
import { date, duration } from "../utils/dates";
import { sum, entriesForPeriod } from "../utils/entries";
import { useStorage } from "./useStorage";
import { splitShift } from "../features/work/shifts";
export function useAppState() {
  const [now, setNow] = useState(new Date()),
    today = date(now);
  const {
    rows,
    setRows,
    prefs,
    setPreferences,
    clock,
    setClock,
    holdings,
    setHoldings,
  } = useStorage(today);
  const [page, setPage] = useState(0),
    [selectedDate, setSelectedDate] = useState(today),
    [modal, setModal] = useState(0),
    [editingEntry, setEditing] = useState<Entry>(),
    [message, setMessage] = useState(""),
    [period, setPeriod] = useState("Uke");
  useEffect(() => {
    let a = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(a);
  }, []);
  useEffect(() => {
    if (message) {
      let t = setTimeout(() => setMessage(""), 5000);
      return () => clearTimeout(t);
    }
  }, [message]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(0);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  const navigate = (m: number) => {
    setPage(m);
    setModal(0);
    window.scrollTo(0, 0);
  };
  function openDialog(m: number, r?: Entry) {
    setEditing(r);
    setModal(m);
  }
  const entries = (moduleId: number) =>
    entriesForPeriod(rows, selectedDate, moduleId);
  const saving = sum(entries(4), "Sparing");
  const previousDay = React.useRef(today);
  useEffect(() => {
    if (selectedDate === previousDay.current) setSelectedDate(today);
    previousDay.current = today;
  }, [today]);
  const elapsed = clock ? Math.floor((+now - clock) / 60000) : 0;
  const values = [
    0,
    entries(1).length,
    sum(entries(2)),
    sum(entries(3)) + (selectedDate === today ? Math.max(0, elapsed) : 0),
    saving,
  ];
  const max = [
    0,
    prefs.training,
    prefs.cal,
    isWorkday(selectedDate) ? Math.round(prefs.work * 60) : 0,
    prefs.monthly,
  ];
  function stopShift() {
    const b = new Date();
    const parts = splitShift(clock, b);
    const items = parts.filter((item) => !holiday(item.d));
    setRows([...rows, ...items]);
    setClock(0);
    setSelectedDate(date(b));
    setMessage(
      "Arbeidsdag lagret · " +
        duration(sum(items)) +
        " inkludert lunsj" +
        (parts.length !== items.length ? " · Helligdager utelatt" : ""),
    );
  }
  const hasDemo = rows.some((r) => r.demo);
  return {
    now,
    today,
    rows,
    setRows,
    prefs,
    setPreferences,
    clock,
    setClock,
    holdings,
    setHoldings,
    page,
    selectedDate,
    setSelectedDate,
    modal,
    setModal,
    editingEntry,
    message,
    setMessage,
    period,
    setPeriod,
    navigate,
    openDialog,
    entries,
    elapsed,
    values,
    max,
    stopShift,
    hasDemo,
  };
}
