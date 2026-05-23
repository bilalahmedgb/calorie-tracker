"use client";

import { useDailyGoal } from "@/lib/preferences";
import type { DailyTotals } from "@/lib/types";
import { CalorieRing, statusFor } from "./CalorieRing";
import { GoalEditor } from "./GoalEditor";
import { MacroBars } from "./MacroBars";

const STATUS_LABEL: Record<ReturnType<typeof statusFor>, string> = {
  under: "On track",
  close: "Closing in",
  over: "Over goal",
};

const STATUS_TONE: Record<ReturnType<typeof statusFor>, string> = {
  under: "text-forest",
  close: "text-amber",
  over: "text-rose",
};

const STATUS_DOT: Record<ReturnType<typeof statusFor>, string> = {
  under: "bg-forest",
  close: "bg-amber",
  over: "bg-rose",
};

type Props = {
  totals: DailyTotals;
  /** Small uppercase label that sits above the hero number. Default "Today". */
  label?: string;
  /** Italic editorial corner mark. Pass `null` to hide. */
  cornerMark?: string | null;
  /** Whether to render the inline goal-editor popover. Off for history days. */
  showGoalEditor?: boolean;
};

export function DailySummary({
  totals,
  label = "Today",
  cornerMark = "№ 01 · today",
  showGoalEditor = true,
}: Props) {
  const { goal, hydrated } = useDailyGoal();
  const calories = Math.round(totals.calories);
  const status = hydrated ? statusFor(calories, goal.calories) : "under";
  const remaining = Math.max(0, goal.calories - calories);
  const over = Math.max(0, calories - goal.calories);

  return (
    <section
      className="reveal hero-glow relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8 md:p-10"
      style={{ ["--reveal-delay" as string]: "60ms" }}
    >
      {cornerMark && (
        <span
          aria-hidden="true"
          className="absolute left-6 top-6 hidden font-display text-[11px] italic text-ink-soft sm:left-8 sm:top-8 md:inline"
        >
          {cornerMark}
        </span>
      )}

      <div className="flex flex-col-reverse items-stretch gap-8 md:flex-row md:items-center md:justify-between md:gap-12">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3 md:hidden">
            <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">
              {label}
            </p>
            {showGoalEditor && <GoalEditor />}
          </div>

          <div className="hidden md:block">
            <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">
              {label}
            </p>
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 md:mt-1">
            <h2 className="numeric-display text-[68px] leading-[0.92] text-ink sm:text-[88px] md:text-[112px]">
              {calories.toLocaleString()}
            </h2>
            <span className="font-display text-2xl italic text-ink-soft">
              kcal
            </span>
          </div>

          <span
            aria-hidden="true"
            className="mt-3 block h-px w-12 bg-ink-soft/60"
          />

          <p className="mt-3 text-sm text-ink-muted">
            of{" "}
            <span className="font-medium text-ink tabular-nums">
              {goal.calories.toLocaleString()}
            </span>{" "}
            kcal goal
          </p>

          <p className="mt-4 inline-flex items-center gap-2 text-sm">
            <span
              aria-hidden="true"
              className={`inline-block h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`}
            />
            <span className={`font-medium ${STATUS_TONE[status]}`}>
              {STATUS_LABEL[status]}
            </span>
            <span className="text-ink-soft">
              {over > 0
                ? `· ${over.toLocaleString()} over`
                : `· ${remaining.toLocaleString()} left`}
            </span>
          </p>

          {showGoalEditor && (
            <div className="mt-5 hidden md:block">
              <GoalEditor />
            </div>
          )}
        </div>

        <div className="flex items-center justify-center md:shrink-0">
          <CalorieRing value={calories} goal={goal.calories} />
        </div>
      </div>

      <div className="mt-8 border-t border-line pt-6 sm:mt-10 sm:pt-8">
        <MacroBars totals={totals} goal={goal} />
      </div>
    </section>
  );
}
