"use client";

import { useEffect, useState } from "react";
import { formatLongDate } from "@/lib/date";

/**
 * Top-of-page wordmark and date. The date is client-rendered to avoid a
 * server/client mismatch on the user's locale + tz; a non-breaking space
 * keeps the row's height stable on first paint.
 */
export function AppHeader() {
  const [dateLabel, setDateLabel] = useState("");
  useEffect(() => {
    setDateLabel(formatLongDate());
  }, []);

  return (
    <header className="reveal flex items-baseline justify-between gap-4 pb-2">
      <div className="flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="inline-block h-2.5 w-2.5 translate-y-[-2px] rounded-full bg-forest"
        />
        <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
          Larder
        </h1>
        <span aria-hidden="true" className="serif-rule hidden sm:inline" />
        <span className="hidden font-display text-xs italic text-ink-soft sm:inline">
          a calorie & macro journal
        </span>
      </div>
      <p className="font-display text-xs italic text-ink-muted sm:text-sm">
        {dateLabel || " "}
      </p>
    </header>
  );
}
