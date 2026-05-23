"use client";

import { useMemo } from "react";
import { getTodayKey } from "@/lib/date";

const WEEK_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function dateKeyOf(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

type DayInfo = { kcal: number; count: number };

type Props = {
  visibleMonth: Date;
  selectedDate: string;
  onMonthChange: (next: Date) => void;
  onSelectDate: (next: string) => void;
  entriesByDate: Record<string, DayInfo>;
  /** Optional kcal goal so cells with entries tint by % of goal. */
  goalKcal?: number;
};

type Tone = "none" | "under" | "close" | "over";

function toneFor(kcal: number | undefined, goal: number | undefined): Tone {
  if (!kcal || !goal) return "none";
  const r = kcal / goal;
  if (r > 1) return "over";
  if (r >= 0.8) return "close";
  return "under";
}

const TONE_BG: Record<Tone, string> = {
  none: "",
  under: "bg-forest-tint",
  close: "bg-amber-tint",
  over: "bg-rose-tint",
};

export function MonthCalendar({
  visibleMonth,
  selectedDate,
  onMonthChange,
  onSelectDate,
  entriesByDate,
  goalKcal,
}: Props) {
  const today = getTodayKey();
  const monthName = visibleMonth.toLocaleDateString(undefined, {
    month: "long",
  });
  const year = visibleMonth.getFullYear();

  // 6 weeks × 7 days = 42 cells, regardless of month length, so rows don't
  // jump as you navigate. Leading + trailing cells are blank.
  const cells = useMemo(() => {
    const first = startOfMonth(visibleMonth);
    const offset = first.getDay();
    const daysInMonth = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + 1,
      0,
    ).getDate();

    const out: { date: Date | null; key?: string }[] = [];
    for (let i = 0; i < offset; i++) out.push({ date: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth(),
        d,
      );
      out.push({ date, key: dateKeyOf(date) });
    }
    while (out.length < 42) out.push({ date: null });
    return out;
  }, [visibleMonth]);

  const todayDate = new Date();
  const isFutureMonth =
    visibleMonth.getFullYear() > todayDate.getFullYear() ||
    (visibleMonth.getFullYear() === todayDate.getFullYear() &&
      visibleMonth.getMonth() >= todayDate.getMonth());

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(visibleMonth, -1))}
          className="press rounded-md p-1.5 text-ink-muted hover:bg-surface-sunk hover:text-ink"
          aria-label="Previous month"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M10.78 4.22a.75.75 0 0 1 0 1.06L8.06 8l2.72 2.72a.75.75 0 1 1-1.06 1.06L6.47 8.53a.75.75 0 0 1 0-1.06l3.25-3.25a.75.75 0 0 1 1.06 0Z" />
          </svg>
        </button>
        <h3 className="font-display text-xl text-ink">
          {monthName}{" "}
          <span className="text-ink-soft tabular-nums">{year}</span>
        </h3>
        <button
          type="button"
          onClick={() => onMonthChange(addMonths(visibleMonth, 1))}
          disabled={isFutureMonth}
          className="press rounded-md p-1.5 text-ink-muted hover:bg-surface-sunk hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
          aria-label="Next month"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M5.22 4.22a.75.75 0 0 1 1.06 0L9.53 7.47a.75.75 0 0 1 0 1.06l-3.25 3.25a.75.75 0 1 1-1.06-1.06L7.94 8 5.22 5.28a.75.75 0 0 1 0-1.06Z" />
          </svg>
        </button>
      </header>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center sm:gap-1.5">
        {WEEK_LABELS.map((label, i) => (
          <div
            key={i}
            className="py-1 text-[10px] uppercase tracking-[0.16em] text-ink-soft"
          >
            {label}
          </div>
        ))}
        {cells.map((c, i) => {
          if (!c.date || !c.key) {
            return <div key={i} aria-hidden="true" />;
          }
          const entry = entriesByDate[c.key];
          const isToday = c.key === today;
          const isFuture = c.key > today;
          const isSelected = c.key === selectedDate;
          const tone = toneFor(entry?.kcal, goalKcal);
          const dayNum = c.date.getDate();

          return (
            <button
              key={i}
              type="button"
              disabled={isFuture}
              onClick={() => onSelectDate(c.key!)}
              aria-pressed={isSelected}
              aria-label={c.date.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
              className={`press relative flex aspect-square flex-col items-center justify-center rounded-lg transition
                ${
                  isSelected
                    ? "bg-ink text-canvas hover:bg-ink"
                    : entry
                      ? `${TONE_BG[tone]} text-ink hover:brightness-95`
                      : "text-ink hover:bg-surface-sunk"
                }
                ${
                  isFuture
                    ? "cursor-not-allowed opacity-25 hover:bg-transparent"
                    : ""
                }`}
            >
              <span
                className={`text-sm tabular-nums ${
                  isSelected ? "font-medium" : ""
                }`}
              >
                {dayNum}
              </span>
              {entry && (
                <span
                  className={`text-[9px] tabular-nums leading-none ${
                    isSelected ? "text-canvas/70" : "text-ink-muted"
                  }`}
                >
                  {entry.kcal}
                </span>
              )}
              {isToday && !isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-1.5 h-1 w-1 rounded-full bg-forest"
                />
              )}
            </button>
          );
        })}
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[10px] uppercase tracking-[0.16em] text-ink-soft">
        <span>tap a day to view</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-sm bg-forest-tint"
            />
            under
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-sm bg-amber-tint"
            />
            close
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-sm bg-rose-tint"
            />
            over
          </span>
        </div>
      </footer>
    </section>
  );
}
