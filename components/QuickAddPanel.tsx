"use client";

import { useState } from "react";
import { FOODS } from "@/lib/foods";
import { FoodGrid } from "./FoodGrid";
import { FoodSearch } from "./FoodSearch";

export function QuickAddPanel() {
  const [query, setQuery] = useState("");
  return (
    <div>
      <FoodSearch value={query} onChange={setQuery} />
      <p className="mt-2 text-xs text-ink-soft">
        {FOODS.length} foods in the pantry · tap{" "}
        <span className="font-medium text-ink-muted">+ Add</span> to log one.
      </p>
      <div className="mt-4">
        <FoodGrid query={query} />
      </div>
    </div>
  );
}
