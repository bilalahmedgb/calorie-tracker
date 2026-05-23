"use client";

import { useEffect, useRef, useState } from "react";
import {
  removeEntry,
  updateMealCategory,
  updateServings,
} from "@/lib/hooks/useFoodLog";
import { MEAL_CATEGORIES } from "@/lib/meal";
import type { LogEntry, MealCategory } from "@/lib/types";

const formatServings = (s: number) =>
  Number.isInteger(s)
    ? String(s)
    : s.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");

export function LogEntryRow({ entry }: { entry: LogEntry }) {
  const f = entry.foodSnapshot;
  const s = entry.servings;
  const kcal = Math.round(f.calories * s);
  const isAI = f.category === "AI";

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const changeMeal = async (m: MealCategory) => {
    setMenuOpen(false);
    await updateMealCategory(entry.id, m);
  };

  return (
    <li className="group rounded-xl border border-line bg-surface px-4 py-3 transition duration-150 hover:border-line-strong hover:shadow-card sm:px-5 sm:py-3.5">
      {/* Mobile: vertical stack — name+kcal on top, meta + controls below.
          ≥sm: original single-row layout. */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3 sm:block">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="truncate font-medium text-ink">{f.name}</span>
              {isAI && (
                <span className="rounded-full bg-forest-tint px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-forest">
                  AI
                </span>
              )}
            </div>
            {/* kcal sits to the right of the name on mobile, in line with the
                row controls on desktop (further down). */}
            <div className="shrink-0 text-right sm:hidden">
              <span className="numeric-display text-base text-ink">{kcal}</span>
              <span className="ml-1 text-[10px] uppercase tracking-wider text-ink-soft">
                kcal
              </span>
            </div>
          </div>
          <div className="mt-0.5 text-xs text-ink-muted">
            <span className="tabular-nums">{formatServings(s)}</span>
            <span className="mx-1">×</span>
            {f.servingSize}
            <span className="mx-1.5 text-ink-soft">·</span>
            <span className="tabular-nums">
              {Math.round(f.protein * s)}P / {Math.round(f.carbs * s)}C /{" "}
              {Math.round(f.fat * s)}F
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-full border border-line">
            <button
              type="button"
              aria-label="Decrease servings"
              onClick={() => updateServings(entry.id, s - 0.5)}
              className="press px-2.5 py-1 text-ink-muted hover:bg-surface-sunk hover:text-ink"
            >
              −
            </button>
            <span className="min-w-[2.25rem] border-x border-line px-2 py-1 text-center text-sm tabular-nums text-ink">
              {formatServings(s)}
            </span>
            <button
              type="button"
              aria-label="Increase servings"
              onClick={() => updateServings(entry.id, s + 0.5)}
              className="press px-2.5 py-1 text-ink-muted hover:bg-surface-sunk hover:text-ink"
            >
              +
            </button>
          </div>

          {/* kcal shown inline on ≥sm only; mobile uses the top-right kcal. */}
          <div className="hidden w-16 text-right sm:block">
            <span className="numeric-display text-base text-ink">{kcal}</span>
            <span className="ml-1 text-[10px] uppercase tracking-wider text-ink-soft">
              kcal
            </span>
          </div>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label="Move to another meal"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="press rounded-md p-1.5 text-ink-soft hover:bg-surface-sunk hover:text-ink-muted"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M10 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm0 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm0 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" />
              </svg>
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-floating"
              >
                <p className="px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-ink-soft">
                  Move to
                </p>
                {MEAL_CATEGORIES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="menuitem"
                    onClick={() => changeMeal(m)}
                    className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm transition hover:bg-surface-sunk ${
                      entry.mealCategory === m
                        ? "font-medium text-forest"
                        : "text-ink"
                    }`}
                  >
                    {m}
                    {entry.mealCategory === m && (
                      <span aria-hidden="true" className="text-forest">
                        ✓
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label={`Remove ${f.name}`}
            onClick={() => removeEntry(entry.id)}
            className="press rounded-md p-1.5 text-ink-soft hover:bg-rose-tint hover:text-rose"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M6.225 4.811a1 1 0 0 1 1.414 0L10 7.172l2.361-2.36a1 1 0 1 1 1.415 1.414L11.414 8.586l2.362 2.361a1 1 0 1 1-1.415 1.415L10 10l-2.361 2.362a1 1 0 0 1-1.414-1.415l2.36-2.361-2.36-2.361a1 1 0 0 1 0-1.414Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </li>
  );
}
