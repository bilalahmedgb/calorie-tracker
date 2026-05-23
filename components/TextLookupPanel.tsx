"use client";

import { useState } from "react";
import { lookupNutritionByText } from "@/lib/nutritionClient";
import type { NutritionEstimate } from "@/lib/types";
import { ErrorMessage } from "./ErrorMessage";
import { EstimateResults } from "./EstimateResults";
import { Spinner } from "./Spinner";

type Status = "idle" | "loading" | "error";

const EXAMPLES = [
  "two scrambled eggs and a slice of sourdough toast",
  "grilled chicken with rice and a side salad",
  "small caramel latte and an oat bar",
];

export function TextLookupPanel() {
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [estimate, setEstimate] = useState<NutritionEstimate | null>(null);
  const [notice, setNotice] = useState("");

  const submit = async () => {
    const text = description.trim();
    if (!text) return;
    setStatus("loading");
    setError("");
    setEstimate(null);
    setNotice("");
    try {
      const result = await lookupNutritionByText(text);
      setEstimate(result);
      setStatus("idle");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reach the AI service.",
      );
      setStatus("error");
    }
  };

  const handleAdded = (count: number) => {
    setEstimate(null);
    setDescription("");
    setNotice(`Added ${count} ${count === 1 ? "item" : "items"} to your log.`);
  };

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">
          What did you eat?
        </span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
          }}
          placeholder="e.g. “grilled chicken with rice and a side salad”"
          rows={3}
          maxLength={2000}
          className="mt-1.5 w-full resize-none rounded-xl border border-line bg-canvas px-4 py-3 text-base text-ink placeholder:text-ink-soft transition focus:border-forest focus:bg-surface focus:outline-none"
        />
      </label>

      {description.trim().length === 0 && status !== "loading" && (
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setDescription(ex)}
              className="rounded-full border border-line px-2.5 py-1 text-xs text-ink-muted transition hover:border-line-strong hover:text-ink"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={status === "loading" || description.trim().length === 0}
        className="w-full rounded-lg bg-ink px-3 py-2.5 text-sm font-medium text-canvas transition hover:bg-forest active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-line-strong disabled:text-ink-soft"
      >
        {status === "loading" ? "Analyzing…" : "Look up with AI"}
      </button>

      {status === "loading" && (
        <Spinner label="Asking AI about your meal…" />
      )}

      {status === "error" && (
        <ErrorMessage message={error} onRetry={submit} />
      )}

      {notice && (
        <p className="rounded-lg border border-forest-tint bg-forest-tint px-3 py-2 text-sm text-forest">
          {notice}
        </p>
      )}

      {estimate && <EstimateResults estimate={estimate} onAdded={handleAdded} />}
    </div>
  );
}
