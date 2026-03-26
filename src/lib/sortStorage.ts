import type { SortField, SortOrder } from "../types/product";

const KEY = "guru-products-sort";

export interface PersistedSort {
  field: SortField;
  order: SortOrder;
}

export function loadSort(): PersistedSort | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === "object" &&
      "field" in parsed &&
      "order" in parsed
    ) {
      return parsed as PersistedSort;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function saveSort(state: PersistedSort): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}
