export type Adjustment = {
  /**
   * "value" = fixed amount, "+" or "-" is decided by whether it's
   * an increase or decrease field.
   * "percent" = percentage of the base bank.value (e.g. 10 = 10%).
   */
  kind: "value" | "percent";
  amount: number;
};

export type Bank = {
  id: string;
  name: string;
  value: number;
  /**
   * ISO date (YYYY-MM-DD) representing when the base value and
   * recurring adjustments were last set. Daily and monthly
   * changes only start applying from the next full day/month.
   */
  startedAt: string;
  visible: boolean;
  icon: string;
  fontColor: string;
  dailyIncreases: Adjustment[];
  dailyDecreases: Adjustment[];
  monthlyIncreases: Adjustment[];
  monthlyDecreases: Adjustment[];
};

export const BANKS_STORAGE_KEY = "moneytracker_banks_v1";

function getTodayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseStartDate(startedAt: string | undefined): Date {
  if (!startedAt) return new Date();
  const [yearStr, monthStr, dayStr] = startedAt.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return new Date();
  }
  // Local midnight for the start date
  return new Date(year, month - 1, day);
}

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function computeBankValue(bank: Bank): number {
  const applyAdjustments = (base: number, adjustments: Adjustment[], sign: 1 | -1) =>
    adjustments.reduce((total, adj) => {
      if (!Number.isFinite(adj.amount)) return total;
      if (adj.kind === "value") {
        return total + sign * adj.amount;
      }
      // percent: based on the base value, not compounding.
      const delta = (base * adj.amount) / 100;
      return total + sign * delta;
    }, 0);

  const base = bank.value;

  // Determine elapsed time since the bank was last configured.
  const start = parseStartDate(bank.startedAt);
  const today = startOfToday();

  const msPerDay = 24 * 60 * 60 * 1000;
  const rawDaysSinceStart = Math.floor(
    (today.getTime() - start.getTime()) / msPerDay,
  );
  const daysSinceStart = Math.max(0, rawDaysSinceStart);

  let monthsSinceStart = 0;
  {
    const startYear = start.getFullYear();
    const startMonth = start.getMonth(); // 0-based
    const todayYear = today.getFullYear();
    const todayMonth = today.getMonth();

    monthsSinceStart = (todayYear - startYear) * 12 + (todayMonth - startMonth);

    // If we haven't yet reached the start day in the current month,
    // don't count this month as completed.
    if (monthsSinceStart > 0 && today.getDate() < start.getDate()) {
      monthsSinceStart -= 1;
    }

    if (monthsSinceStart < 0) monthsSinceStart = 0;
  }

  // Daily changes only start applying from the *next* full day after
  // the bank was last configured.
  const dailyPerUnit =
    applyAdjustments(base, bank.dailyIncreases, 1) +
    applyAdjustments(base, bank.dailyDecreases, -1);

  const effectiveDays = Math.max(0, daysSinceStart); // 0 on the same day
  const totalDaily = dailyPerUnit * effectiveDays;

  const monthlyPerUnit =
    applyAdjustments(base, bank.monthlyIncreases, 1) +
    applyAdjustments(base, bank.monthlyDecreases, -1);

  const totalMonthly = monthlyPerUnit * monthsSinceStart;

  return base + totalDaily + totalMonthly;
}

export function loadBanks(): Bank[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(BANKS_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as any[];

    if (!Array.isArray(parsed)) return [];

    const toAdjustmentArray = (value: unknown): Adjustment[] => {
      if (!Array.isArray(value)) return [];

      // back-compat: old format was array<number>
      if (value.length === 0) return [];

      if (typeof value[0] === "number") {
        return (value as number[]).map((n) => ({
          kind: "value",
          amount: Number.isFinite(n) ? n : 0,
        }));
      }

      // try to coerce objects that look like Adjustment
      return (value as any[]).map((item) => {
        if (item && (item.kind === "value" || item.kind === "percent")) {
          return {
            kind: item.kind,
            amount: Number.isFinite(item.amount) ? item.amount : 0,
          } as Adjustment;
        }
        const n = Number(item?.amount ?? 0);
        return {
          kind: "value",
          amount: Number.isFinite(n) ? n : 0,
        };
      });
    };

    return parsed.map((bank) => ({
      ...bank,
      // startedAt is kept for potential future use but is not required
      // for current computation logic.
      startedAt:
        typeof bank.startedAt === "string" ? bank.startedAt : getTodayISODate(),
      dailyIncreases: toAdjustmentArray(bank.dailyIncreases),
      dailyDecreases: toAdjustmentArray(bank.dailyDecreases),
      monthlyIncreases: toAdjustmentArray(bank.monthlyIncreases),
      monthlyDecreases: toAdjustmentArray(bank.monthlyDecreases),
    }));
  } catch {
    return [];
  }
}

export function saveBanks(banks: Bank[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(BANKS_STORAGE_KEY, JSON.stringify(banks));
  } catch {
    // ignore write errors
  }
}

export function createEmptyBank(): Bank {
  return {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`,
    name: "",
    value: 0,
    startedAt: getTodayISODate(),
    visible: true,
    icon: "🏦",
    fontColor: "#0f172a",
    dailyIncreases: [],
    dailyDecreases: [],
    monthlyIncreases: [],
    monthlyDecreases: [],
  };
}

