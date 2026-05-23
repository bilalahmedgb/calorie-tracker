"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AddFood } from "@/components/AddFood";
import { AppHeader } from "@/components/AppHeader";
import { DailySummary } from "@/components/DailySummary";
import { FoodLog } from "@/components/FoodLog";
import { MonthCalendar } from "@/components/MonthCalendar";
import { getTodayKey } from "@/lib/date";
import {
  useEntriesInRange,
  useLogForDate,
} from "@/lib/hooks/useFoodLog";
import { TargetDateContext } from "@/lib/hooks/useTargetDate";
import { computeTotals } from "@/lib/hooks/useTodayTotals";
import { useDailyGoal } from "@/lib/preferences";

function dateKeyOf(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDateKey(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function HistoryView() {
  const today = getTodayKey();
  const params = useSearchParams();
  const router = useRouter();
  const urlDate = params.get("date");
  const { goal } = useDailyGoal();

  const [selectedDate, setSelectedDate] = useState<string>(urlDate ?? today);
  const [visibleMonth, setVisibleMonth] = useState<Date>(() =>
    startOfMonth(parseDateKey(urlDate ?? today)),
  );

  const selectDate = (next: string) => {
    setSelectedDate(next);
    router.replace(`/history?date=${next}`, { scroll: false });
    const d = parseDateKey(next);
    if (
      d.getMonth() !== visibleMonth.getMonth() ||
      d.getFullYear() !== visibleMonth.getFullYear()
    ) {
      setVisibleMonth(startOfMonth(d));
    }
  };

  const monthStartKey = dateKeyOf(visibleMonth);
  const monthEndKey = dateKeyOf(
    new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0),
  );
  const monthEntries = useEntriesInRange(monthStartKey, monthEndKey);
  const dayEntries = useLogForDate(selectedDate);
  const totals = computeTotals(dayEntries);

  const entriesByDate = useMemo(() => {
    const out: Record<string, { kcal: number; count: number }> = {};
    if (!monthEntries) return out;
    for (const e of monthEntries) {
      const k = e.date;
      if (!out[k]) out[k] = { kcal: 0, count: 0 };
      out[k].kcal += e.foodSnapshot.calories * e.servings;
      out[k].count += 1;
    }
    for (const k of Object.keys(out)) out[k].kcal = Math.round(out[k].kcal);
    return out;
  }, [monthEntries]);

  const longLabel = useMemo(() => {
    return parseDateKey(selectedDate).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [selectedDate]);

  const isToday = selectedDate === today;
  // Only set the target-date context to a real value when backfilling. When
  // viewing today, leave it undefined so AddFood behaves like the / page.
  const contextDate = isToday ? undefined : selectedDate;

  return (
    <TargetDateContext.Provider value={contextDate}>
      <main className="relative z-10 mx-auto min-h-screen w-full max-w-5xl px-4 pb-24 pt-4 sm:px-6 sm:pt-6">
        <AppHeader />

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start lg:gap-10">
          <div
            className="reveal lg:sticky lg:top-6"
            style={{ ["--reveal-delay" as string]: "60ms" }}
          >
            <MonthCalendar
              visibleMonth={visibleMonth}
              selectedDate={selectedDate}
              onMonthChange={setVisibleMonth}
              onSelectDate={selectDate}
              entriesByDate={entriesByDate}
              goalKcal={goal.calories}
            />
          </div>

          <div
            className="reveal space-y-8"
            style={{ ["--reveal-delay" as string]: "180ms" }}
          >
            <DailySummary
              totals={totals}
              label={isToday ? "Today" : longLabel}
              cornerMark={isToday ? "№ 01 · today" : "from the archive"}
              showGoalEditor={false}
            />

            <section aria-labelledby="day-add">
              <h2
                id="day-add"
                className="mb-3 px-1 text-[11px] uppercase tracking-[0.22em] text-ink-soft"
              >
                Add food
              </h2>
              <AddFood />
            </section>

            <section aria-labelledby="day-entries">
              <h2
                id="day-entries"
                className="mb-3 px-1 text-[11px] uppercase tracking-[0.22em] text-ink-soft"
              >
                Entries
              </h2>
              <FoodLog
                entries={dayEntries}
                emptyState={{
                  title: "Nothing logged on this day.",
                  subtitle: isToday
                    ? "Use the panel above to add the first entry."
                    : `Add foods above and they'll be backfilled to ${longLabel}.`,
                }}
              />
            </section>
          </div>
        </div>

        <footer className="mt-20 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-line pt-6 text-center">
          <span aria-hidden="true" className="serif-rule" />
          <p className="text-[11px] uppercase tracking-[0.18em] text-ink-soft">
            Stored locally
          </p>
          <span aria-hidden="true" className="text-ink-soft">
            ·
          </span>
          <p className="text-[11px] uppercase tracking-[0.18em] text-ink-soft">
            no account, no sync
          </p>
          <span aria-hidden="true" className="serif-rule" />
        </footer>
      </main>
    </TargetDateContext.Provider>
  );
}

export default function HistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 pt-12 text-center text-sm text-ink-muted">
          Loading…
        </div>
      }
    >
      <HistoryView />
    </Suspense>
  );
}
