"use client";

import { useEffect, useState } from "react";
import type { Adjustment, Bank } from "../lib/banks";

type BankFormProps = {
  mode: "create" | "edit";
  initialBank?: Bank;
  onSubmit: (data: Omit<Bank, "id">) => Promise<void> | void;
  onDelete?: () => void;
};

type AdjustmentListFieldProps = {
  label: string;
  values: Adjustment[];
  onChange: (values: Adjustment[]) => void;
};

function AdjustmentListField({ label, values, onChange }: AdjustmentListFieldProps) {
  const updateValue = (index: number, value: string) => {
    const numeric = value === "" ? NaN : Number(value);
    const next = [...values];
    next[index] = {
      ...(next[index] ?? { kind: "value", amount: 0 }),
      amount: numeric,
    };
    onChange(next);
  };

  const updateKind = (index: number, kind: Adjustment["kind"]) => {
    const next = [...values];
    next[index] = {
      ...(next[index] ?? { amount: 0 }),
      kind,
    };
    onChange(next);
  };

  const addRow = () => {
    onChange([
      ...values,
      {
        kind: "value",
        amount: 0,
      },
    ]);
  };

  const removeRow = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
          {label}
        </label>
        <button
          type="button"
          onClick={addRow}
          className="rounded-full border border-dashed border-zinc-300 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          + Add
        </button>
      </div>
      {values.length === 0 ? (
        <p className="text-xs text-zinc-400">No values yet.</p>
      ) : (
        <div className="space-y-2">
          {values.map((adj, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="number"
                inputMode="decimal"
                className="flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
                value={Number.isFinite(adj.amount) ? String(adj.amount) : ""}
                onChange={(e) => updateValue(index, e.target.value)}
              />
              <select
                value={adj.kind}
                onChange={(e) =>
                  updateKind(index, e.target.value === "percent" ? "percent" : "value")
                }
                className="h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs text-zinc-700 shadow-sm focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
              >
                <option value="value">Value</option>
                <option value="percent">%</option>
              </select>
              <button
                type="button"
                onClick={() => removeRow(index)}
                className="rounded-md px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                aria-label="Remove value"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BankForm({ mode, initialBank, onSubmit, onDelete }: BankFormProps) {
  const [name, setName] = useState("");
  const [value, setValue] = useState<string>("");
  const [visible, setVisible] = useState(true);
  const [icon, setIcon] = useState("🏦");
  const [fontColor, setFontColor] = useState("#0f172a");
  const [dailyIncreases, setDailyIncreases] = useState<Adjustment[]>([]);
  const [dailyDecreases, setDailyDecreases] = useState<Adjustment[]>([]);
  const [monthlyIncreases, setMonthlyIncreases] = useState<Adjustment[]>([]);
  const [monthlyDecreases, setMonthlyDecreases] = useState<Adjustment[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<
    | {
        type: "success" | "error";
        message: string;
      }
    | null
  >(null);

  useEffect(() => {
    if (!initialBank) return;
    setName(initialBank.name);
    setValue(String(initialBank.value));
    setVisible(initialBank.visible);
    setIcon(initialBank.icon || "🏦");
    setFontColor(initialBank.fontColor || "#0f172a");
    setDailyIncreases(initialBank.dailyIncreases ?? []);
    setDailyDecreases(initialBank.dailyDecreases ?? []);
    setMonthlyIncreases(initialBank.monthlyIncreases ?? []);
    setMonthlyDecreases(initialBank.monthlyDecreases ?? []);
  }, [initialBank]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const numericValue = Number(value);

    setSubmitting(true);
    setFeedback(null);

    try {
      await onSubmit({
        name: name.trim(),
        value: Number.isFinite(numericValue) ? numericValue : 0,
        visible,
        icon: icon || "🏦",
        fontColor: fontColor || "#0f172a",
        dailyIncreases: dailyIncreases.filter((v) => Number.isFinite(v.amount)),
        dailyDecreases: dailyDecreases.filter((v) => Number.isFinite(v.amount)),
        monthlyIncreases: monthlyIncreases.filter((v) => Number.isFinite(v.amount)),
        monthlyDecreases: monthlyDecreases.filter((v) => Number.isFinite(v.amount)),
        startedAt: initialBank?.startedAt ?? new Date().toISOString().slice(0, 10),
      });

      setFeedback({
        type: "success",
        message: mode === "create" ? "Bank saved successfully." : "Bank updated successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message || "Something went wrong while saving."
            : "Something went wrong while saving.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const title = mode === "create" ? "Add bank" : "Update bank";
  const primaryLabel = mode === "create" ? "Save bank" : "Save changes";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-6">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-xs text-zinc-500">
          Bank data is stored only in this browser and never leaves your device.
        </p>

        {feedback && (
          <div
            className={`mt-1 rounded-xl border px-3 py-2 text-xs ${
              feedback.type === "success"
                ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                : "border-red-300 bg-red-50 text-red-800 dark:border-red-700/60 dark:bg-red-950/40 dark:text-red-200"
            }`}
          >
            {feedback.message}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Bank name
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
            placeholder="My Savings"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Current value
          </label>
          <input
            type="number"
            required
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
            placeholder="0.00"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Icon
          </label>
          <input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
            placeholder="🏦"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {["🏦", "💰", "💳", "📈", "📉", "🏠", "🚗", "🎯", "🌐"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setIcon(preset)}
                className={`flex h-8 w-8 items-center justify-center rounded-full border text-lg transition ${
                  icon === preset
                    ? "border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-950"
                    : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                }`}
                aria-label={`Use icon ${preset}`}
              >
                <span aria-hidden>{preset}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Font color
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={fontColor}
              onChange={(e) => setFontColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded-md border border-zinc-300 bg-transparent p-1 dark:border-zinc-700"
            />
            <input
              value={fontColor}
              onChange={(e) => setFontColor(e.target.value)}
              className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:col-span-2">
          <input
            id="bank-visible"
            type="checkbox"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:border-zinc-700 dark:text-zinc-200"
          />
          <label
            htmlFor="bank-visible"
            className="text-sm text-zinc-700 dark:text-zinc-200"
          >
            Show bank on home page
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <AdjustmentListField
          label="Daily increases"
          values={dailyIncreases}
          onChange={setDailyIncreases}
        />
        <AdjustmentListField
          label="Daily decreases"
          values={dailyDecreases}
          onChange={setDailyDecreases}
        />
        <AdjustmentListField
          label="Monthly increases"
          values={monthlyIncreases}
          onChange={setMonthlyIncreases}
        />
        <AdjustmentListField
          label="Monthly decreases"
          values={monthlyDecreases}
          onChange={setMonthlyDecreases}
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-dashed border-zinc-200 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="flex gap-2">
          {onDelete && mode === "edit" ? (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center justify-center rounded-full border border-transparent px-4 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
            >
              Delete bank
            </button>
          ) : null}
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {submitting ? "Saving…" : primaryLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

