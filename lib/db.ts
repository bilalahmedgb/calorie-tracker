import Dexie, { type Table } from "dexie";
import type { LogEntry } from "./types";

class CalorieTrackerDB extends Dexie {
  logEntries!: Table<LogEntry, string>;

  constructor() {
    super("calorie-tracker");
    this.version(1).stores({
      logEntries: "id, date, timestamp, foodId",
    });
  }
}

export const db = new CalorieTrackerDB();
