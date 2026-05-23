"use client";

import { useEffect, useRef, useState } from "react";
import { useDailyGoal } from "@/lib/preferences";

const PRESETS = [1500, 1800, 2000, 2200, 2500];

/**
 * Inline popover (no portal) anchored under the trigger. Click-away & Escape
 * close it. Keeps focus on the input on open so a user can type immediately.
 */
export function GoalEditor() {
  const { goal, hydrated, setCalories } = useDailyGoal();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(String(goal.calories));
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync draft when goal changes externally (e.g. cross-tab) or on hydrate.
  useEffect(() => {
    setDraft(String(goal.calories));
  }, [goal.calories]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    inputRef.current?.select();
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const commit = (cal: number) => {
    setCalories(cal);
    setOpen(false);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(draft);
    if (Number.isFinite(n) && n > 0) commit(n);
  };

  return (
    <div ref={wrapRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted underline decoration-line-strong underline-offset-4 transition hover:text-ink hover:decoration-ink"
      >
        Edit goal
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          fill="currentColor"
          className="h-3 w-3"
          aria-hidden="true"
        >
          <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Z" />
        </svg>
      </button>

      {open && hydrated && (
        <div
          role="dialog"
          aria-label="Edit daily calorie goal"
          className="absolute right-0 z-30 mt-2 w-64 rounded-2xl border border-line bg-surface p-4 shadow-floating"
        >
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                Daily calories
              </span>
              <div className="mt-1.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDraft(String(Math.max(800, Number(draft) - 50)))}
                  className="rounded-md border border-line px-2 py-1 text-ink-muted hover:bg-surface-sunk"
                  aria-label="Decrease by 50"
                >
                  −
                </button>
                <input
                  ref={inputRef}
                  type="number"
                  inputMode="numeric"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  min={800}
                  max={8000}
                  className="w-full rounded-md border border-line bg-canvas px-2 py-1 text-center font-display text-lg tabular-nums text-ink focus:border-forest focus:bg-surface focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setDraft(String(Math.min(8000, Number(draft) + 50)))}
                  className="rounded-md border border-line px-2 py-1 text-ink-muted hover:bg-surface-sunk"
                  aria-label="Increase by 50"
                >
                  +
                </button>
              </div>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => commit(p)}
                  className={`rounded-full border px-2.5 py-1 text-xs tabular-nums transition ${
                    p === goal.calories
                      ? "border-forest bg-forest-tint text-forest"
                      : "border-line text-ink-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {p.toLocaleString()}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-forest px-3 py-2 text-sm font-medium text-white transition hover:bg-forest-hover"
            >
              Save
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
