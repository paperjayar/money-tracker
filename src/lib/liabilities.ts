export type Liability = {
  id: string;
  name: string;
  amount: number;
};

export const LIABILITIES_STORAGE_KEY = "moneytracker_liabilities_v1";

export function loadLiabilities(): Liability[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(LIABILITIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as any[];
    if (!Array.isArray(parsed)) return [];

    return parsed.map((item) => ({
      id: typeof item.id === "string" ? item.id : `${Date.now()}-${Math.random()}`,
      name: typeof item.name === "string" ? item.name : "",
      amount: Number.isFinite(item.amount) ? item.amount : 0,
    }));
  } catch {
    return [];
  }
}

export function saveLiabilities(liabilities: Liability[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LIABILITIES_STORAGE_KEY, JSON.stringify(liabilities));
  } catch {
    // ignore
  }
}

export function createEmptyLiability(): Liability {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}`,
    name: "",
    amount: 0,
  };
}

