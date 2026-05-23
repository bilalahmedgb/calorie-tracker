"use client";

import { useMemo, useState } from "react";
import { useTargetDate } from "@/lib/hooks/useTargetDate";
import { PhotoLookupPanel } from "./PhotoLookupPanel";
import { QuickAddPanel } from "./QuickAddPanel";
import { TextLookupPanel } from "./TextLookupPanel";

type Tab = "quick" | "text" | "photo";

const TABS: { id: Tab; label: string; hint: string }[] = [
  { id: "quick", label: "Quick add", hint: "from the pantry" },
  { id: "text", label: "Describe", hint: "in plain English" },
  { id: "photo", label: "Photo", hint: "snap a meal" },
];

function parseDateKey(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function AddFood() {
  const [tab, setTab] = useState<Tab>("quick");
  const active = TABS.find((t) => t.id === tab);
  const targetDate = useTargetDate();

  const backfillLabel = useMemo(() => {
    if (!targetDate) return null;
    return parseDateKey(targetDate).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }, [targetDate]);

  return (
    <div className="reveal rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg text-ink">
          {backfillLabel ? (
            <>
              Log to{" "}
              <span className="serif-italic text-forest">{backfillLabel}</span>
            </>
          ) : (
            "Log a food"
          )}
        </h2>
        {active && (
          <p className="text-[10px] uppercase tracking-[0.18em] text-ink-soft">
            {backfillLabel ? "backfill" : active.hint}
          </p>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Add food method"
        className="mt-3 inline-flex w-full rounded-xl bg-surface-sunk p-1 sm:w-auto"
      >
        {TABS.map((t) => {
          const selected = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition sm:flex-none sm:px-5 ${
                selected
                  ? "bg-surface text-ink shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {tab === "quick" && <QuickAddPanel />}
        {tab === "text" && <TextLookupPanel />}
        {tab === "photo" && <PhotoLookupPanel />}
      </div>
    </div>
  );
}
