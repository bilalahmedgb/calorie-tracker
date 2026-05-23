"use client";

import { createContext, useContext } from "react";

/**
 * Optional date (YYYY-MM-DD) that the add-food flow should write to.
 * Undefined or today's key means "log to today" (the default behaviour).
 * Setting it to a past date puts the add-food UI into backfill mode.
 */
export const TargetDateContext = createContext<string | undefined>(undefined);

export function useTargetDate(): string | undefined {
  return useContext(TargetDateContext);
}
