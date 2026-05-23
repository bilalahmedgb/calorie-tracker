"use client";

import { AddFood } from "@/components/AddFood";
import { AppHeader } from "@/components/AppHeader";
import { DailySummary } from "@/components/DailySummary";
import { FoodLog } from "@/components/FoodLog";
import { useTodayLog } from "@/lib/hooks/useFoodLog";
import { computeTotals } from "@/lib/hooks/useTodayTotals";

/**
 * Section labels share the same small-caps treatment. Composed inline to
 * keep the page a single file — there's exactly two of them.
 */
function SectionLabel({
  children,
  id,
  hint,
}: {
  children: React.ReactNode;
  id: string;
  hint?: string;
}) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3 px-1">
      <h2
        id={id}
        className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-ink-soft"
      >
        <span aria-hidden="true" className="serif-rule" />
        {children}
      </h2>
      {hint && (
        <span className="hidden text-[11px] italic text-ink-soft sm:inline serif-italic">
          {hint}
        </span>
      )}
    </div>
  );
}

export default function Page() {
  const entries = useTodayLog();
  const totals = computeTotals(entries);

  return (
    <main className="relative z-10 mx-auto min-h-screen w-full max-w-5xl px-4 pb-24 pt-4 sm:px-6 sm:pt-6">
      <AppHeader />

      <div className="mt-4">
        <DailySummary totals={totals} />
      </div>

      <section
        aria-labelledby="add-food-heading"
        className="reveal mt-10 sm:mt-14"
        style={{ ["--reveal-delay" as string]: "180ms" }}
      >
        <SectionLabel id="add-food-heading" hint="three ways to log">
          Add food
        </SectionLabel>
        <AddFood />
      </section>

      <section
        aria-labelledby="log-heading"
        className="reveal mt-10 sm:mt-14"
        style={{ ["--reveal-delay" as string]: "300ms" }}
      >
        <SectionLabel id="log-heading" hint="grouped by meal">
          Today&rsquo;s log
        </SectionLabel>
        <FoodLog entries={entries} />
      </section>

      <footer className="mt-20 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-line pt-6 text-center">
        <span aria-hidden="true" className="serif-rule" />
        <p className="text-[11px] uppercase tracking-[0.18em] text-ink-soft">
          Stored locally
        </p>
        <span aria-hidden="true" className="text-ink-soft">·</span>
        <p className="text-[11px] uppercase tracking-[0.18em] text-ink-soft">
          no account, no sync
        </p>
        <span aria-hidden="true" className="serif-rule" />
      </footer>
    </main>
  );
}
