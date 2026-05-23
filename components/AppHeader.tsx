"use client";

import { useEffect, useState } from "react";
import { formatLongDate } from "@/lib/date";
import { Nav } from "./Nav";

/**
 * Top-of-page wordmark + nav + today's wall-clock date. The date is
 * always "today" regardless of what the page is showing — it's a clock,
 * not the selected-day label.
 */
export function AppHeader() {
  const [dateLabel, setDateLabel] = useState("");
  useEffect(() => {
    setDateLabel(formatLongDate());
  }, []);

  return (
    <header className="reveal flex flex-col gap-2 pb-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span
          aria-hidden="true"
          className="inline-block h-2.5 w-2.5 translate-y-[-2px] rounded-full bg-forest"
        />
        <h1 className="font-display text-2xl font-medium tracking-tight text-ink">
          Larder
        </h1>
        <span aria-hidden="true" className="serif-rule hidden sm:inline" />
        <Nav />
      </div>
      <p className="font-display text-xs italic text-ink-muted sm:text-sm">
        {dateLabel || " "}
      </p>
    </header>
  );
}
