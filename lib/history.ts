import { z } from "zod";
import { speciesSchema } from "./species";

const KEY = "naturelens.history";
const MAX_ITEMS = 20;

const itemSchema = z.object({
  id: z.string(),
  savedAt: z.number(),
  photo: z.string(),
  species: speciesSchema,
});

export type HistoryItem = z.infer<typeof itemSchema>;

export function loadHistory(): HistoryItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    // Skip damaged entries instead of losing the whole list.
    return stored.flatMap((entry) => {
      const item = itemSchema.safeParse(entry);
      return item.success ? [item.data] : [];
    });
  } catch {
    return [];
  }
}

/** Storage can be full or blocked. If so, drop the oldest items until it fits. */
export function addToHistory(item: HistoryItem) {
  const items = [item, ...loadHistory()].slice(0, MAX_ITEMS);
  while (items.length > 0) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
      return;
    } catch {
      items.pop();
    }
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked, so there is nothing to clear.
  }
}
