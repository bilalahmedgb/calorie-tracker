"use client";

import { useState } from "react";
import { PhotoLookupPanel } from "./PhotoLookupPanel";
import { QuickAddPanel } from "./QuickAddPanel";
import { TextLookupPanel } from "./TextLookupPanel";

type Tab = "quick" | "text" | "photo";

const TABS: { id: Tab; label: string; hint: string }[] = [
  { id: "quick", label: "Quick add", hint: "from the pantry" },
  { id: "text", label: "Describe", hint: "in plain English" },
  { id: "photo", label: "Photo", hint: "snap a meal" },
];

export function AddFood() {
  const [tab, setTab] = useState<Tab>("quick");
  const active = TABS.find((t) => t.id === tab);

  return (
    <div className="reveal rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg text-ink">Log a food</h2>
        {active && (
          <p className="text-[10px] uppercase tracking-[0.18em] text-ink-soft">
            {active.hint}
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
